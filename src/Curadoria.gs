// E10-A.3: append-only proposal/review staging. NEVER write to APP.spreadsheetId.
const CURATION = Object.freeze({
  mode:'CURADORIA_STAGING_V1', maxEvents:2000, maxJson:40000,
  headers:['id_evento','evento_json'], configTab:'Curadoria_config', eventsTab:'Curadoria_eventos',
  roles:['ADMIN','REVIEWER','RESEARCHER'], reviewers:['ADMIN','REVIEWER'],
  source:['Documentos','Evidencias','Instituicoes','Processos','Processo_documento','Qualidade_dados'],
  entities:{
    Documentos:{key:'id_documento',label:'Documento',fields:[
      ['id_instituicao','Instituição vinculada','institution',false,30],
      ['sigla_if_universo_original','Instituição / universo conforme a fonte','text',false,220],
      ['tipo_documental','Tipo documental','text',true,160],
      ['numero_ato','Número do ato','text',false,160],
      ['versao','Versão / retificação','text',false,240],
      ['data_ato_publicacao_original','Data do ato conforme a fonte','text',false,240],
      ['fonte_url','URL da fonte','url',true,1800],
      ['data_consulta','Data da consulta (DD/MM/AAAA)','date',true,10],
      ['acesso_leitura','Acesso e leitura efetivamente realizados','long',true,1500],
      ['localizador','Localizador documental','long',false,1500],
      ['limite_proxima_acao','Limites e próxima ação','long',false,2000]
    ]},
    Evidencias:{key:'id_evidencia',label:'Evidência',fields:[
      ['id_documento','Documento vinculado','document',true,30],
      ['id_processo','Processo / recorte, quando aplicável','process',false,30],
      ['campo','Campo ou tema investigado','text',true,240],
      ['achado','Achado documental','long',true,2000],
      ['localizador','Página, item, quadro ou trecho','long',false,1000],
      ['situacao_original','Situação conforme a pesquisa','text',true,240],
      ['fonte_url','URL da fonte','url',true,1800],
      ['data_consulta','Data da consulta (DD/MM/AAAA)','date',true,10],
      ['ressalva','Ressalvas / limites','long',false,2000],
      ['id_qualidade','Qualidade do achado','quality',true,30],
      ['nivel_documental_achado','Nível documental efetivamente examinado','level',true,2]
    ]}
  }
});
function digestCur_(text) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,text,Utilities.Charset.UTF_8)
    .map(b=>((b+256)%256).toString(16).padStart(2,'0')).join('');
}
function stableCur_(v) {
  if(v===null||typeof v!=='object')return JSON.stringify(v);
  if(Array.isArray(v))return '['+v.map(stableCur_).join(',')+']';
  return '{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+stableCur_(v[k])).join(',')+'}';
}
function roleCur_(session,review,p) {
  const u=authenticated_(session,p);
  if(!(review?CURATION.reviewers:CURATION.roles).includes(u.role))throw new Error('Acesso à curadoria não autorizado.');
  return u;
}
function entityCur_(name) {
  if(typeof name!=='string'||!Object.prototype.hasOwnProperty.call(CURATION.entities,name))throw new Error('Entidade não permitida.');
  return CURATION.entities[name];
}
function plainCur_(v) {return v&&typeof v==='object'&&!Array.isArray(v);}
function requestCur_(v) {if(typeof v!=='string'||!(/^[a-f0-9]{32}$/).test(v))throw new Error('Identificador de requisição inválido.');return v;}
function reasonCur_(v) {if(typeof v!=='string'||v.trim().length<10||v.trim().length>1200)throw new Error('Informe uma justificativa de 10 a 1.200 caracteres.');return v.trim();}
function dateCur_(v) {
  const m=/^(\d{2})\/(\d{2})\/(\d{4})$/.exec(v);
  if(!m)return false;
  const d=new Date(Date.UTC(Number(m[3]),Number(m[2])-1,Number(m[1])));
  return Number(m[3])>=1900&&d.getUTCFullYear()===Number(m[3])&&d.getUTCMonth()===Number(m[2])-1&&d.getUTCDate()===Number(m[1]);
}
function fieldCur_(field,value,existing) {
  if(value===null||value==='')return null;
  if(typeof value!=='string')throw new Error('Valor inválido para '+field[1]+'.');
  // Unchanged legacy content is not normalized by an unrelated edit.
  if(value===existing)return existing;
  const v=value.trim(); if(!v)return null;
  if(v.length>field[4])throw new Error('Limite excedido: '+field[1]+'.');
  if(field[2]==='url'&&!/^https?:\/\/[^<>\s]+$/i.test(v))throw new Error('URL inválida: '+field[1]+'.');
  if(field[2]==='date'&&!dateCur_(v))throw new Error('Data inválida: '+field[1]+'. Use DD/MM/AAAA.');
  if(field[2]==='level'&&!/^D[0-5]$/.test(v))throw new Error('Nível documental inválido.');
  return v;
}
function sourceCur_(expected) {return snapshot_(CURATION.source,expected);}
function recordCur_(s,entity,id) {
  const def=entityCur_(entity);
  const row=s.tables[entity].find(r=>r[def.key]===id);
  if(!row)throw new Error('Registro não localizado na base de referência.');
  return row;
}
function rowFingerprintCur_(row) {return digestCur_(stableCur_(row));}
function optionsCur_(s) {
  const t=s.tables, option=(r,id,label)=>({id:r[id],label:r[id]+' — '+label});
  return {
    institution:t.Instituicoes.map(r=>option(r,'id_instituicao',r.sigla)),
    process:t.Processos.map(r=>option(r,'id_processo',[r.sigla_if_principal,r.edital_original,r.ano_ingresso].filter(Boolean).join(' · '))),
    document:t.Documentos.map(r=>option(r,'id_documento',[r.tipo_documental,r.numero_ato,r.versao].filter(Boolean).join(' · '))),
    quality:t.Qualidade_dados.map(r=>option(r,'id_qualidade',r.situacao)),
    level:['D0','D1','D2','D3','D4','D5'].map(id=>({id,label:id})),
    targets:{
      Documentos:t.Documentos.map(r=>option(r,'id_documento',[r.sigla_if_universo_original,r.tipo_documental,r.numero_ato,r.versao].filter(Boolean).join(' · '))),
      Evidencias:t.Evidencias.map(r=>option(r,'id_evidencia',[r.id_processo,r.id_documento,r.campo].filter(Boolean).join(' · ')))
    }
  };
}
function validateProposalCur_(s, input) {
  const def=entityCur_(input.entity);
  if(!['CREATE','UPDATE'].includes(input.operation)||!plainCur_(input.data))throw new Error('Proposta inválida.');
  const isNew=input.operation==='CREATE';
  if(isNew&&(input.target!==null||input.beforeHash!==null))throw new Error('Inclusão não pode reservar identificador oficial.');
  if(!isNew&&(typeof input.target!=='string'||!input.target||typeof input.beforeHash!=='string'||!/^[a-f0-9]{64}$/.test(input.beforeHash)))throw new Error('Identificador ou versão do registro inválidos.');
  const old=isNew?null:recordCur_(s,input.entity,input.target);
  if(old&&rowFingerprintCur_(old)!==input.beforeHash)throw new Error('O registro de origem mudou. Reabra e reconcilie a proposta.');
  if(Object.keys(input.data).some(k=>!def.fields.some(f=>f[0]===k)))throw new Error('Campo fora do contrato de curadoria.');
  const patch=Object.create(null),effective=Object.assign({},old||{});
  for(const f of def.fields){
    const k=f[0],has=Object.prototype.hasOwnProperty.call(input.data,k);
    if(has){const v=fieldCur_(f,input.data[k],old?old[k]:undefined);if(isNew?v!==null:v!==old[k]){patch[k]=v;effective[k]=v;}}
    if(f[3]&&isNew&&(effective[k]===null||effective[k]===undefined||effective[k]===''))throw new Error('Preencha '+f[1]+'.');
    if(f[3]&&!isNew&&has&&old[k]!=null&&effective[k]===null)throw new Error('Não remova o valor obrigatório nesta interface: '+f[1]+'.');
  }
  if(!Object.keys(patch).length)throw new Error('Nenhuma alteração válida informada.');
  const lookups={institution:['Instituicoes','id_instituicao'],process:['Processos','id_processo'],document:['Documentos','id_documento'],quality:['Qualidade_dados','id_qualidade']};
  for(const f of def.fields) {
    const lookup=lookups[f[2]],v=effective[f[0]];
    if(lookup&&v&&!s.tables[lookup[0]].some(r=>r[lookup[1]]===v))throw new Error('Referência inexistente: '+f[1]+'.');
  }
  const warnings=[];
  if(input.entity==='Documentos'){
    if(effective.fonte_url&&s.tables.Documentos.some(r=>r.id_documento!==input.target&&r.fonte_url===effective.fonte_url))warnings.push('URL já cadastrada em outro documento. Verifique se é outra versão ou duplicidade.');
    if(isNew||['data_ato_publicacao_original','versao','fonte_url'].some(k=>Object.prototype.hasOwnProperty.call(patch,k)))warnings.push('Normalização de datas, versões e relações documentais exige revisão antes de aplicar.');
  }else{
    if(effective.id_processo&&effective.id_documento&&!s.tables.Processo_documento.some(r=>r.id_processo===effective.id_processo&&r.id_documento===effective.id_documento))warnings.push('Par processo–documento ainda sem vínculo cadastrado. Conciliar antes de aplicar.');
    if(effective.id_documento&&effective.fonte_url){const d=s.tables.Documentos.find(r=>r.id_documento===effective.id_documento);if(d&&d.fonte_url!==effective.fonte_url)warnings.push('URL do achado difere da URL do documento. Conferir a proveniência.');}
    if(['QD06','QD07','QD08','QD09','QD10','QD11','QD12'].includes(effective.id_qualidade)&&!effective.ressalva)warnings.push('Qualidade exige interpretação cuidadosa; registre as ressalvas na revisão.');
  }
  const before=old?Object.fromEntries(Object.keys(patch).map(k=>[k,old[k]??null])):null;
  return {patch,before,warnings,baseToken:s.token};
}
function stagingCur_(p) {
  const id=p.getProperty('CURATION_SPREADSHEET_ID'),marker=p.getProperty('CURATION_MARKER');
  if(!id||!marker)throw new Error('Fila de curadoria ainda não configurada pelo implantador.');
  if(id===APP.spreadsheetId||!/^[A-Za-z0-9_-]{20,}$/.test(id))throw new Error('Destino de curadoria inválido.');
  return {id,marker};
}
function configRowsCur_(marker) {return [['modo',CURATION.mode],['marcador',marker],['base_referencia',APP.spreadsheetId]];}
function readQueueCur_(p) {
  const dest=stagingCur_(p);
  const response=Sheets.Spreadsheets.Values.batchGet(dest.id,{
    ranges:["'"+CURATION.configTab+"'!A1:B3","'"+CURATION.eventsTab+"'!A1:B"+(CURATION.maxEvents+2)],
    valueRenderOption:'UNFORMATTED_VALUE',majorDimension:'ROWS'
  });
  const ranges=response.valueRanges;
  if(!ranges||ranges.length!==2||stableCur_(ranges[0].values||[])!==stableCur_(configRowsCur_(dest.marker)))throw new Error('Identidade da fila de curadoria não confirmada.');
  const rows=ranges[1].values||[];
  if(stableCur_(rows[0]||[])!==stableCur_(CURATION.headers)||rows.length>CURATION.maxEvents+1)throw new Error('Estrutura ou capacidade da fila inválida.');
  const events=new Map(),proposals=new Map();
  for(const row of rows.slice(1)) {
    let e;
    try{if(row.length!==2||typeof row[1]!=='string')throw new Error();e=JSON.parse(row[1]);}catch(_){throw new Error('Fila com registro inválido. Suspenda a curadoria e investigue.');}
    if(!plainCur_(e)||e.eventId!==row[0]||!/^CE[a-f0-9]{64}$/.test(e.eventId)||events.has(e.eventId)||typeof e.actor!=='string'||!canonicalEmail_(e.actor)||!AUTH.roles.includes(e.role)||typeof e.requestHash!=='string'||!e.at)throw new Error('Fila com identidade inválida.');
    events.set(e.eventId,e);
    if(e.kind==='SUBMIT'){
      if(e.proposalId!=='CP'+e.eventId.slice(2)||proposals.has(e.proposalId)||!CURATION.roles.includes(e.role)||!plainCur_(e.proposal)||!Object.prototype.hasOwnProperty.call(CURATION.entities,e.proposal.entity)||!['CREATE','UPDATE'].includes(e.proposal.operation)||!plainCur_(e.proposal.patch))throw new Error('Fila com proposta inválida.');
      proposals.set(e.proposalId,{submission:e,review:null,status:'PENDING'});
    }else if(e.kind==='REVIEW'){
      const q=proposals.get(e.proposalId);
      if(!q||q.review||q.submission.actor===e.actor||!CURATION.reviewers.includes(e.role)||!['APPROVED','REJECTED'].includes(e.decision))throw new Error('Fila com decisão inválida.');
      q.review=e;q.status=e.decision;
    }else throw new Error('Tipo de evento desconhecido.');
  }
  return {dest,events,proposals};
}
function appendCur_(queue,event) {
  if(queue.dest.id===APP.spreadsheetId||queue.events.size>=CURATION.maxEvents)throw new Error('Destino ou capacidade da fila inválido.');
  const json=JSON.stringify(event);
  if(json.length>CURATION.maxJson)throw new Error('Proposta excede o tamanho máximo.');
  const result=Sheets.Spreadsheets.Values.append({values:[[event.eventId,json]]},queue.dest.id,"'"+CURATION.eventsTab+"'!A:B",{valueInputOption:'RAW',insertDataOption:'INSERT_ROWS'});
  if(!result.updates||result.updates.updatedRows!==1)throw new Error('Não foi possível confirmar a gravação. Repita a mesma solicitação.');
}
function eventIdCur_(actor,id) {return 'CE'+digestCur_(actor.email+'|'+requestCur_(id));}
function replayCur_(queue,id,hash) {
  const prior=queue.events.get(id);
  if(prior&&prior.requestHash!==hash)throw new Error('Requisição reutilizada com conteúdo diferente.');
  return prior||null;
}
// Run from Apps Script editor only, once. Creates a separate empty private workbook.
function setupCuration_() {
  return lockedAuth_(()=>{
    const p=authProps_();authSecret_(p);roster_(p);
    if(p.getProperty('CURATION_SPREADSHEET_ID')||p.getProperty('CURATION_MARKER')) {
      const q=readQueueCur_(p);return {id:q.dest.id,existing:true};
    }
    const marker=Utilities.getUuid();
    const created=Sheets.Spreadsheets.create({properties:{title:'Observatório Ingresso — fila interna de curadoria (isolada)',locale:'pt_BR',timeZone:'America/Sao_Paulo'},sheets:[
      {properties:{title:CURATION.configTab,gridProperties:{rowCount:3,columnCount:2}}},
      {properties:{title:CURATION.eventsTab,gridProperties:{rowCount:CURATION.maxEvents+2,columnCount:2,frozenRowCount:1}}}
    ]});
    const id=created.spreadsheetId;
    if(!id||id===APP.spreadsheetId)throw new Error('Destino isolado não confirmado.');
    Sheets.Spreadsheets.Values.batchUpdate({valueInputOption:'RAW',data:[
      {range:"'"+CURATION.configTab+"'!A1:B3",values:configRowsCur_(marker)},
      {range:"'"+CURATION.eventsTab+"'!A1:B1",values:[CURATION.headers]}
    ]},id);
    p.setProperties({CURATION_SPREADSHEET_ID:id,CURATION_MARKER:marker});
    readQueueCur_(p);
    console.info('Fila isolada criada; mantenha seu acesso restrito ao implantador.');
    return {id,existing:false};
  });
}
function apiCurateInit(session) {
  const p=authProps_();roleCur_(session,false,p);
  readQueueCur_(p);
  const s=sourceCur_();
  return {schema:CURATION.entities,options:optionsCur_(s),token:s.token,version:s.version.content};
}
function apiCurateLoad(session,entity,id,token) {
  roleCur_(session,false);
  if(typeof token!=='string'||!token||typeof id!=='string'||id.length>40)throw new Error('Consulta inválida.');
  const s=sourceCur_(token),row=recordCur_(s,entity,id);
  return {record:row,beforeHash:rowFingerprintCur_(row),token:s.token};
}
function apiCurateSubmit(session,input) {
  if(!plainCur_(input))throw new Error('Proposta inválida.');
  return lockedAuth_(()=>{
    const p=authProps_(),actor=roleCur_(session,false,p),q=readQueueCur_(p);
    const req={entity:input.entity,operation:input.operation,target:input.target??null,beforeHash:input.beforeHash??null,baseToken:input.baseToken,data:input.data,reason:reasonCur_(input.reason)};
    if(typeof req.baseToken!=='string'||!req.baseToken||req.baseToken.length>300||!plainCur_(req.data)||JSON.stringify(req.data).length>30000)throw new Error('Proposta inválida.');
    const id=eventIdCur_(actor,input.requestId),hash=digestCur_(stableCur_(req)),prior=replayCur_(q,id,hash);
    if(prior)return {proposalId:prior.proposalId,status:q.proposals.get(prior.proposalId).status,replayed:true};
    const checked=validateProposalCur_(sourceCur_(req.baseToken),req);
    const proposalId='CP'+id.slice(2);
    const event={eventId:id,proposalId,kind:'SUBMIT',requestHash:hash,actor:actor.email,role:actor.role,at:new Date().toISOString(),proposal:{entity:req.entity,operation:req.operation,target:req.target,beforeHash:req.beforeHash,baseToken:req.baseToken,reason:req.reason,patch:checked.patch,before:checked.before,warnings:checked.warnings}};
    appendCur_(q,event);
    return {proposalId,status:'PENDING',warnings:checked.warnings,replayed:false};
  });
}
function apiCurateList(session,query) {
  const p=authProps_(),actor=roleCur_(session,false,p),q=readQueueCur_(p);
  if(!plainCur_(query)||!['','PENDING','APPROVED','REJECTED'].includes(query.status))throw new Error('Filtro inválido.');
  const canReview=CURATION.reviewers.includes(actor.role);
  const rows=[...q.proposals.values()].filter(x=>(canReview||x.submission.actor===actor.email)&&(!query.status||x.status===query.status)).reverse().map(x=>({
    proposalId:x.submission.proposalId,at:x.submission.at,actor:x.submission.actor,status:x.status,proposal:x.submission.proposal,
    review:x.review?{actor:x.review.actor,at:x.review.at,reason:x.review.reason,decision:x.review.decision,baseToken:x.review.baseToken,warnings:x.review.warnings}:null,
    canReview:canReview&&x.status==='PENDING'&&x.submission.actor!==actor.email
  }));
  // Keep response bounded, with per-record detail included for comparison.
  if(!Number.isInteger(query.limit)||query.limit>20)throw new Error('Limite de curadoria inválido.');
  return page_(rows,query.page,query.limit);
}
function apiCurateReview(session,input) {
  if(!plainCur_(input)||!['APPROVED','REJECTED'].includes(input.decision)||typeof input.proposalId!=='string'||!/^CP[a-f0-9]{64}$/.test(input.proposalId))throw new Error('Decisão inválida.');
  return lockedAuth_(()=>{
    const p=authProps_(),actor=roleCur_(session,true,p),q=readQueueCur_(p);
    const req={proposalId:input.proposalId,decision:input.decision,reason:reasonCur_(input.reason)};
    const id=eventIdCur_(actor,input.requestId),hash=digestCur_(stableCur_(req)),prior=replayCur_(q,id,hash);
    if(prior)return {proposalId:prior.proposalId,status:prior.decision,replayed:true};
    const item=q.proposals.get(req.proposalId);
    if(!item||item.status!=='PENDING')throw new Error('Proposta não encontrada ou já decidida.');
    if(item.submission.actor===actor.email)throw new Error('A revisão deve ser realizada por outra pessoa.');
    const x=item.submission.proposal;let checked=null;
    if(req.decision==='APPROVED')checked=validateProposalCur_(sourceCur_(),{entity:x.entity,operation:x.operation,target:x.target,beforeHash:x.beforeHash,data:x.patch});
    const event={eventId:id,proposalId:req.proposalId,kind:'REVIEW',requestHash:hash,actor:actor.email,role:actor.role,at:new Date().toISOString(),decision:req.decision,reason:req.reason,baseToken:checked?checked.baseToken:null,warnings:checked?checked.warnings:[]};
    appendCur_(q,event);
    return {proposalId:req.proposalId,status:req.decision,replayed:false};
  });
}
