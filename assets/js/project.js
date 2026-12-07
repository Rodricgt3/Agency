import { product, version, hostingCents } from './catalog.js';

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
  const totals = { initial: 0, monthly: 0, annual: 0, once: 0, firstMonth: 0, hourly: 0 };
  const rows = lines.map(line => {
    const item = product(line.id);
    const count = quantity(line.quantity, item);
    const coveredCount = included.has(line.id) || (hasRent && line.id === 'web-hosting') ? count : Math.min(count, coverage.get(line.id) ?? 0);
    const covered = coveredCount === count;
    const potential = conditional.has(line.id) && !covered;
    const amount = item?.active && !covered && !potential && item.cents !== null ? item.cents * (count - coveredCount) : null;
    if (amount !== null) {
      switch (item.type) {
        case 'monthly':
          totals.firstMonth += amount;
          totals.monthly += amount + (item.hosting ? hostingCents : 0);
          break;
        case 'annual':
          totals.annual += amount;
          break;
        case 'hourly':
          totals.hourly += amount;
          break;
        default:
          totals.once += amount;
      }
      totals.initial += amount;
    }
    const unavailable = !item?.active;
    return { line, item, covered, coveredCount, potential, amount, count, unavailable,
      pending: !covered && (unavailable || potential || item.review || item.dependencies.length > 0),
      outdated: line.version !== version && !unavailable };
  });
  return { rows, totals, hasRent };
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
