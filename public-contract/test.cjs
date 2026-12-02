'use strict';
const assert=require('node:assert/strict'),{validateDemoRelease}=require('./validate.cjs'),fixture=require('./demo-release.json');
let n=0;function test(label,fn){fn(structuredClone(fixture));n++;console.log('OK '+label)}
test('synthetic release preserves zero, null and unassigned institution',d=>{const r=validateDemoRelease(d);assert.equal(r.offers,3);assert.equal(r.unassignedOffers,1);assert.equal(r.missingVacancies,1);assert.equal(r.explicitZeroVacancies,1);assert.equal(r.publicationAuthorized,false)});
test('real or purported approved release rejected',d=>{d.mode='RELEASE';d.approval='APROVADA';assert.throws(()=>validateDemoRelease(d),/Somente pacote sintético/)});
test('unknown root keys rejected',d=>{d.sourceWorkbook='test';assert.throws(()=>validateDemoRelease(d),/campos fora/)});
test('unexpected row keys rejected',d=>{d.offers[0].researcherEmail='example@example.test';assert.throws(()=>validateDemoRelease(d),/campos fora/)});
test('actual institution label not accepted',d=>{d.institutions[0].name='Instituto Federal X';assert.throws(()=>validateDemoRelease(d),/fora da amostra/)});
test('unknown and repeated IDs rejected',d=>{d.processes.push({...d.processes[0]});assert.throws(()=>validateDemoRelease(d),/repetido/);d.processes.pop();d.offers[0].id='OF001';assert.throws(()=>validateDemoRelease(d),/sintético inválido/)});
test('dangling process, unknown owner and joint recorte mismatch rejected',d=>{d.offers[0].processId='SIM-P99';assert.throws(()=>validateDemoRelease(d),/sem recorte/);d.offers[0].processId='SIM-P02';assert.throws(()=>validateDemoRelease(d),/instituição incompatível/)});
test('zero retained but numeric string, negative and nonfinite rejected',d=>{for(const value of ['0',-1,Infinity,NaN]){d.offers[0].vacancies=value;assert.throws(()=>validateDemoRelease(d),/valor fora/)}});
test('document source URL not included at demo stage',d=>{d.documents[0].url='https://example.test';assert.throws(()=>validateDemoRelease(d),/campos fora/)});
test('duplicate or dangling source link rejected',d=>{d.processDocuments.push({...d.processDocuments[0]});assert.throws(()=>validateDemoRelease(d),/duplicado/);d.processDocuments.pop();d.processDocuments[0].documentId='SIM-D99';assert.throws(()=>validateDemoRelease(d),/ausente/)});
console.log(n+' verificações do contrato demonstrativo passaram.');
