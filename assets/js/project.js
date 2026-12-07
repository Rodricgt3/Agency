import { product, version, hostingCents, money, priceLabel } from './catalog.js';

export const storageKey = 'rc-projects-v1';
const makeId = () => globalThis.crypto?.randomUUID?.() ?? Date.now() + '-' + Math.random().toString(36).slice(2);
export function newProject(name = 'Proyecto 1') {
  return { id: makeId(), name, lines: [] };
}

const quantity = (value, item) => item?.quantity && Number.isSafeInteger(Number(value))
  ? Math.min(99, Math.max(1, Number(value))) : 1;

export function selection(id, projectId, count = 1) {
  const item = product(id);
  return {
    id, projectId, quantity: quantity(count, item), modality: item?.type ?? 'quote',
    options: {}, version, selectedAt: new Date().toISOString()
  };
}

export function restore(raw) {
  let value;
  try { value = JSON.parse(raw); } catch {}
  const seen = new Set();
  const projects = (Array.isArray(value?.projects) ? value.projects : []).flatMap(project => {
    if (!project || typeof project.id !== 'string' || seen.has(project.id)) return [];
    seen.add(project.id);
    const ids = new Set();
    const lines = (Array.isArray(project.lines) ? project.lines : []).flatMap(line => {
      if (!line || typeof line.id !== 'string' || ids.has(line.id)) return [];
      ids.add(line.id);
      return [{
        ...selection(line.id, project.id, line.quantity),
        version: typeof line.version === 'string' ? line.version : '',
        selectedAt: typeof line.selectedAt === 'string' ? line.selectedAt : new Date().toISOString()
      }];
    });
    return [{ id: project.id, name: String(project.name ?? 'Proyecto').slice(0, 60), lines }];
  });
  if (!projects.length) projects.push(newProject());
  return { projects, active: seen.has(value?.active) ? value.active : projects[0].id, migrated: value?.migrated === true };
}

export function addSelection(project, id, count = 1) {
  const item = product(id);
  if (!item?.active) return 'Este servicio ya no está disponible.';
  const other = project.lines.map(line => product(line.id)).find(p => p && p.id !== id &&
    ((item.group && p.group === item.group) || item.incompatible.includes(p.id) || p.incompatible.includes(id)));
  if (other) return `Ya seleccionaste ${other.name}. Retíralo desde Mi Proyecto para elegir otra opción.`;
  const previous = project.lines.find(line => line.id === id);
  if (previous) {
    if (!item.quantity) return `${item.name} ya está en este proyecto.`;
    previous.quantity = quantity(previous.quantity + count, item);
  } else project.lines.push(selection(id, project.id, count));
  return `${item.name} se añadió a Mi Proyecto.`;
}

export function replaceLiveCare(project, id) {
  if (!['care-pro', 'care-partner'].includes(id)) return;
  project.lines = project.lines.filter(line => product(line.id)?.group !== 'live-care' && line.id !== 'care-basic');
  addSelection(project, id);
}

const totalsTemplate = { initial: 0, monthly: 0, annual: 0, once: 0, firstMonth: 0, hourly: 0 };
export function estimate(lines) {
  const included = new Set(lines.flatMap(line => product(line.id)?.includes ?? []));
  const coverage = new Map();
  const conditional = new Set();
  for (const line of lines) {
    const item = product(line.id);
    for (const [id, count] of Object.entries(item?.coverage ?? {})) coverage.set(id, (coverage.get(id) ?? 0) + count);
    for (const id of item?.conditional ?? []) conditional.add(id);
  }
  const hasRent = lines.some(line => product(line.id)?.hosting);
  const totals = {...totalsTemplate};
  const base = {...totalsTemplate};
  const review = {...totalsTemplate};
  const rows = lines.map(line => {
    const item = product(line.id);
    const count = quantity(line.quantity, item);
    const coveredCount = included.has(line.id) || (hasRent && line.id === 'web-hosting') ? count : Math.min(count, coverage.get(line.id) ?? 0);
    const covered = coveredCount === count;
    const potential = conditional.has(line.id) && !covered;
    const amount = item?.active && !covered && !potential && item.cents !== null ? item.cents * (count - coveredCount) : null;
    const unavailable = !item?.active;
    const pending = !covered && (unavailable || potential || item.review || item.dependencies.length > 0);
    if (amount !== null) {
      for (const group of [totals, pending ? review : base]) {
        switch (item.type) {
          case 'monthly':
            group.firstMonth += amount;
            group.monthly += amount + (item.hosting ? hostingCents : 0);
            break;
          case 'annual':
            group.annual += amount;
            break;
          case 'hourly':
            group.hourly += amount;
            break;
          default:
            group.once += amount;
        }
        group.initial += amount;
      }
    }
    return { line, item, covered, coveredCount, potential, amount, count, unavailable,
      pending,
      outdated: line.version !== version && !unavailable };
  });
  return { rows, totals, base, review, hasRent };
}

export function quoteAmounts(quote) {
  const labels = [
    ['once','Pago único'], ['firstMonth','Primer mes'], ['monthly','Mensualidad posterior'],
    ['annual','Anualidades'], ['hourly','Soporte por hora'], ['initial','Total inicial']
  ];
  return labels.flatMap(([key, label]) => {
    if (!quote.totals[key]) return [];
    const amounts = [[label + ' base', quote.base[key]]];
    if (quote.review[key]) amounts.push(
      [label + ' · importe sujeto a revisión', quote.review[key]],
      [label + ' estimado con revisión', quote.totals[key]]
    );
    return amounts.filter(([,amount]) => amount > 0);
  });
}

export function linePrice(row) {
  const {item, covered, potential, count, amount, coveredCount} = row;
  if (covered) return 'Incluido · cargo adicional '+money(0);
  if (potential) return 'Inclusión pendiente de confirmar con el alcance.';
  if (amount === null) return 'Cotización pendiente';
  let text = priceLabel(item);
  if (count > 1) text += ' por unidad · '+money(amount)+' por la partida';
  if (coveredCount) text += ' · '+coveredCount+' incluida(s)';
  return text;
}

export function migrate(project, web, live) {
  const previous = [
    web?.plan && 'web-' + web.plan,
    ...(Array.isArray(web?.modules) ? web.modules.map(id => 'mod-' + id) : []),
    live?.plan && 'live-' + live.plan,
    live?.care && 'care-' + live.care,
    live?.operator && 'operator-' + live.operator,
    ...Object.keys(live?.items ?? {}).map(id => 'live-addon-' + id)
  ].filter(Boolean);
  for (const id of previous) {
    if (!product(id) || project.lines.some(line => line.id === id)) continue;
    const line = selection(id, project.id, live?.items?.[id.replace('live-addon-', '')]);
    line.version = 'anterior';
    project.lines.push(line);
  }
}
