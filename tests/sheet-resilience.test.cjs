'use strict';
// Resiliência da leitura da planilha: falha segura (erro claro, nunca dados parciais) ou tratamento correto.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {generate}=require('../tools/perf/synthetic-data.cjs'),{createMock}=require('../tools/perf/mock-sheets.cjs');
const src=['Config','Repository','Services'].map(f=>fs.readFileSync(path.join(__dirname,'../src/'+f+'.gs'),'utf8')).join('\n');
function test(label,fn){fn();console.log('OK '+label);}

const base=generate({scale:0.02,seed:11,anomalyRate:0});
const clone=()=>structuredClone(base.matrices);
function env(matrices,hook){
  const mock=createMock(matrices,base.app.spreadsheetId);let calls=0;
  const Sheets={Spreadsheets:{Values:{batchGet(id,q){calls++;const r=mock.api.Spreadsheets.Values.batchGet(id,q);return hook?hook(r,q,calls):r;}}}};
  const ctx=vm.createContext({console:{info(){}},Sheets});
  vm.runInContext(src,ctx);
  return ctx;
}
const run=(ctx,tables=['Instituicoes','Processos'])=>vm.runInContext('snapshot_('+JSON.stringify(tables)+')',ctx);
const fails=(fn,re)=>assert.throws(fn,e=>re.test(e.message),String(re));
const col=(m,t,f)=>m[t][0].indexOf(f);

test('linha de base sintética lê sem erro',()=>{
  const s=run(env(clone()));
  assert.equal(s.tables.Instituicoes.length,base.matrices.Instituicoes.length-1);
});

test('células vazias, nulas e ausentes viram null sem inventar valor',()=>{
  const m=clone(),c=col(m,'Instituicoes','denominacao'),u=col(m,'Instituicoes','uf');
  m.Instituicoes[1][c]='';m.Instituicoes[2][u]=null;m.Instituicoes[3].length=u;
  const r=run(env(m)).tables.Instituicoes;
  assert.equal(r[0].denominacao,null);assert.equal(r[1].uf,null);assert.equal(r[2].uf,null);
  assert.equal(r[2].id_instituicao,m.Instituicoes[3][0]);
});

test('números como texto e números nativos são preservados como String sem conversão',()=>{
  const m=clone(),c=col(m,'Ofertas','quantidade_vagas');
  m.Ofertas[1][c]='007';m.Ofertas[2][c]=12;m.Ofertas[3][c]='1.234,5';
  const r=run(env(m),['Ofertas']).tables.Ofertas;
  assert.deepEqual([r[0].quantidade_vagas,r[1].quantidade_vagas,r[2].quantidade_vagas],['007','12','1.234,5']);
});

test('linhas finais totalmente vazias são ignoradas; linha final com dados e sem chave falha',()=>{
  let m=clone();const n=m.Instituicoes.length-1;
  m.Instituicoes.push([],['','',''],[null]);
  assert.equal(run(env(m)).tables.Instituicoes.length,n);
  m=clone();m.Instituicoes.push(['','SIG','SC']);
  fails(()=>run(env(m)),/Chave ausente ou duplicada: Instituicoes/);
});

test('colunas reordenadas são resolvidas pelo cabeçalho, não pela posição',()=>{
  const m=clone(),ref=run(env(clone())).tables.Instituicoes;
  const order=m.Instituicoes[0].map((_,i)=>i).reverse();
  m.Instituicoes=m.Instituicoes.map(r=>order.map(i=>r[i]));
  assert.equal(JSON.stringify(run(env(m)).tables.Instituicoes),JSON.stringify(ref));
});

test('aba ausente: erro da API propaga e valores indefinidos resultam em erro claro',()=>{
  const m=clone();delete m.Processos;
  assert.throws(()=>run(env(m)),/inexistente/);
  const ctx=env(clone(),(r,q)=>{r.valueRanges.forEach((v,i)=>{if(q.ranges[i]==="'Processos'")delete v.values;});return r;});
  fails(()=>run(ctx),/Tabela vazia ou ausente: Processos/);
});

test('cabeçalho duplicado e campo obrigatório ausente falham',()=>{
  let m=clone();m.Instituicoes[0][2]=m.Instituicoes[0][1];
  fails(()=>run(env(m)),/Cabeçalho duplicado|Campo obrigatório/);
  m=clone();m.Instituicoes[0][1]='  '+m.Instituicoes[0][0]+' ';m.Instituicoes[0][0]=m.Instituicoes[0][0];
  fails(()=>run(env(m)),/Cabeçalho duplicado|Campo obrigatório/);
  m=clone();m.Processos[0][col(m,'Processos','id_mecanismo')]='x_outro';
  fails(()=>run(env(m)),/Campo obrigatório do aplicativo ausente: Processos/);
});

test('chave duplicada falha sem devolver registros',()=>{
  const m=clone();m.Instituicoes[2][0]=m.Instituicoes[1][0];
  let out;
  fails(()=>{out=run(env(m));},/Chave ausente ou duplicada: Instituicoes/);
  assert.equal(out,undefined);
});

test('resposta incompleta da Sheets API falha em todas as leituras',()=>{
  fails(()=>run(env(clone(),r=>({...r,valueRanges:r.valueRanges.slice(1)}))),/Resposta incompleta da base/);
  fails(()=>run(env(clone(),r=>({spreadsheetId:r.spreadsheetId}))),/Resposta incompleta da base/);
  fails(()=>run(env(clone(),(r,q,n)=>n===2?{...r,valueRanges:r.valueRanges.slice(1)}:r),['Instituicoes']),/Resposta incompleta da base/);
});

test('referência alterada durante a leitura falha em vez de misturar versões',()=>{
  const ctx=env(clone(),(r,q,n)=>{if(n===2){const v=structuredClone(r.valueRanges[0].values);v[1][v[0].indexOf('id_checkpoint_reversao')]='VS999';return {...r,valueRanges:[{values:v}]};}return r;});
  fails(()=>run(ctx),/A base mudou durante a consulta/);
});

test('referência inválida: checkpoint ausente ou esquema incompatível',()=>{
  let m=clone();m.Versoes[1][m.Versoes[0].indexOf('id_checkpoint_reversao')]='';
  fails(()=>run(env(m)),/Checkpoint da referência ausente ou inválido/);
  m=clone();m.Versoes[1][m.Versoes[0].indexOf('versao_esquema')]='1.0-rc9';
  fails(()=>run(env(m)),/Esquema incompatível/);
});

test('contrato divergente (chave do catálogo ou dicionário) falha',()=>{
  let m=clone();m.Catalogo_tabelas.find(r=>r[0]==='Instituicoes')[1]='sigla';
  fails(()=>run(env(m)),/Chave do catálogo incompatível: Instituicoes/);
  m=clone();m.Dicionario=m.Dicionario.filter(r=>!(r[1]==='Instituicoes'&&r[2]==='uf'));
  fails(()=>run(env(m)),/Campo não declarado no dicionário: Instituicoes/);
});

test('recorte (scopedRead_): resposta incompleta, bloco curto e cabeçalho duplicado falham',()=>{
  const id=base.samples.offer,get=ctx=>vm.runInContext('snapshot_(["Cotas_modalidade"],undefined,{name:"Cotas_modalidade",field:"id_oferta",value:"'+id+'"})',ctx);
  assert.ok(get(env(clone())).tables.Cotas_modalidade.length>0);
  fails(()=>get(env(clone(),(r,q,n)=>n===2?{...r,valueRanges:r.valueRanges.slice(1)}:r)),/Resposta incompleta do recorte/);
  fails(()=>get(env(clone(),(r,q,n)=>n===4?{...r,valueRanges:r.valueRanges.map(v=>({...v,values:v.values.slice(1)}))}:r)),/Recorte alterado durante a leitura/);
  const m=clone();m.Cotas_modalidade[0][1]=m.Cotas_modalidade[0][0];
  fails(()=>get(env(m)),/Cabeçalho incompatível no recorte/);
});

test('rotas públicas não devolvem dados parciais quando a leitura falha',()=>{
  const m=clone();m.Ofertas[2][0]=m.Ofertas[1][0];
  const ctx=env(m);let out;
  fails(()=>{out=vm.runInContext('bootstrap_()',ctx);},/Chave ausente ou duplicada: Ofertas/);
  assert.equal(out,undefined);
});
