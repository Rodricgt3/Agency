import { divisions, hostingCents, money, priceLabel, product, products, version } from './catalog.js';
import { addSelection, estimate, linePrice, migrate, newProject, quoteAmounts, replaceLiveCare, restore, storageKey } from './project.js';
import { mountRequest } from './request.js';
import { quoteIntent } from './intent.js';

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

export function totalsView(quote) {
  const panel = element('section','',{class:'project-summary','aria-label':'Desglose de precios'});
  const list = element('dl','',{class:'project-totals'});
  for (const [label, value] of quoteAmounts(quote)) {
    if (label.startsWith('Total inicial')) continue;
    const entry = element('div','',{class:label.includes('revisión') ? 'project-total-review' : ''});
    entry.append(element('dt',label),element('dd',money(value)));
    list.append(entry);
  }
  const initial = element('div','',{class:'project-summary-main'});
  initial.append(element('span','Total inicial estimado'),element('strong',quote.totals.initial ? money(quote.totals.initial) : 'Por cotizar'));
  if (quote.review.initial) initial.append(element('p',money(quote.base.initial)+' base · '+money(quote.review.initial)+' sujetos a revisión'));
  if (quote.rows.some(row => row.pending && row.amount === null)) {
    initial.append(element('p','Las partidas por cotizar se confirman en la propuesta.'));
  }
  panel.append(element('h2','Tu cotización'),initial,list);
  return panel;
}

const cart = document.querySelector('[data-project-cart]');
const request = document.querySelector('[data-project-request]');
function drawCart() {
  const project = active();
  const quote = estimate(project.lines);
  cart.replaceChildren(element('h1','Mi proyecto'),element('p',project.name,{class:'project-subtitle'}));
  const projects = element('select','',{'aria-label':'Proyecto activo'});
  for (const p of state.projects) projects.append(element('option',p.name,{value:p.id}));
  projects.value = state.active;
  projects.onchange = () => { state.active = projects.value; save(); render(); cart.querySelector('.project-management summary').focus(); };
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
    cart.querySelector('.project-management summary').focus();
  };
  const management = element('details','',{class:'project-management'});
  management.append(element('summary','Gestionar proyectos · '+project.name),projects,projectForm);
  if (!quote.rows.length) {
    const empty = element('section','',{class:'project-empty'});
    const explore = link('Explorar servicios',new URL('#opciones',root).href);
    explore.className = 'flow-primary';
    empty.append(element('h2','Tu proyecto está vacío'),element('p','Elige servicios para ver aquí tu cotización.'),explore);
    cart.append(empty,management);
    return;
  }
  const list = element('ul','',{class:'project-lines'});
  for (const row of quote.rows) {
    const {line,item,count,unavailable} = row;
    const li = element('li');
    const description = element('div','',{class:'project-line-info'});
    const controls = element('div','',{class:'project-line-controls'});
    if (item?.division) description.append(element('span',divisions[item.division],{class:'project-kicker'}));
    description.append(element('strong',item?.name ?? 'Servicio descontinuado',{tabindex:'-1'}));
    if (item?.hosting) {
      description.append(element('p','Primer mes: '+money(item.cents)),
        element('p','Después: '+money(item.cents+hostingCents)+' al mes con alojamiento.'));
    } else {
      description.append(element('p',unavailable ? item?.description ?? 'Retira esta partida para continuar.' : linePrice(row)));
    }
    if (line.id === 'care-pro') controls.append(action('Cambiar a Live Partner',() => {
      replaceLiveCare(project,'care-partner');
      save(); render();
      cart.querySelector('.project-lines strong')?.focus();
      announce('Live Partner sustituye a Live Care Pro.');
    }));
    if (item?.dependencies.length) description.append(element('p',item.dependencies.join('. ')));
    if (item?.active) description.append(link('Ver qué incluye',url(item)));
    if (line.id === 'care-basic') controls.append(action('Añadir Live Care Pro',() => add('care-pro')));
    if (item?.quantity) {
      const field = element('input','',{type:'number',min:1,max:99,value:count,'aria-label':'Cantidad de '+item.name});
      field.addEventListener('change',() => {
        if (!field.checkValidity() || !field.value) { field.value = count; return; }
        line.quantity = Number(field.value);
        save();
        render();
        Array.from(cart.querySelectorAll('input')).find(input => input.getAttribute('aria-label') === 'Cantidad de '+item.name)?.focus();
      });
      const label = element('label','Cantidad');
      label.append(field);
      controls.append(label);
    }
    controls.append(action('Quitar',() => {
      project.lines = project.lines.filter(value => value !== line);
      save(); render(); (cart.querySelector('.project-lines button') ?? cart.querySelector('a'))?.focus();
    }));
    li.append(description,controls);
    list.append(li);
  }
  const grid = element('div','',{class:'project-layout'});
  const selection = element('section','',{class:'project-selection','aria-label':'Servicios elegidos'});
  selection.append(element('h2','Servicios elegidos'),list);
  const sidebar = element('aside','',{class:'project-sidebar'});
  sidebar.append(totalsView(quote));
  grid.append(selection,sidebar);
  cart.append(grid);
  if (quote.rows.some(row => row.outdated)) {
    sidebar.append(element('p','El catálogo cambió desde que guardaste partidas. Revisa los precios actuales antes de continuar.'));
    sidebar.append(action('Confirmar que revisé los precios',() => {
      for (const row of quote.rows) if (row.outdated) row.line.version = version;
      save(); render(); cart.querySelector('#continuar-solicitud')?.focus();
    }));
  } else if (quote.rows.some(row => row.item?.active && !row.covered) && !quote.rows.some(row => row.unavailable)) {
    const next = action('Continuar con mi solicitud',() => {
      cart.hidden = true;
      request.hidden = false;
      if (request.childElementCount) {
        request.querySelector('h1')?.focus();
        return;
      }
      mountRequest(request, project, quote, () => {
        request.hidden = true;
        cart.hidden = false;
        next.focus();
      });
    });
    next.id = 'continuar-solicitud';
    next.className = 'flow-primary';
    sidebar.append(next);
  }
  cart.append(management);
}

function render() {
  const count = active().lines.length;
  for (const anchor of document.querySelectorAll('[data-project-link]')) {
    anchor.href = projectUrl.href;
    anchor.textContent = `Mi Proyecto (${count})`;
  }
  if (cart) {
    cart.hidden = false;
    request.hidden = true;
    request.replaceChildren();
    drawCart();
  }
}

function hydratePrices() {
  for (const node of document.querySelectorAll('[data-price]')) {
    const item = product(node.dataset.price);
    if (item) node.textContent = priceLabel(item);
  }
}
hydratePrices();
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
    hydratePrices();
    render();
  });
  observer.observe(landing,{childList:true,subtree:true});
}

const intentPanel = document.querySelector('[data-quote-intent]');
if (intentPanel) {
  const intent = quoteIntent(new URLSearchParams(location.search));
  const heading = document.querySelector('#contenido h1');
  if (intent) {
    heading.textContent = intent.name;
    intentPanel.replaceChildren(
      element('p',intent.description),
      element('p',priceLabel(intent)),
      action('Añadir y revisar mi solicitud',() => {
        add(intent.id);
        if (active().lines.some(line => line.id === intent.id)) location.assign(projectUrl.href);
      })
    );
    intentPanel.querySelector('button').className = 'flow-primary';
  } else {
    const picker = element('select','',{'aria-label':'Servicio web'});
    const categories = ['Renta','Desarrollo y compra','Adquisición','Mantenimiento','Alojamiento','Web Mods'];
    picker.append(element('option','Selecciona un servicio',{value:''}));
    for (const category of categories) {
      const group = element('optgroup','',{label:category});
      for (const item of products.filter(p=>p.active && p.division === 'web' && p.category === category)) {
        group.append(element('option',item.name,{value:item.id}));
      }
      picker.append(group);
    }
    const submit = action('Añadir y revisar mi solicitud',()=>{
      if (!picker.reportValidity()) return;
      add(picker.value);
      if (active().lines.some(line=>line.id===picker.value)) location.assign(projectUrl.href);
    });
    submit.className = 'flow-primary';
    picker.required = true;
    intentPanel.replaceChildren(element('p','Elige el servicio que quieres cotizar.'),picker,submit);
  }
}
