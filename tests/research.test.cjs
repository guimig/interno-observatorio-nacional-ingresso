'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const source=['Config.gs','Repository.gs','Services.gs','Pesquisa.gs'].map(f=>fs.readFileSync(path.join(__dirname,'../src',f),'utf8')).join('\n');
let fixture,reads,mutate;
function col(a){return [...a].reduce((n,c)=>n*26+c.charCodeAt(0)-64,0)-1}
function batch(id,q){assert.equal(id,config.spreadsheetId);reads++;return {valueRanges:q.ranges.map(r=>{
  const m=/^'([^']+)'(?:!(.*))?$/.exec(r);assert.ok(m,r);let v=fixture[m[1]];assert.ok(v,m[1]);
  if(mutate&&reads===6&&m[1]==='Versoes')v=v.map((row,i)=>i===1?row.map((x,j)=>j===v[0].indexOf('versao_conteudo')?'0.99':x):row);
  if(!m[2])return {values:v};if(m[2]==='1:1')return {values:[v[0]]};const c=/^([A-Z]+)2:\1$/.exec(m[2]);assert.ok(c,r);const index=col(c[1]),values=v.slice(1).map(row=>[row[index]??'']);while(values.length&&values.at(-1)[0]==='')values.pop();return {values};
})}}
const ctx=vm.createContext({Sheets:{Spreadsheets:{Values:{batchGet:batch}}}});vm.runInContext(source,ctx);
const call=(name,...args)=>vm.runInContext(name+'('+args.map(x=>JSON.stringify(x)).join(',')+')',ctx);
const config=JSON.parse(vm.runInContext('JSON.stringify(APP)',ctx)),token='VS004|0.75|1.0-rc9|HOMOLOGACAO|EM_HOMOLOGACAO|NAO_SUBMETIDA';
const table=(name,rows)=>[config.tables[name],...rows.map(r=>config.tables[name].map(k=>r[k]??''))];
function reset(){
 reads=0;mutate=false;fixture={
  Versoes:table('Versoes',[{id_versao:'VS004',ambiente:'HOMOLOGACAO',papel_registro:'ATUAL',versao_conteudo:'0.75',versao_esquema:'1.0-rc9',id_arquivo:config.spreadsheetId,situacao:'EM_HOMOLOGACAO',situacao_aprovacao:'NAO_SUBMETIDA'}]),
  Catalogo_tabelas:table('Catalogo_tabelas',Object.entries(config.primaryKeys).map(([nome_aba,chave_primaria])=>({nome_aba,chave_primaria}))),
  Dicionario:table('Dicionario',Object.keys(config.primaryKeys).flatMap(t=>config.tables[t].map(f=>({tabela:t,cabecalho_atual:f,nome_tecnico:f,tipo_dado:'texto'})))),
  Instituicoes:table('Instituicoes',[{id_instituicao:'IF001',sigla:'IFA',uf:'SC',evidencia_regular:'Oficial do ciclo'},{id_instituicao:'IF002',sigla:'IFB'},{id_instituicao:'IF003',sigla:'IFC'}]),
  Processos:table('Processos',[{id_processo:'PS001',id_instituicao:'IF001',id_instituicao_participante:'IF002',sigla_if_principal:'IFA',ano_ingresso:'2027',fonte_principal_url:'https://example.test/edit',proxima_acao_documental:'Conferir quadro',tipo_selecao:'Regular',mecanismo_original:'Prova'},{id_processo:'PS002',id_instituicao:'IF002',sigla_if_principal:'IFB',ano_ingresso:'2026',tipo_selecao:'Remanescentes'}]),
  Ofertas:table('Ofertas',[{id_oferta:'OF001',id_processo:'PS001',id_campus:'CA001',campus_original:'Araquari',curso_original:'Informática',ano_ingresso:'2027',quantidade_vagas:'0',fonte_url:'https://example.test/edit'},{id_oferta:'OF002',id_processo:'PS001',id_campus:'CA002',campus_original:'Unidade B',curso_original:'Agropecuária',ano_ingresso:'2027'},{id_oferta:'OF003',id_processo:'PS001',id_campus:'CA003',campus_original:'Unidade C',ano_ingresso:'2027'}]),
  Campi:table('Campi',[{id_campus:'CA001',id_instituicao:'IF001'},{id_campus:'CA002',id_instituicao:'IF002'},{id_campus:'CA003',id_instituicao:'IF003'}]),
  Documentos:table('Documentos',[{id_documento:'D001'}]),Processo_documento:table('Processo_documento',[{id_vinculo:'L1',id_processo:'PS001',id_documento:'D001'},{id_vinculo:'L2',id_processo:'PS002',id_documento:'D999'}]),
  Evidencias:table('Evidencias',[{id_evidencia:'E001',id_processo:'PS001',id_documento:'D001'}]),Evidencia_alvo:table('Evidencia_alvo',[{id_vinculo:'EA1',id_evidencia:'E001',tabela_alvo:'Processos',id_alvo:'PS001',campo_tecnico:'mecanismo_original'},{id_vinculo:'EA2',id_evidencia:'E001',tabela_alvo:'Processos',id_alvo:'PS002',campo_tecnico:'mecanismo_original'}]),
  Cotas_modalidade:table('Cotas_modalidade',[{id_registro_cota:'OF001|MC1',id_oferta:'OF001',quantidade_vagas:'0',id_qualidade:'QD01'},{id_registro_cota:'OF002|MC1',id_oferta:'OF002',id_qualidade:'QD06'}]),
  Demanda_modalidade:table('Demanda_modalidade',[{id_demanda_modalidade:'DM1',id_alvo:'OF001',tipo_alvo:'Ofertas',vagas_publicadas:'0',candidatos_publicados:'0'},{id_demanda_modalidade:'DM2',id_alvo:'OF002',tipo_alvo:'Ofertas',vagas_publicadas:'2'},{id_demanda_modalidade:'DM3',id_alvo:'DH001',tipo_alvo:'Demanda_historica',candidatos_publicados:'100'}]),
  Demanda_historica:table('Demanda_historica',[{id_demanda_historica:'DH001',id_instituicao:'IF002'}])
 };
}
let n=0;const test=(label,fn)=>{reset();fn();n++;console.log('OK '+label)};
const query=(over={})=>call('researchDashboard_',{token,kind:'process',page:1,limit:25,...over});
test('process counts separate shared participation and national deduplication',()=>{const r=query();assert.equal(r.summary.processes,2);assert.equal(r.summary.documents,1);const a=r.profiles.find(x=>x.id==='IF001'),b=r.profiles.find(x=>x.id==='IF002');assert.equal(a.primary,1);assert.equal(b.primary,1);assert.equal(b.participant,1);assert.equal(b.processes,2);assert.equal(a.offers,1);assert.equal(b.offers,1);assert.equal(r.summary.unassignedOffers,1)});
test('zero filled and quota/demand absence distinct; historical excluded',()=>{const r=query({kind:'offer'});assert.equal(r.summary.offersWithVacancies,1);assert.equal(r.summary.offersWithQuotaRows,2);assert.equal(r.summary.offersWithQuotaValues,1);assert.equal(r.summary.offersWithDemandRows,2);assert.equal(r.summary.offersWithDemandValues,1);assert.equal(r.summary.historicalRows,1);assert.ok(r.rows[1].signals.includes('NO_QUOTA_VALUE'));assert.ok(r.rows[2].signals.includes('NO_QUOTA_ROW'));assert.ok(!r.rows[0].signals.includes('NO_VACANCY'))});
test('valid document vs dangling link and field evidence associated only with own process',()=>{const r=query();assert.equal(r.summary.processesWithDocs,1);assert.equal(r.summary.processesWithFields,1);assert.ok(r.rows[1].signals.includes('BROKEN_DOC_LINK'));assert.ok(r.rows[1].signals.includes('NO_FIELD_LINK'));assert.ok(r.rows[0].signals.includes('NEXT_ACTION'));assert.equal(r.rows[0].action,'Conferir quadro')});
test('filter and pagination; participants are not offer ownership',()=>{assert.equal(query({institution:'IF002'}).total,2);assert.equal(query({institution:'IF002',kind:'offer'}).total,1);assert.equal(query({kind:'offer',signal:'NO_INSTITUTION'}).total,1);assert.equal(query({kind:'offer',search:'informatica'}).total,1);assert.equal(query({kind:'offer',limit:1,page:3}).rows[0].id,'OF003')});
test('profile no unverified institution and no inflation from joint recorte',()=>{const r=call('researchProfile_','IF002',token);assert.equal(r.profile.offers,1);assert.equal(r.profile.historical,1);assert.equal(r.processPreview.total,2);assert.equal(r.offerPreview.rows[0].id,'OF002');assert.equal(r.distributions.offerYears[0].count,1);assert.equal(call('researchProfile_','IF003',token).profile.offers,0)});
test('scoped projection tolerates reordering and trailing blanks',()=>{fixture.Cotas_modalidade=fixture.Cotas_modalidade.map(r=>r.slice().reverse());assert.equal(query().summary.offersWithQuotaValues,1)});
test('compact duplicate key blocks diagnostics',()=>{fixture.Cotas_modalidade.push(fixture.Cotas_modalidade[1].slice());assert.throws(()=>query(),/Chave ausente ou duplicada/)});
test('empty quantitative tables remain no records rather than zeros',()=>{fixture.Cotas_modalidade=fixture.Cotas_modalidade.slice(0,1);fixture.Demanda_modalidade=fixture.Demanda_modalidade.slice(0,1);const r=query();assert.equal(r.summary.offersWithQuotaRows,0);assert.equal(r.summary.offersWithDemandValues,0)});
test('invalid signals, arbitrary institution, stale token and changed version rejected',()=>{assert.throws(()=>query({signal:'NO_QUOTA_ROW'}),/Filtro/);assert.throws(()=>query({institution:'IF999'}),/não localizada/);assert.throws(()=>query({token:'stale'}),/versão/);reads=0;mutate=true;assert.throws(()=>query(),/mudou durante/)});
console.log(n+' verificações do acompanhamento passaram.');
