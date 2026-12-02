const assert=require('node:assert/strict'), fs=require('node:fs'), path=require('node:path'), vm=require('node:vm');
const root=path.join(__dirname,'../src');
const code=['Config.gs','Repository.gs','Services.gs'].map(f=>fs.readFileSync(path.join(root,f),'utf8')).join('\n');
let changeOnRead=false, readCount=0, fixture={};
function mockBatch(id, opts) {
  assert.equal(id,'1Y7r1Ctbwo3wAeLEakke6L4p-tT8Z0tM7SDTK2HUeOag');
  readCount++;
  return {valueRanges: opts.ranges.map(r => {
    const n=r.slice(1,-1); let v=fixture[n];
    if(changeOnRead && readCount===2 && n==='Versoes') {
      v=v.map(row=>row.slice()); v[1][v[0].indexOf('versao_conteudo')]='0.66';
    }
    return {values:v};
  })};
}
const c=vm.createContext({Sheets:{Spreadsheets:{Values:{batchGet:mockBatch}}}});
vm.runInContext(code,c);const run=s=>vm.runInContext(s,c);const config=JSON.parse(run('JSON.stringify(APP)'));const keys={Instituicoes:'id_instituicao',Processos:'id_processo',Ofertas:'id_oferta',Campi:'id_campus',Documentos:'id_documento',Processo_documento:'id_vinculo',Evidencias:'id_evidencia',Evidencia_alvo:'id_vinculo',Mecanismos:'id_mecanismo'};
function table(n,rows){const h=config.tables[n];return [h,...rows.map(row=>h.map(k=>row[k]??''))]}
function reset(){changeOnRead=false;readCount=0;fixture={Versoes:table('Versoes',[{id_versao:'VS004',ambiente:'HOMOLOGACAO',papel_registro:'ATUAL',versao_conteudo:'0.65',versao_esquema:'1.0-rc9',id_arquivo:config.spreadsheetId,situacao:'EM_HOMOLOGACAO',situacao_aprovacao:'NAO_SUBMETIDA',id_checkpoint_reversao:'VS056'}]),Catalogo_tabelas:table('Catalogo_tabelas',Object.entries(keys).map(([nome_aba,chave_primaria])=>({nome_aba,chave_primaria}))),Dicionario:table('Dicionario',Object.keys(keys).flatMap(t=>config.tables[t].map(f=>({tabela:t,cabecalho_atual:f,nome_tecnico:f,tipo_dado:'texto'})))),Instituicoes:table('Instituicoes',[{id_instituicao:'IF035',sigla:'IFC',denominacao:'Instituto Federal Catarinense'},{id_instituicao:'IF001',sigla:'IFAC'}]),Processos:table('Processos',[{id_processo:'PS049',id_instituicao:'IF035',sigla_if_principal:'IFC',ano_ingresso:'2027',edital_original:'68/2026',tipo_selecao:'Regular',id_mecanismo:'ME002',mecanismo_original:'Prova objetiva'},{id_processo:'PS001',id_instituicao:'IF001',id_instituicao_participante:'IF035',sigla_if_principal:'IFAC',ano_ingresso:'2027',edital_original:'05/2026',tipo_selecao:'Remanescentes',id_mecanismo:'ME001'}]),Campi:table('Campi',[{id_campus:'CA001',id_instituicao:'IF035'},{id_campus:'CA002',id_instituicao:'IF001'}]),Ofertas:table('Ofertas',[{id_oferta:'OF001',id_campus:'CA001',id_processo:'PS049',campus_original:'Araquari',curso_original:'Agropecuária',ano_ingresso:'2027',quantidade_vagas:'0'},{id_oferta:'OF002',id_campus:'CA002',id_processo:'PS001',campus_original:'Rio Branco',curso_original:'Informática',ano_ingresso:'2027'}]),Mecanismos:table('Mecanismos',[{id_mecanismo:'ME002',familia:'Prova'}]),Documentos:table('Documentos',[{id_documento:'D001',tipo_documental:'Edital',fonte_url:'https://example.org'}]),Processo_documento:table('Processo_documento',[{id_vinculo:'PS049|D001',id_processo:'PS049',id_documento:'D001'}]),Evidencias:table('Evidencias',[{id_evidencia:'E001',id_processo:'PS049',id_documento:'D001',achado:'Achado',localizador:'1.4'}]),Evidencia_alvo:table('Evidencia_alvo',[{id_vinculo:'EA1',id_evidencia:'E001',tabela_alvo:'Processos',id_alvo:'PS049',campo_tecnico:'mecanismo_original'}])};}
const token='VS004|0.65|1.0-rc9|HOMOLOGACAO|EM_HOMOLOGACAO|NAO_SUBMETIDA|VS056';function query(opts={}){return run('explore_('+JSON.stringify({table:'Ofertas',token,page:1,limit:25,...opts})+')')}
let n=0;function test(name,fn){reset();fn();n++;console.log('OK '+name)}
test('distribuições preservam categorias ausentes e contagens de registros',()=>{const r=run('bootstrap_()');assert.equal(r.overview.institutionCoverage[0].key,null);assert.equal(r.overview.institutionCoverage[0].count,2);assert.equal(r.overview.processTypes.reduce((n,x)=>n+x.count,0),2);assert.equal(r.overview.offerYears[0].count,2)});
test('bootstrap com contagens de registros',()=>assert.equal(run('bootstrap_()').counts.ofertas,2));
test('filtro institucional e mecanismo',()=>assert.equal(query({institution:'IF035',mechanism:'ME002'}).total,1));
test('participante de processo conjunto não recebe ofertas alheias',()=>{assert.equal(query({table:'Processos',institution:'IF035'}).total,2);assert.equal(query({institution:'IF035'}).total,1);assert.equal(query({institution:'IF001'}).rows[0].id_oferta,'OF002');assert.equal(query({institution:'IF035'}).rows[0].sigla_instituicao_atribuida,'IFC')});
test('atribuição ausente ou incompatível permanece não conciliada',()=>{const col=fixture.Ofertas[0].indexOf('id_campus');fixture.Ofertas[1][col]='CA002';fixture.Ofertas[2][col]='';assert.equal(query({attribution:'assigned'}).total,0);const r=query({attribution:'unassigned'});assert.equal(r.total,2);assert.ok(r.rows.every(x=>x.id_instituicao_atribuida===null));assert.equal(query({institution:'IF035'}).total,0)});
test('atribuição não aceita parâmetros arbitrários ou em outras tabelas',()=>{assert.throws(()=>query({attribution:'all'}),/atribuição inválido/);assert.throws(()=>query({table:'Processos',attribution:'assigned'}),/atribuição inválido/);assert.equal(query({attribution:'assigned'}).total,2)});
test('busca sem acentos',()=>assert.equal(query({search:'agropecuaria'}).total,1));
test('ausencia distinta de zero',()=>{const r=query().rows;assert.equal(r[0].quantidade_vagas,'0');assert.equal(r[1].quantidade_vagas,null)});
test('paginacao',()=>{const r=query({page:9,limit:1});assert.equal(r.page,2);assert.equal(r.rows[0].id_oferta,'OF002')});
test('limite de pagina',()=>assert.throws(()=>query({limit:101}),/Paginação inválida/));
test('tabela arbitraria bloqueada',()=>assert.throws(()=>query({table:'Alteracoes'}),/Consulta inválida/));
test('checkpoint isolado invalida referência mesmo sem alterar versão do conteúdo',()=>{fixture.Versoes[1][fixture.Versoes[0].indexOf('id_checkpoint_reversao')]='VS057';assert.throws(()=>query(),/versão da base mudou/)});
test('checkpoint obrigatório e referência histórica não equivalente',()=>{const i=fixture.Versoes[0].indexOf('id_checkpoint_reversao');fixture.Versoes[1][i]='';assert.throws(()=>query(),/Checkpoint/);fixture.Versoes[1][i]='VS056';assert.throws(()=>query({token:token.split('|').slice(0,6).join('|')}),/versão da base mudou/);assert.equal(run('referenceIdentity_('+JSON.stringify(token.split('|').slice(0,6).join('|'))+')'),'LEGACY_WITHOUT_CHECKPOINT')});
test('versao antiga rejeitada',()=>assert.throws(()=>query({token:'old'}),/versão da base mudou/));
test('mudanca durante consulta detectada',()=>{changeOnRead=true;assert.throws(()=>query(),/base mudou durante/)});
test('esquema divergente rejeitado',()=>{fixture.Versoes[1][4]='2.0';assert.throws(()=>query(),/Esquema incompatível/)});
test('reordenacao de colunas e adicao opcional toleradas',()=>{fixture.Ofertas=fixture.Ofertas.map((r,i)=>[...r.slice().reverse(),i===0?'campo_novo':'teste']);assert.equal(query().rows[0].id_oferta,'OF001')});
test('chave duplicada rejeitada',()=>{fixture.Ofertas.push(fixture.Ofertas[1]);assert.throws(()=>query(),/Chave ausente ou duplicada/)});
test('chave do catálogo diferente da identidade contratada rejeitada',()=>{const row=fixture.Catalogo_tabelas.find(r=>r[0]==='Ofertas');row[1]='id_processo';assert.throws(()=>query(),/Chave do catálogo incompatível/)});
test('campo removido rejeitado',()=>{fixture.Ofertas=fixture.Ofertas.map(r=>r.slice(1));assert.throws(()=>query(),/Campo obrigatório/)});
test('campo sem dicionario rejeitado',()=>{fixture.Dicionario=fixture.Dicionario.filter(r=>!(r[0]==='Ofertas'&&r[1]==='curso_original'));assert.throws(()=>query(),/Campo não declarado/)});
test('proveniencia com documentos e evidencias',()=>{const r=run(`processDetail_('PS049','${token}')`);assert.equal(r.documents[0].document.id_documento,'D001');assert.equal(r.evidence[0].localizador,'1.4');assert.equal(r.fieldLinks[0].campo_tecnico,'mecanismo_original')});
test('documento ausente nao inventado',()=>{fixture.Documentos=fixture.Documentos.slice(0,1);const r=run(`processDetail_('PS049','${token}')`);assert.equal(r.documents[0].document,null)});
test('manifesto restrito com escopo para fila isolada',()=>{const m=JSON.parse(fs.readFileSync(path.join(root,'appsscript.json'),'utf8'));assert.deepEqual(m.oauthScopes,['https://www.googleapis.com/auth/spreadsheets','https://www.googleapis.com/auth/script.send_mail']);assert.equal(m.webapp.access,'MYSELF');assert.equal(m.webapp.executeAs,'USER_DEPLOYING')});
const html=fs.readFileSync(path.join(root,'Index.html'),'utf8');new vm.Script(html.match(/<script>([\s\S]*?)<\/script>/)[1]);console.log('OK sintaxe JavaScript da interface');console.log(`${n+1} verificacoes passaram.`);
