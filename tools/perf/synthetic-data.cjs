'use strict';
// Gerador de planilha sintética para ensaio de desempenho em Node.
// Dados exclusivamente fictícios (IDs, textos e URLs example.invalid); nenhum dado real,
// segredo ou ID privado. Esquema e tabelas vêm de src/Config.gs e src/Qualidade.gs;
// metadados metodológicos (métricas e códigos QD) vêm de scientific-contract/.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const ROOT=path.join(__dirname,'../..');

function loadContract(){
  const ctx=vm.createContext({});
  vm.runInContext(['Config.gs','Qualidade.gs'].map(f=>fs.readFileSync(path.join(ROOT,'src',f),'utf8')).join('\n'),ctx);
  const get=n=>JSON.parse(vm.runInContext('JSON.stringify('+n+')',ctx));
  const read=f=>JSON.parse(fs.readFileSync(path.join(ROOT,'scientific-contract',f),'utf8'));
  return {APP:get('APP'),QUALITY:get('QUALITY'),RECORDED:get('QUALITY_RECORDED'),
    metrics:['metrics-01.json','metrics-26.json','metrics-51.json'].flatMap(read),qualityCodes:read('reference.json').quality};
}

// Escala aproximada da base real: ~41 mil chaves preenchidas em 20 tabelas.
const TARGET_KEYS=41071;
const BASE_COUNTS={Instituicoes:40,Processos:800,Ofertas:7000,Documentos:3000,Processo_documento:3000,Evidencias:5000,Campi:600,Cursos:1500,Modalidades_cotas:20,Cotas_modalidade:5000,Demanda_modalidade:3000,Demanda_historica:1500,Cotas_oferta:2000,Historico:600,Qualidade_dados:12,Mecanismos:15,Metricas:73,Indicadores:1000,Trajetoria:1200};
BASE_COUNTS.Evidencia_alvo=TARGET_KEYS-Object.values(BASE_COUNTS).reduce((a,b)=>a+b,0);
// Tabelas só de auditoria (fora das 20 chaves) e controles registrados.
const EXTRA_COUNTS={Regras:800,Revisoes:900,Revisao_documento:1500,Documento_relacao:500,Auditoria_integridade:200,Validacao:300};

function rng(seed){let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};}
const pad=(p,n,w)=>p+String(n).padStart(w,'0');

function generate({scale=1,seed=20261221,anomalyRate=0.005}={}){
  const {APP,QUALITY,RECORDED,metrics,qualityCodes}=loadContract(),rand=rng(seed);
  const all={...BASE_COUNTS,...EXTRA_COUNTS};
  const count=Object.fromEntries(Object.entries(all).map(([k,v])=>[k,k==='Qualidade_dados'?qualityCodes.length:Math.max(3,Math.round(v*scale))]));
  const pick=a=>a[Math.floor(rand()*a.length)],int=(a,b)=>a+Math.floor(rand()*(b-a+1)),chance=p=>rand()<p;
  const ids=(p,total,w)=>Array.from({length:total},(_,i)=>pad(p,i+1,w));
  const T={};
  const ID={IF:ids('IF',count.Instituicoes,3),PS:ids('PS',count.Processos,4),OF:ids('OF',count.Ofertas,5),D:ids('D',count.Documentos,5),CA:ids('CA',count.Campi,4),CU:ids('CU',count.Cursos,4),ME:ids('ME',count.Mecanismos,3),MC:ids('MC',count.Modalidades_cotas,3),HI:ids('HI',count.Historico,4),DH:ids('DH',count.Demanda_historica,5),E:ids('E',count.Evidencias,5),MT:ids('MT',count.Metricas,3),RV:ids('RV',count.Revisoes,4)};
  const url=(kind,i)=>'https://example.invalid/'+kind+'/'+i;
  const date=()=>String(int(1,28)).padStart(2,'0')+'/'+String(int(1,12)).padStart(2,'0')+'/2026';
  const text=(field,i)=>'Texto sintético '+field+' '+i+' '+'x'.repeat(int(8,40));
  const qd=qualityCodes.map(q=>q.id);
  const campusInstitution=new Map(),offerProcess=new Map();

  T.Instituicoes=ID.IF.map((id,i)=>({id_instituicao:id,sigla:'IF'+i,uf:pick(['SC','AC','SP','BA','PA','RS']),regiao:pick(['Sul','Norte','Sudeste','Nordeste']),denominacao:'Instituto Federal Sintético '+i,evidencia_regular:pick(['Integral','Parcial','Sem evidência',null]),nivel_documental_maximo_regular:pick(['N1','N2','N3']),cobertura_integral_ofertas:pick(['Sim','Não',null])}));
  T.Mecanismos=ID.ME.map((id,i)=>({id_mecanismo:id,familia:pick(['Prova','Sorteio','Análise de histórico']),modalidade_especifica:'Mecanismo sintético '+i}));
  T.Qualidade_dados=qualityCodes.map(q=>({id_qualidade:q.id,situacao:q.label,definicao:q.definition}));
  T.Modalidades_cotas=ID.MC.map((id,i)=>({id_modalidade:id,codigo_padrao:'AC'+i,denominacao:'Modalidade sintética '+i,natureza:pick(['Ampla','Reserva']),vigencia:'2026',regra_agregacao:'Não somar'}));
  T.Documentos=ID.D.map((id,i)=>({id_documento:id,tipo_documental:pick(['Edital','Retificação','Resultado']),numero_ato:int(1,99)+'/2026',versao:'1',fonte_url:url('doc',i),data_consulta:date(),acesso_leitura:pick(['Leitura direta','Parcial']),id_instituicao:chance(0.9)?pick(ID.IF):null}));
  T.Campi=ID.CA.map((id,i)=>{const inst=pick(ID.IF);campusInstitution.set(id,inst);return {id_campus:id,id_instituicao:inst,nome_observado:'Campus sintético '+i,nome_oficial:'Campus Oficial '+i,municipio:'Município '+i,uf:pick(['SC','SP','BA']),situacao_validacao:'Validado'};});
  T.Cursos=ID.CU.map((id,i)=>({id_curso:id,denominacao_observada:'Técnico em Curso '+i,denominacao_padronizada:'Curso '+i,eixo_tecnologico:pick(['Informação','Recursos Naturais','Controle']),situacao_correspondencia:'Conciliado'}));
  const campiByInstitution=new Map();for(const [c,i] of campusInstitution){const a=campiByInstitution.get(i)||[];a.push(c);campiByInstitution.set(i,a);}
  T.Processos=ID.PS.map((id,i)=>{const inst=pick(ID.IF);return {id_processo:id,id_instituicao:inst,id_instituicao_participante:chance(0.12)?pick(ID.IF.filter(x=>x!==inst).concat(ID.IF)):null,sigla_if_principal:'IF'+inst.slice(2),ano_ingresso:String(int(2024,2027)),tipo_selecao:pick(['Regular','Remanescentes','Especial']),edital_original:int(1,99)+'/2026',mecanismo_original:'Mecanismo '+i,id_mecanismo:pick(ID.ME),escopo:'Escopo '+i,nivel_documental:pick(['N1','N2','N3']),grau_evidencia:pick(['Alto','Médio']),pendencias_limites:chance(0.3)?text('limite',i):null,fonte_principal_url:chance(0.9)?url('proc',i):null,id_documento_principal:chance(0.9)?pick(ID.D):null,proxima_acao_documental:chance(0.25)?text('acao',i):null};});
  T.Ofertas=ID.OF.map((id,i)=>{const p=pick(T.Processos),own=campiByInstitution.get(p.id_instituicao);offerProcess.set(id,p);return {id_oferta:id,id_processo:p.id_processo,sigla_if_original:p.sigla_if_principal,campus_original:'Campus '+i,curso_original:'Curso '+int(1,300),ano_ingresso:p.ano_ingresso,turno_original:pick(['Integral','Matutino']),quantidade_vagas:chance(0.9)?String(int(0,80)):null,fonte_url:chance(0.9)?url('oferta',i):null,situacao:'Ativa',id_campus:own&&chance(0.85)?pick(own):pick(ID.CA),id_curso:pick(ID.CU),duracao_anos:'3',data_consulta:date()};});
  T.Processo_documento=ids('PV',count.Processo_documento,5).map(id=>({id_vinculo:id,id_processo:pick(ID.PS),id_documento:pick(ID.D),limite:chance(0.2)?'Limite sintético':null}));
  T.Evidencias=ID.E.map((id,i)=>({id_evidencia:id,id_processo:pick(ID.PS),id_documento:pick(ID.D),campo:'campo_'+int(1,20),achado:text('achado',i),localizador:'p. '+int(1,40),fonte_url:url('ev',i),data_consulta:date(),id_qualidade:pick(qd),nivel_documental_achado:pick(['N1','N2'])}));
  T.Evidencia_alvo=ids('EA',count.Evidencia_alvo,5).map(id=>{const proc=chance(0.7);return {id_vinculo:id,id_evidencia:pick(ID.E),tabela_alvo:proc?'Processos':'Ofertas',id_alvo:proc?pick(ID.PS):pick(ID.OF),campo_tecnico:proc?'mecanismo_original':'quantidade_vagas',tipo_vinculo:'Achado'};});
  // Linhas de cotas e demanda agrupadas por alvo (blocos contíguos), como a leitura por recorte espera.
  const quotaOffers=ID.OF.slice(0,Math.max(1,Math.ceil(count.Cotas_modalidade/2)));
  T.Cotas_modalidade=ids('CM',count.Cotas_modalidade,5).map((id,i)=>({id_registro_cota:id,id_oferta:quotaOffers[Math.floor(i/2)%quotaOffers.length],id_modalidade:pick(ID.MC),quantidade_vagas:chance(0.9)?String(int(0,40)):null,id_qualidade:pick(qd),id_documento:chance(0.9)?pick(ID.D):null,vigencia:'2026'}));
  T.Cotas_oferta=ID.OF.slice(0,count.Cotas_oferta).map(id=>({id_oferta:id,id_processo:offerProcess.get(id).id_processo,total_edital:String(int(0,80)),total_calculado:String(int(0,80)),diferenca:'0',id_documento:pick(ID.D),triagem_aritmetica:'OK',fonte_url:url('cota',id)}));
  T.Historico=ID.HI.map((id,i)=>({id_historico:id,id_instituicao_historica:pick(ID.IF),sigla_if_epoca_original:'IF'+i,ingresso_intervalo_original:'2020-2021',ano_ingresso_exato:String(int(2018,2024)),semestre_ingresso_exato:'1'}));
  T.Demanda_historica=ID.DH.map((id,i)=>{const h=pick(T.Historico);return {id_demanda_historica:id,sigla_if_original:h.sigla_if_epoca_original,ano_relatorio:'2023',coorte_original:'2022',nivel:pick(['INSTITUICAO','CAMPUS','OFERTA']),vagas:String(int(0,500)),inscritos:String(int(0,5000)),homologados:String(int(0,500)),fonte_url:url('dh',i),data_consulta:date(),id_instituicao:h.id_instituicao_historica,ano_ingresso_exato:h.ano_ingresso_exato,id_historico:h.id_historico,id_documento:pick(ID.D),campus_original:'Campus '+i,curso_original:'Curso '+i};});
  const demandOfferRows=Math.round(count.Demanda_modalidade*2/3),demandOffers=ID.OF.slice(0,Math.max(1,Math.ceil(demandOfferRows/2)));
  const historyById=new Map(T.Demanda_historica.map(r=>[r.id_demanda_historica,r]));
  T.Demanda_modalidade=ids('DM',count.Demanda_modalidade,5).map((id,i)=>{
    if(i<demandOfferRows){const o=demandOffers[Math.floor(i/2)%demandOffers.length],p=offerProcess.get(o);return {id_demanda_modalidade:id,id_alvo:o,tipo_alvo:'Ofertas',id_recorte:p.id_processo,id_instituicao:p.id_instituicao,id_modalidade:pick(ID.MC),vagas_publicadas:String(int(0,40)),candidatos_publicados:chance(0.9)?String(int(0,400)):null,candidatos_por_vaga:'3,5',id_documento:pick(ID.D),id_qualidade:pick(qd),data_consulta:date()};}
    const target=ID.DH[Math.floor((i-demandOfferRows)/2)%ID.DH.length],h=historyById.get(target);return {id_demanda_modalidade:id,id_alvo:target,tipo_alvo:'Demanda_historica',id_recorte:h.id_historico,id_instituicao:h.id_instituicao,id_modalidade:pick(ID.MC),vagas_publicadas:String(int(0,40)),candidatos_publicados:String(int(0,400)),id_documento:pick(ID.D),id_qualidade:pick(qd),data_consulta:date()};});
  T.Metricas=ID.MT.map((id,i)=>({...metrics[i%metrics.length],id_metrica:id}));
  T.Indicadores=ids('IN',count.Indicadores,5).map((id,i)=>{const oferta=chance(0.6);return {id_indicador:id,id_metrica:pick(ID.MT),id_alvo:oferta?pick(ID.OF):pick(ID.PS),ano_ingresso:String(int(2024,2027)),indicador_original:'Indicador '+i,valor:String(int(0,1000)),unidade_original:'inscrições',definicao_universo:text('universo',i),fonte_url:url('ind',i),id_documento_url_candidato:chance(0.8)?pick(ID.D):null,status_correspondencia_url:'URL_EXATA_UNICA',unidade_analise:oferta?'Oferta':'Processo'};});
  T.Trajetoria=ids('TR',count.Trajetoria,5).map((id,i)=>({id_trajetoria:id,id_metrica:pick(ID.MT),sigla_if_universo_original:'IF'+i,coorte_original:'2019–2021',ano_periodo_original:'2022',valor:'12,5%',unidade_original:'%',id_documento:chance(0.9)?pick(ID.D):null,id_instituicao:pick(ID.IF),indicador_original:'Evasão '+i,fonte_url:url('tr',i)}));
  T.Regras=ID.PS.slice(0,count.Regras).map(id=>({id_processo:id,id_mecanismo:pick(ID.ME)}));
  T.Revisoes=ID.RV.map(id=>({id_revisao:id,id_processo_normalizado:pick(ID.PS)}));
  T.Revisao_documento=ids('RD',count.Revisao_documento,5).map(id=>({id_vinculo:id,id_revisao:pick(ID.RV),id_documento:pick(ID.D)}));
  T.Documento_relacao=ids('DR',count.Documento_relacao,4).map(id=>({id_relacao:id,id_documento_origem:pick(ID.D),id_documento_destino:pick(ID.D)}));
  for(const [name,spec] of Object.entries(RECORDED)){
    T[name]=ids('CT',count[name],4).map((id,i)=>Object.fromEntries(spec.fields.map(f=>[f,f==='id_controle'?id:f===spec.status?pick(['OK','CONFERIR','PENDENTE']):'Texto sintético '+f+' '+i])));
  }

  // Anomalias raras (vínculos inexistentes) para exercitar sinais; nunca nos campos de recorte.
  const protectedFields=new Set(['Cotas_modalidade|id_oferta','Demanda_modalidade|id_alvo']);
  if(anomalyRate>0)for(const [t,f] of Object.values(QUALITY.fks).flat()){
    if(protectedFields.has(t+'|'+f)||!T[t])continue;
    for(const r of T[t])if(r[f]&&chance(anomalyRate))r[f]='ZZ'+int(1,99999);
  }

  const keys={...APP.primaryKeys,...QUALITY.extraKeys};
  const fieldsOf=t=>APP.tables[t]||QUALITY.compact[t]||RECORDED[t].fields;
  const keyOf=t=>keys[t]||'id_controle';
  const filler=(f,i)=>/url$/.test(f)?url('x',i):/^data_|^inicio|^fim/.test(f)?date():/quantidade|vagas|candidatos|inscritos|numerador|denominador|total|valor|latitude|longitude|duracao/.test(f)?String(int(0,999)):chance(0.5)?text(f,i):'';
  // Como a Sheets API, apara células vazias à direita da linha.
  const toMatrix=(t,rows,fields)=>[fields.slice(),...rows.map((r,i)=>{const row=fields.map(f=>r[f]===undefined?(f===keyOf(t)?'':filler(f,i)):r[f]===null?'':String(r[f]));while(row.length&&row[row.length-1]==='')row.pop();return row;})];
  const matrices={};
  for(const [t,rows] of Object.entries(T))matrices[t]=toMatrix(t,rows,fieldsOf(t));

  matrices.Versoes=[APP.tables.Versoes.slice(),['VS004',APP.environment,'ATUAL','0.213',APP.schema,APP.spreadsheetId,'EM_HOMOLOGACAO','NAO_SUBMETIDA','VS178']];
  matrices.Catalogo_tabelas=[APP.tables.Catalogo_tabelas.slice(),...Object.entries(APP.primaryKeys).map(([t,k])=>[t,k]),...Object.keys(RECORDED).map(t=>[t,'id_controle'])];
  const fks=new Map(Object.values(QUALITY.fks).flat().map(x=>[x[0]+'|'+x[1],x]));
  const optional=new Set(['id_instituicao_participante','id_documento_principal','id_oferta_fonte','id_documento_url_candidato','id_documento_pontuacao','id_processo_normalizado','Documentos|id_instituicao','Cotas_modalidade|id_documento']);
  const dict=[];
  for(const t of Object.keys(APP.primaryKeys))for(const f of APP.tables[t]){
    const id=t+'|'+f,x={id_campo:id,tabela:t,cabecalho_atual:f,nome_tecnico:f,tipo_dado:'texto',obrigatoriedade:f===APP.primaryKeys[t]?'Sim — estrutural':'Não; quando disponível',chave:f===APP.primaryKeys[t]?'PK':'',tabela_relacionada:'',unidade_medida:''};
    const rule=fks.get(id);
    if(rule){x.chave='FK';x.tabela_relacionada=rule[2]+'.'+keys[rule[2]];x.obrigatoriedade=optional.has(f)||optional.has(id)?'Não; quando disponível':'Sim — estrutural';}
    const unit=QUALITY.units.find(u=>u[0]===t&&u[1]===f);if(unit)x.unidade_medida=unit[2];
    if(id==='Evidencia_alvo|id_alvo')Object.assign(x,{chave:'FK polimórfica',tabela_relacionada:'Processos; Ofertas; Regras',obrigatoriedade:'Sim'});
    if(id==='Evidencia_alvo|campo_tecnico')Object.assign(x,{chave:'FK composta',tabela_relacionada:'Dicionario',obrigatoriedade:'Sim'});
    dict.push(x);
  }
  for(const [t,spec] of Object.entries(RECORDED))for(const f of spec.fields)dict.push({id_campo:t+'|'+f,tabela:t,cabecalho_atual:f,nome_tecnico:f,tipo_dado:'texto',obrigatoriedade:'Sim',chave:f==='id_controle'?'PK':'',tabela_relacionada:'',unidade_medida:''});
  matrices.Dicionario=[QUALITY.dictionary.slice(),...dict.map(x=>QUALITY.dictionary.map(f=>x[f]??''))];

  const stats={scale,seed,tables:Object.keys(APP.primaryKeys).length,keys:Object.keys(APP.primaryKeys).reduce((s,t)=>s+T[t].length,0),counts:Object.fromEntries(Object.keys(matrices).map(t=>[t,matrices[t].length-1]))};
  const samples={process:T.Processos[0].id_processo,institutions:[T.Instituicoes[0].id_instituicao,T.Instituicoes[1].id_instituicao],year:T.Processos[0].ano_ingresso,offer:quotaOffers[0],history:T.Demanda_historica[0].id_demanda_historica,metric:T.Metricas[0].id_metrica};
  return {matrices,app:APP,quality:QUALITY,samples,stats};
}
module.exports={generate,TARGET_KEYS,BASE_COUNTS,EXTRA_COUNTS};
