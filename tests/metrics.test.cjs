'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'../src');
const source=['Config.gs','Repository.gs','Services.gs','Indicadores.gs'].map(f=>fs.readFileSync(path.join(root,f),'utf8')).join('\n');
let fixture,reads,mutate;
const c=vm.createContext({Sheets:{Spreadsheets:{Values:{batchGet(id,q){
  reads++;return {valueRanges:q.ranges.map(range=>{const name=range.slice(1,-1);let rows=fixture[name];assert.ok(rows,name);if(mutate&&reads===2&&name==='Versoes'){rows=rows.map(r=>r.slice());rows[1][rows[0].indexOf('versao_conteudo')]='0.86'}return {values:rows}})}
}}}}});
vm.runInContext(source,c);
const config=JSON.parse(vm.runInContext('JSON.stringify(APP)',c)),keys={Metricas:'id_metrica',Indicadores:'id_indicador',Trajetoria:'id_trajetoria',Documentos:'id_documento'};
const table=(n,rs)=>[config.tables[n].slice(),...rs.map(r=>config.tables[n].map(k=>r[k]??''))];
const token='VS004|0.85|1.0-rc11|HOMOLOGACAO|EM_HOMOLOGACAO|NAO_SUBMETIDA|VS056';
function reset(){reads=0;mutate=false;
 fixture={
 Versoes:table('Versoes',[{id_versao:'VS004',ambiente:'HOMOLOGACAO',papel_registro:'ATUAL',versao_conteudo:'0.85',versao_esquema:'1.0-rc11',id_arquivo:config.spreadsheetId,situacao:'EM_HOMOLOGACAO',situacao_aprovacao:'NAO_SUBMETIDA',id_checkpoint_reversao:'VS056'}]),
 Catalogo_tabelas:table('Catalogo_tabelas',Object.entries(keys).map(([nome_aba,chave_primaria])=>({nome_aba,chave_primaria}))),
 Dicionario:table('Dicionario',Object.keys(keys).flatMap(t=>config.tables[t].map(f=>({tabela:t,cabecalho_atual:f,nome_tecnico:f,tipo_dado:'texto'})))),
 Metricas:table('Metricas',[{id_metrica:'MT003',nome:'Inscrições brutas',unidade:'inscrições',dimensao:'Demanda',operador_analitico:'SOMA_DISJUNTA',limite_inferencia:'Universos disjuntos.'},{id_metrica:'MT045',nome:'Evasão anual',unidade:'proporção',operador_analitico:'EXIBIR_LITERAL'},{id_metrica:'MT046',nome:'Evasão anual',unidade:'proporção',operador_analitico:'EXIBIR_LITERAL'},{id_metrica:'MT026',nome:'Eficiência acadêmica oficial PNP',operador_analitico:'BLOQUEIO_FICHA_OFICIAL'}]),
 Indicadores:table('Indicadores',[{id_indicador:'IN001',id_metrica:'MT003',id_alvo:'OF001',unidade_analise:'Oferta',ano_ingresso:'2027',indicador_original:'Inscrições',valor:'0',unidade_original:'inscrições',id_documento_url_candidato:'D001',status_correspondencia_url:'URL_EXATA_UNICA'},{id_indicador:'IN002',id_metrica:'MT003',id_alvo:'PS001',definicao_universo:'Relatório de São José',valor:null,id_documento_url_candidato:'D999'},{id_indicador:'IN003',id_metrica:'MT999'},{id_indicador:'IN004'}]),
 Trajetoria:table('Trajetoria',[{id_trajetoria:'TR001',id_metrica:'MT045',coorte_original:'2019–2021',ano_periodo_original:'2022',valor:'12,5%',unidade_original:'%',id_documento:'D001'},{id_trajetoria:'TR002',id_metrica:'MT046',valor:'0',id_documento:null}]),
 Documentos:table('Documentos',[{id_documento:'D001',tipo_documental:'Relatório',versao:'Original',acesso_leitura:'Trecho',fonte_url:'https://example.test/doc'}])
 };}
const call=(name,...args)=>JSON.parse(vm.runInContext('JSON.stringify('+name+'('+args.map(x=>JSON.stringify(x)).join(',')+'))',c));
const query=(over={})=>call('metricObservations_',{source:'Indicadores',metricId:'MT003',token,search:'',page:1,limit:25,...over});
let n=0;function test(label,fn){reset();fn();n++;console.log('OK '+label)}
test('catalog counts by source without mixing homonyms and exposes missing keys',()=>{const r=call('metricCatalog_',token);assert.equal(r.metrics.length,4);assert.equal(r.metrics.find(m=>m.id==='MT003').counts.Indicadores,2);assert.equal(r.metrics.find(m=>m.id==='MT003').counts.Trajetoria,0);assert.deepEqual(r.unmapped.Indicadores,{missing:1,unknown:1});assert.equal(r.metrics.filter(m=>m.name==='Evasão anual').length,2);assert.equal(r.metrics.find(m=>m.id==='MT026').operator,'BLOQUEIO_FICHA_OFICIAL')});
test('literal zero and missing preserved; URL candidate does not become evidence',()=>{const r=query();assert.equal(r.registered,2);assert.equal(r.rows[0].record.valor,'0');assert.equal(r.rows[1].record.valor,null);assert.equal(r.rows[0].provenance.relation,'CANDIDATO_URL');assert.equal(r.rows[0].provenance.document.id,'D001');assert.equal(r.rows[1].provenance.id,'D999');assert.equal(r.rows[1].provenance.document,null);assert.equal(r.metric.limite_inferencia,'Universos disjuntos.')});
test('historical source preserves original period and formatted percent',()=>{const r=query({source:'Trajetoria',metricId:'MT045'});assert.equal(r.total,1);assert.equal(r.rows[0].record.valor,'12,5%');assert.equal(r.rows[0].record.coorte_original,'2019–2021');assert.equal(r.rows[0].record.ano_periodo_original,'2022');assert.equal(r.rows[0].provenance.relation,'VINCULO_REGISTRADO');assert.equal(query({source:'Trajetoria',metricId:'MT046'}).rows[0].provenance.relation,'SEM_VINCULO')});
test('source filtering, accent insensitive search and page bound',()=>{const r=query({search:'sao jose'});assert.equal(r.total,1);assert.equal(r.registered,2);assert.equal(query({limit:1,page:9}).rows[0].record.id_indicador,'IN002');assert.equal(query({source:'Trajetoria'}).total,0);assert.throws(()=>query({limit:101}),/inválida/)});
test('arbitrary source, id, token and parameter rejected before reading',()=>{for(const q of [{source:'Alteracoes'},{source:'__proto__'},{metricId:'MT003|MT004'},{search:4},{page:0},{token:''}])assert.throws(()=>query(q),/inválida/);assert.equal(reads,0)});
test('unknown metric and outdated or changing reference blocked',()=>{assert.throws(()=>query({metricId:'MT999'}),/não localizada/);assert.throws(()=>query({token:'old'}),/versão da base mudou/);reads=0;mutate=true;assert.throws(()=>query(),/mudou durante/)});
test('projection checks absent fields and duplicate scientific keys',()=>{const h=fixture.Indicadores[0],i=h.indexOf('valor');h.splice(i,1);assert.throws(()=>query(),/Campo obrigatório/);reset();fixture.Indicadores.push(fixture.Indicadores[1].slice());assert.throws(()=>query(),/Chave ausente ou duplicada/)});
test('catalog never returns raw observations or document fields',()=>{const r=call('metricCatalog_',token),j=JSON.stringify(r);assert.ok(!j.includes('OF001'));assert.ok(!j.includes('D001'));assert.ok(!j.includes('12,5%'));assert.ok(!j.includes('https://'))});
new vm.Script(fs.readFileSync(path.join(root,'Indicadores.html'),'utf8').match(/<script>([\s\S]*?)<\/script>/)[1]);n++;
console.log(n+' verificações de indicadores internos passaram.');
