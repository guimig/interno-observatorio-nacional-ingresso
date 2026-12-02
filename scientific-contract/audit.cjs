'use strict';
// Offline metadata audit, not a data adapter or release authorization.
const fs=require('node:fs'),path=require('node:path');
const files=['reference.json','metrics-01.json','metrics-26.json','metrics-51.json','field-map.json','headers-01.json','recheck-metadata.json','recheck-headers-01.json','recheck-headers-02.json'];
function load(dir=__dirname){return Object.fromEntries(files.map(f=>[f,JSON.parse(fs.readFileSync(path.join(dir,f),'utf8'))]))}
const operators=new Set(['SOMA_DISJUNTA','EXIBIR_LITERAL','RAZAO_SOMAS','MEDIANA_OFERTAS','RAZAO_REGISTRO','BLOQUEIO_FICHA_OFICIAL']);
const check=(ok,msg)=>{if(!ok)throw new Error(msg)};
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function keyOf(ref){return {contentVersion:ref.contentVersion,schemaVersion:ref.schemaVersion,checkpoint:ref.checkpoint}}
function validateMetadata(p){
  const ref=p['reference.json'],map=p['field-map.json'],recheck=p['recheck-metadata.json'];
  const metrics=[...p['metrics-01.json'],...p['metrics-26.json'],...p['metrics-51.json']];
  check(ref.mode==='METADADOS_CANDIDATOS_USO_INTERNO'&&ref.approval==='NAO_SUBMETIDA'&&ref.publicReleaseAuthorized===false&&map.publicReleaseAuthorized===false&&recheck.publicReleaseAuthorized===false,'Somente metadados privados sem autorização de publicação.');
  check(equal(keyOf(ref),map.reference)&&equal(keyOf(ref),recheck.comparedTo)&&equal(keyOf(ref),p['headers-01.json'].reference),'Referência histórica divergente.');
  const current=keyOf(recheck.reference);
  check(recheck.reference.approval==='NAO_SUBMETIDA'&&recheck.reference.schemaVersion===ref.schemaVersion&&recheck.checks.match===true&&recheck.checks.metricPoliciesIdentical===true,'Revalidação incompleta.');
  for(const f of ['recheck-headers-01.json','recheck-headers-02.json'])check(equal(p[f].reference,current),'Cabeçalhos de outra referência.');
  const headers={...p['recheck-headers-01.json'].headers,...p['recheck-headers-02.json'].headers};
  check(Object.keys(headers).length===map.tables.length,'Cobertura de cabeçalhos divergente.');
  const metricMap=new Map(),counts={};
  for(const m of metrics){
    const id=m.id_metrica,op=m.operador_analitico;
    check(/^MT\d{3}$/.test(id)&&!metricMap.has(id),'ID de métrica ausente ou duplicado.');
    check(typeof m.nome==='string'&&m.nome.length&&typeof m.unidade==='string'&&m.unidade.length&&operators.has(op),'Nome, unidade ou operador inválido.');
    for(const [property,policy] of [['absencePolicy','absence'],['qualityPolicy','quality'],['compatibilityPolicy','compatibility']])check(Number.isInteger(m[property])&&typeof ref.policies[policy][m[property]]==='string'&&ref.policies[policy][m[property]].length,'Política metodológica não localizada.');
    check(m.fonte_operacional&&m.unidade_contagem&&m.requisito_denominador&&m.modo_escopo&&m.natureza_referencia&&m.limite_inferencia,'Definição operacional incompleta: '+id);
    metricMap.set(id,m);counts[op]=(counts[op]||0)+1;
  }
  check(metrics.length===ref.metricCount&&metrics.length===recheck.checks.metrics,'Cobertura de métricas divergente.');
  const qualityIds=new Set(ref.quality.map(q=>q.id));
  check(ref.quality.length===12&&qualityIds.size===12&&Array.from({length:12},(_,i)=>'QD'+String(i+1).padStart(2,'0')).every(id=>qualityIds.has(id)),'Domínio QD incompleto ou duplicado.');
  check(map.mode==='PLANEJAMENTO_PRIVADO'&&map.policy==='GV017','Política de divulgação ausente.');
  const tables=new Map();
  for(const t of map.tables){
    const h=headers[t.name];
    check(!tables.has(t.name)&&Array.isArray(h)&&h.every(x=>typeof x==='string'&&x.length)&&new Set(h).size===h.length&&h.includes(t.primaryKey),'Tabela ou chave incompatível: '+t.name);
    tables.set(t.name,t);
  }
  const fields=new Map();
  for(const f of map.fields){
    const k=f.table+'.'+f.field;
    check(tables.has(f.table)&&headers[f.table].includes(f.field)&&typeof f.dictionaryId==='string'&&f.dictionaryId&&f.type&&!fields.has(k),'Campo fora do contrato: '+k);
    fields.set(k,f);
  }
  const groups=new Set(),routed=new Set(),referenced=new Set();
  for(const g of map.groups){
    check(!groups.has(g.id)&&g.publicState==='BLOCKED_PENDING_APPROVAL'&&Array.isArray(g.requirements)&&g.requirements.length,'Grupo inválido ou indevidamente liberado.');
    groups.add(g.id);
    for(const m of g.metricIds){check(metricMap.has(m),'Métrica não localizada: '+m);routed.add(m)}
    for(const [t,fs] of Object.entries(g.sources))for(const f of fs){const k=t+'.'+f;check(fields.has(k),'Campo não mapeado: '+k);referenced.add(k)}
  }
  check(routed.size===metrics.length&&referenced.size===fields.size,'Métricas ou campos sem rota explícita.');
  check(recheck.checks.fieldMetadata===fields.size&&recheck.checks.primaryKeys===tables.size&&recheck.checks.qualityCodes===qualityIds.size,'Contagens de revalidação divergentes.');
  const issue=map.issues.find(x=>x.id==='MC001');
  check(issue?.status==='PENDENTE_REVISAO_CIENTIFICA'&&fields.get('Ofertas.quantidade_vagas')?.unit===issue.observedUnit&&issue.observedUnit!==issue.expectedUnit,'Inconsistência de unidade precisa de revisão, não correção silenciosa.');
  check(map.issues.some(x=>x.id==='MC002'&&x.status==='BLOQUEIO_PUBLICACAO'),'Bloqueio GV017 obrigatório.');
  check(['MT026','MT027','MT028','MT029','MT030'].every(id=>metricMap.get(id)?.operador_analitico==='BLOQUEIO_FICHA_OFICIAL'),'Indicador PNP indevidamente liberado.');
  return {historicalReference:keyOf(ref),metadataRecheckedAt:current,metrics:metrics.length,operators:counts,fields:fields.size,tables:tables.size,groups:groups.size,qualityCodes:qualityIds.size,issues:map.issues.map(x=>({id:x.id,status:x.status})),publicReleaseAuthorized:false};
}
function reviewMetric(p,id){
  validateMetadata(p);
  const ref=p['reference.json'],map=p['field-map.json'],m=[...p['metrics-01.json'],...p['metrics-26.json'],...p['metrics-51.json']].find(x=>x.id_metrica===id);
  check(m,'Métrica não localizada; use ID, não rótulo.');
  const groups=map.groups.filter(g=>g.metricIds.includes(id));
  const disposition=m.operador_analitico==='BLOQUEIO_FICHA_OFICIAL'?'BLOCKED_OFFICIAL_METHOD':groups.every(g=>!Object.keys(g.sources).length)||m.natureza_referencia==='CONCEITO_PREVISTO'?'BLOCKED_OPERATIONAL_SOURCE':id==='MT001'||id==='MT002'?'BLOCKED_DICTIONARY_UNIT_REVIEW':m.operador_analitico==='EXIBIR_LITERAL'?'REVIEW_LITERAL_ONLY':'REVIEW_REQUIRED';
  return {metricId:id,name:m.nome,unit:m.unidade,operator:m.operador_analitico,disposition,source:m.fonte_operacional,scope:m.modo_escopo,denominator:m.requisito_denominador,compatibility:ref.policies.compatibility[m.compatibilityPolicy].split(';').map(s=>s.trim()),absence:ref.policies.absence[m.absencePolicy],quality:ref.policies.quality[m.qualityPolicy],limit:m.limite_inferencia,groups:groups.map(g=>g.id),publicReleaseAuthorized:false};
}
function qualityDisposition(id){
  if(id==='QD10')return 'EXCLUDE';
  if(id==='QD09')return 'LITERAL_NOT_COMPARABLE';
  if(['QD06','QD07','QD08','QD11'].includes(id))return 'SEPARATE_WITH_LIMITATION';
  if(['QD02','QD03','QD04','QD05','QD12'].includes(id))return 'ABSENCE_NO_IMPUTATION';
  if(id==='QD01')return 'REVIEW_COMPATIBILITY_AND_PROVENANCE';
  return 'BLOCK_UNVERIFIED_QUALITY';
}
if(require.main===module){
  try{const p=load();if(process.argv.length===2)console.log(JSON.stringify(validateMetadata(p),null,2));else if(process.argv.length===3&&/^MT\d{3}$/.test(process.argv[2]))console.log(JSON.stringify(reviewMetric(p,process.argv[2]),null,2));else throw new Error('Use sem argumento ou informe um ID de métrica.')}
  catch(e){console.error('Revisão bloqueada: '+e.message);process.exitCode=1}
}
module.exports={load,validateMetadata,reviewMetric,qualityDisposition};
