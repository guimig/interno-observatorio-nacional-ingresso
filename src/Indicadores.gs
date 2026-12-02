// Internal methodological catalog. Values remain as recorded; never infer or aggregate.
const METRIC_SOURCES=Object.freeze({
  Indicadores:{key:'id_indicador',search:['id_indicador','id_alvo','ano_ingresso','indicador_original','definicao_universo','unidade_analise','data_referencia','natureza_valor','qualidade_limite'],document:'id_documento_url_candidato',relation:'CANDIDATO_URL'},
  Trajetoria:{key:'id_trajetoria',search:['id_trajetoria','sigla_if_universo_original','unidade_escopo','curso_original','ano_periodo_original','coorte_original','grupo','mecanismo_original','indicador_original','tipo_dado'],document:'id_documento',relation:'VINCULO_REGISTRADO'}
});
function metricToken_(token){if(typeof token!=='string'||!token||token.length>300)throw new Error('Referência inválida.');}
function metricCatalog_(token){
  metricToken_(token);
  const s=snapshot_(['Metricas','Indicadores','Trajetoria'],token),t=s.tables;
  const known=new Map(t.Metricas.map(m=>[m.id_metrica,{id:m.id_metrica,name:m.nome,unit:m.unidade,dimension:m.dimensao,operator:m.operador_analitico,nature:m.natureza_referencia,counts:{Indicadores:0,Trajetoria:0}}]));
  const unmapped={Indicadores:{missing:0,unknown:0},Trajetoria:{missing:0,unknown:0}};
  for(const source of Object.keys(METRIC_SOURCES))for(const row of t[source]){
    const m=known.get(row.id_metrica);
    if(m)m.counts[source]++;
    else unmapped[source][row.id_metrica?'unknown':'missing']++;
  }
  return {version:s.version,token:s.token,metrics:[...known.values()].sort((a,b)=>a.id.localeCompare(b.id,'pt-BR',{numeric:true})),unmapped,limitation:'Contagens de registros por fonte, não cobertura empírica, valores somáveis ou pessoas distintas. Métricas sem registros podem ter fontes operacionais em outras tabelas.'};
}
function metricObservations_(q){
  if(!q||typeof q!=='object'||Array.isArray(q)||!Object.prototype.hasOwnProperty.call(METRIC_SOURCES,q.source)||typeof q.metricId!=='string'||!/^MT\d{3,6}$/.test(q.metricId)||typeof q.search!=='string'||q.search.length>160||!Number.isInteger(q.page)||q.page<1||q.page>100000||!Number.isInteger(q.limit)||q.limit<1||q.limit>APP.maxPage)throw new Error('Consulta de indicadores inválida.');
  metricToken_(q.token);
  const s=snapshot_(['Metricas',q.source,'Documentos'],q.token),t=s.tables,metric=t.Metricas.find(m=>m.id_metrica===q.metricId);
  if(!metric)throw new Error('Métrica não localizada na referência.');
  const def=METRIC_SOURCES[q.source],docMap=new Map(t.Documentos.map(d=>[d.id_documento,d])),term=normalized_(q.search);
  const all=t[q.source].filter(r=>r.id_metrica===metric.id_metrica);
  const rows=all.filter(r=>matches_(r,def.search,term)).sort((a,b)=>a[def.key].localeCompare(b[def.key],'pt-BR',{numeric:true}));
  const paged=page_(rows,q.page,q.limit);
  return {...paged,version:s.version,token:s.token,metric,source:q.source,registered:all.length,rows:paged.rows.map(record=>{
    const id=record[def.document]||null,document=id?docMap.get(id)||null:null;
    return {record,provenance:{id,relation:id?def.relation:'SEM_VINCULO',document:document?{id:document.id_documento,type:document.tipo_documental,number:document.numero_ato,version:document.versao,reading:document.acesso_leitura,url:document.fonte_url}:null}};
  }),limitation:'Valores literais da referência, sem conversão de escala, recálculo ou agregação. Vínculo documental registrado ou candidato não comprova a evidência. Ano de relatório e coorte original não equivalem a ano de ingresso confirmado.'};
}
function apiMetricCatalog(session,token){authenticated_(session);return metricCatalog_(token);}
function apiMetricObservations(session,q){authenticated_(session);return metricObservations_(q);}
function includeIndicadores_(){return HtmlService.createHtmlOutputFromFile('Indicadores').getContent();}
