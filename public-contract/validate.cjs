'use strict';
const fs=require('node:fs'),catalog=require('./metrics.cjs');
function requireValue(ok,message){if(!ok)throw new Error(message)}
function shape(value,keys,label){
  requireValue(value&&typeof value==='object'&&!Array.isArray(value),label+': objeto inválido.');
  const actual=Object.keys(value).sort(),expected=keys.slice().sort();
  requireValue(JSON.stringify(actual)===JSON.stringify(expected),label+': campos fora do contrato ou ausentes.');
}
function list(value,label){requireValue(Array.isArray(value),label+': lista inválida.');return value}
const code=(prefix,id)=>typeof id==='string'&&new RegExp('^SIM-'+prefix+'[0-9]{2,6}$').test(id);
const year=y=>y===null||Number.isInteger(y)&&y>=1900&&y<=2100;
const count=n=>n===null||Number.isSafeInteger(n)&&n>=0;
const fictitious=(prefix,value)=>typeof value==='string'&&value.length<=80&&value.startsWith(prefix)&&/^[A-Z][0-9]{0,3}$/.test(value.slice(prefix.length));
function indexed(rows,prefix,fields,label,check){
  const map=new Map();
  for(const row of list(rows,label)){
    shape(row,fields,label);
    requireValue(code(prefix,row.id)&&!map.has(row.id),label+': ID sintético inválido ou repetido.');
    check(row);map.set(row.id,row);
  }
  return map;
}
function validateDemoRelease(d){
  shape(d,['schemaVersion','mode','releaseId','contentVersion','approval','institutions','processes','offers','documents','processDocuments','metrics','modalities','quotaFrames','demandReports','historyUniverses','historyPoints'],'Pacote');
  requireValue(d.schemaVersion==='0.2.0-draft'&&d.mode==='DEMONSTRACAO'&&code('R',d.releaseId)&&code('V',d.contentVersion)&&d.approval==='NAO_APLICAVEL_DEMO','Somente pacote sintético, sem autorização de publicação.');
  const regions=['Norte','Nordeste','Centro-Oeste','Sudeste','Sul'];
  const institutions=indexed(d.institutions,'I',['id','name','region'],'Instituições',r=>{
    requireValue(fictitious('Instituição fictícia ',r.name)&&regions.includes(r.region),'Instituição fora da amostra fictícia.');
  });
  const processes=indexed(d.processes,'P',['id','principalId','participantId','year','mechanism'],'Recortes',r=>{
    requireValue(institutions.has(r.principalId)&&(r.participantId===null||institutions.has(r.participantId)&&r.participantId!==r.principalId),'Recorte com vínculo institucional inválido.');
    requireValue(year(r.year)&&['Prova objetiva','Histórico escolar','Sorteio',null].includes(r.mechanism),'Recorte com ano ou mecanismo inválido.');
  });
  const offers=indexed(d.offers,'O',['id','processId','institutionId','year','campus','course','vacancies'],'Ofertas',r=>{
    const p=processes.get(r.processId);
    requireValue(!!p,'Oferta sem recorte localizado.');
    requireValue(r.institutionId===null||institutions.has(r.institutionId)&&[p.principalId,p.participantId].includes(r.institutionId),'Oferta com instituição incompatível.');
    requireValue(year(r.year)&&count(r.vacancies)&&fictitious('Unidade fictícia ',r.campus)&&fictitious('Curso fictício ',r.course),'Oferta com valor fora da demonstração.');
  });
  const documents=indexed(d.documents,'D',['id','type'],'Documentos',r=>requireValue(['Edital fictício','Retificação fictícia','Relatório fictício'].includes(r.type),'Documento não sintético.'));
  const links=new Set();
  for(const r of list(d.processDocuments,'Vínculos')){
    shape(r,['processId','documentId'],'Vínculo');
    const key=r.processId+'|'+r.documentId;
    requireValue(processes.has(r.processId)&&documents.has(r.documentId)&&!links.has(key),'Vínculo ausente ou duplicado.');links.add(key);
  }
  const metrics=new Map();
  for(const row of list(d.metrics,'Métricas')){
    shape(row,['id','label','unit','rule'],'Métrica');
    const approved=catalog.find(m=>m.id===row.id);
    requireValue(approved&&!metrics.has(row.id)&&Object.keys(approved).every(k=>approved[k]===row[k]),'Métrica sintética fora do catálogo ou duplicada.');
    metrics.set(row.id,row);
  }
  requireValue(metrics.size===catalog.length,'Catálogo de métricas incompleto.');
  const modalities=indexed(d.modalities,'C',['id','label'],'Modalidades',r=>requireValue(/^(Ampla concorrência|Reserva [A-Z]|Elegibilidade [A-Z]) \(simulada\)$/.test(r.label),'Modalidade fora da demonstração.'));
  function sourceForOffer(row,label){
    const o=offers.get(row.offerId);
    requireValue(o&&documents.has(row.documentId)&&links.has(o.processId+'|'+row.documentId),label+': oferta ou documento de referência sem vínculo.');
    return o;
  }
  const quotaOffers=new Set();
  const quotas=indexed(d.quotaFrames,'Q',['id','offerId','documentId','partition','coverage','cells'],'Quadros de cotas',r=>{
    sourceForOffer(r,'Quadro de cotas');
    requireValue(!quotaOffers.has(r.offerId),'Mais de um quadro demonstrativo por oferta.');quotaOffers.add(r.offerId);
    requireValue(['EXCLUSIVE','OVERLAP','UNKNOWN'].includes(r.partition)&&['COMPLETE','PARTIAL','UNKNOWN'].includes(r.coverage),'Classificação de quadro inválida.');
    const cells=new Set();
    for(const c of list(r.cells,'Células de cotas')){
      shape(c,['modalityId','value'],'Célula de cotas');
      requireValue(modalities.has(c.modalityId)&&!cells.has(c.modalityId)&&count(c.value),'Modalidade de cota inválida, repetida ou quantidade inválida.');cells.add(c.modalityId);
    }
    requireValue(cells.size>0,'Quadro sem modalidades.');
  });
  const demandOffers=new Set();
  const demand=indexed(d.demandReports,'M',['id','offerId','documentId','rows'],'Relatórios de demanda',r=>{
    sourceForOffer(r,'Relatório de demanda');
    requireValue(!demandOffers.has(r.offerId),'Mais de um relatório demonstrativo por oferta.');demandOffers.add(r.offerId);
    const cells=new Set();
    for(const c of list(r.rows,'Linhas de demanda')){
      shape(c,['modalityId','metricId','universe','v','c','ratio'],'Linha de demanda');
      const key=c.modalityId+'|'+c.metricId+'|'+c.universe;
      requireValue(modalities.has(c.modalityId)&&!cells.has(key)&&metrics.has(c.metricId)&&['OPTIONS','ELIGIBILITY'].includes(c.universe)&&c.metricId===c.universe,'Demanda: modalidade, métrica ou universo incompatível/repetido.');
      requireValue(count(c.v)&&count(c.c)&&(c.ratio===null||typeof c.ratio==='number'&&Number.isFinite(c.ratio)&&c.ratio>=0),'Demanda: quantidade ou razão inválida.');cells.add(key);
    }
    requireValue(cells.size>0,'Relatório sem linhas.');
  });
  const histories=indexed(d.historyUniverses,'H',['id','institutionId','campus','course','kind'],'Universos históricos',r=>requireValue(institutions.has(r.institutionId)&&fictitious('Unidade fictícia ',r.campus)&&fictitious('Curso fictício ',r.course)&&['APPLICATIONS','OPTIONS'].includes(r.kind),'Universo histórico inválido.'));
  const observations=new Set();
  for(const r of list(d.historyPoints,'Observações históricas')){
    shape(r,['universeId','metricId','year','value','documentId'],'Observação histórica');
    const h=histories.get(r.universeId),key=r.universeId+'|'+r.metricId+'|'+r.year;
    requireValue(h&&metrics.has(r.metricId)&&(h.kind==='APPLICATIONS'?['GROSS','APPROVED','UNIQUE'].includes(r.metricId):r.metricId==='OPTIONS')&&r.year!==null&&year(r.year)&&count(r.value)&&documents.has(r.documentId)&&!observations.has(key),'Observação histórica: universo, métrica, coorte, valor, fonte ou duplicidade inválida.');
    observations.add(key);
  }
  return {mode:d.mode,schemaVersion:d.schemaVersion,institutions:institutions.size,processes:processes.size,offers:offers.size,documents:documents.size,links:links.size,unassignedOffers:d.offers.filter(r=>r.institutionId===null).length,missingVacancies:d.offers.filter(r=>r.vacancies===null).length,explicitZeroVacancies:d.offers.filter(r=>r.vacancies===0).length,quotaFrames:quotas.size,demandReports:demand.size,historyUniverses:histories.size,historyPoints:observations.size,publicationAuthorized:false};
}
if(require.main===module){
  try{if(process.argv.length!==3)throw new Error('Informe um arquivo JSON de demonstração.');console.log(JSON.stringify(validateDemoRelease(JSON.parse(fs.readFileSync(process.argv[2],'utf8'))),null,2))}
  catch(e){console.error('Validação bloqueada: '+e.message);process.exitCode=1}
}
module.exports={validateDemoRelease};
