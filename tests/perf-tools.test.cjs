'use strict';
const assert=require('node:assert/strict');
const {generate,TARGET_KEYS}=require('../tools/perf/synthetic-data.cjs');
const {runMeasurements,format,WARNING}=require('../tools/perf/measure.cjs');
function test(label,fn){fn();console.log('OK '+label);}

test('gerador sintético é determinístico e atinge a escala da base',()=>{
  const a=generate({scale:1,seed:7}),b=generate({scale:1,seed:7}),c=generate({scale:1,seed:8});
  assert.equal(a.stats.tables,20);
  assert.equal(a.stats.keys,TARGET_KEYS);
  assert.deepEqual(a.matrices.Ofertas,b.matrices.Ofertas);
  assert.notDeepEqual(a.matrices.Ofertas,c.matrices.Ofertas);
  const text=JSON.stringify(a.matrices);
  assert.ok(!/https?:\/\/(?!example\.invalid)/.test(text),'somente URLs fictícias');
});

test('medição em escala reduzida cobre todas as rotas e declara o limite do ensaio',()=>{
  const r=runMeasurements({scale:0.03,repeat:1});
  assert.equal(r.routes.length,23);
  for(const x of r.routes)assert.ok(x.ok,x.route+': '+x.error);
  assert.deepEqual([...new Set(r.routes.map(x=>x.service))].sort(),['acompanhamento','bootstrap','consulta','indicadores','qualidade','quantitativos']);
  assert.equal(r.routes.find(x=>x.route==='bootstrap').calls,2);
  assert.equal(r.routes.filter(x=>x.route.startsWith('qualityAudit')).length,6);
  const out=format(r);
  assert.ok(out.includes('NÃO equivale a latência, quota ou ao limite de 6 minutos')&&WARNING.includes('H11'));
});
