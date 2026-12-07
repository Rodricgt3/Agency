import { cloudResources, product } from './catalog.js';

const normalize = value => (value ?? '').normalize('NFD').replace(/\p{Diacritic}/gu, '').trim().toLowerCase();
const aliases = {
  adquisicion: 'web-buyout', adquirir: 'web-buyout', compra: 'web-buyout', buyout: 'web-buyout',
};
export function quoteIntent(params) {
  const type = normalize(params.get('tipo'));
  const resource = normalize(params.get('recurso'));
  if (type === 'cloud') {
    const entry = Object.entries(cloudResources).find(([key,name]) => resource === key || resource === normalize(name));
    return entry ? product('cloud-' + entry[0]) : null;
  }
  if (type === 'leasing' || type === 'renta') {
    const plan = normalize(params.get('plan') ?? params.get('recurso'));
    if (['start','presence','business','custom'].includes(plan)) return product('web-'+plan);
    return null;
  }
  if (type === 'mantenimiento' || type === 'maintenance') {
    const plans = new Map([['basico','basic'],['basic','basic'],['estandar','standard'],['standard','standard'],['pro','pro']]);
    const plan = plans.get(resource);
    return plan ? product('maintenance-'+plan) : resource ? null : product('maintenance-basic');
  }
  return product(Object.hasOwn(aliases,type) ? aliases[type] : '');
}
