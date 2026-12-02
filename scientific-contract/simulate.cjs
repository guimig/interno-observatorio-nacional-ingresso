'use strict';
// Executable prototype exclusively for synthetic observations. No workbook adapter,
// scientific confirmation, disclosure policy or release mechanism.
const {reviewMetric,qualityDisposition}=require('./audit.cjs');
const SUPPORTED=new Set(['MT003','MT004','MT023','MT024','MT031','MT032','MT067']);
const check=(ok,msg)=>{if(!ok)throw Error(msg)};
const isObj=x=>x&&typeof x==='object'&&!Array.isArray(x);
function shape(x,keys,label){check(isObj(x)&&JSON.stringify(Object.keys(x).sort())===JSON.stringify(keys.slice().sort()),label+': campos inesperados ou ausentes.')}
const id=(prefix,x)=>typeof x==='string'&&new RegExp('^SIM-'+prefix+'[0-9]{2,6}$').test(x);
const syntheticFact=x=>typeof x==='string'&&/^SIM-[A-Z0-9-]{2,80}$/.test(x);
const count=x=>Number.isSafeInteger(x)&&x>=0;
const numeric=x=>typeof x==='number'&&Number.isFinite(x)&&x>=0;
const nullable=(x,predicate)=>x===null||predicate(x);
function checkedSum(xs){const n=xs.reduce((s,x)=>s+x,0);check(Number.isSafeInteger(n),'Soma excede inteiro seguro.');return n}
function simulate(p,q){
  shape(q,['mode','metricId','expectedIds','records'],'Consulta sintética');
  check(q.mode==='SIMULACAO_PRIVADA','Somente simulação privada com dados fictícios.');
  const m=reviewMetric(p,q.metricId);
  const out={mode:q.mode,metricId:m.metricId,operator:m.operator,unit:m.unit,publicationAuthorized:false,result:null,status:'BLOCKED',coverage:null,separate:[],note:'Resultado de teste fictício; não comprova validade científica ou publicação.'};
  if(!SUPPORTED.has(m.metricId)||m.disposition.startsWith('BLOCKED_'))return {...out,status:m.disposition.startsWith('BLOCKED_')?m.disposition:'BLOCKED_OPERATOR_NOT_IMPLEMENTED'};
  const aggregate=['SOMA_DISJUNTA','RAZAO_SOMAS','MEDIANA_OFERTAS'].includes(m.operator);
  const facts=m.compatibility.filter(k=>!['MESMA_METRICA','MESMA_UNIDADE','UNIVERSOS_DISJUNTOS'].includes(k));
  const needsDisjoint=m.compatibility.includes('UNIVERSOS_DISJUNTOS');
  check(Array.isArray(q.expectedIds)&&q.expectedIds.length>0&&q.expectedIds.length<=1000&&q.expectedIds.every(x=>id('R',x))&&new Set(q.expectedIds).size===q.expectedIds.length,'Universo esperado sintético inválido.');
  check(Array.isArray(q.records)&&q.records.length<=q.expectedIds.length,'Observações fora do universo esperado.');
  const expected=new Set(q.expectedIds),seen=new Set(),ready=[],missing=[],excluded=[],separated=[],absent=[];
  for(const r of q.records){
    shape(r,['id','metricId','unit','quality','sourceId','context','atoms','value','numerator','denominator'],'Observação');
    check(expected.has(r.id)&&!seen.has(r.id),'Observação não esperada ou duplicada.');seen.add(r.id);
    check(r.metricId===m.metricId&&r.unit===m.unit,'Métrica ou unidade incompatível.');
    check(id('D',r.sourceId),'Fonte sintética obrigatória.');
    shape(r.context,facts,'Chaves de compatibilidade');
    check(facts.every(k=>syntheticFact(r.context[k]))&&(!facts.includes('DOCUMENTO')||r.context.DOCUMENTO===r.sourceId),'Fato de compatibilidade sintético inválido.');
    check(Array.isArray(r.atoms)&&r.atoms.length<=100&&r.atoms.every(x=>id('U',x))&&new Set(r.atoms).size===r.atoms.length&&(!needsDisjoint||r.atoms.length>0),'Partição sintética inválida.');
    check(nullable(r.value,numeric)&&nullable(r.numerator,count)&&nullable(r.denominator,count),'Valor, numerador ou denominador inválido.');
    const quality=qualityDisposition(r.quality);
    check(quality!=='BLOCK_UNVERIFIED_QUALITY','Qualidade não verificada.');
    if(quality==='EXCLUDE'){excluded.push(r.id);continue}
    if(quality==='ABSENCE_NO_IMPUTATION'){check(r.value===null&&r.numerator===null&&r.denominator===null,'Ausência não pode conter valor numérico.');absent.push(r.id);continue}
    if(quality!=='REVIEW_COMPATIBILITY_AND_PROVENANCE'){separated.push(r.id);out.separate.push({id:r.id,status:quality,literal:r.value});continue}
    if(m.operator==='SOMA_DISJUNTA'){
      check(r.numerator===null&&r.denominator===null&&nullable(r.value,count),'Contagem não aceita taxa, numerador ou denominador.');
      if(r.value===null){missing.push(r.id);continue}
    }else if(m.operator==='RAZAO_SOMAS'||m.operator==='RAZAO_REGISTRO'){
      // Preserve an isolated published ratio without inferring the counts.
      if(r.value!==null)out.separate.push({id:r.id,status:'PUBLISHED_LITERAL',literal:r.value});
      if(r.numerator===null||r.denominator===null||r.denominator===0){missing.push(r.id);continue}
      // Different reported and calculated ratios require a review of rounding and definition.
      if(r.value!==null&&r.value!==r.numerator/r.denominator){separated.push(r.id);out.separate.push({id:r.id,status:'RATIO_DIVERGENCE_REVIEW',literal:r.value});continue}
    }else if(m.operator==='MEDIANA_OFERTAS'||m.operator==='EXIBIR_LITERAL'){
      check(r.numerator===null&&r.denominator===null,'Razão literal/mediana não reconstrói contagens.');
      if(r.value===null){missing.push(r.id);continue}
    }
    ready.push(r);
  }
  const notReceived=q.expectedIds.filter(x=>!seen.has(x));
  out.coverage={expected:expected.size,received:seen.size,eligible:ready.length,excluded:excluded.length,separate:separated.length,absent:absent.length,missingValues:missing.length,notReceived:notReceived.length};
  if(m.operator==='EXIBIR_LITERAL'){
    out.separate.push(...ready.map(r=>({id:r.id,status:'LITERAL_ONLY',literal:r.value})));
    return {...out,status:'LITERAL_ONLY_NO_AGGREGATE'};
  }
  if(m.operator==='RAZAO_REGISTRO'&&expected.size!==1)return {...out,status:'BLOCKED_RECORD_SCOPE'};
  if(ready.length!==expected.size)return {...out,status:'BLOCKED_COVERAGE_OR_QUALITY'};
  // Exact synthetic labels only. In real science, equality of labels is insufficient.
  if(facts.some(k=>new Set(ready.map(r=>r.context[k])).size!==1))return {...out,status:'BLOCKED_COMPATIBILITY'};
  if(needsDisjoint){
    const all=ready.flatMap(r=>r.atoms);
    if(new Set(all).size!==all.length)return {...out,status:'BLOCKED_OVERLAP'};
  }
  if(aggregate&&m.operator==='SOMA_DISJUNTA')out.result={value:checkedSum(ready.map(r=>r.value))};
  else if(m.operator==='RAZAO_SOMAS'||m.operator==='RAZAO_REGISTRO'){
    const numerator=checkedSum(ready.map(r=>r.numerator)),denominator=checkedSum(ready.map(r=>r.denominator));
    check(denominator>0,'Denominador inválido.');
    out.result={value:numerator/denominator,numerator,denominator};
  }else if(m.operator==='MEDIANA_OFERTAS'){
    const a=ready.map(r=>r.value).sort((x,y)=>x-y),i=Math.floor(a.length/2);
    out.result={value:a.length%2?a[i]:a[i-1]/2+a[i]/2};
  }else return {...out,status:'BLOCKED_OPERATOR_NOT_IMPLEMENTED'};
  return {...out,status:'SIMULATED_NOT_AUTHORIZED'};
}
module.exports={simulate};
