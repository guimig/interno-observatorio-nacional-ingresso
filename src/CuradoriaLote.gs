// E10-A.7: bounded TSV import, preview and atomic append to staging.
// Existing research rows remain read-only; active proposals reserve their candidate identity.
const BATCH_CUR=Object.freeze({maxRows:25,maxText:150000,maxJson:400000,meta:['operacao','registro_id','justificativa'],clear:'__NULO__'});
function identityCur_(p) {
  const v=p.patch||{},n=k=>normalized_(v[k]),r=k=>String(v[k]??'').trim();
  if(p.operation==='UPDATE')return stableCur_([p.entity,'UPDATE',p.target]);
  let keys;
  switch(p.entity){
    case 'Documentos':keys=[r('fonte_url'),n('tipo_documental'),n('numero_ato'),n('versao')];break;
    case 'Evidencias':keys=[r('id_documento'),r('id_processo'),n('campo'),n('localizador'),n('achado')];break;
    case 'Processos':keys=[r('id_instituicao'),r('id_instituicao_participante'),r('ano_ingresso'),n('edital_original'),n('escopo'),n('tipo_selecao'),r('id_processo_grupo')];break;
    case 'Ofertas':keys=[r('id_processo'),r('id_campus'),r('id_curso'),r('ano_ingresso'),n('turno_original')];break;
    case 'Campi':keys=[r('id_instituicao'),n('nome_observado')];break;
    case 'Cursos':keys=[n('denominacao_observada'),r('codigo_oficial'),n('versao_cnct')];break;
    case 'Cotas_modalidade':keys=[r('id_oferta'),r('id_modalidade')];break;
    case 'Demanda_modalidade':keys=[r('id_documento'),r('id_alvo'),r('id_modalidade')];break;
    default:throw new Error('Entidade fora do contrato de conflito.');
  }
  return stableCur_([p.entity,'CREATE',...keys]);
}
function activeConflictCur_(queue,p,ignoreId,approvedOnly) {
  const key=identityCur_(p);
  for(const [id,item] of queue.proposals)if(id!==ignoreId&&(approvedOnly?item.status==='APPROVED':['PENDING','APPROVED'].includes(item.status))&&identityCur_(item.submission.proposal)===key)return true;
  return false;
}
function assertNoConflictCur_(queue,p,ignoreId,approvedOnly) {
  if(activeConflictCur_(queue,p,ignoreId,approvedOnly))throw new Error('Já existe proposta ativa para a mesma identidade. Concilie com a revisão antes de repetir a alteração.');
}
function parseTsvCur_(input) {
  if(typeof input!=='string'||input.length>BATCH_CUR.maxText)throw new Error('Conteúdo TSV excede o limite ou é inválido.');
  const text=input.replace(/^\uFEFF/,'');
  if(!text.trim())throw new Error('Cole o cabeçalho e os registros TSV.');
  const rows=[];let row=[],field='',quoted=false,closed=false;
  const endField=()=>{row.push(field);field='';closed=false;};
  const endRow=()=>{endField();if(row.some(v=>v.trim()!==''))rows.push(row);row=[];if(rows.length>BATCH_CUR.maxRows+1)throw new Error('Máximo de '+BATCH_CUR.maxRows+' registros por lote.');};
  for(let i=0;i<text.length;i++){
    const ch=text[i];
    if(quoted){if(ch==='"'){if(text[i+1]==='"'){field+='"';i++;}else{quoted=false;closed=true;}}else{field+=ch;}continue;}
    if(ch==='\t'){endField();continue;}
    if(ch==='\n'||ch==='\r'){if(ch==='\r'&&text[i+1]==='\n')i++;endRow();continue;}
    if(closed)throw new Error('TSV inválido: caractere após fechamento de aspas.');
    if(ch==='"'&&field===''){quoted=true;continue;}
    field+=ch;
  }
  if(quoted)throw new Error('TSV inválido: aspas não encerradas.');
  if(field!==''||row.length||closed)endRow();
  if(rows.length<2)throw new Error('Inclua ao menos um registro após o cabeçalho.');
  return rows;
}
function prepareBatchCur_(input) {
  if(!plainCur_(input))throw new Error('Lote inválido.');
  const entity=input.entity,def=entityCur_(entity),scope=scopeCur_(entity,input.scope,false),batchId=requestCur_(input.batchId);
  if(typeof input.baseToken!=='string'||!input.baseToken||input.baseToken.length>300)throw new Error('Atualize a referência antes de importar.');
  const parsed=parseTsvCur_(input.text),header=parsed[0].map(v=>v.trim()),known=new Set(BATCH_CUR.meta.concat(def.fields.map(f=>f[0])));
  if(new Set(header).size!==header.length||header.some(k=>!known.has(k))||BATCH_CUR.meta.some(k=>!header.includes(k))||header.length<=BATCH_CUR.meta.length)throw new Error('Cabeçalho inválido: use operacao, registro_id, justificativa e os nomes técnicos do modelo, sem duplicidades.');
  const entries=parsed.slice(1).map((row,i)=>{
    if(row.length>header.length)return {row:i+1,error:'Quantidade de colunas excede o cabeçalho.'};
    const record=Object.fromEntries(header.map((k,j)=>[k,row[j]??'']));
    const verb=record.operacao.trim().toUpperCase(),operation=({INCLUIR:'CREATE',ALTERAR:'UPDATE',CREATE:'CREATE',UPDATE:'UPDATE'})[verb];
    if(!operation)return {row:i+1,error:'Operação deve ser INCLUIR ou ALTERAR.'};
    const target=record.registro_id.trim()||null;
    if((operation==='CREATE'&&target!==null)||(operation==='UPDATE'&&(!target||target.length>160)))return {row:i+1,error:'Inclusão sem ID definitivo; alteração exige ID existente.'};
    const data=Object.create(null);
    for(const key of header.filter(k=>!BATCH_CUR.meta.includes(k))){
      const v=record[key];if(v.trim()==='')continue;
      data[key]=v.trim()===BATCH_CUR.clear?null:v;
    }
    return {row:i+1,operation,target,data,reason:record.justificativa};
  });
  const request={entity,scope,baseToken:input.baseToken,batchId,text:input.text};
  return {...request,entries,hash:digestCur_(stableCur_(request))};
}
function validateBatchCur_(q,req,s) {
  if(q.events.size+req.entries.length>CURATION.maxEvents)throw new Error('Capacidade da fila insuficiente para o lote completo.');
  const defaults=scopeDefaultsCur_(s,req.entity,req.scope),identities=new Set();
  return req.entries.map(entry=>{
    try{
      if(entry.error)throw new Error(entry.error);
      const reason=reasonCur_(entry.reason),beforeHash=entry.operation==='UPDATE'?rowFingerprintCur_(recordCur_(s,req.entity,entry.target)):null;
      const data=entry.operation==='CREATE'?Object.assign(Object.create(null),defaults,entry.data):entry.data;
      const checked=validateProposalCur_(s,{entity:req.entity,scope:req.scope,operation:entry.operation,target:entry.target,beforeHash,data});
      const proposal={entity:req.entity,scope:req.scope,operation:entry.operation,target:entry.target,beforeHash,baseToken:s.token,reason,patch:checked.patch,before:checked.before,warnings:checked.warnings};
      const identity=identityCur_(proposal);
      if(identities.has(identity))throw new Error('Identidade repetida dentro do lote.');
      assertNoConflictCur_(q,proposal,null,false);
      identities.add(identity);
      return {row:entry.row,valid:true,proposal};
    }catch(e){return {row:entry.row,valid:false,error:e.message||String(e)};}
  });
}
function batchPreviewHashCur_(p,actor,req,result) {
  return mac_(authSecret_(p),'preview-batch:'+actor.email+':'+req.hash+':'+stableCur_(result));
}
function batchEventIdCur_(actor,batchId,index) {return 'CE'+digestCur_(actor.email+'|batch|'+batchId+'|'+index);}
function appendBatchCur_(queue,events) {
  if(!events.length||queue.dest.id===APP.spreadsheetId||queue.events.size+events.length>CURATION.maxEvents)throw new Error('Destino ou capacidade da fila inválido.');
  const rows=events.map(event=>{const json=JSON.stringify(event);if(json.length>CURATION.maxJson)throw new Error('Uma proposta excede o tamanho máximo.');return [event.eventId,json];});
  if(JSON.stringify(rows).length>BATCH_CUR.maxJson)throw new Error('Lote excede o tamanho total permitido; divida-o.');
  const result=Sheets.Spreadsheets.Values.append({values:rows},queue.dest.id,"'"+CURATION.eventsTab+"'!A:B",{valueInputOption:'RAW',insertDataOption:'INSERT_ROWS'});
  if(!result.updates||result.updates.updatedRows!==events.length)throw new Error('Gravação não confirmada. Repita exatamente a mesma solicitação; não crie novo lote.');
}
function replayBatchCur_(queue,actor,req) {
  const prior=[...queue.events.values()].filter(e=>e.kind==='SUBMIT'&&e.actor===actor.email&&e.batchId===req.batchId);
  if(!prior.length)return null;
  if(prior.length!==req.entries.length||prior.some(e=>e.batchHash!==req.hash))throw new Error('Lote reutilizado com conteúdo diferente ou gravação parcial. Suspenda e concilie a fila.');
  const ordered=req.entries.map((_,i)=>queue.events.get(batchEventIdCur_(actor,req.batchId,i)));
  if(ordered.some((e,i)=>!e||e.batchHash!==req.hash||e.batchId!==req.batchId||e.batchIndex!==i||e.actor!==actor.email||e.kind!=='SUBMIT'))throw new Error('Lote com eventos inconsistentes. Suspenda e concilie a fila.');
  return {replayed:true,items:ordered.map(e=>({proposalId:e.proposalId,status:queue.proposals.get(e.proposalId).status}))};
}
function apiCurateBatchPreview(session,input) {
  const p=authProps_(),actor=roleCur_(session,false,p),req=prepareBatchCur_(input),q=readQueueCur_(p);
  const prior=replayBatchCur_(q,actor,req);
  if(prior)throw new Error('Este lote já foi registrado. Consulte a fila ou prepare um novo lote.');
  const result=validateBatchCur_(q,req,sourceCur_(req.baseToken,req.entity,req.scope));
  const valid=result.every(r=>r.valid);
  return {valid,rows:result,previewHash:valid?batchPreviewHashCur_(p,actor,req,result):null};
}
function apiCurateBatchSubmit(session,input) {
  if(!plainCur_(input)||typeof input.previewHash!=='string'||!/^[a-f0-9]{64}$/.test(input.previewHash))throw new Error('Prévia obrigatória antes de registrar lote.');
  return lockedAuth_(()=>{
    const p=authProps_(),actor=roleCur_(session,false,p),req=prepareBatchCur_(input),q=readQueueCur_(p);
    const prior=replayBatchCur_(q,actor,req);if(prior)return prior;
    const result=validateBatchCur_(q,req,sourceCur_(req.baseToken,req.entity,req.scope));
    if(result.some(r=>!r.valid))throw new Error('Lote ficou inválido ou conflitante. Gere nova prévia; nenhum registro foi incluído.');
    if(!sameSecret_(input.previewHash,batchPreviewHashCur_(p,actor,req,result)))throw new Error('Prévia desatualizada ou inválida. Gere nova prévia.');
    const at=new Date().toISOString(),events=result.map((r,i)=>{
      const eventId=batchEventIdCur_(actor,req.batchId,i);
      return {eventId,proposalId:'CP'+eventId.slice(2),kind:'SUBMIT',requestHash:digestCur_(req.hash+'|'+i),actor:actor.email,role:actor.role,at,batchId:req.batchId,batchHash:req.hash,batchIndex:i,batchSize:result.length,proposal:r.proposal};
    });
    appendBatchCur_(q,events);
    return {replayed:false,items:events.map(e=>({proposalId:e.proposalId,status:'PENDING'}))};
  });
}
