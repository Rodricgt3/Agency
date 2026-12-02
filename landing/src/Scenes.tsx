import { useRef } from 'react'
import { motion, useAnimationFrame, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from 'motion/react'
import { agency, processTitle, ribbon, serviceScene, steps } from './content'
import { PlatformIcon, platforms } from './icons'

const clamp = (p: number) => Math.min(1, Math.max(0, p))
const mix = (from: number, to: number, p: number) => from + (to - from) * p
const ease = (p: number) => p < .5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2

function StepCard({ index, progress }: { index: number; progress: MotionValue<number> }) {
  const step = steps[index]
  const delta = useTransform(progress, (p) => p - index)
  const x = useTransform(delta, (p) => `calc(-50% + ${(index % 2 === 0 ? -1 : 1) * mix(10, 40, clamp((p + .7) / 1.9))} * var(--scene-unit))`)
  const y = useTransform(delta, (p) => `calc(-50% + ${mix(-6, 8, clamp((p + .7) / 1.9))}cqh)`)
  const scale = useTransform(delta, (p) => mix(.35, 1.45, clamp((p + .7) / 1.9)))
  const opacity = useTransform(delta, (p) => clamp((p + .7) / .35) * (1 - clamp((p - .75) / .45)))
  const filter = useTransform(delta, (p) => `blur(${(clamp(-p - .2) * 6 + clamp(p - .8) * 8).toFixed(1)}px)`)
  return <motion.div className="step-card" style={{ x, y, scale, opacity, filter, zIndex: 10 + index }}>
    <span>{String(index + 1).padStart(2, '0')} · {step.label}</span>
    <div className="step-face"><div className="tile-icon">
      {step.icon === null ? <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round">
        <rect x="20" y="14" width="60" height="72" rx="8" /><path d="M35 38H65M35 52H65M35 66H53" />
      </svg> : <PlatformIcon index={step.icon} />}
    </div></div>
  </motion.div>
}

function StepLine({ line, index, progress }: { line: string; index: number; progress: MotionValue<number> }) {
  const opacity = useTransform(progress, (p) => .32 + .68 * clamp(1 - Math.abs(p - index) * 1.6))
  return <motion.li style={{ opacity }}>{line}</motion.li>
}

export function Journey() {
  const ref = useRef<HTMLElement>(null)
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const scroll = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: .5, restDelta: .0002 })
  const step = useTransform(scroll, (p) => mix(-.6, steps.length - .4, clamp(p / .8)))
  const exit = useTransform(scroll, (p) => clamp((p - .8) / .2))
  const time = useMotionValue(0)
  useAnimationFrame((ms) => { if (!reduced) time.set(ms / 1000) })
  const scale = useTransform(() => mix(.7, 1.25, clamp((step.get() + .6) / steps.length)) * mix(1, 9, ease(clamp(exit.get() / .3))))
  const y = useTransform(() => `calc(-50% + ${mix(14, 4, clamp((step.get() + .6) / steps.length))}cqh + ${Math.sin(time.get() * .9) * 6}px)`)
  const rotateX = useTransform(() => (58 + Math.sin(time.get() * .7) * 3) * (1 - ease(clamp(exit.get() / .3))))
  const rotateZ = useTransform(time, (t) => Math.sin(t * .5) * 2)
  const opacity = useTransform(exit, (p) => 1 - clamp(p / .15))
  const wipeOpacity = useTransform(exit, (p) => clamp((p - .22) / .06))
  const wipeScale = useTransform(exit, (p) => p < .35 ? 1 : p < .6 ? mix(1, .018, ease(clamp((p - .35) / .25))) : mix(.018, 1, ease(clamp((p - .68) / .32))))
  const wipeColor = useTransform(exit, [.55, .66], ['#d2f43f', '#f2f2f0'])

  return <section id="anywhere" className="journey" ref={ref} aria-labelledby="journey-title">
    <div className="journey-stage">
      <div className="journey-stars" aria-hidden="true" />
      <motion.ol className="step-lines" style={{ opacity: reduced ? 1 : opacity }}>
        {steps.map((item, index) => reduced ? <li key={item.label}>{item.line}</li> : <StepLine key={item.label} line={item.line} index={index} progress={step} />)}
      </motion.ol>
      {!reduced && <div aria-hidden="true">{steps.map((item, index) => <StepCard key={item.label} index={index} progress={step} />)}</div>}
      <motion.div className="journey-card" style={{ y: reduced ? 0 : y, scale: reduced ? 1 : scale, rotateZ: reduced ? 0 : rotateZ }}>
        <motion.div className="journey-object" style={{ rotateX: reduced ? 0 : rotateX }}>
          <div className="journey-thickness" />
          <div className="journey-face">
            <span>{agency.name}</span>
            <h2 id="journey-title">{processTitle}</h2>
            <svg viewBox="0 0 100 100" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="8" strokeLinecap="round">
              <path d="M12 50H22L34 27L47 73L60 36L70 56H88" />
            </svg>
          </div>
        </motion.div>
      </motion.div>
      {!reduced && <motion.div className="journey-wipe" aria-hidden="true" style={{ opacity: wipeOpacity, scaleY: wipeScale, backgroundColor: wipeColor }} />}
    </div>
  </section>
}

function RibbonTile({ index, progress }: { index: number; progress: MotionValue<number> }) {
  const item = ribbon[index]
  const transform = useTransform(progress, (p) => {
    const position = mix(-.2, 2 * Math.PI + ribbon.length * .21 + .4, p) - index * .21
    const t = Math.min(2 * Math.PI, Math.max(0, position))
    const x = -75 * Math.cos(t)
    const y = 17 * Math.cos(1.5 * t) + 7 * Math.sin(2.7 * t)
    const z = -140 + 230 * Math.sin(1.3 * t + .6)
    const dx = -75 * Math.cos(t + .01) - x
    const dy = 17 * Math.cos(1.5 * (t + .01)) + 7 * Math.sin(2.7 * (t + .01)) - y
    const angle = Math.atan2(dy, dx) * 180 / Math.PI
    const rotation = (Math.abs(angle) > 90 ? angle - Math.sign(angle) * 180 : angle) * .7
    return `translate(-50%, -50%) translate3d(${x + Math.abs(position - t) * 90 * Math.sign(x)}cqw, ${y}cqw, ${z}px) rotateZ(${rotation}deg) rotateY(${38 * Math.sin(.9 * position)}deg) rotateX(${14 + 16 * Math.cos(1.1 * position)}deg)`
  })
  return <motion.div className="ribbon-tile" style={{ transform }}>
    <div className="tile-icon"><PlatformIcon index={item.icon} /></div><span>{item.name}</span>
  </motion.div>
}

export function Ribbon() {
  const ref = useRef<HTMLElement>(null)
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const progress = useSpring(scrollYProgress, { stiffness: 36, damping: 24, mass: 1, restDelta: .0002 })
  const left = useTransform(progress, [0, 1], ['-30cqw', '30cqw'])
  const right = useTransform(progress, [0, 1], ['30cqw', '-30cqw'])
  return <section id="stories" className="ribbon" ref={ref} aria-labelledby="ribbon-title">
    <div className="ribbon-stage">
      <h2 id="ribbon-title" aria-label="Video, live y web"><motion.span style={{ x: reduced ? 0 : left }}>VIDEO, LIVE</motion.span>
        <motion.span style={{ x: reduced ? 0 : right }}>Y WEB</motion.span></h2>
      {reduced ? <ul className="ribbon-list">{ribbon.map((item) => <li key={item.name}>{item.name}</li>)}</ul>
        : <div aria-hidden="true">{ribbon.map((item, index) => <RibbonTile key={item.name} index={index} progress={progress} />)}</div>}
      <p>{agency.ribbonCaption}</p>
    </div>
  </section>
}

const positions = [
  { angle: -70, distance: 95, tilt: 140 }, { angle: 20, distance: 120, tilt: -120 },
  { angle: 105, distance: 100, tilt: 160 }, { angle: 165, distance: 130, tilt: -150 },
  { angle: 240, distance: 110, tilt: 120 }, { angle: 300, distance: 105, tilt: -100 },
]

function ClosingTile({ index, progress }: { index: number; progress: MotionValue<number> }) {
  const position = positions[index]
  const endAngle = -90 + index * (360 / platforms.length)
  const arrival = useTransform(progress, (p) => 1 - (1 - clamp((p - index * .07) / .65)) ** 3)
  const angle = (p: number) => (mix(position.angle, endAngle + 360 * Math.round((position.angle - endAngle) / 360), p) - 50 * (1 - p)) * Math.PI / 180
  const x = useTransform(arrival, (p) => `${Math.cos(angle(p)) * mix(position.distance, 18.6, p)}cqmin`)
  const y = useTransform(arrival, (p) => `${Math.sin(angle(p)) * mix(position.distance, 18.6, p)}cqmin`)
  const rotate = useTransform(arrival, (p) => endAngle + 25 + (1 - p) * position.tilt)
  const rotateX = useTransform(arrival, (p) => (1 - p) * 55)
  const opacity = useTransform(progress, (p) => clamp((p - index * .07) * 6))
  return <motion.div className="closing-tile" style={{ x, y, rotate, opacity }}>
    <motion.div className={`closing-face closing-face-${index}`} style={{ rotateX }}>
      <div className="tile-icon"><PlatformIcon index={index} /></div>
    </motion.div>
  </motion.div>
}

export function Closing() {
  const ref = useRef<HTMLElement>(null)
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const eased = useSpring(scrollYProgress, { stiffness: 45, damping: 22, mass: 1, restDelta: .0002 })
  const progress = useTransform(eased, (p) => clamp((p - .04) / .7))
  const rotate = useMotionValue(0)
  useAnimationFrame((_, delta) => {
    if (!reduced && eased.get() > 0 && eased.get() < 1) rotate.set(rotate.get() + Math.min(delta, 50) * .012 * (.4 + .6 * progress.get()))
  })
  return <section id="contact" className="closing" ref={ref} aria-labelledby="contact-title">
    <span id="apply" className="anchor-alias" aria-hidden="true" />
    <div className="closing-stage">
      {!reduced && <motion.div className="closing-orbit" aria-hidden="true" style={{ rotate }}>
        {positions.map((_, index) => <ClosingTile key={index} index={index} progress={progress} />)}
      </motion.div>}
      <div className="closing-copy">
        <h2 id="contact-title">¿Qué quieres lanzar?</h2>
        <a className="button" href={agency.contact}>Hablemos por WhatsApp</a>
      </div>
    </div>
  </section>
}

const servicePoses = [
  { x:.72, y:.52, width:.62, z:-90, rx:10, ry:-18 },
  { x:.71, y:.47, width:.95, z:-90, rx:6, ry:-10 },
  { x:.5, y:.62, width:.56, z:-72, rx:16, ry:-24 },
  { x:.5, y:.6, width:.42, z:-8, rx:22, ry:-10 },
]

function SceneCaption({ index, progress }: { index: number; progress: MotionValue<number> }) {
  const item = serviceScene[index]
  const opacity = useTransform(progress, (p) => index === 0 && p <= 0 || index === 3 && p >= 3 ? 1 : clamp(1 - Math.abs(p - index) * 2.2 + .35))
  const y = useTransform(progress, (p) => (p - index) * -40)
  return <motion.div className={`service-caption caption-${index}`} style={{ opacity, y }}>
    <span className="mono">{item.label}</span><p>{item.line}</p>
  </motion.div>
}

export function ServiceScene() {
  const ref = useRef<HTMLElement>(null)
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const progress = useTransform(scrollYProgress, (p) => p * 4 - .5)
  const pose = useTransform(progress, (p) => {
    const index = Math.max(0, Math.min(2, Math.floor(p)))
    const from = servicePoses[index]
    const to = servicePoses[index + 1]
    const t = ease(clamp((p - index - .6) / .4))
    return {
      x: mix(from.x, to.x, t), y: mix(from.y, to.y, t), width: mix(from.width, to.width, t),
      z: mix(from.z, to.z, t), rx: mix(from.rx, to.rx, t), ry: mix(from.ry, to.ry, t),
    }
  })
  const left = useTransform(pose, (p) => `calc(${p.x * 100}cqw + var(--service-shift))`)
  const top = useTransform(pose, (p) => `${p.y * 100}cqh`)
  const width = useTransform(pose, (p) => `min(${p.width * 100}cqh, 75cqw)`)
  const rotateZ = useTransform(pose, (p) => p.z)
  const rotateX = useTransform(pose, (p) => p.rx)
  const rotateY = useTransform(pose, (p) => p.ry)
  return <section id="security" className="service-scene" aria-label="Cómo trabajamos" ref={ref}>
    <div className="service-stage">
      {reduced ? <ul>{serviceScene.map((item) => <li key={item.label}>{item.line}</li>)}</ul> : <>
        <motion.div className="service-object" aria-hidden="true" style={{ left, top, width, rotateZ }}>
          <motion.div className="service-object-face" style={{ rotateX, rotateY }}>
            <span className="mono">{agency.name}</span>
            <div className="tile-icon"><PlatformIcon index={0} /></div>
          </motion.div>
        </motion.div>
        {serviceScene.map((item, index) => <SceneCaption key={item.label} index={index} progress={progress} />)}
      </>}
    </div>
  </section>
}
