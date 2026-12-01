import { catalog } from './catalog.mjs';

/** Accepts identifiers and quantities only. All amounts come from the catalog. */
export function normalizeState(input = {}) {
  const state = input && typeof input === 'object' ? input : {};
  const items = {};
  for (const [id, value] of Object.entries(state.items && typeof state.items === 'object' ? state.items : {})) {
    if (!Object.hasOwn(catalog.services, id)) continue;
    const amount = Number(value);
    if (!Number.isFinite(amount) || amount < 1) continue;
    items[id] = catalog.services[id].quantity ? Math.min(40, Math.floor(amount)) : 1;
  }
  return {
    plan: Object.hasOwn(catalog.plans, state.plan) ? state.plan : 'custom',
    items,
    care: Object.hasOwn(catalog.care, state.care) ? state.care : '',
    operator: Object.hasOwn(catalog.operator, state.operator) || state.operator === 'special' ? state.operator : ''
  };
}

export function estimate(input) {
  const state = normalizeState(input);
  const plan = catalog.plans[state.plan] ?? null;
  const included = new Set(plan?.included ?? []);
  // Pro's personalized basic screen covers one static composition.
  const coverage = { ...(state.plan === 'pro' ? { estatica: 1 } : {}), ...(state.items.pantallas ? { inicio: 1, animada: 2 } : {}) };
  const conditional = new Set(plan?.conditional ?? []);
  const lines = Object.entries(state.items).map(([id, quantity]) => {
    const service = catalog.services[id];
    const covered = included.has(id) || conditional.has(id) ? quantity : Math.min(quantity, coverage[id] ?? 0);
    return { id, name: service.name, price: service.price, quantity, covered, total: (quantity - covered) * service.price, conditional: conditional.has(id) };
  });
  const operator = catalog.operator[state.operator] ?? 0;
  const once = (plan?.price ?? 0) + lines.reduce((sum, line) => sum + line.total, 0) + operator;
  const monthly = catalog.care[state.care]?.price ?? 0;
  const pending = ['Compatibilidad, permisos y alcance final', 'Licencias externas y desarrollos especiales, si aplican'];
  if (state.plan === 'irl') pending.push('LIVE IRL: alcance, conectividad y complementos incluidos sujetos a aprobación; precio desde $3,499 MXN');
  if (state.operator) pending.push('Fecha y disponibilidad del operador' + (state.operator === 'special' ? '; evento especial por cotizar' : ''));
  if (state.care) pending.push('Horario y fecha de inicio del soporte mensual; sin activación automática');
  const comparisons = [];
  if (state.plan === 'custom' && lines.length) {
    const requested = lines.reduce((sum, line) => sum + line.total, 0);
    for (const [id, candidate] of Object.entries(catalog.plans)) {
      if (id === 'irl' || requested < candidate.price) continue;
      const covered = new Set([...candidate.included, ...(id === 'pro' ? ['estatica'] : [])]);
      if (lines.every(line => covered.has(line.id) && line.quantity === 1)) comparisons.push({ id, name: candidate.name, price: candidate.price, requested });
    }
  }
  return { version: catalog.version, state, plan, lines, once, monthly, operator, pending, comparisons, hasSelection: Boolean(plan || lines.length || state.care || state.operator), minimum: state.plan === 'irl' || state.operator === 'special' };
}
