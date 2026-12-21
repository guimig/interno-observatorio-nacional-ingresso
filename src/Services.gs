function normalized_(v) { return String(v == null ? '' : v).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim(); }
function matches_(row, keys, term) { return !term || keys.some(k => normalized_(row[k]).includes(term)); }
function distinct_(rows, key) { return [...new Set(rows.map(r => r[key]).filter(Boolean))].sort((a,b) => a.localeCompare(b,'pt-BR')); }
function page_(rows, page, limit) {
  if (!Number.isInteger(page) || page < 1 || page > 100000 || !Number.isInteger(limit) || limit < 1 || limit > APP.maxPage) throw new Error('Paginação inválida.');
  const pages = Math.max(1,Math.ceil(rows.length/limit));
  const current = Math.min(page,pages);
  return {total:rows.length,page:current,pages,rows:rows.slice((current-1)*limit,current*limit)};
}
function distribution_(rows,field) {
  const counts=new Map();
  for(const row of rows){const key=row[field]??null;counts.set(key,(counts.get(key)||0)+1);}
  return [...counts.entries()].map(([key,count])=>({key,label:key===null?'Não informado':key,count})).sort((a,b)=>b.count-a.count||a.label.localeCompare(b.label,'pt-BR'));
}
function overview_(t) {
  return {institutionCoverage:distribution_(t.Instituicoes,'evidencia_regular'),processTypes:distribution_(t.Processos,'tipo_selecao'),offerYears:distribution_(t.Ofertas,'ano_ingresso')};
}
function bootstrap_() {
  const s = snapshot_(['Instituicoes','Processos','Ofertas','Mecanismos']);
  const t = s.tables;
  return {version:s.version, token:s.token, overview:overview_(t), counts:{instituicoes:t.Instituicoes.length,processos:t.Processos.length,ofertas:t.Ofertas.length},
    filters:{institutions:t.Instituicoes.map(i=>({id:i.id_instituicao,label:i.sigla})).sort((a,b)=>a.label.localeCompare(b.label)), years:[...new Set(distinct_(t.Processos,'ano_ingresso').concat(distinct_(t.Ofertas,'ano_ingresso')))].sort(), types:distinct_(t.Processos,'tipo_selecao'), mechanisms:t.Mecanismos.map(m=>({id:m.id_mecanismo,label:m.modalidade_especifica||m.familia}))}};
}
// Derived attribution, never inferred from the original sigla or duplicated for a joint process.
function offerInstitution_(offer,process,campuses,institutions){
  const candidate=campuses.get(offer.id_campus)?.id_instituicao;
  return process&&candidate&&institutions.has(candidate)&&[process.id_instituicao,process.id_instituicao_participante].includes(candidate)?candidate:null;
}
function explore_(q, full) {
  if (!q || !APP.explore.includes(q.table) || typeof q.token !== 'string' || !q.token) throw new Error('Consulta inválida.');
  const fields = ['institution','year','type','mechanism','search','attribution','level'];
  fields.forEach(k=> { if (q[k] != null && (typeof q[k] !== 'string' || q[k].length > 160)) throw new Error('Filtro inválido.'); });
  if(q.table==='Demanda_historica')return historyExplore_(q,full);
  if(q.level)throw Error('Filtro de nível exclusivo da demanda histórica.');
  if(q.attribution&& (q.table!=='Ofertas'||!['assigned','unassigned'].includes(q.attribution)))throw new Error('Filtro de atribuição inválido.');
  const s = snapshot_(q.table==='Instituicoes'?['Instituicoes']:q.table==='Processos'?['Processos']:['Ofertas','Processos','Campi','Instituicoes'],q.token);
  const t = s.tables;
  const pmap = new Map((t.Processos||[]).map(p=>[p.id_processo,p]));
  const term = normalized_(q.search),campuses=new Map((t.Campi||[]).map(c=>[c.id_campus,c])),institutions=new Map((t.Instituicoes||[]).map(i=>[i.id_instituicao,i]));
  const input=q.table==='Ofertas'?t.Ofertas.map(o=>{const id=offerInstitution_(o,pmap.get(o.id_processo),campuses,institutions);return {...o,id_instituicao_atribuida:id,sigla_instituicao_atribuida:id?(institutions.get(id).sigla||id):null};}):t[q.table];
  const rows = input.filter(r=>{
    if(q.table==='Instituicoes') return (!q.institution||r.id_instituicao===q.institution) && matches_(r,['sigla','denominacao','uf','regiao'],term);
    const p = q.table==='Processos'?r:pmap.get(r.id_processo);
    if (!p && (q.institution||q.type||q.mechanism)) return false;
    if(q.table==='Ofertas'){
      if(q.institution&&r.id_instituicao_atribuida!==q.institution)return false;
      if(q.attribution==='assigned'&&!r.id_instituicao_atribuida)return false;
      if(q.attribution==='unassigned'&&r.id_instituicao_atribuida)return false;
    }else if(q.institution&&p.id_instituicao!==q.institution&&p.id_instituicao_participante!==q.institution)return false;
    if(q.year && r.ano_ingresso!==q.year) return false;
    if(q.type && p.tipo_selecao!==q.type) return false;
    if(q.mechanism && p.id_mecanismo!==q.mechanism) return false;
    return matches_(r,q.table==='Processos'?['id_processo','sigla_if_principal','sigla_if_participante','edital_original','mecanismo_original','escopo']:['id_oferta','id_processo','sigla_if_original','sigla_instituicao_atribuida','campus_original','curso_original'],term);
  });
  const key = {Instituicoes:'id_instituicao',Processos:'id_processo',Ofertas:'id_oferta'}[q.table];
  rows.sort((a,b)=>a[key].localeCompare(b[key],'pt-BR',{numeric:true}));
  return full?{total:rows.length,rows}:page_(rows,q.page,q.limit);
}
function processDetail_(id, token) {
  if (typeof id!=='string'||!/^PS\d+$/.test(id)||typeof token!=='string'||!token) throw new Error('Processo inválido.');
  const s = snapshot_(['Processos','Processo_documento','Documentos','Evidencias','Evidencia_alvo'],token);
  const t = s.tables;
  const process = t.Processos.find(p=>p.id_processo===id);
  if(!process) throw new Error('Processo não encontrado.');
  const links=t.Processo_documento.filter(l=>l.id_processo===id);
  const docMap=new Map(t.Documentos.map(d=>[d.id_documento,d]));
  const documents=links.map(l=>({id:l.id_documento,document:docMap.get(l.id_documento)||null,limit:l.limite}));
  const evidence=t.Evidencias.filter(e=>e.id_processo===id);
  const ids=new Set(evidence.map(e=>e.id_evidencia));
  const fieldLinks=t.Evidencia_alvo.filter(l=>ids.has(l.id_evidencia)&&l.tabela_alvo==='Processos'&&l.id_alvo===id);
  return {process,documents,evidence,fieldLinks};
}
function doGet() { return HtmlService.createTemplateFromFile('Index').evaluate().setTitle('Observatório Nacional do Ingresso | Pesquisa'); }

// Every data endpoint validates the application session before touching Sheets.
function apiBootstrap(session) { authenticated_(session); return bootstrap_(); }
function apiExplore(session,q) { authenticated_(session); return explore_(q); }
function apiProcessDetail(session,id,token) { authenticated_(session); return processDetail_(id,token); }

const EXPORT_ = {maxRows:2000,maxChars:400000,columns:{
  Instituicoes:['id_instituicao','sigla','denominacao','uf','regiao','evidencia_regular'],
  Processos:['id_processo','sigla_if_principal','sigla_if_participante','ano_ingresso','edital_original','tipo_selecao','mecanismo_original','nivel_documental','escopo'],
  Ofertas:['id_oferta','id_processo','sigla_if_original','sigla_instituicao_atribuida','campus_original','curso_original','ano_ingresso','turno_original','quantidade_vagas','situacao'],
  Demanda_historica:['id_demanda_historica','sigla_if_original','sigla_instituicao_atribuida','ano_ingresso_exato','coorte_original','ano_relatorio','nivel','campus_original','curso_original','turno_original','inscritos']}};
// Zero is kept as "0"; null, undefined and empty text become an empty cell. Text that a
// spreadsheet could read as a formula gets a leading apostrophe.
function csvCell_(v) {
  if (v === null || v === undefined) return '';
  let s = typeof v === 'number' || typeof v === 'boolean' ? String(v) : String(v);
  if (typeof v !== 'number' && /^[\s]*[=+\-@\t\r]/.test(s)) s = "'" + s;
  return /[";\r\n]/.test(s) || /^'/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}
function exportResults_(session, q) {
  const rows = explore_(q, true), cols = EXPORT_.columns[q.table];
  if (rows.total > EXPORT_.maxRows) throw new Error('A seleção tem ' + rows.total + ' registros e excede o limite de ' + EXPORT_.maxRows + ' por exportação. Refine os filtros.');
  const parts = String(q.token).split('|');
  const filters = ['institution','year','type','mechanism','attribution','level','search'].filter(k => q[k]).map(k => k + '=' + q[k]);
  const meta = [
    ['Observatório Nacional do Ingresso — exportação interna'],
    ['Aviso', 'Uso interno em homologação; não publicar nem citar como resultado científico.'],
    ['Tabela', q.table],
    ['Recorte (filtros)', filters.length ? filters.join(' | ') : 'Sem filtros (todos os registros da tabela)'],
    ['Registros exportados', String(rows.total)],
    ['Versão do aplicativo', APP.version],
    ['Esquema', APP.schema],
    ['Referência da base', parts.length > 2 ? parts[0] + ' / conteúdo ' + parts[1] + ' / esquema ' + parts[2] : String(q.token)],
    ['Identidade da referência', referenceIdentity_(q.token)],
    ['Situação', 'EM_HOMOLOGACAO'],
    ['Papel', session.role],
    ['Gerado em', new Date().toISOString()],
    ['Proveniência', 'Cópia literal de registros consultados; nenhum valor foi calculado ou somado.'],
    ['Limitação', 'Registros de níveis e universos distintos podem se sobrepor; não somar nem interpretar como pessoas únicas.'],
    []
  ];
  const lines = meta.map(r => r.map(csvCell_).join(';'));
  lines.push(cols.join(';'));
  for (const r of rows.rows) lines.push(cols.map(c => csvCell_(r[c])).join(';'));
  const csv = '\uFEFF' + lines.join('\r\n') + '\r\n';
  if (csv.length > EXPORT_.maxChars) throw new Error('A exportação excede o tamanho permitido. Refine os filtros.');
  return {filename: 'observatorio_' + q.table.toLowerCase() + '_' + new Date().toISOString().slice(0, 10) + '.csv', mimeType: 'text/csv;charset=utf-8', csv, total: rows.total};
}
function apiExportResults(session, q) {
  const auth = authenticated_(session);
  if (!q || typeof q !== 'object') throw new Error('Consulta inválida.');
  return exportResults_(auth, {...q, page: 1, limit: 1});
}

function includeCuradoria_() { return HtmlService.createHtmlOutputFromFile('Curadoria').getContent(); }

function includeCuradoriaLote_() { return HtmlService.createHtmlOutputFromFile('CuradoriaLote').getContent(); }

function includeCuradoriaPlano_() { return HtmlService.createHtmlOutputFromFile('CuradoriaPlano').getContent(); }

function includePesquisa_() { return HtmlService.createHtmlOutputFromFile('Pesquisa').getContent(); }
