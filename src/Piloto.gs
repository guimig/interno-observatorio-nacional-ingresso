// H00: editor-only read-only readiness checks. Never send email, write Sheets,
// create a queue, change a deployment, or include credentials/records in logs.
function pilotRanges_(ranges) {
  const response=Sheets.Spreadsheets.Values.batchGet(APP.spreadsheetId,{
    ranges,majorDimension:'ROWS',valueRenderOption:'FORMATTED_VALUE'
  });
  if(!response.valueRanges||response.valueRanges.length!==ranges.length)throw new Error('Resposta incompleta no pré-diagnóstico.');
  return response.valueRanges.map(x=>x.values||[]);
}
function pilotHeaders_(names) {
  const matrices=pilotRanges_(names.map(n=>"'"+n+"'!1:1"));
  return Object.fromEntries(names.map((n,i)=>[n,(matrices[i][0]||[]).map(v=>String(v).trim())]));
}
function pilotHeaderCheck_(name,headers) {
  const named=headers.filter(Boolean);
  if(!named.length||new Set(named).size!==named.length)throw new Error('Cabeçalho ausente ou duplicado: '+name);
  if(APP.tables[name].some(k=>!headers.includes(k)))throw new Error('Campo obrigatório do aplicativo ausente: '+name);
}
function pilotContractCheck_() {
  const raw=batchRead_(['Versoes','Catalogo_tabelas','Dicionario']);
  const version=currentVersion_(raw.Versoes),token=versionKey_(version),contract=readContract_(raw);
  const names=Object.keys(APP.tables),projected=Object.keys(APP.primaryKeys);
  const headers=pilotHeaders_(names);
  for(const name of names)pilotHeaderCheck_(name,headers[name]);
  const keyCols=projected.map(n=>{
    const key=projectionKey_(contract,n),col=colA1_(headers[n].indexOf(key)+1);
    if(!col)throw new Error('Chave ausente: '+n);
    return "'"+n+"'!"+col+'2:'+col;
  });
  const data=pilotRanges_(keyCols);
  const tables=projected.map((n,i)=>{
    const keys=data[i].map(r=>String(r[0]??'')).filter(v=>v!=='');
    const duplicates=keys.length-new Set(keys).size;
    if(duplicates)throw new Error('Chaves preenchidas duplicadas: '+n);
    return {table:n,fields:APP.tables[n].length,key:APP.primaryKeys[n],nonEmptyKeys:keys.length,duplicates};
  });
  if(versionKey_(currentVersion_(batchRead_(['Versoes']).Versoes))!==token)throw new Error('Versão alterada durante o pré-diagnóstico. Repita.');
  return {version,headersChecked:names.length,fieldsChecked:names.reduce((n,t)=>n+APP.tables[t].length,0),
    projectedTables:tables.length,nonEmptyKeys:tables.reduce((n,t)=>n+t.nonEmptyKeys,0),tables,
    limitation:'Contagem de chaves preenchidas, não prova inexistência de linhas sem chave, integridade de FKs, snapshot transacional ou completude científica.'};
}
function pilotCheck_(checks,id,fn) {
  try {
    const detail=fn();
    checks.push({id,status:'PASS',detail});
  }catch(e){
    // Owner-only diagnostic; never log raw provider errors, tokens or data.
    checks.push({id,status:'BLOCKED',detail:{message:'Verificação não concluída. Consulte a configuração e o roteiro H00.'}});
  }
}
function pilotPreflight_() {
  const checks=[],p=authProps_();
  pilotCheck_(checks,'SOURCE_CONTRACT',pilotContractCheck_);
  pilotCheck_(checks,'AUTH_CONFIG',()=>{
    authSecret_(p);const u=Object.values(roster_(p)),admins=u.filter(x=>x.active&&x.role==='ADMIN').length;if(!admins)throw Error('Nenhum administrador ativo.');return {registered:u.length,active:u.filter(x=>x.active).length,admins};
  });
  pilotCheck_(checks,'MAIL_QUOTA',()=>{
    const remaining=MailApp.getRemainingDailyQuota();
    if(!Number.isFinite(remaining)||remaining<1)throw new Error('Sem quota para teste de envio.');
    return {remaining,mailSent:false};
  });
  pilotCheck_(checks,'STAGING_CONFIG',()=>{
    const q=readQueueCur_(p),a=auditQueueCur_(q);
    if(a.remaining<2)throw new Error('Fila sem capacidade para piloto.');
    return {eventCount:a.eventCount,proposalCount:a.proposalCount,remaining:a.remaining,digest:a.digest,batches:a.batches,isolated:true};
  });
  const result={app:APP.version,mode:'EDITOR_READ_ONLY_PREFLIGHT',checkedAt:new Date().toISOString(),
    readyForRestrictedPilot:checks.every(c=>c.status==='PASS'),checks,
    warning:'Não valida entrega real de OTP, permissões de compartilhamento, acesso externo, escritas reais ou recuperação. Não é autorização de implantação pública.'};
  console.info(JSON.stringify(result));return result;
}
function pilotSampleScope_(entity) {
  const field=scopeFieldCur_(entity),h=pilotHeaders_([entity])[entity];
  pilotHeaderCheck_(entity,h);
  const col=colA1_(h.indexOf(field)+1);
  const rows=pilotRanges_(["'"+entity+"'!"+col+'2:'+col])[0];
  const row=rows.find(r=>typeof r[0]==='string'&&r[0]!=='');
  if(!row)return null;
  return scopeCur_(entity,row[0],false);
}
function pilotReadSmoke_() {
  const started=Date.now(),checks=[];
  let token=null;
  pilotCheck_(checks,'BOOTSTRAP_READ',()=>{
    const b=bootstrap_();token=b.token;
    return {version:b.version.content,counts:b.counts};
  });
  if(token){
    pilotCheck_(checks,'PROCESS_DETAIL',()=>{
      const s=snapshot_(['Processos'],token),id=s.tables.Processos[0]?.id_processo;
      if(!id)throw new Error('Sem processo de referência.');
      const r=processDetail_(id,token);
      return {documents:r.documents.length,evidence:r.evidence.length,fieldLinks:r.fieldLinks.length};
    });
    for(const entity of Object.keys(CURATION.entities)){
      pilotCheck_(checks,'CURATION_READ_'+entity,()=>{
        const scope=scopeFieldCur_(entity)?pilotSampleScope_(entity):null;
        if(scopeFieldCur_(entity)&&!scope)throw new Error('Sem recorte de referência.');
        const s=sourceCur_(token,entity,scope),defaults=scopeDefaultsCur_(s,entity,scope),options=optionsCur_(s,entity);
        return {rows:s.tables[entity].length,targets:options.targets[entity].length,defaultFields:Object.keys(defaults).length,scoped:!!scope};
      });
    }
    pilotCheck_(checks,'VERSION_UNCHANGED',()=>{
      if(versionKey_(currentVersion_(batchRead_(['Versoes']).Versoes))!==token)throw new Error('Versão alterada.');
      return {unchanged:true};
    });
  }
  const result={app:APP.version,mode:'EDITOR_READ_ONLY_SMOKE',checkedAt:new Date().toISOString(),elapsedMs:Date.now()-started,
    allChecksPassed:checks.length===Object.keys(CURATION.entities).length+3&&checks.every(c=>c.status==='PASS'),checks,
    warning:'Amostra de leitura; sem gravação, autenticação externa ou validação científica global.'};
  console.info(JSON.stringify(result));return result;
}

// H11: optional editor-only measurements of representative reads. No cache,
// authentication changes, writes, outbound mail or logging of row content.
// I11.A: separate bounded measurement of quality reads, no browser endpoint or stored data.
function pilotQualityPerformance_(){
  const checks=[],startedAll=Date.now(),budgetMs=120000;
  let token=null;
  function measure(id,fn){
    if(Date.now()-startedAll>=budgetMs){checks.push({id,status:'BLOCKED',message:'Limite preventivo de tempo atingido.'});return null;}
    const started=Date.now();
    try{const r=fn();checks.push({id,status:'PASS',elapsedMs:Math.max(0,Date.now()-started),responseChars:JSON.stringify(r).length});return r;}
    catch(_){checks.push({id,status:'BLOCKED',elapsedMs:Math.max(0,Date.now()-started),message:'Leitura não concluída; verifique referência, contrato e quotas.'});return null;}
  }
  const initial=measure('QUALITY_REFERENCE',()=>{token=versionKey_(currentVersion_(batchRead_(['Versoes']).Versoes));return {referenceLocated:true};});
  const groups=Object.keys(QUALITY.groups),sources=Object.keys(QUALITY_RECORDED);
  if(initial){
    for(const group of groups)measure('QUALITY_'+group,()=>qualityAudit_({group,token,page:1,limit:25,level:'',code:''}));
    for(const source of sources)measure('RECORDED_'+source,()=>qualityRecorded_({source,token,page:1,limit:25,status:'',search:''}));
    measure('VERSION_UNCHANGED',()=>{if(versionKey_(currentVersion_(batchRead_(['Versoes']).Versoes))!==token)throw Error('Referência alterada.');return {unchanged:true};});
  }
  const result={app:APP.version,mode:'EDITOR_READ_ONLY_QUALITY_PERFORMANCE',checkedAt:new Date().toISOString(),checks,allChecksPassed:checks.length===groups.length+sources.length+2&&checks.every(x=>x.status==='PASS'),warning:'Uma página por consulta, execução sequencial. Limite preventivo entre chamadas, não interrompe chamada em andamento. Caracteres JSON não são bytes; não mede navegador, concorrência ou validade científica.'};
  console.info(JSON.stringify(result));return result;
}

function pilotPerformance_(){
  const checks=[];let bootstrap=null;
  function measure(id,fn){
    const started=Date.now();
    try{const r=fn(),json=JSON.stringify(r);checks.push({id,status:'PASS',elapsedMs:Date.now()-started,responseChars:json.length});return r}
    catch(_){checks.push({id,status:'BLOCKED',elapsedMs:Date.now()-started,message:'Leitura não concluída; verifique a referência e quotas.'});return null}
  }
  bootstrap=measure('BOOTSTRAP',bootstrap_);
  if(bootstrap){
    const token=bootstrap.token,ifs=bootstrap.filters.institutions,years=bootstrap.filters.years.filter(y=>/^\d{4}$/.test(y));
    measure('OFFER_PAGE',()=>explore_({table:'Ofertas',token,page:1,limit:25}));
    measure('RESEARCH_DASHBOARD',()=>researchDashboard_({token,kind:'offer',page:1,limit:25}));
    if(ifs.length)measure('PROFILE',()=>researchProfile_(ifs[0].id,token));
    if(ifs.length>1&&years.length)measure('COMPARISON',()=>researchComparison_({token,a:ifs[0].id,b:ifs[1].id,year:years[years.length-1]}));
    measure('SCOPE_CHOICES',()=>choiceLookupCur_({entity:'Cotas_modalidade',scope:null,kind:'scope',token,term:'',page:1,selected:null}));
    measure('VERSION_UNCHANGED',()=>{if(versionKey_(currentVersion_(batchRead_(['Versoes']).Versoes))!==token)throw new Error('Versão mudou');return {unchanged:true}});
  }
  const result={app:APP.version,mode:'EDITOR_READ_ONLY_PERFORMANCE',checkedAt:new Date().toISOString(),checks,allChecksPassed:checks.length===7&&checks.every(c=>c.status==='PASS'),warning:'Amostra sequencial: tempos do servidor e tamanho em caracteres JSON, não tempos de navegador, bytes transmitidos, concorrência, SLA ou autorização de deploy.'};
  console.info(JSON.stringify(result));return result;
}

// Editor-only smoke test of the new methodological module, without logging rows.
function pilotMetricsRead_(){
  const checks=[];let token=null,catalog=null;
  pilotCheck_(checks,'METRIC_CATALOG',()=>{
    token=versionKey_(currentVersion_(batchRead_(['Versoes']).Versoes));
    catalog=metricCatalog_(token);
    return {metrics:catalog.metrics.length,unmapped:catalog.unmapped};
  });
  if(catalog){
    for(const source of Object.keys(METRIC_SOURCES)){
      pilotCheck_(checks,'METRIC_OBSERVATIONS_'+source,()=>{
        const m=catalog.metrics.find(r=>r.counts[source]>0)||catalog.metrics[0];
        if(!m)throw Error('Sem catálogo de referência.');
        const r=metricObservations_({source,metricId:m.id,token,search:'',page:1,limit:10});
        return {registered:r.registered,returned:r.rows.length,withDocument:r.rows.filter(x=>!!x.provenance.document).length};
      });
    }
    pilotCheck_(checks,'VERSION_UNCHANGED',()=>{if(versionKey_(currentVersion_(batchRead_(['Versoes']).Versoes))!==token)throw Error('Versão alterada.');return {unchanged:true}});
  }
  const r={app:APP.version,mode:'EDITOR_READ_ONLY_METRICS',checkedAt:new Date().toISOString(),checks,allChecksPassed:checks.length===4&&checks.every(x=>x.status==='PASS'),warning:'Leitura amostral, sem validação de conteúdo, cálculo ou escrita científica.'};
  console.info(JSON.stringify(r));return r;
}

// H00 extension: sample literal details through the same private read adapters.
function pilotQuantitativeRead_(){
  const checks=[];let token=null;
  pilotCheck_(checks,'QUANT_VERSION',()=>{token=versionKey_(currentVersion_(batchRead_(['Versoes']).Versoes));return {referenceLocated:true}});
  if(token)for(const kind of ['offer','history']){
    pilotCheck_(checks,'QUANT_'+kind.toUpperCase(),()=>{
      const table=kind==='offer'?'Ofertas':'Demanda_historica',key=kind==='offer'?'id_oferta':'id_demanda_historica';
      const s=snapshot_([table],token),id=s.tables[table][0]?.[key];
      if(!id)throw Error('Sem registro amostral.');
      const started=Date.now(),r=quantitativeDetail_({kind,id,token,quotaPage:1,demandPage:1});
      return {elapsedMs:Date.now()-started,quotaRows:r.quotas?.total??null,demandRows:r.demand.total,otherTargetType:r.demand.otherTargetType,evidenceLinks:r.evidenceTotal,responseChars:JSON.stringify(r).length};
    });
  }
  if(token)pilotCheck_(checks,'VERSION_UNCHANGED',()=>{if(versionKey_(currentVersion_(batchRead_(['Versoes']).Versoes))!==token)throw Error('Versão alterada.');return {unchanged:true}});
  const r={app:APP.version,mode:'EDITOR_READ_ONLY_QUANTITATIVE',checkedAt:new Date().toISOString(),checks,allChecksPassed:checks.length===4&&checks.every(c=>c.status==='PASS'),warning:'Leituras amostrais. Não avalia validade científica, desempenho no navegador, permissões ou escrita.'};
  console.info(JSON.stringify(r));return r;
}


// I8: evidence summaries for one explicitly identified, editor-only pilot round.
// The existing diagnostics remain independently executable. No report is an authorization.
function pilotEvidenceSpecs_(){return {
  PREFLIGHT:{run:()=>pilotPreflight_(),mode:'EDITOR_READ_ONLY_PREFLIGHT',flag:'readyForRestrictedPilot',checks:['SOURCE_CONTRACT','AUTH_CONFIG','MAIL_QUOTA','STAGING_CONFIG']},
  SMOKE:{run:()=>pilotReadSmoke_(),mode:'EDITOR_READ_ONLY_SMOKE',flag:'allChecksPassed',checks:['BOOTSTRAP_READ','PROCESS_DETAIL',...Object.keys(CURATION.entities).map(n=>'CURATION_READ_'+n),'VERSION_UNCHANGED']},
  METRICS:{run:()=>pilotMetricsRead_(),mode:'EDITOR_READ_ONLY_METRICS',flag:'allChecksPassed',checks:['METRIC_CATALOG','METRIC_OBSERVATIONS_Indicadores','METRIC_OBSERVATIONS_Trajetoria','VERSION_UNCHANGED']},
  QUANTITATIVE:{run:()=>pilotQuantitativeRead_(),mode:'EDITOR_READ_ONLY_QUANTITATIVE',flag:'allChecksPassed',checks:['QUANT_VERSION','QUANT_OFFER','QUANT_HISTORY','VERSION_UNCHANGED']},
  QUALITY_PERFORMANCE:{run:()=>pilotQualityPerformance_(),mode:'EDITOR_READ_ONLY_QUALITY_PERFORMANCE',flag:'allChecksPassed',checks:['QUALITY_REFERENCE',...Object.keys(QUALITY.groups).map(g=>'QUALITY_'+g),...Object.keys(QUALITY_RECORDED).map(t=>'RECORDED_'+t),'VERSION_UNCHANGED']},
  PERFORMANCE:{run:()=>pilotPerformance_(),mode:'EDITOR_READ_ONLY_PERFORMANCE',flag:'allChecksPassed',checks:['BOOTSTRAP','OFFER_PAGE','RESEARCH_DASHBOARD','PROFILE','COMPARISON','SCOPE_CHOICES','VERSION_UNCHANGED']}
};}
function pilotEvidenceReference_(){
  const v=currentVersion_(batchRead_(['Versoes']).Versoes);
  if(!/^VS\d{3,10}$/.test(v.id)||!/^\d+(?:\.\d+){1,3}$/.test(v.content)||v.schema!==APP.schema||v.environment!==APP.environment||![v.status,v.approval].every(x=>typeof x==='string'&&/^[A-Z_]{1,60}$/.test(x)))throw Error('Referência de evidência não reconhecida.');
  return {id:v.id,content:v.content,schema:v.schema,environment:v.environment,status:v.status,approval:v.approval,checkpoint:v.checkpoint};
}
function pilotEvidenceRun_(phase){
  const phases=pilotEvidenceSpecs_();
  if(!Object.prototype.hasOwnProperty.call(phases,phase))throw Error('Fase de evidência inválida.');
  const p=authProps_(),roundId=p.getProperty('PILOT_ROUND_ID');
  if(typeof roundId!=='string'||!/^[a-f0-9]{32}$/.test(roundId))throw Error('Configure PILOT_ROUND_ID conforme o roteiro de homologação.');
  const spec=phases[phase],startedAt=new Date().toISOString();
  const out={mode:'PILOT_EVIDENCE_V1',app:APP.version,roundId,phase,startedAt,finishedAt:null,reference:null,status:'BLOCKED',reason:'REFERENCE_UNAVAILABLE',checks:spec.checks.map(id=>({id,status:'NOT_RUN'})),readOnly:true,canApply:false,canDeploy:false};
  try{
    const before=pilotEvidenceReference_();out.reference=before;out.reason='PHASE_FAILED';
    const result=spec.run();
    const rows=result&&Array.isArray(result.checks)?result.checks:[];
    out.checks=spec.checks.map(id=>{
      const matches=rows.filter(x=>x&&x.id===id),r=matches[0];
      const status=matches.length===1&&['PASS','BLOCKED'].includes(r.status)?r.status:'NOT_RUN';
      const check={id,status};
      if((phase==='PERFORMANCE'||phase==='QUALITY_PERFORMANCE')&&status==='PASS'&&Number.isSafeInteger(r.elapsedMs)&&r.elapsedMs>=0&&Number.isSafeInteger(r.responseChars)&&r.responseChars>=0){check.elapsedMs=r.elapsedMs;check.responseChars=r.responseChars;}
      return check;
    });
    out.reason='REFERENCE_UNAVAILABLE';const after=pilotEvidenceReference_();
    if(versionKey_(before)!==versionKey_(after))out.reason='REFERENCE_CHANGED';
    else if(p.getProperty('PILOT_ROUND_ID')!==roundId)out.reason='ROUND_CHANGED';
    else if(!result||result.app!==APP.version||result.mode!==spec.mode||result[spec.flag]!==true||rows.length!==spec.checks.length||out.checks.some(x=>x.status!=='PASS'||((phase==='PERFORMANCE'||phase==='QUALITY_PERFORMANCE')&&x.elapsedMs===undefined)))out.reason='CHECKS_BLOCKED';
    else {out.status='PASS';out.reason='OK';}
  }catch(_){/* Never copy raw provider exceptions or row content into an evidence summary. */}
  out.finishedAt=new Date().toISOString();console.info(JSON.stringify(out));return out;
}
function pilotEvidencePreflight_(){return pilotEvidenceRun_('PREFLIGHT');}
function pilotEvidenceSmoke_(){return pilotEvidenceRun_('SMOKE');}
function pilotEvidenceMetrics_(){return pilotEvidenceRun_('METRICS');}
function pilotEvidenceQuantitative_(){return pilotEvidenceRun_('QUANTITATIVE');}
function pilotEvidencePerformance_(){return pilotEvidenceRun_('PERFORMANCE');}

function pilotEvidenceQualityPerformance_(){return pilotEvidenceRun_('QUALITY_PERFORMANCE');}
