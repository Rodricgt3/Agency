import assert from 'node:assert/strict';
import { products, product, version } from '../assets/js/catalog.js';
import { addSelection, estimate, migrate, newProject, quoteAmounts, replaceLiveCare, restore, selection } from '../assets/js/project.js';
import { quoteIntent } from "../assets/js/intent.js";


assert.equal(products.filter(p => p.division === 'live' && p.id.startsWith('live-addon-')).length, 14);
assert.equal(products.filter(p => p.category === 'Web Mods').length, 13);
assert.deepEqual(products.filter(p => p.category === 'Live Care' && p.active).map(p => p.cents), [69900, 189900]);
assert.equal(products.length, new Set(products.map(p => p.id)).size);
assert(products.every(p => p.cents === null || Number.isSafeInteger(p.cents)));

const project = newProject();
for (const id of ['web-presence', 'live-pro', 'video-starter', 'video-starter']) addSelection(project,id);
let quote = estimate(project.lines);
assert.equal(quote.totals.initial,350700);
assert.equal(quote.totals.monthly,76900);
addSelection(project,'care-pro');
quote = estimate(project.lines);
assert.equal(quote.totals.initial,420600);
assert.equal(quote.totals.monthly,146800);
addSelection(project,'live-addon-chat');
assert(estimate(project.lines).rows.at(-1).covered);
assert.match(addSelection(project,'live-starter'),/Ya seleccionaste/);

const other = newProject('Otro sitio');
['web-business','mod-datos','video-pro','video-addon-subtitles','web-buyout'].forEach(id=>addSelection(other,id));
quote = estimate(other.lines);
assert(quote.rows[1].covered);
assert(quote.rows[3].covered);
assert(quote.rows[4].pending);
assert.equal(quote.rows[4].amount,null);
const restored = restore(JSON.stringify({projects:[project,other],active:other.id}));
assert.equal(restored.active,other.id);
assert.equal(restored.projects[0].lines.find(line=>line.id==='video-starter').quantity,2);
assert.equal(restore('undefined').projects[0].lines.length,0);
assert.equal(estimate([{...selection('video-starter',project.id),price:1}]).totals.initial,45900);
const older = newProject();
migrate(older,{plan:'start',modules:['datos']},{plan:'pro',care:'basic',operator:'special',items:{animada:2}});
quote = estimate(older.lines);
assert(quote.rows.find(row=>row.line.id==='care-basic').unavailable);
assert(quote.rows.find(row=>row.line.id==='operator-special').pending);
assert.equal(quote.rows.find(row=>row.line.id==='live-addon-animada').count,2);
assert(quote.rows.some(row=>row.outdated));
assert.equal(product('care-basic').active,false);
assert.equal(version, product('video-starter').version);
assert.equal(estimate([]).totals.initial,0);
console.log('Catálogo, importes, recurrencias, partidas incluidas y pendientes, migración y proyectos independientes: OK');

for (const [plan, first, after] of [['start',32000,39900],['presence',69000,76900],['business',129000,136900]]) {
  const rent = newProject();
  ['web-'+plan,'web-hosting'].forEach(id=>addSelection(rent,id));
  const result = estimate(rent.lines);
  assert.equal(result.base.firstMonth,first);
  assert.equal(result.base.monthly,after);
  assert(result.rows[1].covered);
}

const mixed = newProject();
['web-start','video-starter','private-essential','operator-2','cloud-database','cloud-site-files'].forEach(id=>addSelection(mixed,id));
quote = estimate(mixed.lines);
assert.equal(quote.base.initial,77900);
assert.equal(quote.review.initial,249900);
assert.equal(quote.totals.initial,327800);
assert.equal(quote.base.monthly,39900);
assert(quoteAmounts(quote).some(([label, amount]) => label === 'Total inicial estimado con revisión' && amount === 327800));
assert.equal(quote.rows.filter(row=>row.amount === null).length,2);

const broadcast = newProject();
['live-pro','live-addon-obs','care-pro'].forEach(id=>addSelection(broadcast,id));
assert.equal(estimate(broadcast.lines).base.once,189900);
replaceLiveCare(broadcast,'care-partner');
assert.deepEqual(broadcast.lines.filter(line=>line.id.startsWith('care-')).map(line=>line.id),['care-partner']);
assert.equal(estimate(broadcast.lines).base.monthly,189900);
for (const [query,id] of [
  ['tipo=cloud&recurso=Base+de+datos','cloud-database'],
  ['tipo=cloud&recurso=Archivos+del+sitio','cloud-site-files'],
  ['tipo=adquisicion','web-buyout'],
  ['tipo=mantenimiento&recurso=standard','maintenance-standard'],
  ['tipo=cloud&recurso=desconocido',undefined],
  ['tipo=desconocido',undefined],
  ['',undefined]
]) assert.equal(quoteIntent(new URLSearchParams(query))?.id,id);
console.log('Intenciones de cotización, hosting consolidado, base y revisión por separado y reemplazo de Live Care: OK');
