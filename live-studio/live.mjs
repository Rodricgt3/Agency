import { catalog } from './catalog.mjs';
import { normalizeState, estimate } from './quote.mjs';

const money = amount => new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 }).format(amount) + ' MXN';
const $ = selector => document.querySelector(selector);
const key = 'rc-live-selection-v1';
let state = normalizeState();
try { state = normalizeState(JSON.parse(sessionStorage.getItem(key))); } catch {}
const form = $('#live-request');
const node = (tag, text, props = {}) => Object.assign(document.createElement(tag), { textContent: text, ...props });
const link = id => node('a', 'Ver más', { href: '#servicio-' + id, ariaLabel: 'Ver más sobre ' + (catalog.services[id]?.name ?? id) });
const setNotice = text => { $('#quote-notice').textContent = text; };

function summary(quote) {
  return [
    'Paquete: ' + (quote.plan?.name ?? 'Configuración personalizada'),
    ...(quote.plan ? ['Incluye: ' + quote.plan.features.map(([name]) => name).join('; ')] : []),
    ...quote.lines.map(line => `${line.name} × ${line.quantity}: ${money(line.total)}${line.covered ? ` (${line.covered} incluido${line.covered > 1 ? 's' : ''}${line.conditional ? ', sujeto a alcance aprobado' : ''})` : ''}`),
    ...(state.care ? [catalog.care[state.care].name + ': ' + money(quote.monthly) + '/mes'] : []),
    ...(state.operator ? ['Operador: ' + (state.operator === 'special' ? 'Evento especial, por cotizar' : state.operator + ' h · ' + money(quote.operator))] : []),
    (quote.minimum ? 'Pago único estimado desde: ' : 'Pago único estimado: ') + money(quote.once),
    'Mensualidad opcional: ' + money(quote.monthly) + '/mes',
    'Pendiente: ' + quote.pending.join('; ')
  ].join('\n');
}

function render(message = '') {
  const quote = estimate(state);
  state = quote.state;
  $('#plan').value = state.plan;
  $('#operator').value = state.operator;
  const lines = $('#quote-lines');
  lines.replaceChildren();
  if (quote.plan) {
    lines.append(node('h4', quote.plan.name + ' · ' + (quote.minimum ? 'desde ' : '') + money(quote.plan.price)));
    const list = node('ul', '');
    for (const [name, id] of quote.plan.features) {
      const li = node('li', name + ' · Incluido' + (state.plan === 'irl' ? ' según alcance aprobado' : '') + ' ');
      li.append(link(id)); list.append(li);
    }
    lines.append(list);
  }
  if (!quote.lines.length) lines.append(node('p', 'Puedes añadir servicios desde PERSONALIZA TU LIVE.'));
  for (const line of quote.lines) {
    const row = node('div', '', { className: 'quote-line' });
    row.append(node('strong', line.name), link(line.id), node('span', money(line.price) + (line.id === 'soporte' ? ' por hora' : ' por unidad')));
    row.append(node('span', line.covered ? `${line.covered} incluido${line.covered > 1 ? 's' : ''} sin cargo adicional${line.conditional ? ' sujeto a alcance aprobado' : ''}; subtotal: ${money(line.total)}` : 'Subtotal: ' + money(line.total)));
    if (catalog.services[line.id].quantity) {
      const label = node('label', line.id === 'soporte' ? 'Horas de soporte' : 'Cantidad');
      const input = node('input', '', { type: 'number', min: '1', max: '40', step: '1', value: String(line.quantity) });
      input.addEventListener('change', () => { state.items[line.id] = Number(input.value); render('Cantidad actualizada.'); });
      label.append(input); row.append(label);
    } else row.append(node('span', 'Cantidad: ' + line.quantity));
    const remove = node('button', 'Quitar', { type: 'button', ariaLabel: 'Quitar ' + line.name });
    remove.addEventListener('click', () => { delete state.items[line.id]; render(line.name + ' retirado.'); document.querySelector(`[data-add="${line.id}"]`).focus(); });
    row.append(remove); lines.append(row);
  }
  if (state.care) {
    const row = node('div', '', { className: 'quote-line' });
    row.append(node('strong', catalog.care[state.care].name + ' · ' + money(quote.monthly) + '/mes'));
    const remove = node('button', 'Quitar soporte mensual', { type: 'button' });
    remove.addEventListener('click', () => { state.care = ''; render('Soporte mensual retirado.'); document.querySelector('[data-care]').focus(); });
    row.append(remove); lines.append(row);
  }
  if (state.operator) lines.append(node('p', 'Operador: ' + (state.operator === 'special' ? 'Evento especial · por cotizar' : state.operator + ' h · ' + money(quote.operator)) + '. Disponibilidad pendiente.'));
  $('#quote-total').replaceChildren(node('p', quote.minimum ? 'Pago único · estimado desde' : 'Pago único · estimado'), node('strong', money(quote.once)), node('p', 'Soporte opcional: ' + money(quote.monthly) + '/mes'));
  $('#pending').replaceChildren(...quote.pending.map(text => node('li', text)));
  $('#comparison').textContent = quote.comparisons.map(p => `Tu configuración suma ${money(p.requested)}. ${p.name} cuesta ${money(p.price)} e incluye estos servicios. Puedes comparar el alcance y elegirlo; tu selección no cambia automáticamente.`).join(' ');
  for (const button of document.querySelectorAll('[data-add]')) {
    const id = button.dataset.add;
    const included = quote.plan?.included.includes(id) || (state.plan === 'pro' && id === 'estatica');
    const conditional = quote.plan?.conditional?.includes(id);
    const designCovered = state.items.pantallas && ['inicio', 'animada'].includes(id);
    button.disabled = Boolean(included || conditional || designCovered);
    button.textContent = included ? 'Incluido en tu paquete' : conditional ? 'Sujeto al alcance IRL' : designCovered ? 'Incluido en paquete animado' : state.items[id] ? 'Quitar de mi cotización' : 'Añadir a mi cotización';
    button.setAttribute('aria-pressed', String(Boolean(state.items[id])));
  }
  for (const button of document.querySelectorAll('[data-plan]')) button.setAttribute('aria-pressed', String(button.dataset.plan === state.plan));
  for (const button of document.querySelectorAll('[data-care]')) button.setAttribute('aria-pressed', String(button.dataset.care === state.care));
  $('#continue').disabled = !quote.hasSelection;
  $('#download-request').disabled = !quote.hasSelection;
  $('#request-summary').textContent = summary(quote);
  $('#quote-shortcut').hidden = !quote.hasSelection;
  $('#quote-shortcut-total').textContent = (quote.minimum ? 'Desde ' : '') + money(quote.once) + (quote.monthly ? ' + ' + money(quote.monthly) + '/mes' : '');
  setNotice(message);
  try { sessionStorage.setItem(key, JSON.stringify(state)); }
  catch { setNotice(message + ' Tu navegador no permite guardar la selección entre recargas.'); }
}

for (const button of document.querySelectorAll('[data-add]')) button.addEventListener('click', () => {
  const id = button.dataset.add;
  if (state.items[id]) delete state.items[id]; else state.items[id] = 1;
  render('Selección actualizada.');
});
for (const button of document.querySelectorAll('[data-plan]')) button.addEventListener('click', () => {
  state.plan = button.dataset.plan; render('Paquete actualizado. Los conceptos incluidos no generan cargos adicionales.'); $('#cotizador').scrollIntoView(); $('#plan').focus({ preventScroll: true });
});
for (const button of document.querySelectorAll('[data-care]')) button.addEventListener('click', () => {
  state.care = state.care === button.dataset.care ? '' : button.dataset.care;
  render('Soporte mensual actualizado. No se ha activado ninguna suscripción.');
});
$('#plan').addEventListener('change', event => { state.plan = event.target.value; render('Modalidad actualizada.'); });
$('#operator').addEventListener('change', event => { state.operator = event.target.value; render('Operador actualizado. Disponibilidad pendiente.'); });
function focusForm() { $('#solicitud').scrollIntoView(); form.elements.nombre.focus({ preventScroll: true }); }
$('#continue').addEventListener('click', focusForm);
$('#operator-request').addEventListener('click', event => {
  if (!state.operator) { event.preventDefault(); $('#operator').focus(); setNotice('Elige una duración para solicitar disponibilidad.'); return; }
  event.preventDefault(); focusForm();
});

function openExplanation() {
  const id = decodeURIComponent(location.hash.slice(1));
  const target = document.getElementById(id);
  if (target?.matches('details')) target.open = true;
}
window.addEventListener('hashchange', openExplanation);
openExplanation();
for (const name of ['plataformas', 'equipo']) {
  const inputs = [...form.querySelectorAll(`input[name="${name}"]`)];
  const validate = () => inputs[0].setCustomValidity(inputs.some(input => input.checked) ? '' : 'Selecciona al menos una opción.');
  for (const input of inputs) input.addEventListener('change', validate);
  validate();
}
form.elements.fecha.min = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Mexico_City' });
form.elements.perfil.addEventListener('input', () => form.elements.perfil.setCustomValidity(''));
form.addEventListener('submit', event => {
  event.preventDefault();
  const quote = estimate(state);
  if (!quote.hasSelection) { setNotice('Elige un paquete, complemento, soporte u operador.'); $('#cotizador').scrollIntoView(); return; }
  const data = new FormData(form);
  const profile = new URL(String(data.get('perfil')));
  const domains = ['instagram.com', 'tiktok.com', 'youtube.com', 'youtu.be', 'kick.com', 'twitch.tv'];
  if (!['https:', 'http:'].includes(profile.protocol) || profile.username || profile.password || !domains.some(host => profile.hostname === host || profile.hostname.endsWith('.' + host))) {
    form.elements.perfil.setCustomValidity('Usa un enlace de Instagram, TikTok, YouTube, Kick o Twitch.'); form.elements.perfil.reportValidity(); return;
  }
  const applicant = Object.fromEntries([...data.entries()].filter(([name]) => !['plataformas', 'equipo'].includes(name)));
  const request = { id: crypto.randomUUID(), fecha: new Date().toISOString(), estado: 'pendiente', entrega: 'borrador pendiente de compartir; sin recepción confirmada', tipoServicio: 'LIVE STUDIO', solicitante: applicant, plataformas: data.getAll('plataformas'), equipo: data.getAll('equipo'), seleccion: quote.state, cotizacion: quote, resumen: summary(quote), consentimiento: { aceptado: true, version: catalog.version } };
  const url = URL.createObjectURL(new Blob([JSON.stringify(request, null, 2)], { type: 'application/json;charset=utf-8' }));
  const a = node('a', '', { href: url, download: 'solicitud-live-studio-' + request.id + '.json' });
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  $('#request-status').textContent = 'Archivo preparado para descargar. Adjunta este archivo en WhatsApp y envía el mensaje para entregar tu solicitud. Todavía no se ha confirmado recepción ni reserva.';
});
for (const element of document.querySelectorAll('[data-plan],[data-care],#plan,#operator')) element.disabled = false;
render();
