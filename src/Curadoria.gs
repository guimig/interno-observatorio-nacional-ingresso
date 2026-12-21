// E10-A.3: append-only proposal/review staging. NEVER write to APP.spreadsheetId.
const CURATION = Object.freeze({
  mode:'CURADORIA_STAGING_V1', maxEvents:2000, maxJson:40000,
  headers:['id_evento','evento_json'], configTab:'Curadoria_config', eventsTab:'Curadoria_eventos',
  roles:['ADMIN','REVIEWER','RESEARCHER'], reviewers:['ADMIN','REVIEWER'],
  rejectionReasons:{
    FONTE_INSUFICIENTE:'Fonte insuficiente ou não verificável',
    LOCALIZADOR_AUSENTE:'Localizador documental ausente ou impreciso',
    DIVERGENTE_DA_FONTE:'Valor divergente da fonte consultada',
    DUPLICIDADE_OU_CONFLITO:'Duplicidade ou conflito com outro registro',
    RECORTE_INCORRETO:'Escopo, recorte ou universo incorreto',
    JUSTIFICATIVA_INSUFICIENTE:'Justificativa insuficiente',
    OUTRO:'Outro motivo (detalhar na fundamentação)'
  },
  dependencies:{
    Documentos:['Documentos','Instituicoes'],
    Evidencias:['Evidencias','Documentos','Processos','Processo_documento','Qualidade_dados'],
    Processos:['Processos','Instituicoes','Mecanismos','Documentos','Processo_documento'],
    Ofertas:['Ofertas','Processos','Campi','Cursos','Instituicoes','Documentos'],
    Campi:['Campi','Instituicoes','Ofertas'],
    Cursos:['Cursos','Ofertas'],
    Cotas_modalidade:['Cotas_modalidade','Ofertas','Modalidades_cotas','Qualidade_dados','Documentos'],
    Demanda_modalidade:['Demanda_modalidade','Ofertas','Demanda_historica','Campi','Processos','Historico','Instituicoes','Modalidades_cotas','Qualidade_dados','Documentos']
  },
  scoped:{Cotas_modalidade:'id_oferta',Demanda_modalidade:'id_alvo'},
  immutable:{Cotas_modalidade:['id_oferta','id_modalidade'],Demanda_modalidade:['id_alvo','tipo_alvo','id_recorte','id_instituicao','id_modalidade','id_documento']},
  domains:{
    level:['D0','D1','D2','D3','D4','D5'],
    selection:['Regular','Especial','Remanescentes','A confirmar'],
    evidence:['Oficial do ciclo','Indício secundário','Pendente no ciclo'],
    semester:['1','2'],
    uf:['AC','AL','AP','AM','BA','CE','DF','ES','GO','MA','MT','MS','MG','PA','PB','PR','PE','PI','RJ','RN','RS','RO','RR','SC','SP','SE','TO'],
    region:['Norte','Nordeste','Centro-Oeste','Sudeste','Sul']
  },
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
    ]},
    Processos:{key:'id_processo',label:'Processo / recorte',fields:[
      ['id_instituicao','Instituição principal','institution',true,30],
      ['sigla_if_principal','Sigla principal conforme a fonte','text',true,50],
      ['id_instituicao_participante','Instituição participante, se houver','institution',false,30],
      ['sigla_if_participante','Sigla participante conforme a fonte','text',false,50],
      ['ano_ingresso','Ano de ingresso','year',true,4],
      ['ano_edital_confirmado','Ano civil do edital confirmado','year',false,4],
      ['semestre_ingresso','Semestre confirmado','semester',false,1],
      ['tipo_selecao','Tipo de seleção','selection',true,40],
      ['edital_original','Edital conforme a fonte','text',false,240],
      ['escopo','Escopo documental e universo','long',true,2000],
      ['id_mecanismo','Mecanismo classificado','mechanism',true,30],
      ['mecanismo_original','Mecanismo conforme a fonte','text',true,240],
      ['criterios_informados','Critérios informados','long',false,2000],
      ['quantidade_vagas_emi_escopo','Vagas no escopo (vazio se desconhecido)','integer',false,12],
      ['taxa_inscricao_brl','Taxa de inscrição em reais (zero só se comprovado)','money',false,24],
      ['grau_evidencia','Grau de evidência','evidence',true,50],
      ['nivel_documental','Nível documental','level',true,2],
      ['tipo_fonte','Tipo de fonte','text',false,240],
      ['fonte_principal_url','URL principal','url',false,1800],
      ['fonte_complementar_url','URL complementar','url',false,1800],
      ['id_documento_principal','Documento principal cadastrado','document',false,30],
      ['data_consulta','Data da consulta (DD/MM/AAAA)','date',true,10],
      ['localizador_verificado','Localizador verificado','long',false,1500],
      ['pendencias_limites','Pendências e limites','long',false,2000],
      ['proxima_acao_documental','Próxima ação documental','long',false,1500],
      ['tipo_recorte','Tipo de recorte e sobreposição','long',true,1500],
      ['natureza_vagas','Natureza das vagas','long',true,1500],
      ['id_processo_grupo','Grupo lógico já existente, se comprovado','group',false,30]
    ]},
    Ofertas:{key:'id_oferta',label:'Oferta',fields:[
      ['id_processo','Processo / recorte de origem','process',true,30],
      ['id_campus','Campus identificado','campus',true,30],
      ['id_curso','Curso identificado','course',true,30],
      ['sigla_if_original','Sigla conforme a fonte','text',true,50],
      ['campus_original','Campus conforme a fonte','text',true,240],
      ['curso_original','Curso conforme a fonte','text',true,240],
      ['ano_ingresso','Ano de ingresso','year',true,4],
      ['turno_original','Turno conforme a fonte','text',false,100],
      ['duracao_anos','Duração em anos','decimal',false,24],
      ['quantidade_vagas','Vagas (vazio se desconhecido)','integer',false,12],
      ['fonte_url','URL da fonte','url',true,1800],
      ['data_consulta','Data da consulta (DD/MM/AAAA)','date',true,10],
      ['situacao','Situação, escopo e ressalvas','long',true,2000]
    ]},
    Campi:{key:'id_campus',label:'Campus',fields:[
      ['id_instituicao','Instituição','institution',true,30],
      ['nome_observado','Nome observado','text',true,240],
      ['nome_oficial','Nome oficial comprovado','text',false,240],
      ['denominacoes_alternativas','Denominações alternativas','long',false,1000],
      ['municipio','Município conforme a fonte','text',false,160],
      ['uf','UF','uf',false,2],
      ['regiao','Região','region',false,30],
      ['tipo_unidade','Tipo da unidade','text',false,180],
      ['id_oferta_fonte','Oferta de origem, quando aplicável','offer',false,30],
      ['fonte_url','URL da fonte','url',true,1800],
      ['situacao_validacao','Situação da validação e proveniência','long',true,2000],
      ['sigla_instituicao_original','Sigla da instituição conforme a fonte','text',false,50],
      ['situacao_institucional','Situação institucional comprovada','text',false,240]
    ]},
    Cursos:{key:'id_curso',label:'Curso',fields:[
      ['denominacao_observada','Denominação observada','text',true,240],
      ['denominacoes_alternativas','Denominações alternativas','long',false,1000],
      ['denominacao_padronizada','Denominação padronizada (se verificada)','text',false,240],
      ['eixo_tecnologico','Eixo tecnológico','text',false,240],
      ['codigo_oficial','Código oficial, quando comprovado','text',false,120],
      ['versao_cnct','Versão do CNCT consultada','text',false,240],
      ['situacao_correspondencia','Situação da correspondência nominal','long',true,1500],
      ['id_oferta_fonte','Oferta de origem, quando aplicável','offer',false,30],
      ['fonte_url','URL da fonte','url',true,1800],
      ['observacoes','Observações e limites','long',false,2000]
    ]},
    Cotas_modalidade:{key:'id_registro_cota',label:'Vagas por modalidade de cota',fields:[
      ['id_oferta','Oferta de referência','text',true,30],
      ['id_modalidade','Modalidade do quadro','modality',true,30],
      ['quantidade_vagas','Vagas da modalidade (vazio se desconhecido)','integer',false,12],
      ['id_qualidade','Qualidade do valor','quality',true,30],
      ['id_documento','Documento de origem','document',false,30],
      ['localizador_documental','Localizador no quadro','long',false,1500],
      ['fonte_url','URL da fonte','url',false,1800],
      ['vigencia','Vigência / versão conforme a fonte','text',false,240],
      ['observacoes','Observações e ressalvas','long',false,2000]
    ]},
    Demanda_modalidade:{key:'id_demanda_modalidade',label:'Demanda por modalidade',fields:[
      ['id_alvo','Oferta ou demanda histórica de referência','text',true,30],
      ['tipo_alvo','Tipo de alvo','text',true,30],
      ['id_recorte','Processo ou recorte histórico','text',true,30],
      ['id_instituicao','Instituição de referência','text',true,30],
      ['coorte','Coorte conforme o relatório','text',true,80],
      ['id_modalidade','Modalidade do relatório','modality',true,30],
      ['rotulo_original','Rótulo original da modalidade','text',true,240],
      ['vagas_publicadas','Vagas publicadas (vazio se desconhecido)','integer',false,12],
      ['candidatos_publicados','Candidatos / inscrições publicados (vazio se desconhecido)','integer',false,12],
      ['universo_candidatos','Definição do universo: inscrições, opções ou pessoas; exclusividade','long',true,2000],
      ['id_documento','Documento / versão do relatório','document',true,30],
      ['localizador','Página, quadro ou linha do relatório','long',true,1500],
      ['id_qualidade','Qualidade do valor','quality',true,30],
      ['data_consulta','Data da consulta (DD/MM/AAAA)','date',true,10]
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
// The base is pt_BR and is read as formatted text. Do not interpret a
// thousands separator as a decimal point or coerce missing values to zero.
function countCur_(value) {
  if(value===null||value===undefined||value==='')return null;
  const text=String(value).trim();
  if(!/^(?:\d+|\d{1,3}(?:\.\d{3})+)(?:,0+)?$/.test(text))return NaN;
  const n=Number(text.split(',')[0].replace(/\./g,''));
  return Number.isSafeInteger(n)&&n>=0?n:NaN;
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
  if(Object.prototype.hasOwnProperty.call(CURATION.domains,field[2])&&!CURATION.domains[field[2]].includes(v))throw new Error(field[2]==='level'?'Nível documental inválido.':'Valor fora do domínio: '+field[1]+'.');
  if(field[2]==='year'&&(!/^\d{4}$/.test(v)||Number(v)<1900))throw new Error('Ano inválido: '+field[1]+'.');
  if(field[2]==='integer'&&!/^\d{1,12}$/.test(v))throw new Error('Informe inteiro não negativo: '+field[1]+'.');
  if(field[2]==='integer')return String(Number(v));
  if(field[2]==='money'||field[2]==='decimal'){
    const literal=field[2]==='money'?v.replace(/^R\$\s*/,''):v;
    if(!/^\d{1,10}(?:[,.]\d{1,4})?$/.test(literal))throw new Error('Número inválido: '+field[1]+'. Use vírgula ou ponto decimal, sem separador de milhares.');
    const n=Number(literal.replace(',','.'));
    if(!Number.isFinite(n)||n<0||(field[2]==='decimal'&&n<=0)||(field[2]==='money'&&Math.abs(n*100-Math.round(n*100))>1e-6))throw new Error('Número fora do domínio: '+field[1]+'.');
    return field[2]==='money'?n.toFixed(2):String(n);
  }
  return v;
}
function scopeFieldCur_(entity){return Object.prototype.hasOwnProperty.call(CURATION.scoped,entity)?CURATION.scoped[entity]:null;}
function scopeCur_(entity,scope,allowEmpty) {
  const field=scopeFieldCur_(entity);
  if(!field){if(scope!==null&&scope!==undefined&&scope!=='')throw new Error('Entidade não exige recorte.');return null;}
  if(allowEmpty&&(scope===null||scope===undefined||scope===''))return null;
  if(typeof scope!=='string'||!(entity==='Cotas_modalidade'?/^OF\d+$/:/^(?:OF|DH)\d+$/).test(scope))throw new Error('Selecione o recorte de referência.');
  return scope;
}
function sourceCur_(expected,entity,scope) {
  entityCur_(entity);const value=scopeCur_(entity,scope,false),field=scopeFieldCur_(entity);
  return snapshot_(CURATION.dependencies[entity],expected,field?{name:entity,field,value}:null);
}
function scopeOptionsCur_(s,entity) {
  const t=s.tables;
  const offers=(t.Ofertas||[]).map(r=>({id:r.id_oferta,label:[r.id_oferta,r.sigla_if_original,r.campus_original,r.curso_original,r.ano_ingresso,r.turno_original].filter(Boolean).join(' · ')}));
  if(entity==='Cotas_modalidade')return offers;
  return offers.concat((t.Demanda_historica||[]).map(r=>({id:r.id_demanda_historica,label:[r.id_demanda_historica,r.sigla_if_original,r.coorte_original,r.campus_original,r.curso_original,r.nivel].filter(Boolean).join(' · ')})));
}
function scopeDefaultsCur_(s,entity,scope) {
  if(!scopeFieldCur_(entity))return {};
  const t=s.tables;
  if(entity==='Cotas_modalidade'){
    if(!t.Ofertas.some(r=>r.id_oferta===scope))throw new Error('Oferta de referência não localizada.');
    return {id_oferta:scope};
  }
  if(/^OF/.test(scope)){
    const o=t.Ofertas.find(r=>r.id_oferta===scope),p=o&&t.Processos.find(r=>r.id_processo===o.id_processo),c=o&&t.Campi.find(r=>r.id_campus===o.id_campus);
    if(!o||!p||!c||!c.id_instituicao||!t.Instituicoes.some(r=>r.id_instituicao===c.id_instituicao)||![p.id_instituicao,p.id_instituicao_participante].includes(c.id_instituicao))throw new Error('Oferta sem processo/campus/instituição conciliados; regularize a referência.');
    return {id_alvo:scope,tipo_alvo:'Ofertas',id_recorte:p.id_processo,id_instituicao:c.id_instituicao};
  }
  const d=t.Demanda_historica.find(r=>r.id_demanda_historica===scope),h=d&&t.Historico.find(r=>r.id_historico===d.id_historico);
  if(!d||!h||!d.id_instituicao||!t.Instituicoes.some(r=>r.id_instituicao===d.id_instituicao)||(h.id_instituicao_historica&&h.id_instituicao_historica!==d.id_instituicao))throw new Error('Demanda histórica sem recorte/instituição conciliados; regularize a referência.');
  return {id_alvo:scope,tipo_alvo:'Demanda_historica',id_recorte:h.id_historico,id_instituicao:d.id_instituicao};
}
function recordCur_(s,entity,id) {
  const def=entityCur_(entity);
  const row=s.tables[entity].find(r=>r[def.key]===id);
  if(!row)throw new Error('Registro não localizado na base de referência.');
  return row;
}
function rowFingerprintCur_(row) {return digestCur_(stableCur_(row));}
function optionsCur_(s,entity) {
  const t=s.tables, option=(r,id,label)=>({id:r[id],label:r[id]+' — '+label});
  const tableOpts=(name,id,labels)=>(t[name]||[]).map(r=>option(r,id,labels.map(k=>r[k]).filter(Boolean).join(' · ')));
  const options={
    institution:tableOpts('Instituicoes','id_instituicao',['sigla']),
    process:tableOpts('Processos','id_processo',['sigla_if_principal','edital_original','ano_ingresso','tipo_recorte']),
    document:tableOpts('Documentos','id_documento',['sigla_if_universo_original','tipo_documental','numero_ato','versao']),
    quality:tableOpts('Qualidade_dados','id_qualidade',['situacao']),
    mechanism:tableOpts('Mecanismos','id_mecanismo',['familia','modalidade_especifica']),
    modality:tableOpts('Modalidades_cotas','id_modalidade',['codigo_padrao','denominacao','natureza','vigencia']),
    campus:tableOpts('Campi','id_campus',['sigla_instituicao_original','nome_observado','uf']),
    course:tableOpts('Cursos','id_curso',['denominacao_observada','denominacao_padronizada']),
    offer:tableOpts('Ofertas','id_oferta',['sigla_if_original','campus_original','curso_original','ano_ingresso']),
    group:[...new Set((t.Processos||[]).map(r=>r.id_processo_grupo).filter(Boolean))].sort().map(id=>({id,label:id})),
    targets:{}
  };
  for(const [kind,values] of Object.entries(CURATION.domains))options[kind]=values.map(id=>({id,label:id}));
  const targetOpts={
    Documentos:options.document,
    Evidencias:tableOpts('Evidencias','id_evidencia',['id_processo','id_documento','campo']),
    Processos:options.process,Ofertas:options.offer,Campi:options.campus,Cursos:options.course,
    Cotas_modalidade:tableOpts('Cotas_modalidade','id_registro_cota',['id_modalidade','quantidade_vagas','id_qualidade']),
    Demanda_modalidade:tableOpts('Demanda_modalidade','id_demanda_modalidade',['rotulo_original','id_documento','id_qualidade'])
  };
  options.targets[entity]=targetOpts[entity];
  // Only return lookups consumed by the selected entity, not all other large tables.
  const kinds=new Set(entityCur_(entity).fields.map(f=>f[2]));
  return Object.fromEntries(Object.entries(options).filter(([k])=>k==='targets'||kinds.has(k)));
}
function validateProposalCur_(s, input) {
  const def=entityCur_(input.entity);
  if(!['CREATE','UPDATE'].includes(input.operation)||!plainCur_(input.data))throw new Error('Proposta inválida.');
  const isNew=input.operation==='CREATE';
  if(isNew&&(input.target!==null||input.beforeHash!==null))throw new Error('Inclusão não pode reservar identificador oficial.');
  if(!isNew&&(typeof input.target!=='string'||!input.target||typeof input.beforeHash!=='string'||!/^[a-f0-9]{64}$/.test(input.beforeHash)))throw new Error('Identificador ou versão do registro inválidos.');
  const old=isNew?null:recordCur_(s,input.entity,input.target);
  const scoped=scopeCur_(input.entity,input.scope,false),defaults=scopeDefaultsCur_(s,input.entity,scoped);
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
  for(const [k,v] of Object.entries(defaults))if(effective[k]!==v)throw new Error('Proposta incompatível com o recorte selecionado: '+k+'.');
  if(old&&(CURATION.immutable[input.entity]||[]).some(k=>Object.prototype.hasOwnProperty.call(patch,k)))throw new Error('Componentes de identidade não podem ser alterados; solicite reconciliação específica.');
  const lookups={institution:['Instituicoes','id_instituicao'],process:['Processos','id_processo'],document:['Documentos','id_documento'],quality:['Qualidade_dados','id_qualidade'],mechanism:['Mecanismos','id_mecanismo'],campus:['Campi','id_campus'],course:['Cursos','id_curso'],offer:['Ofertas','id_oferta'],group:['Processos','id_processo_grupo'],modality:['Modalidades_cotas','id_modalidade']};
  for(const f of def.fields) {
    const lookup=lookups[f[2]],v=effective[f[0]];
    if(lookup&&v&&!s.tables[lookup[0]].some(r=>r[lookup[1]]===v))throw new Error('Referência inexistente: '+f[1]+'.');
  }
  const warnings=[];
  if(input.entity==='Documentos'){
    if(effective.fonte_url&&s.tables.Documentos.some(r=>r.id_documento!==input.target&&r.fonte_url===effective.fonte_url))warnings.push('URL já cadastrada em outro documento. Verifique se é outra versão ou duplicidade.');
    if(isNew||['data_ato_publicacao_original','versao','fonte_url'].some(k=>Object.prototype.hasOwnProperty.call(patch,k)))warnings.push('Normalização de datas, versões e relações documentais exige revisão antes de aplicar.');
  }else if(input.entity==='Evidencias'){
    if(effective.id_processo&&effective.id_documento&&!s.tables.Processo_documento.some(r=>r.id_processo===effective.id_processo&&r.id_documento===effective.id_documento))warnings.push('Par processo–documento ainda sem vínculo cadastrado. Conciliar antes de aplicar.');
    if(effective.id_documento&&effective.fonte_url){const d=s.tables.Documentos.find(r=>r.id_documento===effective.id_documento);if(d&&d.fonte_url!==effective.fonte_url)warnings.push('URL do achado difere da URL do documento. Conferir a proveniência.');}
    if(['QD06','QD07','QD08','QD09','QD10','QD11','QD12'].includes(effective.id_qualidade)&&!effective.ressalva)warnings.push('Qualidade exige interpretação cuidadosa; registre as ressalvas na revisão.');
  }
  if(input.entity==='Processos'){
    if(effective.id_instituicao&&effective.id_instituicao===effective.id_instituicao_participante)throw new Error('Instituição participante não pode ser a mesma principal.');
    if(isNew&&!effective.fonte_principal_url&&!effective.id_documento_principal&&!effective.pendencias_limites)throw new Error('Informe fonte, documento ou justificativa da pendência documental.');
    if(effective.id_instituicao_participante&&!effective.sigla_if_participante)warnings.push('A sigla observada da instituição participante ainda precisa ser conferida.');
    if(effective.ano_edital_confirmado&&effective.ano_ingresso&&Number(effective.ano_edital_confirmado)>Number(effective.ano_ingresso))warnings.push('Ano do ato posterior ao ano de ingresso. Confira o evento e a coorte.');
    if(!effective.id_processo_grupo)warnings.push('Grupo lógico ainda não atribuído. Na aplicação, verificar recortes do mesmo edital e sobreposições.');
    if(effective.edital_original&&s.tables.Processos.some(r=>r.id_processo!==input.target&&r.id_instituicao===effective.id_instituicao&&r.ano_ingresso===effective.ano_ingresso&&normalized_(r.edital_original)===normalized_(effective.edital_original)))warnings.push('Outro recorte da instituição usa o mesmo edital/ciclo. Não somar sem conciliar o escopo.');
    const d=effective.id_documento_principal?s.tables.Documentos.find(r=>r.id_documento===effective.id_documento_principal):null;
    if(d&&effective.fonte_principal_url&&d.fonte_url!==effective.fonte_principal_url)warnings.push('URL principal difere da URL do documento vinculado. Conferir versão e relação.');
    if(effective.tipo_selecao==='Remanescentes')warnings.push('Vagas remanescentes não são novas vagas iniciais; preservar o recorte.');
    if(isNew||['id_instituicao','id_mecanismo','id_processo_grupo','id_documento_principal','ano_ingresso','tipo_selecao','natureza_vagas'].some(k=>Object.prototype.hasOwnProperty.call(patch,k)))warnings.push('Aplicação futura exige revisão de vínculos, ofertas associadas e indicadores.');
  }
  if(input.entity==='Ofertas'){
    const p=s.tables.Processos.find(r=>r.id_processo===effective.id_processo),c=s.tables.Campi.find(r=>r.id_campus===effective.id_campus);
    if(p&&c&&c.id_instituicao&&p.id_instituicao&&![p.id_instituicao,p.id_instituicao_participante].includes(c.id_instituicao))throw new Error('Campus incompatível com as instituições do processo.');
    if(p&&p.ano_ingresso&&effective.ano_ingresso&&p.ano_ingresso!==effective.ano_ingresso)warnings.push('Ano da oferta difere do ano do processo. Conferir a coorte antes de aplicar.');
    if(s.tables.Ofertas.some(r=>r.id_oferta!==input.target&&r.id_processo===effective.id_processo&&r.id_campus===effective.id_campus&&r.id_curso===effective.id_curso&&r.ano_ingresso===effective.ano_ingresso&&normalized_(r.turno_original)===normalized_(effective.turno_original)))warnings.push('Possível oferta duplicada no mesmo processo, campus, curso, ano e turno. Conferir o quadro.');
    if(p&&p.tipo_selecao==='Remanescentes')warnings.push('Oferta vinculada a remanescentes. Não somar às vagas iniciais.');
    if(isNew||Object.prototype.hasOwnProperty.call(patch,'fonte_url'))warnings.push('Correspondência documental por URL e quadro de cotas/demanda precisam ser revalidados antes de aplicar.');
  }
  if(input.entity==='Campi'){
    if(s.tables.Campi.some(r=>r.id_campus!==input.target&&r.id_instituicao===effective.id_instituicao&&normalized_(r.nome_observado)===normalized_(effective.nome_observado)))warnings.push('Nome de campus já observado na mesma instituição. Conferir identidade e vigência.');
    if(effective.id_oferta_fonte){const of=s.tables.Ofertas.find(r=>r.id_oferta===effective.id_oferta_fonte);if(old&&of&&of.id_campus!==input.target)warnings.push('A oferta de origem referencia outro campus. Conferir antes de aplicar.');}
    if(isNew||['municipio','uf','regiao','id_instituicao','nome_observado','nome_oficial'].some(k=>Object.prototype.hasOwnProperty.call(patch,k)))warnings.push('Georreferência, código IBGE e vigência não são editados neste formulário; revisar separadamente.');
  }
  if(input.entity==='Cursos'){
    if(s.tables.Cursos.some(r=>r.id_curso!==input.target&&normalized_(r.denominacao_observada)===normalized_(effective.denominacao_observada)))warnings.push('Denominação já observada. Não unificar cursos sem comprovação de equivalência.');
    if(effective.id_oferta_fonte){const of=s.tables.Ofertas.find(r=>r.id_oferta===effective.id_oferta_fonte);if(old&&of&&of.id_curso!==input.target)warnings.push('A oferta de origem referencia outro curso. Conferir antes de aplicar.');}
    if(isNew||['codigo_oficial','eixo_tecnologico','denominacao_padronizada','versao_cnct'].some(k=>Object.prototype.hasOwnProperty.call(patch,k)))warnings.push('Classificação nominal não certifica autorização, PPC ou equivalência curricular.');
  }
  if(input.entity==='Cotas_modalidade'||input.entity==='Demanda_modalidade'){
    const isQuota=input.entity==='Cotas_modalidade';
    const numericKeys=isQuota?['quantidade_vagas']:['vagas_publicadas','candidatos_publicados'];
    const absent=['QD02','QD03','QD04','QD05','QD12'].includes(effective.id_qualidade);
    const values=numericKeys.map(k=>countCur_(effective[k]));
    if(values.some(v=>v!==null&&(!Number.isFinite(v)||!Number.isInteger(v)||v<0)))throw new Error('Valor numérico incompatível com contagem não negativa.');
    if(absent&&values.some(v=>v!==null))throw new Error('Qualidade de ausência exige valor vazio, não zero.');
    if(effective.id_qualidade==='QD01'&&values.some(v=>v===null))throw new Error('Valor confirmado requer as contagens previstas no formulário.');
    const modal=s.tables.Modalidades_cotas.find(r=>r.id_modalidade===effective.id_modalidade);
    if(modal)warnings.push('Modalidade '+(modal.codigo_padrao||effective.id_modalidade)+' — '+(modal.regra_agregacao||'regra de agregação a conferir')+'. Não presumir equivalência entre vigências.');
    if(isQuota){
      if(values[0]!==null&&(!effective.id_documento||!effective.localizador_documental))throw new Error('Vagas informadas exigem documento cadastrado e localizador do quadro.');
      if(s.tables.Cotas_modalidade.some(r=>r.id_registro_cota!==input.target&&r.id_oferta===effective.id_oferta&&r.id_modalidade===effective.id_modalidade))throw new Error('Par oferta–modalidade já existente; altere o registro, inclusive se o valor estiver vazio.');
      if(old&&old.id_registro_cota!==effective.id_oferta+'|'+effective.id_modalidade)throw new Error('Identidade da cota divergente; reconciliar antes de editar.');
      const offer=s.tables.Ofertas.find(r=>r.id_oferta===scoped);
      const total=countCur_(offer?.quantidade_vagas);
      if(Number.isNaN(total))warnings.push('Total de vagas da oferta não interpretável como contagem; confira a fonte.');
      if(values[0]!==null&&total!==null&&Number.isFinite(total)&&values[0]>total)warnings.push('Vagas da modalidade superiores ao total registrado da oferta. Conferir universo e documento.');
      warnings.push('Não somar categorias sem verificar exclusividade e vigência. Quadro horizontal, total e conciliação serão revalidados na aplicação.');
      if(['QD06','QD07','QD08','QD09','QD10','QD11','QD12'].includes(effective.id_qualidade)&&!effective.observacoes)warnings.push('Registre a ressalva sobre a qualidade antes da aplicação.');
    }else{
      if(s.tables.Demanda_modalidade.some(r=>r.id_demanda_modalidade!==input.target&&r.id_documento===effective.id_documento&&r.id_alvo===effective.id_alvo&&r.id_modalidade===effective.id_modalidade))throw new Error('Documento–alvo–modalidade já cadastrado; altere o registro existente.');
      if(old&&old.id_demanda_modalidade!==effective.id_documento+'|'+effective.id_alvo+'|'+effective.id_modalidade)throw new Error('Identidade da demanda divergente; reconciliar antes de editar.');
      const cohort=String(effective.coorte||'');
      const o=effective.tipo_alvo==='Ofertas'?s.tables.Ofertas.find(r=>r.id_oferta===scoped):s.tables.Demanda_historica.find(r=>r.id_demanda_historica===scoped);
      const year=effective.tipo_alvo==='Ofertas'?o?.ano_ingresso:o?.ano_ingresso_exato;
      if(year&&/^\d{4}/.test(cohort)&&cohort.slice(0,4)!==String(year))warnings.push('Coorte do relatório difere do ingresso confirmado no alvo; revisar universo.');
      warnings.push('Candidatos elegíveis ou opções podem se sobrepor entre modalidades. Não somar como pessoas únicas.');
      if(values[0]===0)warnings.push('Denominador zero: razão candidatos/vaga não calculável; preservar as contagens.');
      else if(values[0]!==null&&values[1]!==null)warnings.push('Razão será recalculada apenas na aplicação validada, usando as contagens e denominador positivo.');
      else warnings.push('Contagens incompletas: não calcular razão nem imputar zero.');
    }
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
  return {dest,...parseQueueRowsCur_(ranges[1].values||[])};
}
function parseQueueRowsCur_(rows) {
  if(stableCur_(rows[0]||[])!==stableCur_(CURATION.headers)||rows.length>CURATION.maxEvents+1)throw new Error('Estrutura ou capacidade da fila inválida.');
  const events=new Map(),proposals=new Map();
  for(const row of rows.slice(1)) {
    let e;
    try{if(row.length!==2||typeof row[1]!=='string')throw new Error();e=JSON.parse(row[1]);}catch(_){throw new Error('Fila com registro inválido. Suspenda a curadoria e investigue.');}
    if(!plainCur_(e)||e.eventId!==row[0]||!/^CE[a-f0-9]{64}$/.test(e.eventId)||events.has(e.eventId)||typeof e.actor!=='string'||canonicalEmail_(e.actor)!==e.actor||!AUTH.roles.includes(e.role)||typeof e.requestHash!=='string'||!/^[a-f0-9]{64}$/.test(e.requestHash)||typeof e.at!=='string'||!/^\d{4}-\d{2}-\d{2}T/.test(e.at))throw new Error('Fila com identidade inválida.');
    events.set(e.eventId,e);
    if(e.kind==='SUBMIT'){
      if(e.proposalId!=='CP'+e.eventId.slice(2)||proposals.has(e.proposalId)||!CURATION.roles.includes(e.role)||!plainCur_(e.proposal)||!Object.prototype.hasOwnProperty.call(CURATION.entities,e.proposal.entity)||!['CREATE','UPDATE'].includes(e.proposal.operation)||!plainCur_(e.proposal.patch))throw new Error('Fila com proposta inválida.');
      proposals.set(e.proposalId,{submission:e,review:null,status:'PENDING'});
    }else if(e.kind==='REVIEW'){
      const q=proposals.get(e.proposalId);
      if(!q||q.review||!selfReviewOkCur_(q.submission,e)||!CURATION.reviewers.includes(e.role)||!['APPROVED','REJECTED'].includes(e.decision)||(e.reasonCode!==undefined&&(e.decision!=='REJECTED'||!Object.prototype.hasOwnProperty.call(CURATION.rejectionReasons,e.reasonCode))))throw new Error('Fila com decisão inválida.');
      q.review=e;q.status=e.decision;
    }else throw new Error('Tipo de evento desconhecido.');
  }
  const batches=validateBatchEventsCur_(events);
  return {events,proposals,batches};
}
// Independence: only ADMIN may decide own proposals, and the event must carry selfReview:true (audit mark).
function selfReviewOkCur_(submission,e) {
  return submission.actor===e.actor?e.role==='ADMIN'&&e.selfReview===true:e.selfReview===undefined;
}
function canDecideCur_(x,actor) {
  return CURATION.reviewers.includes(actor.role)&&(x.submission.actor!==actor.email||actor.role==='ADMIN');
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
// UX3: bounded option pages. Never accept table names or ranges from a caller.
const CUR_CHOICE_SIZE=40;
const CUR_CHOICE_TABLES=Object.freeze({institution:'Instituicoes',process:'Processos',document:'Documentos',quality:'Qualidade_dados',mechanism:'Mecanismos',modality:'Modalidades_cotas',campus:'Campi',course:'Cursos',offer:'Ofertas',group:'Processos'});
function choicePageCur_(items,term,page,selected){
  const all=items.slice().sort((a,b)=>a.id.localeCompare(b.id,'pt-BR',{numeric:true}));
  const q=normalized_(term),filtered=all.filter(x=>!q||normalized_(x.id+' '+x.label).includes(q));
  return {...page_(filtered,page,CUR_CHOICE_SIZE),all:all.length,selected:selected?all.find(x=>x.id===selected)||null:null};
}
function boundedOptionsCur_(result){
  const totals={};
  function first(items,kind,selected){
    const p=choicePageCur_(items||[],'',1,selected);
    totals[kind]=p.all;
    return p.selected&&!p.rows.some(r=>r.id===p.selected.id)?p.rows.concat(p.selected):p.rows;
  }
  result.scopes=first(result.scopes,'scope',result.scope);
  if(!result.needsScope){
    for(const kind of Object.keys(result.options))if(kind!=='targets')result.options[kind]=first(result.options[kind],kind);
    result.options.targets[result.entity]=first(result.options.targets[result.entity],'target',result.selectedTarget);
  }
  result.choiceTotals=totals;result.choicePageSize=CUR_CHOICE_SIZE;
  return result;
}
function choiceLookupCur_(q){
  if(!plainCur_(q)||typeof q.token!=='string'||!q.token||q.token.length>300||typeof q.term!=='string'||q.term.length>160||!Number.isInteger(q.page)||q.page<1||q.page>100000||(q.selected!=null&&(typeof q.selected!=='string'||q.selected.length>160)))throw new Error('Consulta de opções inválida.');
  const def=entityCur_(q.entity),kind=q.kind,field=scopeFieldCur_(q.entity),scope=scopeCur_(q.entity,q.scope,true);
  let s,list;
  if(kind==='scope'){
    if(!field)throw new Error('Entidade não exige recorte.');
    s=snapshot_(q.entity==='Cotas_modalidade'?['Ofertas']:['Ofertas','Demanda_historica'],q.token);
    list=scopeOptionsCur_(s,q.entity);
  }else{
    if(field&&!scope)throw new Error('Selecione o recorte de referência.');
    if(kind==='target'){
      s=snapshot_([q.entity],q.token,field?{name:q.entity,field,value:scope}:null);
      list=optionsCur_(s,q.entity).targets[q.entity];
    }else{
      if(!def.fields.some(f=>f[2]===kind)||(!Object.prototype.hasOwnProperty.call(CUR_CHOICE_TABLES,kind)&&!Object.prototype.hasOwnProperty.call(CURATION.domains,kind)))throw new Error('Tipo de opção fora do contrato.');
      s=snapshot_(Object.prototype.hasOwnProperty.call(CUR_CHOICE_TABLES,kind)?[CUR_CHOICE_TABLES[kind]]:[],q.token);
      list=optionsCur_(s,q.entity)[kind];
    }
  }
  return {...choicePageCur_(list,q.term,q.page,q.selected),token:s.token};
}
function apiCurateChoices(session,q){roleCur_(session,false);return choiceLookupCur_(q);}
function apiCurateInit(session,entity,scope,context) {
  const p=authProps_();roleCur_(session,false,p);
  entity=entity===undefined?'Documentos':entity;entityCur_(entity);
  const field=scopeFieldCur_(entity),selected=scopeCur_(entity,scope,true);
  let expected=null,target=null;
  if(context!=null){
    if(!plainCur_(context)||Object.keys(context).sort().join('|')!=='target|token'||typeof context.token!=='string'||!context.token||context.token.length>300||(context.target!==null&&(typeof context.target!=='string'||!context.target||context.target.length>160)))throw Error('Referência contextual inválida.');
    expected=context.token;target=context.target;
    if((field&&!selected)||(!field&&target===null))throw Error('Referência contextual exige registro ou recorte de origem.');
  }
  readQueueCur_(p);
  if(field&&!selected){
    const names=entity==='Cotas_modalidade'?['Ofertas']:['Ofertas','Demanda_historica'];
    const s=snapshot_(names);
    return boundedOptionsCur_({schema:CURATION.entities,entity,scoped:true,needsScope:true,scope:null,scopes:scopeOptionsCur_(s,entity),options:{targets:{}},defaults:{},immutable:CURATION.immutable[entity]||[],token:s.token,version:s.version.content});
  }
  const s=sourceCur_(expected,entity,selected),defaults=scopeDefaultsCur_(s,entity,selected);
  if(target!==null){
    const row=recordCur_(s,entity,target);
    if(entity==='Demanda_modalidade'&&Object.entries(defaults).some(([k,v])=>row[k]!==v))throw Error('Registro de demanda possui vínculo divergente; regularize a referência antes da proposta.');
  }
  return boundedOptionsCur_({schema:CURATION.entities,entity,scoped:!!field,needsScope:false,scope:selected,scopes:field?scopeOptionsCur_(s,entity):[],defaults,immutable:CURATION.immutable[entity]||[],options:optionsCur_(s,entity),token:s.token,version:s.version.content,...(context!=null?{selectedTarget:target}:{})});
}
function apiCurateLoad(session,entity,id,token,scope) {
  roleCur_(session,false);
  if(typeof token!=='string'||!token||typeof id!=='string'||id.length>160)throw new Error('Consulta inválida.');
  const s=sourceCur_(token,entity,scope),row=recordCur_(s,entity,id);
  return {record:row,beforeHash:rowFingerprintCur_(row),token:s.token};
}
function apiCurateSubmit(session,input) {
  if(!plainCur_(input))throw new Error('Proposta inválida.');
  return lockedAuth_(()=>{
    const p=authProps_(),actor=roleCur_(session,false,p),q=readQueueCur_(p);
    const req={entity:input.entity,operation:input.operation,target:input.target??null,beforeHash:input.beforeHash??null,baseToken:input.baseToken,scope:scopeCur_(input.entity,input.scope,false),data:input.data,reason:reasonCur_(input.reason)};
    if(typeof req.baseToken!=='string'||!req.baseToken||req.baseToken.length>300||!plainCur_(req.data)||JSON.stringify(req.data).length>30000)throw new Error('Proposta inválida.');
    const id=eventIdCur_(actor,input.requestId),hash=digestCur_(stableCur_(req.scope===null?Object.fromEntries(Object.entries(req).filter(([k])=>k!=='scope')):req)),prior=replayCur_(q,id,hash);
    if(prior)return {proposalId:prior.proposalId,status:q.proposals.get(prior.proposalId).status,replayed:true};
    const checked=validateProposalCur_(sourceCur_(req.baseToken,req.entity,req.scope),req);
    const proposalId='CP'+id.slice(2);
    const event={eventId:id,proposalId,kind:'SUBMIT',requestHash:hash,actor:actor.email,role:actor.role,at:new Date().toISOString(),proposal:{entity:req.entity,operation:req.operation,target:req.target,beforeHash:req.beforeHash,baseToken:req.baseToken,scope:req.scope,reason:req.reason,patch:checked.patch,before:checked.before,warnings:checked.warnings}};
    assertNoConflictCur_(q,event.proposal,null,false);
    appendCur_(q,event);
    return {proposalId,status:'PENDING',warnings:checked.warnings,replayed:false};
  });
}
function apiCurateList(session,query) {
  const p=authProps_(),actor=roleCur_(session,false,p),q=readQueueCur_(p);
  if(!plainCur_(query)||!['','PENDING','APPROVED','REJECTED'].includes(query.status))throw new Error('Filtro inválido.');
  const canReview=CURATION.reviewers.includes(actor.role),seen=seenCur_(p,actor),summary=summaryCur_(q,actor,seen);
  const rows=[...q.proposals.values()].filter(x=>(canReview||x.submission.actor===actor.email)&&(!query.status||x.status===query.status)).reverse().map(x=>({
    proposalId:x.submission.proposalId,at:x.submission.at,actor:x.submission.actor,status:x.status,proposal:x.submission.proposal,
    review:x.review?{...(canReview?{actor:x.review.actor}:{}),role:x.review.role==='ADMIN'?'ADMIN':'REVIEWER',at:x.review.at,reason:x.review.reason,decision:x.review.decision,reasonCode:x.review.reasonCode||null,reasonLabel:x.review.reasonCode?CURATION.rejectionReasons[x.review.reasonCode]:null,baseToken:x.review.baseToken,warnings:x.review.warnings,selfReview:x.review.selfReview===true}:null,
    isNew:newDecisionCur_(x,actor,seen),
    submissionReference:referenceIdentity_(x.submission.proposal.baseToken),approvalReference:x.review?.decision==='APPROVED'?referenceIdentity_(x.review.baseToken):null,
    canReview:x.status==='PENDING'&&canDecideCur_(x,actor)
  }));
  // Keep response bounded, with per-record detail included for comparison.
  if(!Number.isInteger(query.limit)||query.limit>20)throw new Error('Limite de curadoria inválido.');
  return {...page_(rows,query.page,query.limit),summary};
}
// UX: in-app indicators only. "Seen" is a per-user high-water mark in Script
// Properties (HMAC key, no e-mail); it never touches the queue or the research base.
function seenCur_(p,actor) {
  const v=p.getProperty('CUR_SEEN_'+actor.key);
  return typeof v==='string'&&/^\d{4}-\d{2}-\d{2}T[\d:.]+Z$/.test(v)?v:'';
}
function newDecisionCur_(x,actor,seen) {
  return !!x.review&&x.submission.actor===actor.email&&x.review.at>seen;
}
function summaryCur_(q,actor,seen) {
  const canReview=CURATION.reviewers.includes(actor.role);
  const counts={PENDING:0,APPROVED:0,REJECTED:0};let newDecisions=0,pendingReview=0,latestDecisionAt=null;
  for(const x of q.proposals.values()){
    const own=x.submission.actor===actor.email;
    if(!canReview&&!own)continue;
    counts[x.status]++;
    if(x.status==='PENDING'&&canDecideCur_(x,actor))pendingReview++;
    if(own&&x.review){if(!latestDecisionAt||x.review.at>latestDecisionAt)latestDecisionAt=x.review.at;if(x.review.at>seen)newDecisions++;}
  }
  return {counts,pendingReview,newDecisions,latestDecisionAt};
}
function apiCurateBadge(session) {
  const p=authProps_(),actor=roleCur_(session,false,p),q=readQueueCur_(p);
  return summaryCur_(q,actor,seenCur_(p,actor));
}
function apiCurateMarkSeen(session,upTo) {
  return lockedAuth_(()=>{
    const p=authProps_(),actor=roleCur_(session,false,p),seen=seenCur_(p,actor);
    if(typeof upTo!=='string'||!/^\d{4}-\d{2}-\d{2}T[\d:.]+Z$/.test(upTo)||upTo>new Date().toISOString())throw new Error('Marcador inválido.');
    if(upTo>seen)p.setProperty('CUR_SEEN_'+actor.key,upTo);
    return {seen:upTo>seen?upTo:seen};
  });
}
function apiCurateReview(session,input) {
  if(!plainCur_(input)||!['APPROVED','REJECTED'].includes(input.decision)||typeof input.proposalId!=='string'||!/^CP[a-f0-9]{64}$/.test(input.proposalId))throw new Error('Decisão inválida.');
  return lockedAuth_(()=>{
    const p=authProps_(),actor=roleCur_(session,true,p),q=readQueueCur_(p);
    const rejecting=input.decision==='REJECTED';
    if(rejecting?!Object.prototype.hasOwnProperty.call(CURATION.rejectionReasons,input.reasonCode):input.reasonCode!==undefined&&input.reasonCode!==null)throw new Error(rejecting?'Selecione o motivo padronizado da rejeição.':'Motivo de rejeição só se aplica a rejeições.');
    const req={proposalId:input.proposalId,decision:input.decision,reason:reasonCur_(input.reason),...(rejecting?{reasonCode:input.reasonCode}:{})};
    const id=eventIdCur_(actor,input.requestId),hash=digestCur_(stableCur_(req)),prior=replayCur_(q,id,hash);
    if(prior)return {proposalId:prior.proposalId,status:prior.decision,replayed:true};
    const item=q.proposals.get(req.proposalId);
    if(!item||item.status!=='PENDING')throw new Error('Proposta não encontrada ou já decidida.');
    const selfReview=item.submission.actor===actor.email;
    if(selfReview&&actor.role!=='ADMIN')throw new Error('A revisão deve ser realizada por outra pessoa.');
    const x=item.submission.proposal;let checked=null;
    if(req.decision==='APPROVED'){
      assertNoConflictCur_(q,x,req.proposalId,true);
      checked=validateProposalCur_(sourceCur_(null,x.entity,x.scope),{entity:x.entity,operation:x.operation,target:x.target,beforeHash:x.beforeHash,scope:x.scope,data:x.patch});
    }
    const event={eventId:id,proposalId:req.proposalId,kind:'REVIEW',requestHash:hash,actor:actor.email,role:actor.role,at:new Date().toISOString(),decision:req.decision,reason:req.reason,...(selfReview?{selfReview:true}:{}),...(rejecting?{reasonCode:req.reasonCode}:{}),baseToken:checked?checked.baseToken:null,warnings:checked?checked.warnings:[]};
    appendCur_(q,event);
    return {proposalId:req.proposalId,status:req.decision,replayed:false};
  });
}
