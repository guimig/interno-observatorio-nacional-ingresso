// I10.A — bounded, read-only structural/semantic signals. Never repair data.
// These explicit rules are not a certification of scientific completeness.
const QUALITY=Object.freeze({
  groups:{
    CATALOGO:[],
    CADASTRO:['Instituicoes','Processos','Ofertas','Campi','Cursos','Mecanismos','Documentos'],
    DOCUMENTAL:['Processos','Ofertas','Documentos','Processo_documento','Evidencias','Evidencia_alvo','Qualidade_dados','Instituicoes','Regras','Mecanismos','Revisoes','Revisao_documento','Documento_relacao'],
    METRICAS:['Indicadores','Trajetoria','Metricas','Instituicoes','Documentos','Processos','Ofertas','Demanda_historica','Historico'],
    COTAS:['Cotas_modalidade','Cotas_oferta','Ofertas','Processos','Modalidades_cotas','Qualidade_dados','Documentos'],
    DEMANDA:['Demanda_modalidade','Demanda_historica','Historico','Ofertas','Processos','Campi','Instituicoes','Modalidades_cotas','Qualidade_dados','Documentos']
  },
  // Audit-only tables: do not expand the operational APP contract.
  extraKeys:{Regras:'id_processo',Revisoes:'id_revisao',Revisao_documento:'id_vinculo',Documento_relacao:'id_relacao'},
  compact:{
    Regras:['id_processo','id_mecanismo'],
    Revisoes:['id_revisao','id_processo_normalizado'],
    Revisao_documento:['id_vinculo','id_revisao','id_documento'],
    Documento_relacao:['id_relacao','id_documento_origem','id_documento_destino'],
    Cotas_modalidade:['id_registro_cota','id_oferta','id_modalidade','id_qualidade','id_documento','quantidade_vagas'],
    Demanda_modalidade:['id_demanda_modalidade','id_alvo','tipo_alvo','id_recorte','id_instituicao','id_modalidade','id_qualidade','id_documento','vagas_publicadas','candidatos_publicados','candidatos_por_vaga']
  },
  fks:{
    CADASTRO:[['Processos','id_instituicao','Instituicoes'],['Processos','id_instituicao_participante','Instituicoes'],['Processos','id_mecanismo','Mecanismos'],['Processos','id_documento_principal','Documentos'],['Ofertas','id_processo','Processos'],['Ofertas','id_campus','Campi'],['Ofertas','id_curso','Cursos'],['Campi','id_instituicao','Instituicoes'],['Campi','id_oferta_fonte','Ofertas'],['Cursos','id_oferta_fonte','Ofertas'],['Documentos','id_instituicao','Instituicoes'],['Ofertas','id_documento_url_candidato','Documentos']],
    DOCUMENTAL:[['Processo_documento','id_processo','Processos'],['Processo_documento','id_documento','Documentos'],['Evidencias','id_processo','Processos'],['Evidencias','id_documento','Documentos'],['Evidencias','id_qualidade','Qualidade_dados'],['Evidencia_alvo','id_evidencia','Evidencias'],['Regras','id_processo','Processos'],['Regras','id_mecanismo','Mecanismos'],['Revisoes','id_processo_normalizado','Processos'],['Revisao_documento','id_revisao','Revisoes'],['Revisao_documento','id_documento','Documentos'],['Documento_relacao','id_documento_origem','Documentos'],['Documento_relacao','id_documento_destino','Documentos']],
    METRICAS:[['Indicadores','id_metrica','Metricas'],['Trajetoria','id_metrica','Metricas'],['Trajetoria','id_documento','Documentos'],['Trajetoria','id_instituicao','Instituicoes'],['Indicadores','id_documento_url_candidato','Documentos'],['Historico','id_instituicao_historica','Instituicoes'],['Demanda_historica','id_historico','Historico'],['Demanda_historica','id_instituicao','Instituicoes'],['Demanda_historica','id_documento','Documentos'],['Demanda_historica','id_documento_pontuacao','Documentos']],
    COTAS:[['Cotas_modalidade','id_oferta','Ofertas'],['Cotas_modalidade','id_modalidade','Modalidades_cotas'],['Cotas_modalidade','id_qualidade','Qualidade_dados'],['Cotas_modalidade','id_documento','Documentos'],['Cotas_oferta','id_oferta','Ofertas'],['Cotas_oferta','id_processo','Processos'],['Cotas_oferta','id_documento','Documentos']],
    DEMANDA:[['Demanda_modalidade','id_instituicao','Instituicoes'],['Demanda_modalidade','id_modalidade','Modalidades_cotas'],['Demanda_modalidade','id_documento','Documentos'],['Demanda_modalidade','id_qualidade','Qualidade_dados'],['Demanda_historica','id_instituicao','Instituicoes'],['Demanda_historica','id_historico','Historico'],['Demanda_historica','id_documento','Documentos']]
  },
  units:[['Ofertas','quantidade_vagas','vagas'],['Ofertas','duracao_anos','anos'],['Cotas_modalidade','quantidade_vagas','vagas']],
  dictionary:['id_campo','tabela','cabecalho_atual','nome_tecnico','tipo_dado','obrigatoriedade','unidade_medida','chave','tabela_relacionada'],
  maxRows:40000
});
function qualityKey_(t){return APP.primaryKeys[t]||QUALITY.extraKeys[t];}
function qualityFields_(t){return APP.tables[t]||QUALITY.compact[t];}
function qualityCell_(v){return v===undefined||v===null||v===''?null:String(v);}
function qualityRows_(name,matrix,fields,key){
  if(!matrix.length||matrix.length-1>QUALITY.maxRows)throw Error('Leitura de auditoria ausente ou superior ao limite: '+name);
  const headers=matrix[0].map(x=>String(x).trim()),named=headers.filter(Boolean);
  if(new Set(named).size!==named.length||fields.some(f=>!headers.includes(f)))throw Error('Cabeçalho de auditoria incompatível: '+name);
  const idx=fields.map(f=>headers.indexOf(f));
  const rows=[];
  matrix.slice(1).forEach((row,i)=>{if(row.some(v=>qualityCell_(v)!==null))rows.push({row:i+2,data:Object.fromEntries(fields.map((f,j)=>[f,qualityCell_(row[idx[j]])]))});});
  const ids=new Map();if(key)for(const x of rows){const id=x.data[key];if(id!==null){const values=ids.get(id)||[];values.push(x);ids.set(id,values)}}
  return {rows,ids,key,projected:fields.length};
}
function qualityCompact_(names){
  if(!names.length)return {};
  const headers=pilotRanges_(names.map(n=>"'"+n+"'!1:1")),ranges=[],specs=[];
  names.forEach((n,i)=>{
    const fields=QUALITY.compact[n],h=(headers[i][0]||[]).map(x=>String(x).trim()),named=h.filter(Boolean);
    if(new Set(named).size!==named.length||qualityFields_(n).some(f=>!h.includes(f)))throw Error('Cabeçalho quantitativo incompatível: '+n);
    for(const f of fields){const col=colA1_(h.indexOf(f)+1);ranges.push("'"+n+"'!"+col+'2:'+col);}
    specs.push({n,fields});
  });
  const data=pilotRanges_(ranges),out={};let offset=0;
  for(const {n,fields} of specs){const cols=data.slice(offset,offset+fields.length);offset+=fields.length;const count=Math.max(0,...cols.map(c=>c.length));if(count>QUALITY.maxRows)throw Error('Limite de auditoria quantitativa excedido.');out[n]=[fields];for(let i=0;i<count;i++)out[n].push(cols.map(c=>c[i]?.[0]??''));}
  return out;
}
function qualityModel_(group,raw){
  const reports=[],tableStats=[],notEvaluated={optionalAbsent:0,unsupportedTarget:0,unsupportedRule:0};
  const add=(level,code,table,item,field,detail)=>{
    const key=qualityKey_(table)||({Dicionario:'id_campo',Catalogo_tabelas:'nome_aba'}[table]),id=item?.data?.[key]??null;
    reports.push({level,code,table,row:item?.row??null,id:id&&/^[A-Za-z0-9_.|:-]{1,160}$/.test(id)?id:null,field,detail});
  };
  const metadata=qualityRows_('Dicionario',raw.Dicionario,QUALITY.dictionary,'id_campo'),catalog=qualityRows_('Catalogo_tabelas',raw.Catalogo_tabelas,APP.tables.Catalogo_tabelas,'nome_aba'),defs=new Map(),aliases=new Map();
  for(const x of metadata.rows){const r=x.data;if(r.tabela&&r.cabecalho_atual){const k=r.tabela+'|'+r.cabecalho_atual,a=defs.get(k)||[];a.push(x);defs.set(k,a);for(const f of new Set([r.nome_tecnico,r.cabecalho_atual].filter(Boolean))){const alias=r.tabela+'|'+f,list=aliases.get(alias)||[];list.push(x);aliases.set(alias,list);}}}
  const getDef=(t,f)=>{const a=defs.get(t+'|'+f)||[];return a.length===1?a[0].data:null};
  const tables={};for(const t of QUALITY.groups[group]){
    const fields=QUALITY.compact[t]||qualityFields_(t),key=qualityKey_(t),m=qualityRows_(t,raw[t],fields,key);tables[t]=m;
    tableStats.push({table:t,rows:m.rows.length,fields:m.projected,compact:!!QUALITY.compact[t]});
    for(const x of m.rows){
      if(x.data[key]===null)add('INCONSISTENCIA','CHAVE_AUSENTE',t,x,key,'Linha preenchida nos campos examinados, sem chave.');
      else if(m.ids.get(x.data[key]).length>1)add('INCONSISTENCIA','CHAVE_DUPLICADA',t,x,key,'Identificador repetido entre as linhas examinadas.');
    }
    if(QUALITY.extraKeys[t])for(const f of fields){const a=defs.get(t+'|'+f)||[];if(a.length!==1)add('INCONSISTENCIA',a.length?'DICIONARIO_CAMPO_DUPLICADO':'DICIONARIO_CAMPO_AUSENTE',t,null,f,'Esperada uma definição para o campo projetado nesta auditoria.');}
    const d=catalog.ids.get(t)||[];
    if(d.length!==1||d[0].data.chave_primaria!==key)add('INCONSISTENCIA','CATALOGO_CHAVE_DIVERGENTE',t,null,key,'Chave não confirmada no catálogo vigente.');
  }
  if(group==='CATALOGO'){
    for(const [t,fields] of Object.entries(APP.tables)){
      if(APP.primaryKeys[t]){const a=catalog.ids.get(t)||[];if(a.length!==1||a[0].data.chave_primaria!==APP.primaryKeys[t])add('INCONSISTENCIA','CATALOGO_CHAVE_DIVERGENTE',t,null,APP.primaryKeys[t],'Chave não confirmada no catálogo vigente.');}
      for(const f of fields){
        // governance projections are structural; only content projections are required in the current dictionary contract
        if(!APP.primaryKeys[t])continue;
        const a=defs.get(t+'|'+f)||[];
        if(a.length!==1)add('INCONSISTENCIA',a.length?'DICIONARIO_CAMPO_DUPLICADO':'DICIONARIO_CAMPO_AUSENTE',t,null,f,'Esperada uma definição para o campo projetado.');
      }
    }
    for(const [t,f,unit] of QUALITY.units){const d=getDef(t,f);if(d&&normalized_(d.unidade_medida)!==normalized_(unit))add('CONFERENCIA','UNIDADE_DICIONARIO_DIVERGENTE',t,null,f,'Unidade esperada para esta regra: '+unit+'. Conferir metadado; não alterar valores.');}
    for(const [t,m] of [['Dicionario',metadata],['Catalogo_tabelas',catalog]]){tableStats.push({table:t,rows:m.rows.length,fields:m.projected,compact:false});for(const x of m.rows){const id=x.data[m.key];if(id===null)add('INCONSISTENCIA','CHAVE_AUSENTE',t,x,m.key,'Registro de metadado sem chave.');else if(m.ids.get(id).length>1)add('INCONSISTENCIA','CHAVE_DUPLICADA',t,x,m.key,'Identificador de metadado repetido.');}}
  }
  const find=(t,id)=>tables[t]?.ids.get(id)||[];
  const ref=(t,x,f,target,required)=>{
    const id=x.data[f];
    if(id===null){if(required)add('INCONSISTENCIA','VINCULO_OBRIGATORIO_AUSENTE',t,x,f,'Referência obrigatória conforme regra examinada.');else notEvaluated.optionalAbsent++;return null;}
    const a=find(target,id);
    if(a.length!==1){add('INCONSISTENCIA',a.length?'VINCULO_AMBIGUO':'VINCULO_NAO_LOCALIZADO',t,x,f,'Identidade não resolvida univocamente em '+target+'.');return null;}
    return a[0].data;
  };
  const required=d=>d&&['Sim — estrutural','Sim'].includes(d.obrigatoriedade);
  for(const [t,f,target] of QUALITY.fks[group]||[]){
    const d=getDef(t,f),expected=target+'.'+qualityKey_(target);
    // The dictionary has both explicit target-key and explicit target-table forms.
    if(!d||!String(d.chave||'').includes('FK')||![target,expected].includes(d.tabela_relacionada)){notEvaluated.unsupportedRule++;add('CONFERENCIA','REGRA_DICIONARIO_NAO_CONFIRMADA',t,null,f,'Regra de vínculo não confirmada; verificações deste campo suspensas.');continue;}
    for(const x of tables[t].rows)ref(t,x,f,target,required(d));
  }
  if(group==='CADASTRO')for(const x of tables.Ofertas.rows){
    const r=x.data,p=find('Processos',r.id_processo),c=find('Campi',r.id_campus);
    if(p.length===1&&c.length===1&&c[0].data.id_instituicao&&![p[0].data.id_instituicao,p[0].data.id_instituicao_participante].includes(c[0].data.id_instituicao))add('INCONSISTENCIA','ATRIBUICAO_INSTITUCIONAL_DIVERGENTE','Ofertas',x,'id_campus','Instituição do campus não consta como principal ou participante do processo.');
  }
  if(group==='DOCUMENTAL'){
    const targets=['Processos','Ofertas','Regras'],d=getDef('Evidencia_alvo','id_alvo'),f=getDef('Evidencia_alvo','campo_tecnico');
    const declared=String(d?.tabela_relacionada||'').split(';').map(v=>v.trim()).filter(Boolean);
    const targetRule=!!d&&normalized_(d.chave)==='fk polimorfica'&&required(d)&&declared.length===targets.length&&targets.every(t=>declared.includes(t));
    const fieldRule=!!f&&normalized_(f.chave)==='fk composta'&&required(f)&&f.tabela_relacionada==='Dicionario';
    for(const [field,confirmed] of [['id_alvo',targetRule],['campo_tecnico',fieldRule]])if(!confirmed){notEvaluated.unsupportedRule++;add('CONFERENCIA','REGRA_DICIONARIO_NAO_CONFIRMADA','Evidencia_alvo',null,field,'Regra de vínculo não confirmada; verificações deste campo suspensas.');}
    for(const x of tables.Evidencia_alvo.rows){
      const r=x.data;
      if(!r.tabela_alvo||!r.id_alvo||!r.campo_tecnico){add('INCONSISTENCIA','ALVO_EVIDENCIA_INCOMPLETO','Evidencia_alvo',x,'id_alvo','Tipo, ID e campo são necessários para avaliar o vínculo.');continue;}
      if(!targets.includes(r.tabela_alvo)){notEvaluated.unsupportedTarget++;continue;}
      if(targetRule)ref('Evidencia_alvo',x,'id_alvo',r.tabela_alvo,true);
      if(fieldRule&&(aliases.get(r.tabela_alvo+'|'+r.campo_tecnico)||[]).length!==1)add('CONFERENCIA','CAMPO_EVIDENCIA_NAO_CONCILIADO','Evidencia_alvo',x,'campo_tecnico','Campo de pertinência não localizado univocamente no dicionário; não confirma o achado.');
    }
  }
  if(group==='METRICAS')for(const x of tables.Indicadores.rows){
    const id=x.data.id_alvo;
    if(!id){add('INCONSISTENCIA','VINCULO_OBRIGATORIO_AUSENTE','Indicadores',x,'id_alvo','Alvo indicado pelo dicionário não preenchido.');continue;}
    const targets=['Ofertas','Processos'].filter(t=>find(t,id).length);
    if(targets.length!==1||find(targets[0],id).length!==1)add('CONFERENCIA','ALVO_INDICADOR_NAO_CONCILIADO','Indicadores',x,'id_alvo','Alvo não resolvido univocamente nos dois domínios previstos; conferir universo original.');
  }
  const number=(t,x,f)=>{const value=x.data[f];if(value===null)return null;
    // Only nonnegative integer counts, never percentages or implied counts.
    if(!/^(?:\d+|\d{1,3}(?:\.\d{3})+)$/.test(value)||!Number.isSafeInteger(Number(value.replace(/\./g,'')))){add('CONFERENCIA','CONTAGEM_FORMATO_NAO_CONFIRMADO',t,x,f,'Formato não confirmado como inteiro não negativo pt-BR. Conferir fonte e formato.');return null;}
    return Number(value.replace(/\./g,''));
  };
  const absence=(t,x,fields)=>{if(['QD02','QD03','QD04','QD05','QD12'].includes(x.data.id_qualidade))for(const f of fields)if(x.data[f]!==null)add('INCONSISTENCIA','AUSENCIA_QUALIFICADA_COM_VALOR',t,x,f,'O código QD de ausência exige valor numérico vazio; zero também é valor.');};
  if(group==='COTAS'){
    for(const x of tables.Cotas_modalidade.rows){number('Cotas_modalidade',x,'quantidade_vagas');absence('Cotas_modalidade',x,['quantidade_vagas']);}
    for(const x of tables.Cotas_oferta.rows){const a=find('Ofertas',x.data.id_oferta);if(a.length===1&&x.data.id_processo&&a[0].data.id_processo!==x.data.id_processo)add('INCONSISTENCIA','QUADRO_COTA_RECORTE_DIVERGENTE','Cotas_oferta',x,'id_processo','Processo do quadro auxiliar diverge do processo registrado na oferta.');}
  }
  if(group==='DEMANDA')for(const x of tables.Demanda_modalidade.rows){
    const r=x.data,t='Demanda_modalidade';
    number(t,x,'vagas_publicadas');number(t,x,'candidatos_publicados');absence(t,x,['vagas_publicadas','candidatos_publicados','candidatos_por_vaga']);
    const targets={Ofertas:'Processos',Demanda_historica:'Historico'};
    if(!Object.prototype.hasOwnProperty.call(targets,r.tipo_alvo)){add('CONFERENCIA','TIPO_ALVO_DEMANDA_NAO_CONFIRMADO',t,x,'tipo_alvo','Tipo de alvo não reconhecido; não inferir a partir do ID.');notEvaluated.unsupportedTarget++;continue;}
    const a=ref(t,x,'id_alvo',r.tipo_alvo,true),p=ref(t,x,'id_recorte',targets[r.tipo_alvo],true);
    if(a&&p){const key=r.tipo_alvo==='Ofertas'?'id_processo':'id_historico';if(a[key]!==r.id_recorte)add('INCONSISTENCIA','RECORTE_DEMANDA_DIVERGENTE',t,x,'id_recorte','Recorte da observação diverge do recorte do alvo registrado.');}
    if(a&&r.tipo_alvo==='Demanda_historica'&&a.id_instituicao&&r.id_instituicao&&a.id_instituicao!==r.id_instituicao)add('INCONSISTENCIA','INSTITUICAO_DEMANDA_DIVERGENTE',t,x,'id_instituicao','Instituição da observação diverge da demanda histórica vinculada.');
    if(a&&p&&r.tipo_alvo==='Ofertas'){const c=find('Campi',a.id_campus);if(c.length===1&&c[0].data.id_instituicao&&[p.id_instituicao,p.id_instituicao_participante].includes(c[0].data.id_instituicao)&&r.id_instituicao&&r.id_instituicao!==c[0].data.id_instituicao)add('INCONSISTENCIA','INSTITUICAO_DEMANDA_DIVERGENTE',t,x,'id_instituicao','Instituição da observação diverge da oferta conciliada pelo campus e processo.');}
  }
  const totals={INCONSISTENCIA:0,CONFERENCIA:0};for(const x of reports)totals[x.level]++;
  const counts=new Map();for(const x of reports)counts.set(x.code,(counts.get(x.code)||0)+1);
  const byCode=[...counts].map(([code,count])=>({code,count}));
  return {reports,totals,byCode,tableStats,notEvaluated};
}
function qualityAudit_(q){
  if(!q||typeof q!=='object'||Array.isArray(q)||!Object.prototype.hasOwnProperty.call(QUALITY.groups,q.group)||typeof q.token!=='string'||q.token.length>300||!q.token||!Number.isInteger(q.page)||q.page<1||q.page>100000||![10,25,50].includes(q.limit)||!['','INCONSISTENCIA','CONFERENCIA'].includes(q.level)||typeof q.code!=='string'||!/^[A-Z_a-z0-9]{0,100}$/.test(q.code))throw Error('Consulta de auditoria inválida.');
  const names=QUALITY.groups[q.group],compact=names.filter(n=>QUALITY.compact[n]),raw=batchRead_(['Versoes','Dicionario','Catalogo_tabelas',...names.filter(n=>!QUALITY.compact[n])]),version=currentVersion_(raw.Versoes),token=versionKey_(version);
  if(q.token!==token)throw Error('A versão da base mudou. Atualize a visão geral.');
  Object.assign(raw,qualityCompact_(compact));
  const result=qualityModel_(q.group,raw),after=versionKey_(currentVersion_(batchRead_(['Versoes']).Versoes));if(after!==token)throw Error('A base mudou durante a auditoria. Tente novamente.');
  const filtered=result.reports.filter(x=>(!q.level||x.level===q.level)&&(!q.code||x.code===q.code));
  return {version,token,group:q.group,totals:result.totals,byCode:result.byCode,tableStats:result.tableStats,notEvaluated:result.notEvaluated,...page_(filtered,q.page,q.limit),limitation:'Sinais de integridade nas regras e campos examinados, não auditoria científica integral. Uma linha pode gerar vários sinais. Ausências opcionais e domínios fora do recorte não são erros. Tabelas verticais e da cadeia documental usam projeção parcial. Não há soma, correção, escrita ou validação documental.'};
}
function apiQualityAudit(session,q){authenticated_(session);return qualityAudit_(q);}
function includeQualidade_(){return HtmlService.createHtmlOutputFromFile('Qualidade').getContent();}

// I10.B: read stored control results as historical records, not live diagnostics.
// Only the two explicitly defined governance tables may be queried.
const QUALITY_RECORDED=Object.freeze({
  Auditoria_integridade:{status:'status_snapshot',fields:['id_controle','tipo_controle','tabela_origem','campo_origem','tabela_destino','campo_destino','cardinalidade','obrigatoriedade','criterio','registros_examinados','ausentes_ou_nao_aplicaveis','validos','inconsistentes','status_snapshot','interpretacao','referencia_snapshot'],search:['id_controle','tipo_controle','tabela_origem','campo_origem','tabela_destino','campo_destino','criterio','referencia_snapshot']},
  Validacao:{status:'status',fields:['id_controle','grupo','natureza','tabela','teste','resultado_atual','referencia_inicial','criterio_esperado','status','unidade','interpretacao','proxima_acao','tipo_verificacao'],search:['id_controle','grupo','natureza','tabela','teste','criterio_esperado','tipo_verificacao']}
});
function qualityRecorded_(q){
  if(!q||typeof q!=='object'||Array.isArray(q)||!Object.prototype.hasOwnProperty.call(QUALITY_RECORDED,q.source)||typeof q.token!=='string'||!q.token||q.token.length>300||!Number.isInteger(q.page)||q.page<1||q.page>100000||![10,25,50].includes(q.limit)||typeof q.status!=='string'||q.status.length>100||typeof q.search!=='string'||q.search.length>160)throw Error('Consulta de controles registrados inválida.');
  const spec=QUALITY_RECORDED[q.source],raw=batchRead_(['Versoes','Catalogo_tabelas','Dicionario']),version=currentVersion_(raw.Versoes),token=versionKey_(version);
  if(q.token!==token)throw Error('A versão da base mudou. Atualize a visão geral.');
  const catalog=qualityRows_('Catalogo_tabelas',raw.Catalogo_tabelas,APP.tables.Catalogo_tabelas,'nome_aba'),found=catalog.ids.get(q.source)||[];
  if(found.length!==1||found[0].data.chave_primaria!=='id_controle')throw Error('Chave do controle não confirmada no catálogo.');
  const metadata=qualityRows_('Dicionario',raw.Dicionario,QUALITY.dictionary,'id_campo');
  const fields=metadata.rows.filter(x=>x.data.tabela===q.source).map(x=>x.data.cabecalho_atual);
  if(spec.fields.some(f=>fields.filter(x=>x===f).length!==1))throw Error('Projeção de controles não confirmada no dicionário.');
  const matrix=pilotRanges_(["'"+q.source+"'"])[0];
  const m=qualityRows_(q.source,matrix,spec.fields,'id_controle');
  if(m.rows.some(x=>!x.data.id_controle||m.ids.get(x.data.id_controle).length!==1))throw Error('Controles com identidade ausente ou duplicada; confira a fonte.');
  const records=m.rows.map(x=>x.data),counts=new Map(),term=normalized_(q.search);
  for(const x of records){const k=x[spec.status];counts.set(k,(counts.get(k)||0)+1);}
  const statuses=[...counts].map(([status,count])=>({status,count})).sort((a,b)=>String(a.status??'').localeCompare(String(b.status??''),'pt-BR'));
  const rows=records.filter(x=>(!q.status||x[spec.status]===q.status)&&matches_(x,spec.search,term)).sort((a,b)=>a.id_controle.localeCompare(b.id_controle,'pt-BR',{numeric:true}));
  if(versionKey_(currentVersion_(batchRead_(['Versoes']).Versoes))!==token)throw Error('A base mudou durante a consulta. Tente novamente.');
  return {mode:'CONTROLES_REGISTRADOS_NAO_REEXECUTADOS',source:q.source,version,token,registered:records.length,statuses,...page_(rows,q.page,q.limit),limitation:q.source==='Auditoria_integridade'?'Resultados históricos, preservados na referência_snapshot de cada controle. Não são medições da versão consultada; exemplos detalhados não fazem parte da projeção.':'Resultados registrados em Validação, não testes reexecutados. A tabela não possui referência de snapshot por linha; não inferir versão de execução. Os valores e unidades são literais.'};
}
function apiQualityRecorded(session,q){authenticated_(session);return qualityRecorded_(q);}
