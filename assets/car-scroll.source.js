import { ACESFilmicToneMapping, AmbientLight, Box3, DirectionalLight, Group, HemisphereLight, PerspectiveCamera, PMREMGenerator, Scene, Vector3, WebGLRenderer } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const hero = document.querySelector('.garage');
const stage = document.querySelector('#car-stage');
const toggle = document.querySelector('#car-motion');
const status = document.querySelector('#car-status');
const compact = matchMedia('(max-width: 720px)');
let motionChoice = null;
try { motionChoice = localStorage.getItem('rc-car-motion'); } catch {}
let motionEnabled = motionChoice !== 'still';
let renderer, model, environment, scene, camera;
let loaded = false, enabled = false, loading = false, frame = 0, last = 0;
let current = scrollY, target = scrollY, anchors = [], slowFrames = 0;
const direction = new Vector3();
const center = new Vector3();
const root = new Group();
const keyframes = [
  { selector: '#hero', x: .50, y: .59, angle: -.38, scale: 1, opacity: 1 },
  { selector: '#studio', x: .75, y: .53, angle: .85, scale: .94, opacity: 1 },
  { selector: '.orbit', x: .26, y: .53, angle: 2.1, scale: .92, opacity: 1 },
  { selector: '#services', x: .75, y: .53, angle: 3.55, scale: .94, opacity: 1 },
  { selector: '#process', x: .25, y: .53, angle: 4.7, scale: .92, opacity: 1 },
  { selector: '#routes', x: .75, y: .62, angle: 5.6, scale: .62, opacity: 0 },
  { selector: '#preguntas', x: .80, y: .56, angle: 6.7, scale: .6, opacity: 1 },
  { selector: '#contact', x: .77, y: .55, angle: 7.4, scale: .82, opacity: 1 },
  { selector: 'footer', x: .75, y: .65, angle: 8.1, scale: .57, opacity: 0 }
];
let serviceAngle = 0, serviceTargetAngle = 0;
const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));

function measure() {
  anchors = keyframes.map((key, index) => {
    const element = document.querySelector(key.selector);
    return { ...key, opacity: compact.matches && index >= 5 ? 0 : key.opacity, offset: index === 0 ? 0 : Math.max(1, element.getBoundingClientRect().top + scrollY - 76) };
  });
  anchors[0].y = hero.offsetHeight * (compact.matches ? .56 : .59) / innerHeight;
  if (renderer) {
    renderer.setSize(innerWidth, innerHeight);
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
  }
  current = target = scrollY;
  requestRender();
}

function pose(offset) {
  if (!motionEnabled) offset = 0;
  stage.style.transform = motionEnabled ? '' : `translate3d(0,${-scrollY}px,0)`;
  let index = 0;
  while (index < anchors.length - 2 && offset > anchors[index + 1].offset) index++;
  const a = anchors[index], b = anchors[index + 1];
  const progress = clamp((offset - a.offset) / Math.max(1, b.offset - a.offset), 0, 1);
  const smooth = progress * progress * (3 - 2 * progress);
  const mix = property => a[property] + (b[property] - a[property]) * smooth;
  let x = mix('x'), y = mix('y'), scale = mix('scale');
  const heroProgress = clamp(offset / Math.max(1, anchors[1].offset), 0, 1);
  if (compact.matches) {
    x = .5;
    y = anchors[0].y + (.30 - anchors[0].y) * heroProgress;
    scale = 1 - heroProgress * .12;
  }
  root.rotation.set(.015 + Math.sin(offset * .00025) * .035, mix('angle') + (index === 3 ? serviceAngle : 0), 0);
  // Perspective projection keeps the same relative car width at every viewport size.
  const distance = camera.position.length();
  const worldHeight = 2 * Math.tan(camera.fov * Math.PI / 360) * distance;
  const worldWidth = worldHeight * camera.aspect;
  // Bound the projection by width and height so ultrawide screens do not magnify the car.
  const projectedWidth = compact.matches ? Math.min(innerWidth * .67, innerHeight * .36) : Math.min(innerWidth * .39, innerHeight * .90);
  const baseScale = worldWidth * (projectedWidth / innerWidth) / 2 * .67;
  root.scale.setScalar(baseScale * scale);
  center.set(0, 0, 0);
  direction.subVectors(center, camera.position).normalize();
  const right = new Vector3().crossVectors(direction, camera.up).normalize();
  const up = new Vector3().crossVectors(right, direction).normalize();
  root.position.copy(right.multiplyScalar((x - .5) * worldWidth)).add(up.multiplyScalar((.5 - y) * worldHeight));
  stage.style.opacity = String(mix('opacity'));
  stage.dataset.section = String(index);
}

function tick(now) {
  frame = 0;
  if (!loaded || !enabled || document.hidden) return;
  const interval = compact.matches ? 1000 / 30 : 1000 / 45;
  if (now - last < interval) { frame = requestAnimationFrame(tick); return; }
  last = now;
  const delta = target - current;
  current = !motionEnabled ? target : current + (Math.abs(delta) < .35 ? delta : delta * .20);
  serviceAngle += (serviceTargetAngle - serviceAngle) * .18;
  pose(current);
  const started = performance.now();
  renderer.render(scene, camera);
  if (performance.now() - started > 32) slowFrames++; else slowFrames = Math.max(0, slowFrames - 1);
  if (slowFrames > 12 && renderer.getPixelRatio() > 1) { renderer.setPixelRatio(1); renderer.setSize(innerWidth, innerHeight); slowFrames = 0; }
  if (Math.abs(target - current) > .35 || Math.abs(serviceTargetAngle - serviceAngle) > .001) frame = requestAnimationFrame(tick);
}

function requestRender() {
  if (!frame && loaded && enabled && !document.hidden) frame = requestAnimationFrame(tick);
}

function deactivate(message = '') {
  enabled = false;
  cancelAnimationFrame(frame); frame = 0;
  document.body.classList.remove('car3d-active');
  stage.hidden = true;
  toggle.textContent = 'Activar 3D';
  toggle.setAttribute('aria-pressed', 'false');
  status.textContent = message;
}

function updateMotionControl() {
  toggle.textContent = motionEnabled ? 'Pausar recorrido 3D' : 'Animar recorrido 3D';
  toggle.setAttribute('aria-pressed', String(motionEnabled));
  toggle.title = motionEnabled ? 'Detener el recorrido y conservar el modelo 3D' : 'Activar el recorrido del Porsche al hacer scroll';
  stage.dataset.motion = motionEnabled ? 'animated' : 'still';
}

async function activate() {
  if (loading) return;
  if (loaded) {
    enabled = true; stage.hidden = false;
    document.body.classList.add('car3d-active');
    updateMotionControl();
    measure(); return;
  }
  loading = true; toggle.disabled = true;
  status.textContent = 'Preparando vista 3D…';
  try {
    const canvas = stage.querySelector('canvas');
    renderer = new WebGLRenderer({ canvas, alpha: true, antialias: !compact.matches, powerPreference: 'low-power', stencil: false });
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, compact.matches ? 1.25 : 1.5));
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = ACESFilmicToneMapping;
    renderer.toneMappingExposure = .95;
    scene = new Scene();
    camera = new PerspectiveCamera(32, innerWidth / innerHeight, .1, 70);
    camera.position.set(0, .45, 9);
    camera.lookAt(0, 0, 0);
    const room = new RoomEnvironment();
    const generator = new PMREMGenerator(renderer);
    environment = generator.fromScene(room, .04, .1, 100);
    scene.environment = environment.texture;
    scene.environmentIntensity = .85;
    room.dispose(); generator.dispose();
    scene.add(new HemisphereLight(0xffffff, 0x4b5047, 1.3), new AmbientLight(0xffffff, .3));
    const light = new DirectionalLight(0xffffff, 2.5); light.position.set(3, 5, 6); scene.add(light);
    const rim = new DirectionalLight(0xeeffe1, 2.1); rim.position.set(-4, 3, -4); scene.add(rim);
    const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
    const gltf = await loader.loadAsync(new URL('./models/porsche-optimized.glb', import.meta.url).href);
    model = gltf.scene;
    const box = new Box3().setFromObject(model);
    const size = box.getSize(new Vector3());
    const midpoint = box.getCenter(new Vector3());
    model.position.sub(midpoint);
    const normalized = new Group();
    normalized.add(model); normalized.scale.setScalar(4.5 / Math.max(size.x, size.y, size.z));
    root.add(normalized); scene.add(root);
    await renderer.compileAsync(scene, camera);
    // Decode the background before hiding the photographic fallback.
    const plate = new Image(); plate.src = new URL(compact.matches ? './garage-mobile-vertical.webp' : './garage-empty.webp', import.meta.url).href;
    await plate.decode();
    loaded = true; loading = false; toggle.disabled = false;
    status.textContent = '';
    activate();
    canvas.addEventListener('webglcontextlost', event => { event.preventDefault(); deactivate('Vista estática activada. Puedes recargar para volver a probar el 3D.'); });
    canvas.addEventListener('webglcontextrestored', () => { renderer.dispose(); loaded = false; });
  } catch (error) {
    loading = false; toggle.disabled = false;
    renderer?.dispose(); environment?.dispose();
    deactivate('Vista estática disponible. No se pudo cargar el 3D en este dispositivo.');
    console.warn('Vista 3D no disponible:', error.message);
  }
}

toggle.addEventListener('click', () => {
  motionEnabled = enabled ? !motionEnabled : true;
  motionChoice = motionEnabled ? 'motion' : 'still';
  try { localStorage.setItem('rc-car-motion', motionChoice); } catch {}
  if (!enabled) activate();
  else { updateMotionControl(); measure(); }
});
document.addEventListener('rc:service-change', event => {
  serviceTargetAngle = event.detail.index * .22;
  requestRender();
});
addEventListener('scroll', () => {
  target = scrollY;
  if (enabled && !motionEnabled) stage.style.transform = `translate3d(0,${-scrollY}px,0)`;
  else requestRender();
}, { passive: true });
addEventListener('resize', measure, { passive: true });
compact.addEventListener('change', measure);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { cancelAnimationFrame(frame); frame = 0; }
  else { current = target = scrollY; requestRender(); }
});
addEventListener('pagehide', () => { cancelAnimationFrame(frame); frame = 0; });
addEventListener('pageshow', () => { current = target = scrollY; requestRender(); });
measure();
toggle.hidden = false;
if ('requestIdleCallback' in window) requestIdleCallback(() => activate(), { timeout: 1600 });
else setTimeout(activate, 400);
