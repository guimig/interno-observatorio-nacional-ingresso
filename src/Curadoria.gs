// E10-A.3: append-only proposal/review staging. NEVER write to APP.spreadsheetId.
const CURATION = Object.freeze({
  mode:'CURADORIA_STAGING_V1', maxEvents:2000, maxJson:40000,
  headers:['id_evento','evento_json'], configTab:'Curadoria_config', eventsTab:'Curadoria_eventos',
  roles:['ADMIN','REVIEWER','RESEARCHER'], reviewers:['ADMIN','REVIEWER'],
  dependencies:{
    Documentos:['Documentos','Instituicoes'],
    Evidencias:['Evidencias','Documentos','Processos','Processo_documento','Qualidade_dados'],
    Processos:['Processos','Instituicoes','Mecanismos','Documentos','Processo_documento'],
    Ofertas:['Ofertas','Processos','Campi','Cursos','Instituicoes','Documentos'],
    Campi:['Campi','Instituicoes','Ofertas'],
    Cursos:['Cursos','Ofertas']
  },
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
function sourceCur_(expected,entity) {entityCur_(entity);return snapshot_(CURATION.dependencies[entity],expected);}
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
    Processos:options.process,Ofertas:options.offer,Campi:options.campus,Cursos:options.course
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
  const lookups={institution:['Instituicoes','id_instituicao'],process:['Processos','id_processo'],document:['Documentos','id_documento'],quality:['Qualidade_dados','id_qualidade'],mechanism:['Mecanismos','id_mecanismo'],campus:['Campi','id_campus'],course:['Cursos','id_curso'],offer:['Ofertas','id_oferta'],group:['Processos','id_processo_grupo']};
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
function apiCurateInit(session,entity) {
  const p=authProps_();roleCur_(session,false,p);
  readQueueCur_(p);
  entity=entity===undefined?'Documentos':entity;const s=sourceCur_(null,entity);
  return {schema:CURATION.entities,entity,options:optionsCur_(s,entity),token:s.token,version:s.version.content};
}
function apiCurateLoad(session,entity,id,token) {
  roleCur_(session,false);
  if(typeof token!=='string'||!token||typeof id!=='string'||id.length>40)throw new Error('Consulta inválida.');
  const s=sourceCur_(token,entity),row=recordCur_(s,entity,id);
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
    const checked=validateProposalCur_(sourceCur_(req.baseToken,req.entity),req);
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
    if(req.decision==='APPROVED')checked=validateProposalCur_(sourceCur_(null,x.entity),{entity:x.entity,operation:x.operation,target:x.target,beforeHash:x.beforeHash,data:x.patch});
    const event={eventId:id,proposalId:req.proposalId,kind:'REVIEW',requestHash:hash,actor:actor.email,role:actor.role,at:new Date().toISOString(),decision:req.decision,reason:req.reason,baseToken:checked?checked.baseToken:null,warnings:checked?checked.warnings:[]};
    appendCur_(q,event);
    return {proposalId:req.proposalId,status:req.decision,replayed:false};
  });
}
