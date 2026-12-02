// I5.A: read-only rehearsal of an approved plan against a distinct workbook.
// No Sheets mutation, no client endpoint, no promotion of a research version.
const SCI_REHEARSAL = Object.freeze({
  mode:'ENSAIO_CIENTIFICO_LEITURA_V1', property:'SCIENTIFIC_REHEARSAL_JSON',
  markerTab:'Ensaio_config', maxItems:10, maxKeyRows:40000, maxColumns:200
});
function rehearsalAssert_(ok,code){if(!ok)throw new Error('Ensaio bloqueado: '+code);}
function rehearsalPlain_(v){return v!==null&&typeof v==='object'&&!Array.isArray(v);}
function rehearsalSame_(a,b){return stableCur_(a)===stableCur_(b);}
function rehearsalKeys_(obj,keys){return rehearsalPlain_(obj)&&rehearsalSame_(Object.keys(obj).sort(),keys.slice().sort());}
function rehearsalConfig_(config,forbidden){
  rehearsalAssert_(rehearsalKeys_(config,['mode','copyId','marker','planId','proposalIds']),'CONFIG_INVALIDA');
  rehearsalAssert_(config.mode===SCI_REHEARSAL.mode&&typeof config.copyId==='string'&&/^[A-Za-z0-9_-]{20,}$/.test(config.copyId)&&!forbidden.includes(config.copyId),'DESTINO_NAO_ISOLADO');
  rehearsalAssert_(typeof config.marker==='string'&&/^[a-f0-9]{32,64}$/.test(config.marker),'MARCADOR_INVALIDO');
  rehearsalAssert_(typeof config.planId==='string'&&/^PLAN-[a-f0-9]{64}$/.test(config.planId),'PLANO_INVALIDO');
  const ids=config.proposalIds;
  rehearsalAssert_(Array.isArray(ids)&&ids.length>0&&ids.length<=SCI_REHEARSAL.maxItems&&new Set(ids).size===ids.length&&ids.every(id=>typeof id==='string'&&/^CP[a-f0-9]{64}$/.test(id)),'SELECAO_INVALIDA');
  return config;
}
function rehearsalPlan_(plan,config){
  rehearsalAssert_(rehearsalPlain_(plan)&&plan.mode==='INTERNAL_DRY_RUN_ONLY'&&plan.canApply===false&&plan.validReferences===true&&Array.isArray(plan.items)&&Array.isArray(plan.jointReview),'PLANO_NAO_VALIDO');
  const core=Object.fromEntries(Object.entries(plan).filter(([k])=>k!=='planId'&&k!=='generatedAt'));
  rehearsalAssert_(plan.planId===config.planId&&plan.planId==='PLAN-'+digestCur_(stableCur_(core)),'PLANO_ALTERADO');
  rehearsalAssert_(rehearsalSame_(plan.items.map(x=>x.proposalId).sort(),config.proposalIds.slice().sort())&&plan.items.every(x=>x.valid===true),'PROPOSTAS_DIVERGENTES');
  rehearsalAssert_(plan.jointReview.length===0,'REVISAO_CONJUNTA_PENDENTE');
  const targets=new Set();
  for(const item of plan.items){
    rehearsalAssert_(item.operation==='UPDATE'&&item.keyStatus==='EXISTING'&&typeof item.key==='string'&&item.key&&typeof item.beforeHash==='string'&&/^[a-f0-9]{64}$/.test(item.beforeHash),'INCLUSAO_OU_IDENTIDADE_PENDENTE');
    const def=entityCur_(item.entity),target=item.entity+'|'+item.key;
    rehearsalAssert_(!targets.has(target),'ALVO_DUPLICADO');targets.add(target);
    rehearsalAssert_(rehearsalPlain_(item.patch)&&rehearsalPlain_(item.before)&&rehearsalPlain_(item.typed)&&Object.keys(item.patch).length>0,'PATCH_INVALIDO');
    const fields=Object.keys(item.patch).sort();
    rehearsalAssert_(rehearsalSame_(fields,Object.keys(item.before).sort())&&rehearsalSame_(fields,Object.keys(item.typed).sort()),'PATCH_INCOMPLETO');
    for(const field of fields){
      const f=def.fields.find(x=>x[0]===field);
      rehearsalAssert_(!!f&&field!==def.key&&!(CURATION.immutable[item.entity]||[]).includes(field),'CAMPO_FORA_DO_CONTRATO');
      rehearsalAssert_(rehearsalSame_(item.typed[field],typedPlanCur_(f,item.patch[field])),'TIPO_DIVERGENTE');
      rehearsalAssert_(f[2]!=='date'&&item.typed[field].kind!=='DATE_BR','FORMATO_DATA_PENDENTE');
      rehearsalAssert_(!(item.entity==='Ofertas'&&field==='quantidade_vagas'),'UNIDADE_VAGAS_PENDENTE_MC001');
      rehearsalAssert_(!(item.entity==='Demanda_modalidade'&&['vagas_publicadas','candidatos_publicados','id_qualidade'].includes(field)),'DERIVACAO_DEMANDA_PENDENTE');
      rehearsalAssert_(!(item.entity==='Cotas_modalidade'&&['quantidade_vagas','id_qualidade'].includes(field)),'CONCILIACAO_COTAS_PENDENTE');
    }
  }
  return plan;
}
function rehearsalMarker_(config,token){return [['modo',SCI_REHEARSAL.mode],['marcador',config.marker],['base_referencia',APP.spreadsheetId],['referencia',token],['plano',config.planId]];}
function rehearsalRead_(id,ranges,mode='FORMATTED_VALUE'){
  const result=Sheets.Spreadsheets.Values.batchGet(id,{ranges,majorDimension:'ROWS',valueRenderOption:mode});
  rehearsalAssert_(result.valueRanges&&result.valueRanges.length===ranges.length,'RESPOSTA_INCOMPLETA');
  return result.valueRanges.map(r=>r.values||[]);
}
function rehearsalReference_(copyId){
  const [source]=rehearsalRead_(APP.spreadsheetId,["'Versoes'"]),[copy]=rehearsalRead_(copyId,["'Versoes'"]);
  // A rehearsal copy must retain the source reference, not register as current.
  const a=versionKey_(currentVersion_(source)),b=versionKey_(currentVersion_(copy));
  rehearsalAssert_(a===b&&rehearsalSame_(source,copy),'VERSAO_DA_COPIA_DIVERGENTE');
  return a;
}
function rehearsalHeader_(source,copy,entity){
  rehearsalAssert_(Array.isArray(source)&&source.length>0&&source.length<=SCI_REHEARSAL.maxColumns&&source.every(x=>typeof x==='string'&&x.trim()===x&&x!==''),'CABECALHO_INVALIDO');
  rehearsalAssert_(new Set(source).size===source.length&&rehearsalSame_(source,copy),'CABECALHO_DIVERGENTE');
  rehearsalAssert_(APP.tables[entity].every(k=>source.includes(k))&&source.includes(APP.primaryKeys[entity]),'PROJECAO_INCOMPLETA');
  return source;
}
function rehearsalKeyIndex_(rows){
  rehearsalAssert_(rows.length<=SCI_REHEARSAL.maxKeyRows,'LIMITE_DE_LINHAS');
  const keys=new Map();
  rows.forEach((row,i)=>{const k=row[0];if(k==null||k==='')return;
    rehearsalAssert_(typeof k==='string'&&!keys.has(k),'CHAVE_DUPLICADA_OU_INVALIDA');keys.set(k,i+2);
  });
  return keys;
}
function rehearsalPad_(matrix,width){
  rehearsalAssert_(Array.isArray(matrix)&&matrix.length<=1,'LINHA_INCOMPLETA');
  const row=matrix[0]||[];
  rehearsalAssert_(row.length<=width&&row.every(v=>v==null||['string','number','boolean'].includes(typeof v)),'CELULA_INVALIDA');
  return Array.from({length:width},(_,i)=>row[i]===undefined||row[i]===''?null:row[i]);
}
function rehearsalDelta_(item,header,formatted,raw,formula){
  const entity=item.entity,key=APP.primaryKeys[entity],record=records_(entity,[header,formatted],APP.tables[entity],key)[0];
  rehearsalAssert_(record&&record[key]===item.key&&rowFingerprintCur_(record)===item.beforeHash,'REGISTRO_ORIGINAL_DIVERGENTE');
  const simulated=raw.slice(),changes=[];
  for(const field of Object.keys(item.patch).sort()){
    const col=header.indexOf(field),typed=item.typed[field];
    rehearsalAssert_(col>=0&&record[field]===item.before[field]&&record[field]!==item.patch[field],'VALOR_ANTERIOR_DIVERGENTE');
    // FORMULA may also return text starting with '='. Conservatively block both.
    rehearsalAssert_(!(typeof formula[col]==='string'&&formula[col].startsWith('=')),'CELULA_COM_FORMULA');
    rehearsalAssert_(rehearsalSame_(raw[col],formula[col]),'VALOR_BRUTO_DIVERGENTE');
    let next;
    if(typed.kind==='CLEAR')next=null;
    else if(typed.kind==='TEXT'){
      rehearsalAssert_(typeof typed.value==='string'&&!/^[=+@-]/.test(typed.value)&&(!/^[\s\u0000-\u001f]/.test(typed.value)),'TEXTO_EXIGE_REVISAO');next=typed.value;
      rehearsalAssert_(raw[col]===null||typeof raw[col]==='string','TIPO_ORIGINAL_DIVERGENTE');
    }else if(['INTEGER','NUMBER'].includes(typed.kind)){
      rehearsalAssert_(typeof typed.value==='number'&&Number.isFinite(typed.value)&&typed.value>=0&&(typed.kind!=='INTEGER'||Number.isSafeInteger(typed.value)),'NUMERO_INVALIDO');
      rehearsalAssert_(raw[col]===null||typeof raw[col]==='number','TIPO_ORIGINAL_DIVERGENTE');next=typed.value;
    }else throw new Error('Ensaio bloqueado: TIPO_NAO_SUPORTADO');
    simulated[col]=next;changes.push({field,column:col+1,before:raw[col],after:next,kind:typed.kind});
  }
  rehearsalAssert_(simulated.length===raw.length&&simulated.every((v,i)=>changes.some(c=>c.column===i+1)||rehearsalSame_(v,raw[i])),'EFEITO_COLATERAL');
  return {changes,simulated};
}
function rehearsalTables_(plan,copyId){
  const grouped=new Map(),results=[],signatures=[];
  for(const x of plan.items){const rows=grouped.get(x.entity)||[];rows.push(x);grouped.set(x.entity,rows);}
  for(const [entity,items] of grouped){
    const prefix="'"+entity+"'!",headerRange=prefix+'1:1';
    const [a]=rehearsalRead_(APP.spreadsheetId,[headerRange]),[b]=rehearsalRead_(copyId,[headerRange]);
    const header=rehearsalHeader_(a[0],b[0],entity),keyCol=colA1_(header.indexOf(APP.primaryKeys[entity])+1),last=colA1_(header.length);
    const [ak]=rehearsalRead_(APP.spreadsheetId,[prefix+keyCol+'2:'+keyCol]),[bk]=rehearsalRead_(copyId,[prefix+keyCol+'2:'+keyCol]);
    const ai=rehearsalKeyIndex_(ak),bi=rehearsalKeyIndex_(bk);
    rehearsalAssert_(rehearsalSame_([...ai],[...bi]),'INDICE_DE_CHAVES_DIVERGENTE');
    const ranges=items.map(x=>{const row=ai.get(x.key);rehearsalAssert_(!!row,'ALVO_NAO_LOCALIZADO');return prefix+'A'+row+':'+last+row;});
    const matrices={};
    for(const mode of ['FORMATTED_VALUE','UNFORMATTED_VALUE','FORMULA']){
      const source=rehearsalRead_(APP.spreadsheetId,ranges,mode).map(x=>rehearsalPad_(x,header.length));
      const copy=rehearsalRead_(copyId,ranges,mode).map(x=>rehearsalPad_(x,header.length));
      rehearsalAssert_(rehearsalSame_(source,copy),'CONTEUDO_DA_COPIA_DIVERGENTE');matrices[mode]=source;
    }
    signatures.push(digestCur_(stableCur_({entity,header,keys:[...ai],matrices})));
    items.forEach((item,i)=>{const delta=rehearsalDelta_(item,header,matrices.FORMATTED_VALUE[i],matrices.UNFORMATTED_VALUE[i],matrices.FORMULA[i]);results.push({proposalId:item.proposalId,entity,delta});});
  }
  return {items:results,signatures};
}
// Execute only from the Apps Script editor, after configuring a distinct copy.
// Returns counts/digests, never row content, coordinates or a write payload.
function scientificRehearsalPreflight_(){
  const p=authProps_();authSecret_(p);roster_(p);
  const staging=stagingCur_(p),forbidden=[APP.spreadsheetId,staging.id];
  for(const key of ['CURATION_LAST_CHECKPOINT_JSON','CURATION_LAST_REHEARSAL_JSON']){const m=readJson_(p,key,null);if(m?.id)forbidden.push(m.id);}
  const config=rehearsalConfig_(readJson_(p,SCI_REHEARSAL.property,null),forbidden);
  const before=digestQueueCur_(readQueueCur_(p).events),plan=rehearsalPlan_(planCur_(p,{proposalIds:config.proposalIds}),config);
  const token=rehearsalReference_(config.copyId);
  rehearsalAssert_(token===plan.sourceToken,'REFERENCIA_ALTERADA');
  const marker=()=>rehearsalRead_(config.copyId,["'"+SCI_REHEARSAL.markerTab+"'!A1:B5"])[0];
  rehearsalAssert_(rehearsalSame_(marker(),rehearsalMarker_(config,token)),'MARCADOR_DA_COPIA_DIVERGENTE');
  const verification=rehearsalTables_(plan,config.copyId),results=verification.items,digest=digestCur_(stableCur_(verification));
  // Repeat the same bounded verification; manual edits can still escape between reads.
  rehearsalAssert_(digestCur_(stableCur_(rehearsalTables_(plan,config.copyId)))===digest,'DADOS_ALTERADOS_DURANTE_ENSAIO');
  rehearsalAssert_(rehearsalReference_(config.copyId)===token&&rehearsalSame_(marker(),rehearsalMarker_(config,token))&&digestQueueCur_(readQueueCur_(p).events)===before,'REFERENCIA_OU_FILA_ALTERADA');
  const report={mode:SCI_REHEARSAL.mode,status:'SIMULADO_EM_MEMORIA_NAO_APLICADO',app:APP.version,planId:plan.planId,proposalCount:results.length,changedCellCount:results.reduce((n,x)=>n+x.delta.changes.length,0),tableCount:new Set(results.map(x=>x.entity)).size,impactCount:plan.impactedTables.length,reviewRequired:true,canApply:false,sourceWritten:false,copyWritten:false,limitation:'Verificação de chaves, versões e linhas afetadas, não cópia integral, formatos, proteção, dependências, validação científica ou transação.'};
  // Digest of the row contents is used only in memory for consistency, not logged.
  console.info(JSON.stringify(report));return report;
}
