'use strict';
const fs=require('node:fs');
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
  shape(d,['schemaVersion','mode','releaseId','contentVersion','approval','institutions','processes','offers','documents','processDocuments'],'Pacote');
  requireValue(d.schemaVersion==='0.1.0-draft'&&d.mode==='DEMONSTRACAO'&&code('R',d.releaseId)&&code('V',d.contentVersion)&&d.approval==='NAO_APLICAVEL_DEMO','Somente pacote sintético, sem autorização de publicação.');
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
  return {mode:d.mode,schemaVersion:d.schemaVersion,institutions:institutions.size,processes:processes.size,offers:offers.size,documents:documents.size,links:links.size,unassignedOffers:d.offers.filter(r=>r.institutionId===null).length,missingVacancies:d.offers.filter(r=>r.vacancies===null).length,explicitZeroVacancies:d.offers.filter(r=>r.vacancies===0).length,publicationAuthorized:false};
}
if(require.main===module){
  try{if(process.argv.length!==3)throw new Error('Informe um arquivo JSON de demonstração.');console.log(JSON.stringify(validateDemoRelease(JSON.parse(fs.readFileSync(process.argv[2],'utf8'))),null,2))}
  catch(e){console.error('Validação bloqueada: '+e.message);process.exitCode=1}
}
module.exports={validateDemoRelease};
