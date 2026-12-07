'use strict';
// Offline formal review. Evidence is supplied by the operator, not authenticated by this tool.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const APP_VERSION='0.11.11-dev',SCHEMA='1.0-rc11';
const ENTITIES=['Documentos','Evidencias','Processos','Ofertas','Campi','Cursos','Cotas_modalidade','Demanda_modalidade'];
const PHASES={PREFLIGHT:['SOURCE_CONTRACT','AUTH_CONFIG','MAIL_QUOTA','STAGING_CONFIG'],SMOKE:['BOOTSTRAP_READ','PROCESS_DETAIL',...ENTITIES.map(n=>'CURATION_READ_'+n),'VERSION_UNCHANGED'],METRICS:['METRIC_CATALOG','METRIC_OBSERVATIONS_Indicadores','METRIC_OBSERVATIONS_Trajetoria','VERSION_UNCHANGED'],QUANTITATIVE:['QUANT_VERSION','QUANT_OFFER','QUANT_HISTORY','VERSION_UNCHANGED'],QUALITY_PERFORMANCE:['QUALITY_REFERENCE','QUALITY_CATALOGO','QUALITY_CADASTRO','QUALITY_DOCUMENTAL','QUALITY_METRICAS','QUALITY_COTAS','QUALITY_DEMANDA','RECORDED_Auditoria_integridade','RECORDED_Validacao','VERSION_UNCHANGED'],PERFORMANCE:['BOOTSTRAP','OFFER_PAGE','RESEARCH_DASHBOARD','PROFILE','COMPARISON','SCOPE_CHOICES','VERSION_UNCHANGED']};
const MANUAL=Array.from({length:12},(_,i)=>'H'+String(i+1).padStart(2,'0'));
const REASONS=['OK','REFERENCE_UNAVAILABLE','PHASE_FAILED','REFERENCE_CHANGED','ROUND_CHANGED','CHECKS_BLOCKED'];
const check=(ok,msg)=>{if(!ok)throw Error(msg)};
const shape=(obj,keys)=>obj&&typeof obj==='object'&&!Array.isArray(obj)&&JSON.stringify(Object.keys(obj).sort())===JSON.stringify(keys.slice().sort());
const hex=x=>typeof x==='string'&&/^[a-f0-9]{32}$/.test(x);
const iso=x=>typeof x==='string'&&/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(x)&&Number.isFinite(Date.parse(x))&&new Date(x).toISOString()===x;
const uint=x=>Number.isSafeInteger(x)&&x>=0;
function reference(r){check(shape(r,['id','content','schema','environment','status','approval','checkpoint'])&&typeof r.id==='string'&&/^VS\d{3,10}$/.test(r.id)&&typeof r.content==='string'&&/^\d+(?:\.\d+){1,3}$/.test(r.content)&&typeof r.checkpoint==='string'&&/^VS\d{3,10}$/.test(r.checkpoint)&&r.schema===SCHEMA&&r.environment==='HOMOLOGACAO'&&[r.status,r.approval].every(x=>typeof x==='string'&&/^[A-Z_]{1,60}$/.test(x)),'REFERENCIA_INVALIDA');return [r.id,r.content,r.schema,r.environment,r.status,r.approval,r.checkpoint].join('|');}
function newRound(){return {mode:'PILOT_ROUND_V1',app:APP_VERSION,roundId:crypto.randomBytes(16).toString('hex'),startedAt:new Date().toISOString(),tests:Object.fromEntries(MANUAL.map(id=>[id,{status:'PENDING',checkedAt:null,evidenceRef:null}]))};}
function readJson(file){const s=fs.lstatSync(file);check(s.isFile()&&!s.isSymbolicLink()&&s.size>0&&s.size<=65536,'ARQUIVO_INVALIDO');return JSON.parse(fs.readFileSync(file,'utf8'));}
function validateRound(r){
  check(shape(r,['mode','app','roundId','startedAt','tests'])&&r.mode==='PILOT_ROUND_V1'&&r.app===APP_VERSION&&hex(r.roundId)&&iso(r.startedAt)&&shape(r.tests,MANUAL),'RODADA_INVALIDA');
  for(const id of MANUAL){const t=r.tests[id];check(shape(t,['status','checkedAt','evidenceRef'])&&['PENDING','PASS','BLOCKED',...(id==='H04'?['DEFERRED_EXTERNAL']:[])].includes(t.status),'REGISTRO_MANUAL_INVALIDO_'+id);if(t.status==='PENDING')check(t.checkedAt===null&&t.evidenceRef===null,'REGISTRO_PENDENTE_INVALIDO_'+id);else check(iso(t.checkedAt)&&t.checkedAt>=r.startedAt&&typeof t.evidenceRef==='string'&&/^EV-[A-Z0-9-]{1,60}$/.test(t.evidenceRef),'EVIDENCIA_MANUAL_INVALIDA_'+id);}
  return r;
}
function validatePhase(p,phase,r){
  check(shape(p,['mode','app','roundId','phase','startedAt','finishedAt','reference','status','reason','checks','readOnly','canApply','canDeploy'])&&p.mode==='PILOT_EVIDENCE_V1'&&p.app===r.app&&p.roundId===r.roundId&&p.phase===phase&&p.readOnly===true&&p.canApply===false&&p.canDeploy===false&&iso(p.startedAt)&&iso(p.finishedAt)&&p.startedAt>=r.startedAt&&p.finishedAt>=p.startedAt,'EVIDENCIA_INCOMPATIVEL');
  check(['PASS','BLOCKED'].includes(p.status)&&REASONS.includes(p.reason)&&Array.isArray(p.checks)&&p.checks.length===PHASES[phase].length,'FASE_INVALIDA');
  const seen=new Set();for(const x of p.checks){const timed=['PERFORMANCE','QUALITY_PERFORMANCE'].includes(phase)&&Object.hasOwn(x,'elapsedMs');check(shape(x,timed?['id','status','elapsedMs','responseChars']:['id','status'])&&PHASES[phase].includes(x.id)&&!seen.has(x.id)&&['PASS','BLOCKED','NOT_RUN'].includes(x.status),'VERIFICACAO_INVALIDA');seen.add(x.id);if(timed)check(x.status==='PASS'&&uint(x.elapsedMs)&&uint(x.responseChars),'MEDICAO_INVALIDA');}
  const ref=p.reference===null?null:reference(p.reference);
  if(p.status==='PASS')check(ref!==null&&p.reason==='OK'&&p.checks.every(x=>x.status==='PASS'&&(!['PERFORMANCE','QUALITY_PERFORMANCE'].includes(phase)||Object.hasOwn(x,'elapsedMs'))),'PASS_INCONSISTENTE');else check(p.reason!=='OK','BLOQUEIO_INCONSISTENTE');
  return {status:p.status,reason:p.reason,ref,finishedAt:p.finishedAt,startedAt:p.startedAt,checks:p.checks.length};
}
function review(round,phases){
  const r=validateRound(round),details={};
  for(const phase of Object.keys(PHASES)){if(!Object.hasOwn(phases,phase)){details[phase]={status:'PENDING',reason:'SEM_EVIDENCIA'};continue;}try{details[phase]=validatePhase(phases[phase],phase,r);}catch(_){details[phase]={status:'BLOCKED',reason:'EVIDENCIA_INVALIDA_OU_INCOMPATIVEL'};}}
  const h00=Object.keys(PHASES).filter(x=>!['PERFORMANCE','QUALITY_PERFORMANCE'].includes(x)).map(k=>details[k]),refs=new Set(h00.filter(x=>x.ref).map(x=>x.ref));
  const h00Status=refs.size>1||h00.some(x=>x.status==='BLOCKED')?'BLOCKED':h00.every(x=>x.status==='PASS')&&refs.size===1?'PASS':'PENDING';
  const end=h00Status==='PASS'?h00.map(x=>x.finishedAt).sort().at(-1):null,ref=h00Status==='PASS'?[...refs][0]:null;
  const perf=details.PERFORMANCE,qualityPerf=details.QUALITY_PERFORMANCE;for(const p of [perf,qualityPerf])if(p.status==='PASS'&&(!ref||p.ref!==ref||p.startedAt<end)){p.status='BLOCKED';p.reason='H00_OU_REFERENCIA_DIVERGENTE';}
  const manual=Object.fromEntries(MANUAL.map(id=>{const t=r.tests[id];let status=t.status;if(['PASS','DEFERRED_EXTERNAL'].includes(status)&&(!end||t.checkedAt<end||(id==='H11'&&(perf.status!=='PASS'||qualityPerf.status!=='PASS'||t.checkedAt<perf.finishedAt||t.checkedAt<qualityPerf.finishedAt))))status='BLOCKED';return [id,status];}));
  const complete=h00Status==='PASS'&&perf.status==='PASS'&&qualityPerf.status==='PASS'&&MANUAL.every(id=>manual[id]==='PASS');
  const restricted=h00Status==='PASS'&&perf.status==='PASS'&&qualityPerf.status==='PASS'&&MANUAL.every(id=>manual[id]==='PASS'||(id==='H04'&&manual[id]==='DEFERRED_EXTERNAL'));
  return {mode:'PILOT_FORMAL_REVIEW_ONLY',app:r.app,roundId:r.roundId,reference:ref,h00:h00Status,phases:Object.fromEntries(Object.entries(details).map(([k,v])=>[k,{status:v.status,reason:v.reason}])),manual,reviewStatus:complete?'FORMAL_COMPLETE_REVIEW_REQUIRED':restricted?'RESTRICTED_SCOPE_REVIEW_REQUIRED':h00Status==='BLOCKED'||Object.values(manual).includes('BLOCKED')||perf.status==='BLOCKED'||qualityPerf.status==='BLOCKED'?'BLOCKED':'PENDING',canApply:false,canDeploy:false,limitation:'Coerência formal dos registros fornecidos. Não autentica origem, execução no Google, permissões, evidências manuais ou autorização; revisão humana obrigatória.'};
}
function reviewDir(dir){const r=readJson(path.join(dir,'round.json')),p={};for(const k of Object.keys(PHASES)){const f=path.join(dir,k.toLowerCase()+'.json');try{p[k]=readJson(f);}catch(e){if(e.code!=='ENOENT')p[k]=null;}}return review(r,p);}
if(require.main===module){try{const [verb,dir]=process.argv.slice(2);check(process.argv.length===4&&['init','review'].includes(verb)&&dir,'Uso: node scripts/review-pilot.cjs init|review DIRETORIO_PRIVADO');if(verb==='init'){fs.mkdirSync(dir,{mode:0o700});const r=newRound();fs.writeFileSync(path.join(dir,'round.json'),JSON.stringify(r,null,2)+'\n',{flag:'wx',mode:0o600});console.log('Rodada criada. Configure PILOT_ROUND_ID com roundId de round.json.');}else{const r=reviewDir(dir);console.log(JSON.stringify(r,null,2));if(!r.reviewStatus.endsWith('REVIEW_REQUIRED'))process.exitCode=2;}}catch(_){console.error('Revisão bloqueada: configuração ou arquivo inválido. Consulte o roteiro I8.');process.exitCode=1;}}
module.exports={APP_VERSION,SCHEMA,PHASES,MANUAL,newRound,validatePhase,review,reviewDir};
