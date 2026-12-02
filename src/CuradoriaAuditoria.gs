// E10-A.9 (queue only): integrity digest, owner-only checkpoint and isolated rehearsal.
// Checkpoints are deliberately incompatible with the live staging marker.
const AUDIT_CUR=Object.freeze({config:'Checkpoint_config',events:'Curadoria_eventos',checkpoint:'CURADORIA_CHECKPOINT_V1',rehearsal:'CURADORIA_RECOVERY_REHEARSAL_V1',chunkChars:350000});
function validateBatchEventsCur_(events) {
  const groups=new Map();
  for(const e of events.values()){
    if(e.kind!=='SUBMIT'||e.batchId==null)continue;
    if(typeof e.batchId!=='string'||!/^[a-f0-9]{32}$/.test(e.batchId)||typeof e.batchHash!=='string'||!/^[a-f0-9]{64}$/.test(e.batchHash)||!Number.isInteger(e.batchIndex)||e.batchIndex<0||e.batchIndex>=BATCH_CUR.maxRows||(e.batchSize!=null&&(!Number.isInteger(e.batchSize)||e.batchSize<1||e.batchSize>BATCH_CUR.maxRows||e.batchIndex>=e.batchSize)))throw new Error('Lote com metadados inválidos.');
    const key=e.actor+'|'+e.batchId,g=groups.get(key)||{hash:e.batchHash,size:e.batchSize??null,index:new Set()};
    if(g.hash!==e.batchHash||g.size!==(e.batchSize??null)||g.index.has(e.batchIndex))throw new Error('Lote com identidade ou índices inconsistentes.');
    g.index.add(e.batchIndex);groups.set(key,g);
  }
  let legacy=0;
  for(const g of groups.values()){
    const n=g.size??g.index.size;
    if(g.size===null)legacy++;
    if(g.index.size!==n||Array.from({length:n},(_,i)=>i).some(i=>!g.index.has(i)))throw new Error('Lote com gravação parcial. Suspenda e concilie a fila.');
  }
  return {total:groups.size,legacyWithoutSize:legacy};
}
function digestQueueCur_(events) {
  let hash=digestCur_('CURADORIA_QUEUE_DIGEST_V1'),chunk=[];
  const flush=()=>{if(chunk.length){hash=digestCur_(hash+'|'+digestCur_(stableCur_(chunk)));chunk=[];}};
  for(const event of events.values()){chunk.push(event);if(chunk.length>=20)flush();}
  flush();return hash;
}
function auditQueueCur_(q) {
  const counts={PENDING:0,APPROVED:0,REJECTED:0};
  for(const item of q.proposals.values())counts[item.status]++;
  return {eventCount:q.events.size,proposalCount:q.proposals.size,status:counts,batches:q.batches,capacity:CURATION.maxEvents,remaining:CURATION.maxEvents-q.events.size,digest:digestQueueCur_(q.events),mode:CURATION.mode};
}
function safeCheckpointMetaCur_(p,key) {
  const m=readJson_(p,key,null);
  return m?{createdAt:m.createdAt,mode:m.mode,eventCount:m.eventCount,digest:m.digest}:null;
}
function apiCurateAudit(session) {
  const p=authProps_();requireAdmin_(session,p);
  return {...auditQueueCur_(readQueueCur_(p)),checkpoint:safeCheckpointMetaCur_(p,'CURATION_LAST_CHECKPOINT_JSON'),rehearsal:safeCheckpointMetaCur_(p,'CURATION_LAST_REHEARSAL_JSON'),limit:'Digest da fila observado; não é assinatura inviolável, backup integral da pesquisa ou autorização de aplicação.'};
}
function checkpointConfigCur_(meta) {
  return [['modo',meta.mode],['origem',meta.origin],['base_referencia',APP.spreadsheetId],['criado_em',meta.createdAt],['quantidade_eventos',String(meta.eventCount)],['digest',meta.digest]];
}
function readCheckpointCur_(meta,liveId) {
  if(!plainCur_(meta)||typeof meta.id!=='string'||meta.id===APP.spreadsheetId||meta.id===liveId||![AUDIT_CUR.checkpoint,AUDIT_CUR.rehearsal].includes(meta.mode)||typeof meta.digest!=='string'||!/^[a-f0-9]{64}$/.test(meta.digest)||!Number.isInteger(meta.eventCount)||meta.eventCount<0||meta.eventCount>CURATION.maxEvents)throw new Error('Checkpoint inválido.');
  const r=Sheets.Spreadsheets.Values.batchGet(meta.id,{ranges:["'"+AUDIT_CUR.config+"'!A1:B6","'"+AUDIT_CUR.events+"'!A1:B"+(meta.eventCount+2)],valueRenderOption:'UNFORMATTED_VALUE',majorDimension:'ROWS'});
  const vr=r.valueRanges;
  if(!vr||vr.length!==2||stableCur_(vr[0].values||[])!==stableCur_(checkpointConfigCur_(meta)))throw new Error('Identidade do checkpoint não confirmada.');
  const parsed=parseQueueRowsCur_(vr[1].values||[]);
  if(parsed.events.size!==meta.eventCount||digestQueueCur_(parsed.events)!==meta.digest)throw new Error('Conteúdo do checkpoint diverge do digest registrado.');
  return parsed;
}
function createCheckpointFileCur_(q,mode,origin,liveId) {
  if(![AUDIT_CUR.checkpoint,AUDIT_CUR.rehearsal].includes(mode))throw new Error('Modo de checkpoint inválido.');
  const meta={mode,origin,createdAt:new Date().toISOString(),eventCount:q.events.size,digest:digestQueueCur_(q.events)};
  const title='Observatório Ingresso — '+(mode===AUDIT_CUR.checkpoint?'checkpoint fila':'ensaio de recuperação fila')+' — '+meta.createdAt.replace(/[:.]/g,'-');
  const created=Sheets.Spreadsheets.create({properties:{title,locale:'pt_BR',timeZone:'America/Sao_Paulo'},sheets:[
    {properties:{title:AUDIT_CUR.config,gridProperties:{rowCount:6,columnCount:2}}},
    {properties:{title:AUDIT_CUR.events,gridProperties:{rowCount:meta.eventCount+2,columnCount:2,frozenRowCount:1}}}
  ]});
  meta.id=created.spreadsheetId;
  if(typeof meta.id!=='string'||meta.id===APP.spreadsheetId||meta.id===liveId||meta.id===origin)throw new Error('Arquivo isolado não confirmado.');
  const write=data=>Sheets.Spreadsheets.Values.batchUpdate({valueInputOption:'RAW',data},meta.id);
  write([{range:"'"+AUDIT_CUR.config+"'!A1:B6",values:checkpointConfigCur_(meta)},{range:"'"+AUDIT_CUR.events+"'!A1:B1",values:[CURATION.headers]}]);
  let next=2,chunk=[],size=0;
  const flush=()=>{if(chunk.length){write([{range:"'"+AUDIT_CUR.events+"'!A"+next+":B"+(next+chunk.length-1),values:chunk}]);next+=chunk.length;chunk=[];size=0;}};
  for(const e of q.events.values()){
    const row=[e.eventId,JSON.stringify(e)],length=JSON.stringify(row).length;
    if(length>AUDIT_CUR.chunkChars)throw new Error('Evento excede limite do checkpoint.');
    if(size+length>AUDIT_CUR.chunkChars)flush();
    chunk.push(row);size+=length;
  }
  flush();
  readCheckpointCur_(meta,liveId);
  return meta;
}
// Editor-only, explicit maintenance operation. Does not change the live queue pointer.
function createCurationCheckpoint_() {
  return lockedAuth_(()=>{
    const p=authProps_();authSecret_(p);roster_(p);
    const q=readQueueCur_(p),meta=createCheckpointFileCur_(q,AUDIT_CUR.checkpoint,q.dest.id,q.dest.id);
    p.setProperty('CURATION_LAST_CHECKPOINT_JSON',JSON.stringify(meta));
    console.info('Checkpoint isolado conferido; nenhum ponteiro de pesquisa ou fila foi alterado.');
    return meta;
  });
}
// Editor-only: copy a verified checkpoint to a distinct non-live rehearsal workbook.
function rehearseCurationRecovery_() {
  return lockedAuth_(()=>{
    const p=authProps_();authSecret_(p);roster_(p);
    const live=stagingCur_(p),checkpoint=readJson_(p,'CURATION_LAST_CHECKPOINT_JSON',null);
    if(!checkpoint||checkpoint.mode!==AUDIT_CUR.checkpoint||checkpoint.origin!==live.id)throw new Error('Checkpoint da fila atual não localizado.');
    const q=readCheckpointCur_(checkpoint,live.id),meta=createCheckpointFileCur_(q,AUDIT_CUR.rehearsal,checkpoint.id,live.id);
    p.setProperty('CURATION_LAST_REHEARSAL_JSON',JSON.stringify(meta));
    console.info('Ensaio de recuperação conferido em arquivo distinto; nenhum ponteiro foi alterado.');
    return meta;
  });
}
