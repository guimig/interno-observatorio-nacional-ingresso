// UX4–UX6. Internal descriptive diagnostic. No scientific write or release.
const RESEARCH=Object.freeze({
  core:['Instituicoes','Processos','Ofertas','Campi','Documentos','Processo_documento','Evidencias','Evidencia_alvo','Demanda_historica'],
  compact:{
    Cotas_modalidade:['id_registro_cota','id_oferta','quantidade_vagas','id_qualidade','id_documento'],
    Demanda_modalidade:['id_demanda_modalidade','id_alvo','tipo_alvo','vagas_publicadas','candidatos_publicados','id_qualidade','id_documento']
  },
  processSignals:{
    NO_LINKED_DOC:'Sem documento vinculado localizado',
    BROKEN_DOC_LINK:'Vínculo aponta para documento não localizado',
    NO_DIRECT_EVIDENCE:'Sem evidência diretamente vinculada',
    NO_FIELD_LINK:'Sem vínculo de evidência a campo do processo',
    NO_MAIN_SOURCE:'URL principal não informada',
    NEXT_ACTION:'Próxima ação documental registrada',
    NO_OFFER:'Sem oferta cadastrada no recorte'
  },
  offerSignals:{
    NO_INSTITUTION:'Campus/instituição/processo não conciliados',
    NO_SOURCE:'URL da oferta não informada',
    NO_VACANCY:'Quantidade de vagas não informada',
    NO_QUOTA_ROW:'Sem linha vertical de cota',
    NO_QUOTA_VALUE:'Linhas de cota sem quantidade preenchida',
    NO_DEMAND_ROW:'Sem linha de demanda por modalidade da oferta',
    NO_DEMAND_VALUE:'Linhas de demanda sem contagem de candidatos preenchida'
  }
});
function researchRanges_(ranges){
  const r=Sheets.Spreadsheets.Values.batchGet(APP.spreadsheetId,{ranges,majorDimension:'ROWS',valueRenderOption:'FORMATTED_VALUE'});
  if(!r.valueRanges||r.valueRanges.length!==ranges.length)throw new Error('Resposta incompleta do diagnóstico.');
  return r.valueRanges.map(x=>x.values||[]);
}
// Read only selected columns, preserving blank positions. Key validation
// applies to the selected columns; unprojected fields are not audited here.
function researchCompact_(expected){
  const raw=batchRead_(['Versoes','Catalogo_tabelas','Dicionario']);
  const version=currentVersion_(raw.Versoes),token=versionKey_(version),contract=readContract_(raw);
  if(token!==expected)throw new Error('A versão da base mudou. Atualize a visão geral.');
  const names=Object.keys(RESEARCH.compact),headers=researchRanges_(names.map(n=>"'"+n+"'!1:1"));
  const ranges=[],spec=[];
  names.forEach((name,i)=>{
    const fields=RESEARCH.compact[name],key=projectionKey_(contract,name),header=(headers[i][0]||[]).map(x=>String(x).trim()),named=header.filter(Boolean);
    if(!fields.includes(key)||new Set(named).size!==named.length||APP.tables[name].some(f=>!header.includes(f)))throw new Error('Contrato quantitativo incompatível: '+name);
    for(const f of fields){const col=colA1_(header.indexOf(f)+1);ranges.push("'"+name+"'!"+col+'2:'+col);}
    spec.push({name,fields,key});
  });
  const data=researchRanges_(ranges),result={};let offset=0;
  for(const {name,fields,key} of spec){
    const columns=data.slice(offset,offset+fields.length);offset+=fields.length;
    const length=Math.max(0,...columns.map(c=>c.length)),matrix=[fields];
    for(let row=0;row<length;row++)matrix.push(columns.map(col=>col[row]?.[0]??''));
    result[name]=records_(name,matrix,fields,key);
  }
  if(versionKey_(currentVersion_(batchRead_(['Versoes']).Versoes))!==token)throw new Error('A base mudou durante o diagnóstico. Tente novamente.');
  return result;
}
function researchToken_(token){
  if(typeof token!=='string'||!token||token.length>300)throw new Error('Referência inválida; atualize a visão geral.');
  return token;
}
function groupResearch_(rows,field){
  const map=new Map();
  for(const r of rows){if(!r[field])continue;const list=map.get(r[field])||[];list.push(r);map.set(r[field],list);}
  return map;
}
function researchStats_(pp,oo){return {
    processes:pp.length,documents:new Set(pp.flatMap(p=>p.docIds)).size,processesWithDocs:pp.filter(p=>p.docs>0).length,processesWithEvidence:pp.filter(p=>p.evidence>0).length,processesWithFields:pp.filter(p=>p.fieldLinks>0).length,
    offers:oo.length,offersWithVacancies:oo.filter(o=>o.vacancies!==null).length,offersWithQuotaRows:oo.filter(o=>o.quotaRows>0).length,offersWithQuotaValues:oo.filter(o=>o.quotaValues>0).length,offersWithDemandRows:oo.filter(o=>o.demandRows>0).length,offersWithDemandValues:oo.filter(o=>o.demandValues>0).length
  };}
function researchModel_(t){
  const institutions=new Map(t.Instituicoes.map(r=>[r.id_instituicao,r])),processMap=new Map(t.Processos.map(r=>[r.id_processo,r])),campusMap=new Map(t.Campi.map(r=>[r.id_campus,r])),docIds=new Set(t.Documentos.map(r=>r.id_documento));
  const links=groupResearch_(t.Processo_documento,'id_processo'),evidence=groupResearch_(t.Evidencias,'id_processo'),fieldLinks=groupResearch_(t.Evidencia_alvo.filter(r=>r.tabela_alvo==='Processos'),'id_alvo'),offersByProcess=groupResearch_(t.Ofertas,'id_processo');
  const quota=groupResearch_(t.Cotas_modalidade,'id_oferta'),demand=groupResearch_(t.Demanda_modalidade.filter(r=>r.tipo_alvo==='Ofertas'),'id_alvo'),historical=groupResearch_(t.Demanda_historica,'id_instituicao');
  const processes=t.Processos.map(p=>{
    const ls=links.get(p.id_processo)||[],ev=evidence.get(p.id_processo)||[],ids=new Set(ev.map(e=>e.id_evidencia)),fields=(fieldLinks.get(p.id_processo)||[]).filter(l=>ids.has(l.id_evidencia)&&!!l.campo_tecnico);
    const docs=[...new Set(ls.filter(l=>docIds.has(l.id_documento)).map(l=>l.id_documento))];
    const missingLinks=ls.filter(l=>!docIds.has(l.id_documento)).length,offers=(offersByProcess.get(p.id_processo)||[]).length,signals=[];
    if(!docs.length)signals.push('NO_LINKED_DOC');
    if(missingLinks)signals.push('BROKEN_DOC_LINK');
    if(!ev.length)signals.push('NO_DIRECT_EVIDENCE');
    if(!fields.length)signals.push('NO_FIELD_LINK');
    if(!p.fonte_principal_url)signals.push('NO_MAIN_SOURCE');
    if(p.proxima_acao_documental)signals.push('NEXT_ACTION');
    if(!offers)signals.push('NO_OFFER');
    return {id:p.id_processo,principal:p.id_instituicao,participant:p.id_instituicao_participante,sigla:p.sigla_if_principal,year:p.ano_ingresso,edital:p.edital_original,type:p.tipo_selecao,mechanism:p.mecanismo_original,level:p.nivel_documental,quality:p.grau_evidencia,docs:docs.length,docIds:docs,evidence:ev.length,fieldLinks:fields.length,offers,signals,action:p.proxima_acao_documental,limits:p.pendencias_limites,url:p.fonte_principal_url};
  });
  const offers=t.Ofertas.map(o=>{
    const p=processMap.get(o.id_processo),campus=campusMap.get(o.id_campus),candidate=campus?.id_instituicao;
    // A joint process does not assign every offer to both institutions.
    const institution=p&&candidate&&institutions.has(candidate)&&[p.id_instituicao,p.id_instituicao_participante].includes(candidate)?candidate:null;
    const qs=quota.get(o.id_oferta)||[],ds=demand.get(o.id_oferta)||[],qValues=qs.filter(r=>r.quantidade_vagas!==null).length,dValues=ds.filter(r=>r.candidatos_publicados!==null).length,signals=[];
    if(!institution)signals.push('NO_INSTITUTION');
    if(!o.fonte_url)signals.push('NO_SOURCE');
    if(o.quantidade_vagas===null)signals.push('NO_VACANCY');
    if(!qs.length)signals.push('NO_QUOTA_ROW');else if(!qValues)signals.push('NO_QUOTA_VALUE');
    if(!ds.length)signals.push('NO_DEMAND_ROW');else if(!dValues)signals.push('NO_DEMAND_VALUE');
    return {id:o.id_oferta,process:o.id_processo,institution,campusId:o.id_campus,campus:o.campus_original,course:o.curso_original,year:o.ano_ingresso,turn:o.turno_original,vacancies:o.quantidade_vagas,quotaRows:qs.length,quotaValues:qValues,demandRows:ds.length,demandValues:dValues,signals,url:o.fonte_url};
  });
  const primary=groupResearch_(processes,'principal'),participant=groupResearch_(processes,'participant'),byInstitution=groupResearch_(offers,'institution'),campi=groupResearch_(t.Campi,'id_instituicao');
  const signalCounts=(rows,labels)=>Object.entries(labels).map(([id,label])=>({id,label,count:rows.filter(r=>r.signals.includes(id)).length}));
  const profiles=t.Instituicoes.map(i=>{
    const own=primary.get(i.id_instituicao)||[],participating=(participant.get(i.id_instituicao)||[]).filter(p=>p.principal!==i.id_instituicao),pp=own.concat(participating),oo=byInstitution.get(i.id_instituicao)||[];
    return {id:i.id_instituicao,sigla:i.sigla,name:i.denominacao,uf:i.uf,region:i.regiao,coverage:i.evidencia_regular,level:i.nivel_documental_maximo_regular,offerCoverage:i.cobertura_integral_ofertas,primary:own.length,participant:participating.length,campi:(campi.get(i.id_instituicao)||[]).length,historical:(historical.get(i.id_instituicao)||[]).length,...researchStats_(pp,oo),processSignals:signalCounts(pp,RESEARCH.processSignals),offerSignals:signalCounts(oo,RESEARCH.offerSignals)};
  }).sort((a,b)=>String(a.sigla||a.id).localeCompare(String(b.sigla||b.id),'pt-BR'));
  return {profiles,processes,offers,summary:{institutions:profiles.length,...researchStats_(processes,offers),unassignedOffers:offers.filter(o=>!o.institution).length,historicalRows:t.Demanda_historica.length},processSignals:signalCounts(processes,RESEARCH.processSignals),offerSignals:signalCounts(offers,RESEARCH.offerSignals)};
}
function researchSnapshot_(token){
  const s=snapshot_(RESEARCH.core,researchToken_(token)),compact=researchCompact_(s.token);
  return {version:s.version,token:s.token,model:researchModel_(Object.assign({},s.tables,compact))};
}
function researchDashboard_(q){
  if(!q||typeof q!=='object'||Array.isArray(q))throw new Error('Consulta inválida.');
  const kind=q.kind??'process',labels=kind==='process'?RESEARCH.processSignals:kind==='offer'?RESEARCH.offerSignals:null;
  if(!labels||(q.signal&&(!Object.prototype.hasOwnProperty.call(labels,q.signal)))||(q.institution!=null&&(typeof q.institution!=='string'||q.institution.length>40))||(q.search!=null&&(typeof q.search!=='string'||q.search.length>160)))throw new Error('Filtro de diagnóstico inválido.');
  const s=researchSnapshot_(q.token),m=s.model,id=q.institution||'',term=normalized_(q.search);
  if(id&&!m.profiles.some(i=>i.id===id))throw new Error('Instituição não localizada.');
  const rows=(kind==='process'?m.processes:m.offers).filter(r=>(!q.signal||r.signals.includes(q.signal))&&(!id||(kind==='process'?[r.principal,r.participant].includes(id):r.institution===id))&&matches_(r,kind==='process'?['id','sigla','edital','mechanism','action','limits']:['id','process','campus','course'],term));
  const page=page_(rows.sort((a,b)=>a.id.localeCompare(b.id,'pt-BR',{numeric:true})),q.page,q.limit);
  return {version:s.version,token:s.token,summary:m.summary,profiles:m.profiles,processSignals:m.processSignals,offerSignals:m.offerSignals,kind,...page};
}
function researchProfile_(id,token){
  if(typeof id!=='string'||!id||id.length>40)throw new Error('Instituição inválida.');
  const s=researchSnapshot_(token),m=s.model,p=m.profiles.find(i=>i.id===id);
  if(!p)throw new Error('Instituição não localizada.');
  const processes=m.processes.filter(x=>[x.principal,x.participant].includes(id)),offers=m.offers.filter(x=>x.institution===id);
  return {version:s.version,token:s.token,profile:p,distributions:{processTypes:distribution_(processes,'type'),mechanisms:distribution_(processes,'mechanism'),levels:distribution_(processes,'level'),offerYears:distribution_(offers,'year'),campuses:distribution_(offers,'campus'),courses:distribution_(offers,'course')},
    processPreview:page_(processes.sort((a,b)=>a.id.localeCompare(b.id,'pt-BR',{numeric:true})),1,20),offerPreview:page_(offers.sort((a,b)=>a.id.localeCompare(b.id,'pt-BR',{numeric:true})),1,20)};
}
function apiResearchDashboard(session,q){authenticated_(session);return researchDashboard_(q);}
function apiResearchProfile(session,id,token){authenticated_(session);return researchProfile_(id,token);}

function researchComparison_(q){
  if(!q||typeof q!=='object'||Array.isArray(q)||typeof q.a!=='string'||typeof q.b!=='string'||!q.a||!q.b||q.a.length>40||q.b.length>40||q.a===q.b||typeof q.year!=='string'||! /^\d{4}$/.test(q.year))throw new Error('Selecione duas instituições diferentes e um ano de ingresso exato.');
  const s=researchSnapshot_(q.token),m=s.model;
  const a=m.profiles.find(p=>p.id===q.a),b=m.profiles.find(p=>p.id===q.b);
  if(!a||!b)throw new Error('Instituição não localizada.');
  function scope(p){
    const pp=m.processes.filter(r=>r.year===q.year&&[r.principal,r.participant].includes(p.id)),oo=m.offers.filter(r=>r.year===q.year&&r.institution===p.id);
    const primary=pp.filter(r=>r.principal===p.id).length;
    return {institution:{id:p.id,sigla:p.sigla,name:p.name,region:p.region,uf:p.uf},primary,participant:pp.length-primary,...researchStats_(pp,oo),mechanisms:distribution_(pp,'mechanism'),levels:distribution_(pp,'level'),processIds:pp.map(r=>r.id)};
  }
  const left=scope(a),right=scope(b),rightIds=new Set(right.processIds),shared=left.processIds.filter(id=>rightIds.has(id)).length;
  delete left.processIds;delete right.processIds;
  return {version:s.version,year:q.year,left,right,sharedProcesses:shared,unassignedOffers:m.offers.filter(r=>r.year===q.year&&!r.institution).length,limitation:'Contagens de registros, por ano exato. Não são totais de vagas, pessoas ou desempenho. Recortes compartilhados aparecem nos dois perfis. Ofertas não conciliadas ficam fora dos perfis.'};
}
function apiResearchCompare(session,q){authenticated_(session);return researchComparison_(q);}
