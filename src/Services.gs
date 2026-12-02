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
function explore_(q) {
  if (!q || !APP.explore.includes(q.table) || typeof q.token !== 'string' || !q.token) throw new Error('Consulta inválida.');
  const fields = ['institution','year','type','mechanism','search','attribution','level'];
  fields.forEach(k=> { if (q[k] != null && (typeof q[k] !== 'string' || q[k].length > 160)) throw new Error('Filtro inválido.'); });
  if(q.table==='Demanda_historica')return historyExplore_(q);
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
  return page_(rows,q.page,q.limit);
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

function includeCuradoria_() { return HtmlService.createHtmlOutputFromFile('Curadoria').getContent(); }

function includeCuradoriaLote_() { return HtmlService.createHtmlOutputFromFile('CuradoriaLote').getContent(); }

function includeCuradoriaPlano_() { return HtmlService.createHtmlOutputFromFile('CuradoriaPlano').getContent(); }

function includePesquisa_() { return HtmlService.createHtmlOutputFromFile('Pesquisa').getContent(); }
