// E10-A.8: scientific application PREVIEW ONLY. No mutation endpoint.
const PLAN_CUR=Object.freeze({
  maxProposals:25,maxGroups:8,
  governance:['Alteracoes','Revisoes','Versoes','Validacao','Auditoria_integridade','Controle_liberacao'],
  impacts:{
    Documentos:['Processo_documento','Documento_relacao','Revisao_documento','Evidencias','Evidencia_alvo','Ofertas','Indicadores','Demanda_resumo','Demanda_historica'],
    Evidencias:['Evidencia_alvo','Processo_documento','Regras','Processos'],
    Processos:['Processo_documento','Ofertas','Regras','Indicadores','Demanda_resumo','Demanda_modalidade','Cotas_modalidade','Cotas_oferta'],
    Ofertas:['Cotas_modalidade','Cotas_oferta','Demanda_modalidade','Indicadores','Campi','Cursos','Demanda_resumo'],
    Campi:['Ofertas','Campi_INEP','Municipios_referencia','Demanda_modalidade','Indicadores'],
    Cursos:['Ofertas','Indicadores','Demanda_modalidade','Demanda_historica'],
    Cotas_modalidade:['Cotas_oferta','Conciliacao_cotas','Ofertas','Validacao'],
    Demanda_modalidade:['Indicadores','Demanda_resumo','Demanda_historica','Protocolo_coortes','Metricas']
  },
  checks:{
    Documentos:['Conferir cadeia de documentos/retificações, data do evento, precisão e tipo documental.','Reconciliar vínculos normalizados e correspondências de URL; não inferir leitura nem vigência.'],
    Evidencias:['Validar qualidade, nível documental, localizador e vínculo evidência–alvo.','Conferir pertinência por campo e relação processo–documento.'],
    Processos:['Conferir grupo lógico, recortes sobrepostos, tipo de seleção e coorte.','Conciliar ofertas, vínculos, regras, evidências e métricas afetadas; separar vagas iniciais e remanescentes.'],
    Ofertas:['Validar identidade da oferta, curso, campus, processo e versão do quadro.','Reconciliar cotas, demanda, totais e fonte documental; não somar recortes sobrepostos.'],
    Campi:['Verificar identidade e vigência institucional, município/IBGE e proveniência geográfica.','Não inferir ponto do campus por município/INEP; revisar ofertas vinculadas.'],
    Cursos:['Conferir denominação, versão do CNCT e correspondência nominal.','Não inferir equivalência curricular, PPC ou autorização; revisar ofertas afetadas.'],
    Cotas_modalidade:['Verificar exclusividade, vigência e natureza das modalidades.','Conciliar quadro vertical, projeção horizontal e total documentado; preservar ausências e divergências.'],
    Demanda_modalidade:['Validar unidade, etapa, universo, coorte, documento e exclusividade.','Recalcular razão somente com contagens válidas e denominador positivo; não somar opções/elegibilidades como pessoas.']
  }
});
function typedPlanCur_(field,value) {
  if(value===null)return {kind:'CLEAR',value:null};
  if(typeof value!=='string')throw new Error('Valor não canônico na proposta.');
  const kind=field[2];
  if(['year','integer','semester','money','decimal'].includes(kind)){
    const n=Number(value);
    if(!Number.isFinite(n)||n<0||(['year','integer','semester'].includes(kind)&&!Number.isSafeInteger(n)))throw new Error('Número não canônico na proposta.');
    return {kind:['year','integer','semester'].includes(kind)?'INTEGER':'NUMBER',value:n,original:value};
  }
  if(kind==='date'){
    if(!dateCur_(value))throw new Error('Data não canônica na proposta.');
    const [d,m,y]=value.split('/');
    return {kind:'DATE_BR',value,iso:y+'-'+m+'-'+d,requiresFormat:true};
  }
  return {kind:'TEXT',value};
}
function refsPlanCur_(entity,row) {
  if(!row)return [];
  const refs=[];
  const add=(table,id)=>{if(id)refs.push({table,id});};
  if(entity==='Evidencias'){add('Documentos',row.id_documento);add('Processos',row.id_processo);}
  if(entity==='Processos')add('Documentos',row.id_documento_principal);
  if(entity==='Ofertas'){add('Processos',row.id_processo);add('Campi',row.id_campus);add('Cursos',row.id_curso);add('Documentos',row.id_documento_url_candidato);}
  if(entity==='Campi'||entity==='Cursos')add('Ofertas',row.id_oferta_fonte);
  if(entity==='Cotas_modalidade'){add('Ofertas',row.id_oferta);add('Documentos',row.id_documento);}
  if(entity==='Demanda_modalidade'){add('Documentos',row.id_documento);if(row.tipo_alvo==='Ofertas'){add('Ofertas',row.id_alvo);add('Processos',row.id_recorte);}}
  return refs;
}
function applicationItemCur_(q,item,s) {
  const e=item.submission,p=e.proposal,def=entityCur_(p.entity);
  if(referenceIdentity_(item.review.baseToken)!=='CHECKPOINT_RECORDED')throw new Error('Aprovação anterior sem checkpoint verificável. Requer reconciliação independente; não atribuir checkpoint retroativamente.');
  const old=p.operation==='UPDATE'?recordCur_(s,p.entity,p.target):null;
  assertNoConflictCur_(q,p,e.proposalId,true);
  const checked=validateProposalCur_(s,{entity:p.entity,operation:p.operation,target:p.target,beforeHash:p.beforeHash,scope:p.scope,data:p.patch});
  if(stableCur_(checked.patch)!==stableCur_(p.patch)||stableCur_(checked.before)!==stableCur_(p.before))throw new Error('Conteúdo aprovado diverge da revalidação. Reconciliar antes de aplicar.');
  const effective=Object.assign({},old||{},checked.patch);
  const typed=Object.fromEntries(Object.entries(checked.patch).map(([key,value])=>[key,typedPlanCur_(def.fields.find(f=>f[0]===key),value)]));
  let key=p.target||null,keyStatus=p.operation==='UPDATE'?'EXISTING':'TO_ALLOCATE';
  if(p.operation==='CREATE'&&p.entity==='Cotas_modalidade'){key=effective.id_oferta+'|'+effective.id_modalidade;keyStatus='CANDIDATE_COMPOUND';}
  if(p.operation==='CREATE'&&p.entity==='Demanda_modalidade'){key=effective.id_documento+'|'+effective.id_alvo+'|'+effective.id_modalidade;keyStatus='CANDIDATE_COMPOUND';}
  const checks=[...PLAN_CUR.checks[p.entity]];
  if(keyStatus==='TO_ALLOCATE')checks.push('Atribuir ID definitivo somente na aplicação isolada, sob controle de concorrência e sem reutilização.');
  if(keyStatus==='CANDIDATE_COMPOUND')checks.push('Revalidar unicidade global da chave composta no momento da aplicação; o candidato não é ID reservado.');
  if(p.entity==='Processos'&&!effective.id_processo_grupo)checks.push('Resolver grupo lógico antes de inserir o processo.');
  const derived=[];
  if(p.entity==='Demanda_modalidade'){
    const n=countCur_(effective.candidatos_publicados),d=countCur_(effective.vagas_publicadas);
    const v=n!==null&&d!==null&&Number.isFinite(n)&&Number.isFinite(d)&&d>0?n/d:null;
    derived.push({field:'candidatos_por_vaga',kind:'CALCULATION_PREVIEW',numerator:n,denominator:d,value:v,reason:v===null?'Contagens ausentes/inválidas ou denominador não positivo.':'Razão matemática de contagens; universo e qualidade devem ser validados antes de uso.'});
  }
  const refs=[...refsPlanCur_(p.entity,old),...refsPlanCur_(p.entity,effective)];
  const uniqueRefs=[...new Map(refs.map(r=>[r.table+'|'+r.id,r])).values()];
  return {proposalId:e.proposalId,reviewEventId:item.review.eventId,reviewedAt:item.review.at,entity:p.entity,operation:p.operation,scope:p.scope??null,key,keyStatus,valid:true,readiness:'PENDING_RECONCILIATION',before:checked.before,patch:checked.patch,typed,derived,warnings:checked.warnings,requiredChecks:checks,impactedTables:PLAN_CUR.impacts[p.entity],references:uniqueRefs,beforeHash:p.beforeHash??null,approvedVersion:item.review.baseToken,reason:p.reason,reviewReason:item.review.reason};
}
function jointPlanCur_(items) {
  const valid=items.filter(x=>x.valid),updates=new Map(valid.filter(x=>x.keyStatus==='EXISTING').map(x=>[x.entity+'|'+x.key,x.proposalId])),links=new Map();
  const add=(ids,reason)=>{const sorted=[...new Set(ids)].sort();if(sorted.length<2)return;const key=stableCur_([sorted,reason]);links.set(key,{proposalIds:sorted,reason});};
  for(const item of valid)for(const ref of item.references){const other=updates.get(ref.table+'|'+ref.id);if(other&&other!==item.proposalId)add([item.proposalId,other],'Propostas interdependentes: validar conjuntamente os vínculos e o resultado integrado.');}
  const scopes=new Map();
  for(const item of valid.filter(x=>['Cotas_modalidade','Demanda_modalidade'].includes(x.entity))){
    const key=item.entity+'|'+item.scope;const group=scopes.get(key)||[];group.push(item.proposalId);scopes.set(key,group);
  }
  for(const [key,ids] of scopes)add(ids,key.startsWith('Cotas_modalidade|')?'Mesmo quadro de cotas: conciliar modalidades, exclusividade e total conjuntamente.':'Mesmo alvo de demanda: conferir documentos, universos, coortes e elegibilidades sobrepostas.');
  return [...links.values()];
}
function apiCuratePlan(session,input) {
  const p=authProps_();roleCur_(session,true,p);return planCur_(p,input);
}
function planCur_(p,input) {
  if(!plainCur_(input)||!Array.isArray(input.proposalIds)||input.proposalIds.length<1||input.proposalIds.length>PLAN_CUR.maxProposals||input.proposalIds.some(id=>typeof id!=='string'||!/^CP[a-f0-9]{64}$/.test(id))||new Set(input.proposalIds).size!==input.proposalIds.length)throw new Error('Seleção de propostas inválida.');
  const q=readQueueCur_(p),ids=input.proposalIds.slice().sort(),selected=ids.map(id=>q.proposals.get(id));
  if(selected.some(x=>!x||x.status!=='APPROVED'||!x.review))throw new Error('Selecione exclusivamente propostas aprovadas e ainda não aplicadas.');
  const groups=new Map();
  for(const x of selected){const y=x.submission.proposal,k=stableCur_([y.entity,y.scope??null]);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(x);}
  if(groups.size>PLAN_CUR.maxGroups)throw new Error('Divida o plano em até '+PLAN_CUR.maxGroups+' combinações de entidade/recorte.');
  const version=currentVersion_(batchRead_(['Versoes']).Versoes),token=versionKey_(version),items=[];
  for(const group of groups.values()){
    const first=group[0].submission.proposal;let s=null,err=null;
    try{s=sourceCur_(token,first.entity,first.scope);}catch(e){err=e.message||String(e);}
    for(const x of group){
      const pp=x.submission.proposal;
      try{if(err)throw new Error(err);items.push(applicationItemCur_(q,x,s));}
      catch(e){items.push({proposalId:x.submission.proposalId,reviewEventId:x.review.eventId,entity:pp.entity,operation:pp.operation,scope:pp.scope??null,key:pp.target??null,valid:false,readiness:'BLOCKED_REFERENCE',error:e.message||String(e)});}
    }
  }
  if(versionKey_(currentVersion_(batchRead_(['Versoes']).Versoes))!==token)throw new Error('A versão da referência mudou durante o planejamento. Gere novo diagnóstico.');
  items.sort((a,b)=>a.proposalId.localeCompare(b.proposalId));
  const impacted=[...new Set(PLAN_CUR.governance.concat(items.filter(x=>x.valid).flatMap(x=>[x.entity,...x.impactedTables])))].sort();
  const core={mode:'INTERNAL_DRY_RUN_ONLY',canApply:false,sourceVersion:version,sourceToken:token,items,jointReview:jointPlanCur_(items),impactedTables:impacted,validReferences:items.every(x=>x.valid),globalBlockers:[
    'Nenhuma execução científica habilitada nesta aplicação.',
    'Homologar autenticação, fila, leitura real, concorrência, permissões e recuperação.',
    'Preparar cópia científica distinta, checkpoint e versão esperada; reconciliar impactos e aprovar lote integrado.',
    'Validar invariantes globais, trilha de alterações, versão, rollback e autorização antes de qualquer aplicação.'
  ]};
  return {...core,planId:'PLAN-'+digestCur_(stableCur_(core)),generatedAt:new Date().toISOString()};
}
