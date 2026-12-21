// Quantitative consultation is literal and scoped; no statistical aggregation.
function historyExplore_(q,full){
  if(q.type||q.mechanism||q.attribution||(q.year&&!/^\d{4}$/.test(q.year)))throw Error('Filtro incompatível com demanda histórica.');
  const s=snapshot_(['Demanda_historica','Instituicoes'],q.token),t=s.tables,ifs=new Map(t.Instituicoes.map(i=>[i.id_instituicao,i]));
  const term=normalized_(q.search),all=t.Demanda_historica;
  const rows=all.filter(r=>(!q.institution||r.id_instituicao===q.institution)&&(!q.year||r.ano_ingresso_exato===q.year)&&(!q.level||r.nivel===q.level)&&matches_(r,['id_demanda_historica','sigla_if_original','coorte_original','ano_relatorio','nivel','campus_unidade','campus_original','curso_original','turno_original'],term)).sort((a,b)=>a.id_demanda_historica.localeCompare(b.id_demanda_historica,'pt-BR',{numeric:true}));
  const p=full?{total:rows.length,rows}:page_(rows,q.page,q.limit);
  return {...p,levels:distinct_(all,'nivel'),rows:p.rows.map(r=>({...r,sigla_instituicao_atribuida:ifs.get(r.id_instituicao)?.sigla||null})),limitation:'Registros históricos em níveis distintos; não somar instituição, campus e oferta. Ano de relatório e coorte original não substituem o ingresso exato.'};
}
function quantitativeDoc_(docs,id,relation){
  const d=id?docs.get(id):null;
  return {id:id||null,relation:id?relation:'SEM_VINCULO',document:d?{id:d.id_documento,type:d.tipo_documental,number:d.numero_ato,version:d.versao,reading:d.acesso_leitura,url:d.fonte_url}:null};
}
function quantitativeDetail_(q){
  if(!q||typeof q!=='object'||Array.isArray(q)||!['offer','history'].includes(q.kind)||typeof q.id!=='string'||!(q.kind==='offer'?/^OF\d+$/:/^DH\d+$/).test(q.id)||typeof q.token!=='string'||!q.token||q.token.length>300||!Number.isInteger(q.quotaPage)||q.quotaPage<1||q.quotaPage>100000||!Number.isInteger(q.demandPage)||q.demandPage<1||q.demandPage>100000)throw Error('Consulta quantitativa inválida.');
  const offer=q.kind==='offer',target=offer?'Ofertas':'Demanda_historica';
  const names=['Instituicoes','Documentos','Modalidades_cotas','Qualidade_dados','Demanda_modalidade','Evidencias','Evidencia_alvo',...(offer?['Ofertas','Processos','Campi','Cotas_modalidade','Cotas_oferta']:['Demanda_historica','Historico'])];
  const scopes=[{name:'Demanda_modalidade',field:'id_alvo',value:q.id}];if(offer)scopes.push({name:'Cotas_modalidade',field:'id_oferta',value:q.id});
  const s=snapshot_(names,q.token,scopes),t=s.tables,record=t[target].find(r=>r[offer?'id_oferta':'id_demanda_historica']===q.id);
  if(!record)throw Error('Registro quantitativo não localizado.');
  const index=(rows,key)=>new Map(rows.map(r=>[r[key],r]));
  const institutions=index(t.Instituicoes,'id_instituicao'),docs=index(t.Documentos,'id_documento'),modalities=index(t.Modalidades_cotas,'id_modalidade'),qualities=index(t.Qualidade_dados,'id_qualidade');
  const relation=(id,type='VINCULO_REGISTRADO')=>quantitativeDoc_(docs,id,type);
  const recorte=offer?t.Processos.find(r=>r.id_processo===record.id_processo):t.Historico.find(r=>r.id_historico===record.id_historico);
  const recorteId=offer?record.id_processo:record.id_historico;
  const institutionId=offer?offerInstitution_(record,recorte,index(t.Campi,'id_campus'),institutions):recorte&&institutions.has(record.id_instituicao)&&(!recorte.id_instituicao_historica||recorte.id_instituicao_historica===record.id_instituicao)?record.id_instituicao:null;
  const context={recorteId,recorteLocated:!!recorte,institutionId,institutionLabel:institutions.get(institutionId)?.sigla||null,source:offer?relation(record.id_documento_url_candidato,'CANDIDATO_URL'):record.id_documento?relation(record.id_documento):relation(record.id_documento_url_candidato,'CANDIDATO_URL')};
  const sort=(rs,key)=>rs.slice().sort((a,b)=>a[key].localeCompare(b[key],'pt-BR',{numeric:true}));
  const decorate=r=>({record:r,modality:modalities.get(r.id_modalidade)||null,quality:qualities.get(r.id_qualidade)||null,provenance:relation(r.id_documento)});
  const allDemand=t.Demanda_modalidade.filter(r=>r.tipo_alvo===target);
  const demandPage=page_(sort(allDemand,'id_demanda_modalidade'),q.demandPage,40);
  const demand={...demandPage,otherTargetType:t.Demanda_modalidade.length-allDemand.length,rows:demandPage.rows.map(r=>({...decorate(r),flags:[...(!recorte||!recorteId?['RECORTE_NAO_CONCILIADO']:r.id_recorte!==recorteId?['RECORTE_DIVERGENTE']:[]),...(!institutionId?['INSTITUICAO_NAO_CONCILIADA']:r.id_instituicao!==institutionId?['INSTITUICAO_DIVERGENTE']:[])]}))};
  let quotas=null,frame=null;
  if(offer){
    const p=page_(sort(t.Cotas_modalidade,'id_registro_cota'),q.quotaPage,40);
    quotas={...p,rows:p.rows.map(decorate)};
    const h=t.Cotas_oferta.find(r=>r.id_oferta===q.id);
    if(h)frame={record:h,provenance:relation(h.id_documento),recorteCompatible:!!recorteId&&h.id_processo===recorteId};
  }
  const evidenceMap=index(t.Evidencias,'id_evidencia'),links=t.Evidencia_alvo.filter(r=>r.tabela_alvo===target&&r.id_alvo===q.id);
  const evidence=links.slice(0,100).map(l=>{const e=evidenceMap.get(l.id_evidencia)||null;return {link:l,evidence:e,provenance:relation(e?.id_documento)}});
  return {version:s.version,token:s.token,kind:q.kind,record,context,quotas,frame,demand,evidence,evidenceTotal:links.length,limitation:'Consulta de valores e vínculos registrados, sem recálculo ou soma. A visão horizontal de cotas é auxiliar; não somar ao detalhe vertical. Quadro reconciliado aritmeticamente não prova completude, exclusividade ou vigência. Modalidades de demanda não representam necessariamente pessoas únicas.'};
}
function apiQuantitativeDetail(session,q){authenticated_(session);return quantitativeDetail_(q);}
function includeQuantitativos_(){return HtmlService.createHtmlOutputFromFile('Quantitativos').getContent();}
