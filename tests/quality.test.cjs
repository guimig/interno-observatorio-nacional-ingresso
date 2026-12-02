'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'../src'),source=['Config.gs','Repository.gs','Services.gs','Piloto.gs','Qualidade.gs'].map(f=>fs.readFileSync(path.join(root,f),'utf8')).join('\n');
let fixture,reads,ranges,change;
function col(s){return [...s].reduce((n,c)=>n*26+c.charCodeAt(0)-64,0)-1}
const c=vm.createContext({console:{info(){}},Sheets:{Spreadsheets:{Values:{batchGet(id,q){assert.equal(id,config.spreadsheetId);reads++;ranges.push(...q.ranges);return {valueRanges:q.ranges.map(a=>{const m=/^'([^']+)'(?:!(.+))?$/.exec(a);assert.ok(m,a);const data=fixture[m[1]];assert.ok(data,m[1]);if(!m[2]){if(change&&reads===2&&m[1]==='Versoes'){const copy=structuredClone(data);copy[1][copy[0].indexOf('id_checkpoint_reversao')]='VS057';return {values:copy}}return {values:structuredClone(data)}}if(m[2]==='1:1')return {values:[data[0].slice()]};const x=/^([A-Z]+)2:\1$/.exec(m[2]);assert.ok(x,a);const i=col(x[1]);return {values:data.slice(1).map(row=>[row[i]??''])}})}}}}}});
vm.runInContext(source,c);
const config=JSON.parse(vm.runInContext('JSON.stringify(APP)',c)),quality=JSON.parse(vm.runInContext('JSON.stringify(QUALITY)',c)),token='VS004|0.92|1.0-rc9|HOMOLOGACAO|EM_HOMOLOGACAO|NAO_SUBMETIDA|VS056';
const call=(f,...args)=>JSON.parse(vm.runInContext('JSON.stringify('+f+'('+args.map(x=>JSON.stringify(x)).join(',')+'))',c));
function table(t,rows,fields=config.tables[t]){return [fields.slice(),...rows.map(r=>fields.map(f=>r[f]??''))]}
function set(t,field,value,row=1){fixture[t][row][fixture[t][0].indexOf(field)]=value}
function push(t,record){fixture[t].push(fixture[t][0].map(k=>record[k]??''))}
function reset(){
  reads=0;ranges=[];change=false;fixture=Object.fromEntries(Object.keys(config.tables).map(t=>[t,table(t,[])]));
  const dict=Object.entries(config.primaryKeys).flatMap(([t,key])=>config.tables[t].map(f=>({id_campo:t+'|'+f,tabela:t,cabecalho_atual:f,nome_tecnico:f,tipo_dado:'texto',obrigatoriedade:f===key?'Sim — estrutural':'Não; quando disponível',chave:f===key?'PK':'',tabela_relacionada:'',unidade_medida:''})));
  const fks=new Map(Object.values(quality.fks).flat().map(x=>[x[0]+'|'+x[1],x]));
  for(const x of dict){const rule=fks.get(x.id_campo);if(rule){x.chave='FK';x.tabela_relacionada=rule[2]+'.'+config.primaryKeys[rule[2]];x.obrigatoriedade=['id_instituicao_participante','id_documento_principal','id_oferta_fonte','id_documento_url_candidato','id_documento_pontuacao'].includes(rule[1])||x.id_campo==='Documentos|id_instituicao'||x.id_campo==='Cotas_modalidade|id_documento'?'Não; quando disponível':'Sim — estrutural';}const unit=quality.units.find(r=>r[0]===x.tabela&&r[1]===x.cabecalho_atual);if(unit)x.unidade_medida=unit[2];}
  Object.assign(fixture,{
    Versoes:table('Versoes',[{id_versao:'VS004',ambiente:'HOMOLOGACAO',papel_registro:'ATUAL',versao_conteudo:'0.92',versao_esquema:'1.0-rc9',id_arquivo:config.spreadsheetId,situacao:'EM_HOMOLOGACAO',situacao_aprovacao:'NAO_SUBMETIDA',id_checkpoint_reversao:'VS056'}]),
    Catalogo_tabelas:table('Catalogo_tabelas',Object.entries(config.primaryKeys).map(([nome_aba,chave_primaria])=>({nome_aba,chave_primaria}))),
    Dicionario:table('Dicionario',dict,quality.dictionary),
    Instituicoes:table('Instituicoes',[{id_instituicao:'IF001'},{id_instituicao:'IF002'}]),
    Processos:table('Processos',[{id_processo:'PS001',id_instituicao:'IF001',id_mecanismo:'ME001'}]),
    Ofertas:table('Ofertas',[{id_oferta:'OF001',id_processo:'PS001',id_campus:'CA001',id_curso:'CU001',quantidade_vagas:'0'}]),
    Campi:table('Campi',[{id_campus:'CA001',id_instituicao:'IF001'}]),
    Cursos:table('Cursos',[{id_curso:'CU001'}]),
    Mecanismos:table('Mecanismos',[{id_mecanismo:'ME001'}]),
    Documentos:table('Documentos',[{id_documento:'D001'}]),
    Processo_documento:table('Processo_documento',[{id_vinculo:'PD001',id_processo:'PS001',id_documento:'D001'}]),
    Evidencias:table('Evidencias',[{id_evidencia:'E001',id_processo:'PS001',id_documento:'D001',id_qualidade:'QD01'}]),
    Evidencia_alvo:table('Evidencia_alvo',[{id_vinculo:'EA001',id_evidencia:'E001',tabela_alvo:'Ofertas',id_alvo:'OF001',campo_tecnico:'quantidade_vagas'}]),
    Qualidade_dados:table('Qualidade_dados',[{id_qualidade:'QD01'},{id_qualidade:'QD02'},{id_qualidade:'QD12'}]),
    Modalidades_cotas:table('Modalidades_cotas',[{id_modalidade:'MC001'}]),
    Cotas_modalidade:table('Cotas_modalidade',[{id_registro_cota:'OF001|MC001',id_oferta:'OF001',id_modalidade:'MC001',id_qualidade:'QD01',id_documento:'D001',quantidade_vagas:'0'}]),
    Cotas_oferta:table('Cotas_oferta',[{id_oferta:'OF001',id_processo:'PS001',id_documento:'D001'}]),
    Demanda_modalidade:table('Demanda_modalidade',[{id_demanda_modalidade:'D001|OF001|MC001',id_alvo:'OF001',tipo_alvo:'Ofertas',id_recorte:'PS001',id_instituicao:'IF001',id_modalidade:'MC001',id_documento:'D001',id_qualidade:'QD01',vagas_publicadas:'1.000',candidatos_publicados:'0'}]),
    Metricas:table('Metricas',[{id_metrica:'MT003'}]),
    Indicadores:table('Indicadores',[{id_indicador:'IN001',id_metrica:'MT003',id_alvo:'OF001',valor:'0'}]),
    Trajetoria:table('Trajetoria',[]),Demanda_historica:table('Demanda_historica',[]),Historico:table('Historico',[])
  });
}
const audit=(group,over={})=>call('qualityAudit_',{group,token,page:1,limit:25,level:'',code:'',...over});
const has=(r,code)=>r.rows.some(x=>x.code===code);
const definition=(t,f)=>fixture.Dicionario.findIndex(r=>r[0]===t+'|'+f);
let n=0;function test(name,fn){reset();fn();n++;console.log('OK '+name)}
test('clean fixtures in all groups, no automatic writes or raw evidence returned',()=>{for(const g of Object.keys(quality.groups)){const r=audit(g);assert.equal(r.totals.INCONSISTENCIA,0,g);assert.equal(r.totals.CONFERENCIA,0,g);assert.equal(r.total,0);assert.equal(r.token,token)}assert.ok(!JSON.stringify(audit('CADASTRO')).includes('raw'))});
test('unit mismatch MC001 remains a review signal, not numerical correction',()=>{set('Dicionario','unidade_medida','anos',definition('Ofertas','quantidade_vagas'));const r=audit('CATALOGO');assert.equal(r.total,1);assert.equal(r.totals.INCONSISTENCIA,0);assert.equal(r.rows[0].field,'quantidade_vagas');assert.equal(r.rows[0].code,'UNIDADE_DICIONARIO_DIVERGENTE');assert.match(r.rows[0].detail,/vagas/);assert.equal(audit('CATALOGO',{level:'INCONSISTENCIA'}).total,0)});
test('duplicate dictionary definition and missing field independently reported',()=>{const i=definition('Ofertas','id_curso');fixture.Dicionario.push(fixture.Dicionario[i].slice());fixture.Dicionario.splice(definition('Ofertas','curso_original'),1);const r=audit('CATALOGO');assert.ok(has(r,'DICIONARIO_CAMPO_DUPLICADO'));assert.ok(has(r,'DICIONARIO_CAMPO_AUSENTE'));assert.ok(has(r,'CHAVE_DUPLICADA'))});
test('duplicate and missing IDs are reported with row numbers instead of aborting all audits',()=>{push('Ofertas',{id_oferta:'OF001',id_processo:'PS001',id_curso:'CU001',id_campus:'CA001'});push('Ofertas',{curso_original:'Curso sem ID',id_processo:'PS001',id_curso:'CU001',id_campus:'CA001'});const r=audit('CADASTRO');assert.equal(r.rows.filter(x=>x.code==='CHAVE_DUPLICADA').length,2);assert.ok(r.rows.some(x=>x.code==='CHAVE_AUSENTE'&&x.row===4&&x.id===null))});
test('mandatory vs optional FK, ambiguous destination and changed dictionary rule',()=>{set('Processos','id_instituicao','');let r=audit('CADASTRO');assert.ok(r.rows.some(x=>x.code==='VINCULO_OBRIGATORIO_AUSENTE'&&x.field==='id_instituicao'));assert.ok(!r.rows.some(x=>x.field==='id_instituicao_participante'));set('Processos','id_instituicao','IF001');push('Instituicoes',{id_instituicao:'IF001'});assert.ok(has(audit('CADASTRO'),'VINCULO_AMBIGUO'));set('Dicionario','tabela_relacionada','outra regra',definition('Ofertas','id_curso'));set('Ofertas','id_curso','CU999');r=audit('CADASTRO');assert.ok(has(r,'REGRA_DICIONARIO_NAO_CONFIRMADA'));assert.ok(!r.rows.some(x=>x.code==='VINCULO_NAO_LOCALIZADO'&&x.field==='id_curso'))});
test('joint process attribution accepts participant but not unrelated campus',()=>{set('Campi','id_instituicao','IF002');assert.ok(has(audit('CADASTRO'),'ATRIBUICAO_INSTITUCIONAL_DIVERGENTE'));set('Processos','id_instituicao_participante','IF002');assert.ok(!has(audit('CADASTRO'),'ATRIBUICAO_INSTITUCIONAL_DIVERGENTE'))});
test('evidence target types outside projection counted as not evaluated, not missing',()=>{set('Evidencia_alvo','tabela_alvo','Regras');set('Evidencia_alvo','id_alvo','RG001');const r=audit('DOCUMENTAL');assert.equal(r.notEvaluated.unsupportedTarget,1);assert.equal(r.total,0);set('Evidencia_alvo','tabela_alvo','Ofertas');set('Evidencia_alvo','id_alvo','OF999');assert.ok(has(audit('DOCUMENTAL'),'VINCULO_NAO_LOCALIZADO'));set('Evidencia_alvo','id_alvo','OF001');set('Evidencia_alvo','campo_tecnico','nao_declarado');assert.ok(has(audit('DOCUMENTAL'),'CAMPO_EVIDENCIA_NAO_CONCILIADO'))});
test('metric ID is explicit, unknown target is review not a fabricated identity',()=>{set('Indicadores','id_metrica','MT999');set('Indicadores','id_alvo','OF999');const r=audit('METRICAS');assert.ok(has(r,'VINCULO_NAO_LOCALIZADO'));assert.ok(has(r,'ALVO_INDICADOR_NAO_CONCILIADO'))});
test('zero vs qualified absence, partial column projection and no horizontal double sum',()=>{let r=audit('COTAS');assert.equal(r.total,0);assert.ok(r.tableStats.find(x=>x.table==='Cotas_modalidade').compact);assert.ok(!ranges.includes("'Cotas_modalidade'"));set('Cotas_modalidade','id_qualidade','QD02');r=audit('COTAS');assert.ok(has(r,'AUSENCIA_QUALIFICADA_COM_VALOR'));set('Cotas_modalidade','quantidade_vagas','');assert.ok(!has(audit('COTAS'),'AUSENCIA_QUALIFICADA_COM_VALOR'));set('Cotas_oferta','id_processo','PS999');assert.ok(has(audit('COTAS'),'QUADRO_COTA_RECORTE_DIVERGENTE'))});
test('demand type, recorte, institution, count format and absence flagged without inference',()=>{assert.equal(audit('DEMANDA').total,0);set('Demanda_modalidade','vagas_publicadas','-1');assert.ok(has(audit('DEMANDA'),'CONTAGEM_FORMATO_NAO_CONFIRMADO'));set('Demanda_modalidade','id_instituicao','IF002');assert.ok(has(audit('DEMANDA'),'INSTITUICAO_DEMANDA_DIVERGENTE'));set('Demanda_modalidade','tipo_alvo','Desconhecido');const r=audit('DEMANDA');assert.ok(has(r,'TIPO_ALVO_DEMANDA_NAO_CONFIRMADO'));assert.equal(r.notEvaluated.unsupportedTarget,1);assert.ok(!ranges.includes("'Demanda_modalidade'"));set('Demanda_modalidade','id_qualidade','QD12');assert.ok(has(audit('DEMANDA'),'AUSENCIA_QUALIFICADA_COM_VALOR'))});
test('pagination bounds, counts before filter and non-reproduction of arbitrary private ID',()=>{for(let i=0;i<27;i++)push('Ofertas',{id_oferta:'OF'+(100+i),id_processo:'PS001',id_curso:'CU999',id_campus:'CA001'});push('Ofertas',{id_oferta:'private@example.test',id_processo:'PS001',id_curso:'CU999',id_campus:'CA001'});const r=audit('CADASTRO',{page:5,limit:10,code:'VINCULO_NAO_LOCALIZADO'});assert.equal(r.total,28);assert.equal(r.page,3);assert.equal(r.rows.length,8);assert.ok(!JSON.stringify(r).includes('private@example.test'));assert.equal(r.totals.INCONSISTENCIA,28)});
test('unknown group, bad limit and obsolete checkpoint fail closed',()=>{assert.throws(()=>audit('__proto__'),/inválida/);assert.throws(()=>audit('CADASTRO',{limit:100}),/inválida/);assert.equal(reads,0);assert.throws(()=>audit('COTAS',{token:token.replace('VS056','VS055')}),/versão da base mudou/);assert.ok(!ranges.includes("'Cotas_modalidade'!1:1"));reads=0;change=true;assert.throws(()=>audit('CADASTRO'),/mudou durante/)});
function storedControls(){
  const specs=JSON.parse(vm.runInContext('JSON.stringify(QUALITY_RECORDED)',c));
  const examples={
    Auditoria_integridade:[{id_controle:'AI001',tipo_controle:'PK',tabela_origem:'Ofertas',campo_origem:'id_oferta',criterio:'Chave única',registros_examinados:'50',inconsistentes:'0',status_snapshot:'OK',referencia_snapshot:'2026-12-01 | conteúdo 0.40'},{id_controle:'AI002',tipo_controle:'FK',tabela_origem:'Ofertas',campo_origem:'id_campus',criterio:'Vínculo cadastral',status_snapshot:'REVISAR',referencia_snapshot:'2026-12-01 | E9'}],
    Validacao:[{id_controle:'VL001',grupo:'Estrutura',tabela:'Ofertas',teste:'Contagem de registros',resultado_atual:'0',unidade:'registros',status:'OK'},{id_controle:'VL002',grupo:'Documental',tabela:'Processos',teste:'Conferência',status:'PENDENTE'}]
  };
  for(const [t,s] of Object.entries(specs)){
    push('Catalogo_tabelas',{nome_aba:t,chave_primaria:'id_controle'});
    for(const f of s.fields)push('Dicionario',{id_campo:t+'|'+f,tabela:t,cabecalho_atual:f,nome_tecnico:f});
    fixture[t]=table(t,examples[t],s.fields.concat(t==='Auditoria_integridade'?['exemplos']:[]));
  }
  set('Auditoria_integridade','exemplos','PRIVATE-ROW-NOT-PROJECTED');
}
const recorded=(source,over={})=>call('qualityRecorded_',{source,token,page:1,limit:25,status:'',search:'',...over});
test('stored audit preserves its historical snapshot, literal counts, and separate mode',()=>{storedControls();const r=recorded('Auditoria_integridade');assert.equal(r.mode,'CONTROLES_REGISTRADOS_NAO_REEXECUTADOS');assert.equal(r.version.content,'0.92');assert.equal(r.rows[0].referencia_snapshot,'2026-12-01 | conteúdo 0.40');assert.equal(r.rows[0].inconsistentes,'0');assert.equal(r.registered,2);assert.match(r.limitation,/Não são medições/);assert.ok(!JSON.stringify(r).includes('PRIVATE-ROW'));assert.deepEqual(r.statuses.map(x=>x.count),[1,1])});
test('stored validation preserves zero and does not infer snapshot',()=>{storedControls();const r=recorded('Validacao');assert.equal(r.rows[0].resultado_atual,'0');assert.equal(r.rows[1].resultado_atual,null);assert.ok(!Object.hasOwn(r.rows[0],'referencia_snapshot'));assert.match(r.limitation,/não possui referência de snapshot/);assert.equal(recorded('Validacao',{status:'PENDENTE'}).total,1);assert.equal(recorded('Validacao',{search:'conferencia'}).total,1);assert.equal(recorded('Auditoria_integridade',{search:'conteudo 0.40'}).total,1)});
test('stored control identity and dictionary ambiguities fail closed',()=>{storedControls();fixture.Validacao.push(fixture.Validacao[1].slice());assert.throws(()=>recorded('Validacao'),/identidade ausente ou duplicada/);fixture.Validacao.pop();fixture.Dicionario.splice(definition('Validacao','status'),1);assert.throws(()=>recorded('Validacao'),/dicionário/);assert.throws(()=>recorded('Ofertas'),/inválida/)});
test('stored controls reject obsolete checkpoint before fetching records',()=>{storedControls();assert.throws(()=>recorded('Auditoria_integridade',{token:token.replace('VS056','VS055')}),/versão da base mudou/);assert.ok(!ranges.includes("'Auditoria_integridade'"));assert.throws(()=>recorded('Validacao',{limit:100}),/inválida/)});
new vm.Script(fs.readFileSync(path.join(root,'Qualidade.html'),'utf8').match(/<script>([\s\S]*?)<\/script>/)[1]);
console.log(n+' verificações de auditoria de qualidade passaram (dados fictícios).');
