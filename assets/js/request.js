import { divisions, money, priceLabel, version, whatsapp } from './catalog.js';
import { element } from './commerce.js';

const divisionFields = {
  web: ['Tipo de proyecto','Objetivo','Referencias','Dominio deseado','Funcionamiento requerido'],
  video: ['Plataforma','Duración final deseada','Duración del material original','Enlace al material','Referencias de edición','Fecha deseada'],
  live: ['Plataformas','Equipo','Problemas actuales','Tipo de transmisión','Fecha deseada'],
  private: ['Vehículo','Año','Ubicación','Perfil de Instagram','Referencias visuales','Objetivo']
};
const contact = [['Nombre','text',true],['Correo','email',true],['Medio de contacto preferido','select',true],['Empresa o nombre de creador','text',false]];

function field([label,type = 'text',required = false]) {
  const wrap = element('label',label);
  const input = type === 'select' ? element('select') : element('input','',{type,maxlength:300});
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
  for (const {division,fields} of details) {
    const group = element('fieldset');
    group.append(element('legend',divisions[division]),...fields.map(field => field.wrap));
    second.append(group);
  }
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
  const prepared = element('div');
  const privacy = element('p','Los datos de este formulario se mantienen en esta página hasta que los compartas. Si eliges WhatsApp, revisa el destinatario antes de enviar. Evita contraseñas, claves de transmisión y enlaces privados.');
  const pages = [first,second,third,prepared];
  let step = 0;
  const reference = 'RC-' + (globalThis.crypto?.randomUUID?.().slice(0,8) ?? Date.now().toString(36)).toUpperCase();
  const created = new Date();
  const fieldsText = fields => fields.filter(f => f.input.value.trim()).map(f => f.label + ': ' + f.input.value.trim());
  function writeSummary() {
    const requestLines = quote.rows.map(({item,count,covered,coveredCount,potential,pending}) =>
      `- ${item.name} × ${count} · ${covered ? 'incluido' : potential ? 'inclusión pendiente de confirmar' : priceLabel(item) + (coveredCount ? ' · '+coveredCount+' incluida(s)' : '')}${pending ? ' · pendiente de revisión' : ''}`);
    summary.value = [
      'Rodrigo Cuahonte Agency · '+reference,
      created.toLocaleString('es-MX',{timeZone:'America/Mexico_City'}),
      'Proyecto: '+project.name, 'Catálogo: '+version,'',...requestLines,'',
      ...[['Pago único',quote.totals.once],['Primer mes',quote.totals.firstMonth],['Anualidades',quote.totals.annual],
        ['Soporte por hora',quote.totals.hourly],['Total inicial conocido',quote.totals.initial],
        ['Mensualidad posterior conocida',quote.totals.monthly]].filter(([,value]) => value).map(([title,value]) => title+': '+money(value)),
      'Alcance, disponibilidad y costos externos sujetos a confirmación.','',...fieldsText(contactFields),
      ...details.flatMap(({division,fields})=>['',divisions[division],...fieldsText(fields)])
    ].join('\n');
  }
  function show() {
    pages.forEach((section,index) => {
      section.hidden = index !== step;
      section.querySelectorAll('input,select').forEach(input => input.disabled = section.hidden);
    });
    heading.textContent = ['Datos de contacto','Información del proyecto','Resumen y consentimiento','Solicitud preparada'][step];
    back.hidden = step === 0;
    next.hidden = step >= 2;
    heading.focus();
  }
  next.onclick = () => {
    if (!form.reportValidity()) return;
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
      output, copy, download, element('a','Abrir WhatsApp',{href:message.href,target:'_blank',rel:'noopener noreferrer'}),copyStatus
    );
    step = 3;
    show();
  };
  form.append(...pages,back,next);
  container.replaceChildren(heading,privacy,form);
  show();
}
