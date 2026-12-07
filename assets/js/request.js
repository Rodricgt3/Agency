import { divisions, money, version, whatsapp } from './catalog.js';
import { element } from './commerce.js';
import { linePrice, quoteAmounts } from './project.js';

const divisionFields = {
  web: ['Tipo de proyecto','Objetivo','Referencias','Dominio deseado','Funcionamiento requerido'],
  video: ['Plataforma','Duración final deseada','Duración del material original','Enlace al material','Referencias de edición','Fecha deseada'],
  live: ['Plataformas','Equipo','Problemas actuales','Tipo de transmisión','Fecha deseada'],
  private: ['Vehículo','Año','Ubicación','Perfil de Instagram','Referencias visuales','Objetivo']
};
const contact = [['Nombre','text',true],['Medio de respuesta','select',true],['Describe brevemente lo que necesitas','textarea',true]];

function field([label,type = 'text',required = false]) {
  const wrap = element('label',label);
  const input = type === 'select' ? element('select') : type === 'textarea'
    ? element('textarea','',{rows:3,maxlength:300}) : element('input','',{type,maxlength:300});
  if (type === 'select') {
    for (const value of ['','Correo','WhatsApp']) input.append(element('option',value || 'Selecciona una opción',{value}));
  }
  input.required = required;
  wrap.append(input);
  return {label,wrap,input};
}
const button = label => element('button',label,{type:'button'});
export function mountRequest(container, project, quote) {
  const heading = element('h2','Datos de contacto',{tabindex:'-1'});
  const form = element('form');
  form.method = 'post';
  const details = [...new Set(quote.rows.flatMap(row => row.item?.active ? [row.item.division] : []))].map(division => ({
    division,
    fields: divisionFields[division].map(label => field([label, label === 'Fecha deseada' ? 'date' : label === 'Enlace al material' ? 'url' : 'text']))
  }));
  const contactFields = contact.map(field);
  const first = element('fieldset');
  first.append(element('legend','Contacto'),...contactFields.map(field => field.wrap));
  const second = element('div');
  const response = field(['Correo para responder','email']);
  second.append(response.wrap);
  const optional = element('details');
  optional.append(element('summary','Añadir referencias opcionales'));
  for (const {division,fields} of details) {
    const group = element('fieldset');
    const references = fields.filter(field => /referencias|enlace|instagram/i.test(field.label));
    group.append(element('legend',divisions[division]),...fields.filter(field => !references.includes(field)).map(field => field.wrap));
    if (references.length) {
      const related = element('fieldset');
      related.append(element('legend',divisions[division]),...references.map(field => field.wrap));
      optional.append(related);
    }
    second.append(group);
  }
  second.append(optional);
  const third = element('fieldset');
  const summary = element('textarea','',{'aria-label':'Resumen de solicitud',readonly:'',rows:10});
  const check = element('input','',{type:'checkbox'});
  const checkLabel = element('label');
  checkLabel.append(check,document.createTextNode(' Acepto compartir estos datos con Rodrigo Cuahonte Agency para que revise mi solicitud y me contacte.'));
  check.required = true;
  const prepare = element('button','Preparar solicitud',{type:'submit'});
  third.append(element('legend','Revisión y consentimiento'),summary,checkLabel,prepare);
  const back = button('Regresar');
  const next = button('Continuar');
  next.className = 'flow-primary';
  prepare.className = 'flow-primary';
  const prepared = element('div');
  const privacy = element('p','Los datos de este formulario se mantienen en esta página hasta que los compartas. Si eliges WhatsApp, revisa el destinatario antes de enviar. Evita contraseñas, claves de transmisión y enlaces privados.');
  const pages = [first,second,third,prepared];
  let step = 0;
  const reference = 'RC-' + (globalThis.crypto?.randomUUID?.().slice(0,8) ?? Date.now().toString(36)).toUpperCase();
  const created = new Date();
  const fieldsText = fields => fields.filter(f => f.input.value.trim()).map(f => f.label + ': ' + f.input.value.trim());
  function writeSummary() {
    const requestLines = quote.rows.map(row => '- '+row.item.name+' × '+row.count+' · '+linePrice(row));
    summary.value = [
      'Rodrigo Cuahonte Agency · '+reference,
      created.toLocaleString('es-MX',{timeZone:'America/Mexico_City'}),
      'Proyecto: '+project.name, 'Catálogo: '+version,'',...requestLines,'',
      ...quoteAmounts(quote).map(([title,value]) => title+': '+money(value)),
      'Alcance, disponibilidad y costos externos sujetos a confirmación.','',...fieldsText([...contactFields,response]),
      ...details.flatMap(({division,fields})=>['',divisions[division],...fieldsText(fields)])
    ].join('\n');
  }
  function show() {
    pages.forEach((section,index) => {
      section.hidden = index !== step;
      section.querySelectorAll('input,select,textarea').forEach(input => input.disabled = section.hidden);
    });
    heading.textContent = ['Datos de contacto','Información del proyecto','Resumen y consentimiento','Solicitud preparada'][step];
    back.hidden = step === 0;
    next.hidden = step >= 2;
    heading.focus();
  }
  next.onclick = () => {
    if (!form.reportValidity()) return;
    if (step === 0) {
      const viaEmail = contactFields[1].input.value === 'Correo';
      const type = viaEmail ? 'email' : 'tel';
      if (response.input.type !== type) response.input.value = '';
      response.input.type = type;
      response.input.autocomplete = type;
      response.input.required = true;
      response.label = viaEmail ? 'Correo para responder' : 'Teléfono para responder';
      response.wrap.firstChild.textContent = response.label;
    }
    step++;
    if (step === 2) writeSummary();
    show();
  };
  back.onclick = () => { step--; if (step === 2) check.checked = false; show(); };
  form.onsubmit = event => {
    event.preventDefault();
    if (step < 2) { next.click(); return; }
    if (step !== 2 || !form.reportValidity()) return;
    const content = summary.value + '\n\nEstado: Solicitud preparada, pendiente de recepción.';
    const copy = button('Copiar resumen');
    const copyStatus = element('p','',{role:'status'});
    const output = element('textarea','',{'aria-label':'Solicitud preparada',readonly:'',rows:10});
    output.value = content;
    copy.onclick = async () => {
      try { await navigator.clipboard.writeText(content); copyStatus.textContent = 'Resumen copiado.'; }
      catch { output.select(); copyStatus.textContent = 'Selecciona y copia el resumen con tu teclado.'; }
    };
    const download = button('Descargar resumen');
    download.onclick = () => {
      const blob = URL.createObjectURL(new Blob([content],{type:'text/plain;charset=utf-8'}));
      const anchor = element('a','',{href:blob,download:reference+'.txt'});
      anchor.click();
      setTimeout(() => URL.revokeObjectURL(blob),1000);
    };
    const message = new URL(whatsapp);
    message.searchParams.set('text','Hola, quiero compartir mi solicitud '+reference+'.');
    prepared.replaceChildren(
      element('p','Pendiente de recepción. Copia o descarga el resumen, adjúntalo en WhatsApp y envíalo para que la agencia pueda revisarlo.'),
      output, copy, download, element('a','Abrir WhatsApp',{class:'flow-external',href:message.href,target:'_blank',rel:'noopener noreferrer'}),copyStatus
    );
    step = 3;
    show();
  };
  form.append(...pages,back,next);
  container.replaceChildren(heading,privacy,form);
  show();
}
