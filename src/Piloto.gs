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
    authSecret_(p);const u=Object.values(roster_(p));return {registered:u.length,active:u.filter(x=>x.active).length,admins:u.filter(x=>x.active&&x.role==='ADMIN').length};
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
