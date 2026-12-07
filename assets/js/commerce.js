import { divisions, hostingCents, money, priceLabel, product, products, version } from './catalog.js';
import { addSelection, estimate, migrate, newProject, restore, storageKey } from './project.js';
import { mountRequest } from './request.js';

const root = new URL('../../', import.meta.url);
const projectUrl = new URL('mi-proyecto/', root);
const url = item => new URL(item.route, root).href;
const get = (key, storage = 'localStorage') => {
  try { return window[storage].getItem(key); } catch { return null; }
};
const readOld = key => { try { return JSON.parse(get(key, 'sessionStorage')); } catch { return null; } };
let state = restore(get(storageKey));
const active = () => state.projects.find(project => project.id === state.active);
const save = () => {
  try { localStorage.setItem(storageKey, JSON.stringify(state)); return true; }
  catch { return false; }
};
if (!state.migrated) {
  migrate(active(), readOld('fomo-leasing-quote-v1'), readOld('rc-live-selection-v1'));
  state.migrated = true;
  save();
}

export function element(tag, label = '', attrs = {}) {
  const node = document.createElement(tag);
  node.textContent = label;
  for (const [key,value] of Object.entries(attrs)) node.setAttribute(key,value);
  return node;
}
const action = (label, run) => {
  const button = element('button',label,{type:'button'});
  button.addEventListener('click',run);
  return button;
};
const link = (label, href) => element('a',label,{href});
const status = element('p','',{class:'project-status',role:'status','aria-live':'polite'});
document.body.append(status);
let statusTimer;
function announce(message) {
  clearTimeout(statusTimer);
  status.textContent = message;
  statusTimer = setTimeout(() => { status.textContent = ''; }, 6000);
}

function add(id) {
  state = restore(get(storageKey) ?? JSON.stringify(state));
  const message = addSelection(active(), id);
  const saved = save();
  render();
  announce(message + (saved ? '' : ' El navegador no pudo conservar la selección al salir.'));
}
document.addEventListener('click', event => {
  const button = event.target.closest('[data-project-add]');
  if (button) {
    event.preventDefault();
    add(button.dataset.projectAdd);
  }
});

function totalsView(quote) {
  const list = element('dl','',{class:'project-totals'});
  for (const [label, value] of [
    ['Pago único',quote.totals.once],['Primer mes',quote.totals.firstMonth],
    ['Anualidades',quote.totals.annual],['Soporte por hora',quote.totals.hourly],
    ['Total inicial conocido',quote.totals.initial],['Mensualidad posterior conocida',quote.totals.monthly]
  ]) {
    if (value || label.startsWith('Total')) list.append(element('dt',label),element('dd',value ? money(value) : 'Sin importes conocidos'));
  }
  return list;
}

const cart = document.querySelector('[data-project-cart]');
const request = document.querySelector('[data-project-request]');
function drawCart() {
  const project = active();
  const quote = estimate(project.lines);
  cart.replaceChildren();
  const projects = element('select','',{'aria-label':'Proyecto activo'});
  for (const p of state.projects) projects.append(element('option',p.name,{value:p.id}));
  projects.value = state.active;
  projects.onchange = () => { state.active = projects.value; save(); render(); cart.querySelector('select').focus(); };
  const name = element('input','',{maxlength:60,placeholder:'Nombre para un nuevo proyecto','aria-label':'Nombre para un nuevo proyecto'});
  const projectForm = element('form','',{class:'project-switch'});
  const create = element('button','Crear proyecto',{type:'submit'});
  projectForm.append(name, create);
  projectForm.onsubmit = event => {
    event.preventDefault();
    const project = newProject(name.value.trim() || 'Proyecto ' + (state.projects.length + 1));
    state.projects.push(project);
    state.active = project.id;
    save();
    render();
    cart.querySelector('select').focus();
  };
  cart.append(projects,projectForm);
  if (!quote.rows.length) {
    cart.append(element('p','Tu proyecto está vacío.'));
    for (const [path, division] of Object.entries({'web-leasing/':'web','edicion-de-video/':'video','live-studio/':'live','private-clients/':'private'})) {
      cart.append(link(divisions[division],new URL(path,root).href),document.createTextNode(' · '));
    }
    return;
  }
  const list = element('ul','',{class:'project-lines'});
  for (const row of quote.rows) {
    const {line,item,covered,count,unavailable} = row;
    const li = element('li');
    li.append(element('strong',item?.name ?? 'Servicio descontinuado'));
    li.append(element('p',unavailable ? item?.description ?? 'Retira esta partida para continuar.' :
      covered ? 'Incluido en otra partida de este proyecto.' :
      row.potential ? 'Inclusión pendiente de confirmar con el alcance.' :
      priceLabel(item) + (row.coveredCount ? ' · '+row.coveredCount+' incluida(s)' : '') + (row.pending ? ' · sujeto a revisión' : '')));
    if (item?.dependencies.length) li.append(element('p',item.dependencies.join('. ')));
    if (item?.active) li.append(link('Ver qué incluye',url(item)),document.createTextNode(' '));
    if (line.id === 'care-basic') li.append(action('Añadir Live Care Pro',() => add('care-pro')));
    if (item?.quantity) {
      const field = element('input','',{type:'number',min:1,max:99,value:count,'aria-label':'Cantidad de '+item.name});
      field.addEventListener('change',() => {
        if (!field.checkValidity() || !field.value) { field.value = count; return; }
        line.quantity = Number(field.value);
        save();
        render();
        Array.from(cart.querySelectorAll('input')).find(input => input.getAttribute('aria-label') === 'Cantidad de '+item.name)?.focus();
      });
      li.append(field);
    }
    li.append(action('Quitar',() => {
      project.lines = project.lines.filter(value => value !== line);
      save(); render(); cart.querySelector('select').focus();
    }));
    list.append(li);
  }
  cart.append(list,totalsView(quote));
  if (quote.hasRent) cart.append(element('p','Alojamiento básico incluido el primer mes. Después '+money(hostingCents)+' al mes por sitio, ya reflejado arriba.'));
  if (quote.rows.some(row => row.pending)) cart.append(element('p','Las partidas sujetas a revisión, las licencias y otros costos pendientes se confirman en la propuesta.'));
  if (quote.rows.some(row => row.outdated)) {
    cart.append(element('p','El catálogo cambió desde que guardaste partidas. Revisa los precios actuales antes de continuar.'));
    cart.append(action('Confirmar que revisé los precios',() => {
      for (const row of quote.rows) if (row.outdated) row.line.version = version;
      save(); render(); cart.querySelector('#continuar-solicitud')?.focus();
    }));
  } else if (quote.rows.some(row => row.item?.active && !row.covered) && !quote.rows.some(row => row.unavailable)) {
    const next = action('Continuar con mi solicitud',() => {
      request.hidden = false;
      mountRequest(request, project, quote);
      request.querySelector('h2')?.focus();
    });
    next.id = 'continuar-solicitud';
    cart.append(next);
  }
}

function render() {
  const count = active().lines.length;
  for (const anchor of document.querySelectorAll('[data-project-link]')) {
    anchor.href = projectUrl.href;
    anchor.textContent = `Mi Proyecto (${count})`;
  }
  if (cart) {
    request.hidden = true;
    request.replaceChildren();
    drawCart();
  }
}

for (const node of document.querySelectorAll('[data-price]')) {
  const item = product(node.dataset.price);
  if (item) node.textContent = priceLabel(item);
}
for (const node of document.querySelectorAll("[data-first-month]")) {
  const item = product(node.dataset.firstMonth);
  if (item) node.textContent = money(item.cents);
}
for (const node of document.querySelectorAll('[data-hosting-total]')) {
  const item = product(node.dataset.hostingTotal);
  if (item) node.textContent = money(item.cents + hostingCents);
}
for (const select of document.querySelectorAll('[data-service-picker]')) {
  const filter = select.dataset.servicePicker;
  for (const p of products.filter(item => item.active && item.category === filter)) select.append(element('option',p.name+' · '+priceLabel(p),{value:p.id}));
  select.closest('.card, section').querySelector('button').onclick = () => { if (select.value) add(select.value); };
}
for (const anchor of document.querySelectorAll('[data-project-link]')) anchor.href = projectUrl.href;
addEventListener('storage', event => {
  if (event.key !== storageKey) return;
  state = restore(event.newValue);
  render();
});
render();

// The landing page renders its navigation after the shared module loads.
const landing = document.querySelector('#root');
if (landing) {
  const observer = new MutationObserver(() => {
    const anchor = landing.querySelector('[data-project-link]');
    if (!anchor) return;
    observer.disconnect();
    render();
  });
  observer.observe(landing,{childList:true,subtree:true});
}
