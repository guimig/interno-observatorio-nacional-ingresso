'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),src=path.join(root,'src'),out=path.join(root,'dist','ui-preview');
const read=n=>fs.readFileSync(path.join(src,n),'utf8');
const html=read('Index.html').replace('<?!= includeCuradoria_() ?>',read('Curadoria.html')).replace('<?!= includeCuradoriaLote_() ?>',read('CuradoriaLote.html')).replace('<?!= includeCuradoriaPlano_() ?>',read('CuradoriaPlano.html')).replace('<?!= includePesquisa_() ?>',read('Pesquisa.html')).replace('<?!= includeIndicadores_() ?>',read('Indicadores.html')).replace('<?!= includeQuantitativos_() ?>',read('Quantitativos.html')).replace('<?!= includeQualidade_() ?>',read('Qualidade.html'));
const sample=fs.readFileSync(path.join(root,'preview/public/index.html'),'utf8');
assert.ok(!sample.includes('1Y7r1Ctbwo3wAeLEakke6L4p-tT8Z0tM7SDTK2HUeOag'));
assert.ok(!/google\.script|https?:\/\//.test(sample),'public preview must be standalone and offline');
fs.mkdirSync(out,{recursive:true});
async function visible(p,sel){await p.locator(sel).first().waitFor({state:'visible',timeout:10000})}
async function hidden(p,sel){await p.locator(sel).first().waitFor({state:'hidden',timeout:10000})}
async function noOverflow(p){const dims=await p.evaluate(()=>({width:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth}));assert.ok(dims.scroll<=dims.width+2,JSON.stringify(dims))}
function installMock(role){
  window.__calls=[];
  const process={id_processo:'PS001',sigla_if_principal:'IF SIM',ano_ingresso:'2027',edital_original:'SIM 01',tipo_selecao:'Regular',mecanismo_original:'Prova objetiva',nivel_documental:'D4',escopo:'Recorte fictício'};
  const institution={id_instituicao:'IF001',sigla:'IF SIM',uf:'SC',denominacao:'Instituição simulada',evidencia_regular:'Fonte de teste'};
  const offer={id_oferta:'OF001',id_processo:'PS001',sigla_if_original:'IF SIM',campus_original:'Unidade simulada',curso_original:'Informática',ano_ingresso:'2027',turno_original:'Integral',quantidade_vagas:'0',situacao:'Simulação'};
  const schema={Documentos:{label:'Documento',fields:[['id_documento','Documento','text',false,30],['fonte_url','Fonte','url',true,120]]}};
  const diagnostic={institutions:2,processes:3,documents:2,processesWithDocs:2,processesWithEvidence:1,processesWithFields:1,offers:4,unassignedOffers:1,offersWithVacancies:3,offersWithQuotaRows:3,offersWithQuotaValues:2,offersWithDemandRows:1,offersWithDemandValues:1,historicalRows:2};
  const profile={...diagnostic,id:'IF001',sigla:'IF SIM',name:'Instituição simulada',uf:'SC',region:'Sul',coverage:'Fonte simulada',level:'D4',offerCoverage:'Parcial',primary:2,participant:1,campi:2,historical:2,offers:3};
  const ptask={id:'PS001',sigla:'IF SIM',year:'2027',edital:'SIM 01',principal:'IF001',docs:1,evidence:1,signals:['NEXT_ACTION'],action:'Conferir quadro (simulado)'};
  const otask={id:'OF001',process:'PS001',campus:'Unidade simulada',course:'Informática',vacancies:'0',quotaValues:1,quotaRows:2,demandValues:0,demandRows:0,signals:['NO_DEMAND_ROW']};
  const responses={
    apiAuthRequest:()=>({message:'Código solicitado (simulação).'}),
    apiAuthVerify:()=>{const now=Date.now();return {session:'synthetic-session',email:'pesquisador@example.test',role,serverNow:now,expires:now+8*3600000}},
    apiAuthLogout:()=>({ok:true}),
    apiBootstrap:()=>({token:'synthetic',version:{content:'demo',schema:'rc9',app:'0.11.7-dev',checkpoint:'VS056'},counts:{instituicoes:2,processos:3,ofertas:4},filters:{institutions:[{id:'IF001',label:'IF SIM'}],years:['2027'],types:['Regular'],mechanisms:[{id:'ME001',label:'Prova objetiva'}]},overview:{institutionCoverage:[{key:'Fonte de teste',label:'Fonte de teste',count:1},{key:null,label:'Não informado',count:1}],processTypes:[{key:'Regular',label:'Regular',count:3}],offerYears:[{key:'2027',label:'2027',count:4}]}}),
    apiExplore:(s,q)=>({page:1,pages:1,total:q.search==='inexistente'?0:1,levels:['Instituição','Oferta'],limitation:'Não somar níveis sobrepostos.',rows:q.search==='inexistente'?[]:[{Instituicoes:institution,Processos:process,Ofertas:offer,Demanda_historica:{id_demanda_historica:'DH001',sigla_if_original:'IF SIM',ano_ingresso_exato:'2024',coorte_original:'2024.1',ano_relatorio:'2025',nivel:'Oferta',curso_original:'Informática',inscritos:'0'}}[q.table]]}),
    apiQuantitativeDetail:(s,q)=>{
      const provenance={id:'D001',relation:'VINCULO_REGISTRADO',document:{id:'D001',type:'Edital',reading:'Trecho',url:'https://example.test/doc'}};
      const item={record:{id_registro_cota:'OF001|MC001',id_demanda_modalidade:'DM001',id_modalidade:'MC001',quantidade_vagas:'0',vagas_publicadas:'10',candidatos_publicados:'20',candidatos_por_vaga:'2',id_qualidade:'QD01',universo_candidatos:'Inscrições por opção'},modality:{denominacao:'Ampla concorrência',regra_agregacao:'Partição exclusiva'},quality:{situacao:'Confirmado'},provenance,flags:[]};
      return {version:{content:'demo'},token:'synthetic',kind:q.kind,record:q.kind==='offer'?{...offer,quantidade_vagas:'20'}:{id_demanda_historica:'DH001',ano_ingresso_exato:'2024',ano_relatorio:'2025',coorte_original:'2024.1',nivel:'Oferta',inscritos:'0'},context:{recorteId:q.kind==='offer'?'PS001':'H001',recorteLocated:true,institutionId:'IF001',institutionLabel:'IF SIM',source:provenance},quotas:q.kind==='offer'?{total:1,page:1,pages:1,rows:[item]}:null,frame:q.kind==='offer'?{record:{total_edital:'20',total_calculado:'10',diferenca:'10',triagem_aritmetica:'Pendente'},recorteCompatible:true,provenance}:null,demand:{total:1,page:1,pages:1,rows:[item],otherTargetType:1},evidence:[],evidenceTotal:0,limitation:'Não somar horizontal e vertical; valores literais.'}
    },
    apiProcessDetail:()=>({process,documents:[],evidence:[],fieldLinks:[]}),
    apiResearchDashboard:(s,q)=>({version:{content:'demo'},summary:diagnostic,profiles:[profile,{...profile,id:'IF002',sigla:'IF SIM B'}],processSignals:[{id:'NEXT_ACTION',label:'Próxima ação documental registrada',count:1}],offerSignals:[{id:'NO_DEMAND_ROW',label:'Sem linha de demanda',count:1}],kind:q.kind,rows:[q.kind==='process'?ptask:otask],total:1,page:1,pages:1}),
    apiResearchCompare:(s,q)=>({version:{content:'demo'},year:q.year,left:{...profile,institution:{id:q.a,sigla:'IF SIM'},mechanisms:[{label:'Prova objetiva',count:2}],levels:[{label:'D4',count:2}]},right:{...profile,institution:{id:q.b,sigla:'IF SIM B'},mechanisms:[],levels:[]},sharedProcesses:1,unassignedOffers:1,limitation:'Contagens de registros demonstrativos.'}),
    apiResearchProfile:()=>({version:{content:'demo'},profile,distributions:{mechanisms:[{label:'Prova objetiva',count:2}],levels:[{label:'D4',count:2}],offerYears:[{label:'2027',count:3}],campuses:[{label:'Unidade simulada',count:3}]},processPreview:{rows:[ptask],total:1},offerPreview:{rows:[otask],total:1}}),
    apiQualityAudit:(s,q)=>({version:{content:'demo',checkpoint:'VS056'},token:'synthetic',group:q.group,totals:{INCONSISTENCIA:1,CONFERENCIA:1},byCode:[{code:'UNIDADE_DICIONARIO_DIVERGENTE',count:1},{code:'VINCULO_NAO_LOCALIZADO',count:1}],tableStats:[{table:'Ofertas',rows:2,fields:17,compact:false}],notEvaluated:{optionalAbsent:2,unsupportedTarget:0,unsupportedRule:0},page:1,pages:1,total:q.level==='INCONSISTENCIA'?1:2,rows:[{level:'INCONSISTENCIA',code:'VINCULO_NAO_LOCALIZADO',table:'Ofertas',id:'OF001',row:2,field:'id_curso',detail:'Referência fictícia não localizada.'},...(q.level==='INCONSISTENCIA'?[]:[{level:'CONFERENCIA',code:'UNIDADE_DICIONARIO_DIVERGENTE',table:'Ofertas',id:null,row:null,field:'quantidade_vagas',detail:'Unidade esperada: vagas.'}])],limitation:'Sinais de regras examinadas, não validação científica.'}),
    apiMetricCatalog:()=>({version:{content:'demo'},token:'synthetic',metrics:[{id:'MT003',name:'Inscrições brutas',unit:'inscrições',dimension:'Demanda',operator:'SOMA_DISJUNTA',nature:'CONCEITO_CATALOGO',counts:{Indicadores:2,Trajetoria:0}},{id:'MT045',name:'Evasão anual',unit:'proporção',dimension:'Trajetória',operator:'EXIBIR_LITERAL',counts:{Indicadores:0,Trajetoria:1}}],unmapped:{Indicadores:{missing:1,unknown:0},Trajetoria:{missing:0,unknown:0}},limitation:'Contagens de registros, não pessoas.'}),
    apiMetricObservations:(s,q)=>({version:{content:'demo'},token:'synthetic',source:q.source,metric:{id_metrica:q.metricId,definicao_metodologica:'Definição demonstrativa',limite_inferencia:'Não somar universos.'},registered:q.source==='Indicadores'?2:1,total:q.search==='inexistente'?0:1,page:1,pages:1,rows:q.search==='inexistente'?[]:q.source==='Indicadores'?[{record:{id_indicador:'IN001',id_alvo:'OF001',ano_ingresso:'2027',valor:'0',unidade_original:'inscrições',unidade_analise:'Oferta',fonte_url:'https://example.test/doc'},provenance:{id:'D001',relation:'CANDIDATO_URL',document:{id:'D001',type:'Edital',reading:'Trecho',url:'https://example.test/doc'}}}]:[{record:{id_trajetoria:'TR001',coorte_original:'2019–2021',valor:'12,5%',unidade_original:'%'},provenance:{id:null,relation:'SEM_VINCULO',document:null}}],limitation:'Valor literal, não agregado.'}),
    apiAdminUsers:()=>[{email:'pesquisador@example.test',role,active:true}],
    apiCurateInit:(s,entity,scope,reference)=>{
      if(reference){const contextSchema={...schema,Ofertas:{label:'Oferta',fields:[['id_oferta','Oferta','text',false,30],['quantidade_vagas','Vagas','integer',false,20]]},Cotas_modalidade:{label:'Cotas',fields:[['id_oferta','Oferta','text',true,30],['quantidade_vagas','Vagas','integer',false,20]]}};
        return {version:'demo',entity,token:'synthetic',schema:contextSchema,options:{targets:{[entity]:reference.target?[{id:reference.target,label:reference.target}]:[]}},choiceTotals:{target:reference.target?1:0,scope:scope?1:0},choicePageSize:40,scoped:!!scope,needsScope:false,scopes:scope?[{id:scope,label:scope}]:[],scope:scope||null,defaults:scope?{id_oferta:scope}:{},immutable:[],selectedTarget:reference.target}}
      return {version:'demo',entity:'Documentos',token:'synthetic',schema,options:{targets:{Documentos:[{id:'D001',label:'Edital de seleção'},{id:'D002',label:'Retificação'}]}},choiceTotals:{target:55,scope:0},choicePageSize:40,scoped:false,needsScope:false,scopes:[],scope:null,defaults:{},immutable:[]}
    },
    apiCurateChoices:(s,q)=>({token:'synthetic',rows:q.term==='retificacao'?[{id:'D002',label:'Retificação'}]:q.page===2?[{id:'D003',label:'Outro edital'}]:[{id:'D001',label:'Edital de seleção'},{id:'D002',label:'Retificação'}],total:q.term==='retificacao'?1:55,all:55,page:q.page,pages:q.term==='retificacao'?1:2,selected:q.selected?{id:q.selected,label:q.selected}:null}),
    apiCurateLoad:(s,entity)=>({record:entity==='Ofertas'?{id_oferta:'OF001',quantidade_vagas:'20'}:{id_documento:'D001',fonte_url:'https://example.test/'},beforeHash:'synthetic',token:'synthetic'}),
    apiCurateList:()=>({total:0,page:1,pages:1,rows:[]})
  };
  function mockRunner(success,failure){
    return new Proxy({},{
      get(_target,name){
        if(name==='withSuccessHandler')return fn=>mockRunner(fn,failure);
        if(name==='withFailureHandler')return fn=>mockRunner(success,fn);
        return (...args)=>{
          window.__calls.push({name,args});
          queueMicrotask(()=>{
            try{
              if(!responses[name])throw Error('RPC inesperada: '+String(name));
              success(responses[name](...args));
            }catch(e){failure(e)}
          });
        };
      }
    });
  }
  window.google={script:{run:mockRunner(()=>{},()=>{})}};
}
(async()=>{
  const browser=await chromium.launch({headless:true});let count=0;
  try{
    for(const [label,viewport,role] of [['desktop',{width:1440,height:1000},'ADMIN'],['mobile',{width:390,height:844},'RESEARCHER'],['leitor',{width:800,height:900},'READER']]){
      const page=await browser.newPage({viewport});const errors=[];page.on('pageerror',e=>errors.push(e.message));
      await page.route('**/*',r=>r.abort());
      await page.evaluate(installMock,role);
      await page.setContent(html);
      await visible(page,'#login');await noOverflow(page);await page.keyboard.press('Tab');assert.equal(await page.evaluate(()=>document.activeElement.id),'skipLink');await page.keyboard.press('Enter');assert.equal(await page.evaluate(()=>document.activeElement.id),'login');
      if(label==='desktop')await page.screenshot({path:path.join(out,'interno-login.png'),fullPage:true});
      await page.locator('#loginEmail').fill('pesquisador@example.test');await page.locator('#requestCode').click();await visible(page,'#verifyForm');
      await page.locator('#loginCode').fill('12345678');await page.locator('#verifyCode').click();await visible(page,'#overviewCharts .panel');
      await hidden(page,'#loginWrap');await noOverflow(page);
      if(label!=='leitor')await page.screenshot({path:path.join(out,'interno-visao-geral-'+label+'.png'),fullPage:true});
      await page.locator('#themeToggle').click();assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');
      if(label==='desktop')await page.screenshot({path:path.join(out,'interno-tema-escuro.png'),fullPage:true});
      await page.locator('#themeToggle').click();
      await page.locator('#stats .stat-card').nth(2).click();await visible(page,'#results tbody tr');assert.equal(await page.locator('#resultsRegion').getAttribute('aria-busy'),'false');assert.equal(await page.locator('#navExplore').getAttribute('aria-current'),'page');assert.equal(await page.locator('[data-tab=Ofertas]').getAttribute('aria-current'),'page');await noOverflow(page);
      await page.locator('#search').fill('inexistente');await page.locator('#filters button[type=submit]').click();await visible(page,'#emptyResults');
      await page.locator('#clearFilters').click();await visible(page,'#results tbody tr');await hidden(page,'#emptyResults');
      assert.equal(await page.locator('#institutionLabel').textContent(),'Instituição atribuída');await page.locator('#attribution').selectOption('unassigned');await page.locator('#filters button[type=submit]').click();await page.waitForFunction(()=>window.__calls.some(x=>x.name==='apiExplore'&&x.args[1].attribution==='unassigned'));await page.locator('#clearFilters').click();await visible(page,'#results tbody tr');await page.locator('#pageSize').selectOption('50');await page.waitForFunction(()=>window.__calls.some(x=>x.name==='apiExplore'&&x.args[1].limit===50));
      await page.locator('#results tbody button').first().click();await visible(page,'#detail');assert.equal(await page.getByRole('dialog',{name:'Processo e proveniência'}).count(),1);await page.keyboard.press('Escape');await hidden(page,'#detail');await page.waitForFunction(()=>document.getElementById('detailBody').children.length===0);
      await page.getByRole('button',{name:'Ver oferta',exact:true}).click();await visible(page,'#quantBody .quant-frame');assert.match(await page.locator('#quantBody').textContent(),/Vagas por modalidade/);assert.match(await page.locator('#quantBody').textContent(),/tipo de alvo incompatível/);assert.match(await page.locator('#quantBody').textContent(),/Não adicionar ao detalhe vertical/);if(label==='mobile'){for(const region of await page.locator('#quantBody .scroll').all()){const dims=await region.evaluate(e=>({client:e.clientWidth,scroll:e.scrollWidth}));assert.ok(dims.scroll<=dims.client+2,JSON.stringify(dims))}}assert.equal(await page.getByRole('button',{name:'Propor alteração da oferta',exact:true}).count(),role==='READER'?0:1);await noOverflow(page);
      if(label==='desktop')await page.screenshot({path:path.join(out,'interno-detalhe-oferta.png'),fullPage:true});await page.keyboard.press('Escape');await hidden(page,'#quantDetail');
      await page.locator('[data-tab=Demanda_historica]').click();await visible(page,'#results tbody tr');await visible(page,'#historyYear');await hidden(page,'#regularYearLabel');await page.locator('#historyYear').fill('2024');await page.locator('#historyLevel').selectOption('Oferta');await page.locator('#filters button[type=submit]').click();await page.waitForFunction(()=>window.__calls.some(x=>x.name==='apiExplore'&&x.args[1].table==='Demanda_historica'&&x.args[1].year==='2024'&&x.args[1].level==='Oferta'));await visible(page,'#results tbody tr');
      await page.getByRole('button',{name:'Ver demanda',exact:true}).click();await visible(page,'#quantBody .quant-meta');assert.match(await page.locator('#quantBody').textContent(),/Ano do relatório/);assert.match(await page.locator('#quantBody').textContent(),/2025/);assert.equal(await page.locator('#quantBody .quant-frame').count(),0);await noOverflow(page);await page.keyboard.press('Escape');await hidden(page,'#quantDetail');
      await page.locator('#navResearch').click();await visible(page,'#researchInstitutions tbody tr');await noOverflow(page);
      if(label!=='leitor')await page.screenshot({path:path.join(out,'interno-acompanhamento-'+label+'.png'),fullPage:true});
      await page.locator('#compareOpen').click();await visible(page,'#compareDetail');await page.locator('#compareA').selectOption('IF001');await page.locator('#compareB').selectOption('IF001');await page.locator('#compareYear').selectOption('2027');await page.locator('#compareRun').click();assert.match(await page.locator('#compareStatus').textContent(),/diferentes/);await page.locator('#compareB').selectOption('IF002');await page.locator('#compareRun').click();await visible(page,'#compareBody table');assert.match(await page.locator('#compareBody').textContent(),/recortes compartilhados/);await noOverflow(page);if(label==='desktop')await page.screenshot({path:path.join(out,'interno-comparacao.png'),fullPage:true});await page.locator('#compareA').selectOption('IF002');assert.equal(await page.locator('#compareBody table').count(),0);await page.keyboard.press('Escape');await hidden(page,'#compareDetail');await page.locator('#researchInstitutions tbody button').first().click();await visible(page,'#institutionDetailBody .research-stats');await noOverflow(page);
      if(label==='desktop')await page.screenshot({path:path.join(out,'interno-perfil-institucional.png'),fullPage:true});
      await page.getByRole('button',{name:'Conferir ofertas',exact:true}).click();await visible(page,'#researchTasks tbody tr');assert.equal(await page.locator('#researchKind').inputValue(),'offer');assert.equal(await page.locator('#researchInstitution').inputValue(),'IF001');await page.waitForFunction(()=>window.__calls.some(x=>x.name==='apiResearchDashboard'&&x.args[1].kind==='offer'));
      await page.locator('#navQuality').click();await visible(page,'#qualityResults tbody tr');assert.equal(await page.locator('#navQuality').getAttribute('aria-current'),'page');assert.match(await page.locator('#qualityResults').textContent(),/quantidade_vagas/);await page.locator('#qualityScope summary').click();assert.match(await page.locator('#qualityScopeBody').textContent(),/Ausências opcionais/);await page.locator('#qualityGroup').selectOption('CADASTRO');await visible(page,'#qualityResults tbody tr');await page.locator('#qualityLevel').selectOption('INCONSISTENCIA');await page.locator('#qualityForm button[type=submit]').click();await page.waitForFunction(()=>document.querySelectorAll('#qualityResults tbody tr').length===1);await noOverflow(page);
      await page.getByRole('button',{name:'Conferir OF001',exact:true}).click();await visible(page,'#quantBody .quant-meta');await page.keyboard.press('Escape');await hidden(page,'#quantDetail');
      if(label!=='leitor')await page.screenshot({path:path.join(out,'interno-qualidade-'+label+'.png'),fullPage:true});
      await page.locator('#navMetrics').click();await visible(page,'#metricCatalog tbody tr');assert.equal(await page.locator('#navMetrics').getAttribute('aria-current'),'page');await noOverflow(page);
      await page.locator('#metricSearch').fill('inscricoes');assert.equal(await page.locator('#metricCatalog tbody tr').count(),1);await page.locator('#metricCatalog tbody button').click();await visible(page,'#metricRecords tbody tr');assert.equal(await page.locator('#metricRecords tbody tr td').nth(4).textContent(),'0');
      assert.equal(await page.locator('#metricRecords table').getAttribute('role'),'table');assert.equal(await page.locator('#metricRecords tbody td').nth(4).getAttribute('headers'),await page.locator('#metricRecords th').nth(4).getAttribute('id'));
      if(label==='mobile'){
        for(const width of [390,320,740]){
          await page.setViewportSize({width,height:844});
          for(const selector of ['#metricCatalog','#metricRecords']){
            const dims=await page.locator(selector).evaluate(e=>({client:e.clientWidth,scroll:e.scrollWidth,offset:e.scrollLeft}));
            assert.ok(dims.scroll<=dims.client+2&&dims.offset===0,JSON.stringify({width,selector,dims}));
          }
          assert.equal(await page.locator('#metricRecords tbody td').nth(4).locator('.metric-cell-label').evaluate(e=>getComputedStyle(e,'::before').content),'"Valor literal"');
          assert.equal(await page.locator('#metricRecords tbody td').nth(4).locator('.metric-cell-label').getAttribute('aria-hidden'),'true');await noOverflow(page);
        }
        await page.setViewportSize(viewport);
      }else{assert.equal(await page.locator('#metricRecords table').evaluate(e=>getComputedStyle(e).display),'table');}
      await page.locator('#metricMethod summary').click();assert.match(await page.locator('#metricDefinition').textContent(),/Não somar universos/);
      await page.locator('#metricRecords tbody button').click();await visible(page,'#metricDetail');assert.match(await page.locator('#metricDetailBody').textContent(),/não é confirmação documental/);await page.locator('#metricDetail').evaluate(e=>e.scrollTop=e.scrollHeight);const closeBox=await page.locator('#metricDetailClose').boundingBox();assert.ok(closeBox&&closeBox.y>=0&&closeBox.y+closeBox.height<=viewport.height);await page.keyboard.press('Escape');await hidden(page,'#metricDetail');
      await page.locator('#metricRecordSearch').fill('inexistente');await page.locator('#metricObservationForm button[type=submit]').click();await visible(page,'#metricRecords .metric-empty');await page.locator('#metricRecordSearch').fill('');await page.locator('#metricSource').selectOption('Trajetoria');await visible(page,'#metricRecords tbody tr');assert.match(await page.locator('#metricRecords').textContent(),/12,5%/);
      if(label!=='leitor')await page.screenshot({path:path.join(out,'interno-indicadores-'+label+'.png'),fullPage:true});await noOverflow(page);
      if(label==='desktop'){await page.locator('#navAdmin').click();await visible(page,'#adminUsers tbody tr');await hidden(page,'#explorePanel')}
      else await hidden(page,'#navAdmin');
      if(role==='READER')await hidden(page,'#openCurate');
      else {
        await page.locator('#openCurate').click();await visible(page,'#curForm');await visible(page,'#curManualFields');await hidden(page,'#curQueuePanel');await hidden(page,'#curBatchPanel');
        await page.locator('#curReason').fill('Rascunho de teste ainda não enviado.');await visible(page,'#curDraftStatus');
        await page.locator('#curGoBatch').click();await visible(page,'#curBatchPanel');await hidden(page,'#curManualFields');
        await page.locator('#curGoList').click();await visible(page,'#curQueuePanel');await hidden(page,'#curForm');await hidden(page,'#curBatchPanel');
        if(label==='desktop')await page.screenshot({path:path.join(out,'interno-fila-revisao.png'),fullPage:true});
        await page.locator('#curGoForm').click();assert.equal(await page.locator('#curReason').inputValue(),'Rascunho de teste ainda não enviado.');
        await page.locator('#curOperation').selectOption('UPDATE');await visible(page,'#curDiscard');assert.equal(await page.locator('#curOperation').inputValue(),'CREATE');await page.locator('#curDiscardCancel').click();await hidden(page,'#curDiscard');assert.equal(await page.locator('#curReason').inputValue(),'Rascunho de teste ainda não enviado.');
        await page.locator('#curOperation').selectOption('UPDATE');await page.locator('#curDiscardConfirm').click();await visible(page,'#curTargetSearch');await hidden(page,'#curManualFields');await hidden(page,'#curDraftStatus');await page.locator('#curTargetLabel .choice-pager button').last().click();await page.waitForFunction(()=>document.querySelector('#curTarget option[value=D003]'));await page.locator('#curTargetSearch').fill('retificacao');await page.waitForFunction(()=>document.querySelectorAll('#curTarget option').length===2&&document.querySelector('#curTarget option[value=D002]'));assert.equal(await page.locator('#curTarget option').count(),2);assert.equal(await page.locator('#curTarget option').nth(1).getAttribute('value'),'D002');await noOverflow(page);
        if(label==='desktop')await page.screenshot({path:path.join(out,'interno-curadoria.png'),fullPage:true});
        await page.locator('#curOperation').selectOption('CREATE');await visible(page,'#curManualFields');await page.locator('#curReason').fill('Preservar este rascunho até confirmar.');
        async function openOfferContext(){await page.locator('#navExplore').click();await page.locator('[data-tab=Ofertas]').click();await visible(page,'#results tbody tr');await page.getByRole('button',{name:'Ver oferta',exact:true}).click();await visible(page,'#quantBody .quant-frame');await page.getByRole('button',{name:'Propor alteração da oferta',exact:true}).click();await visible(page,'#curDiscard')}
        await openOfferContext();await page.locator('#curDiscardCancel').click();assert.equal(await page.locator('#curReason').inputValue(),'Preservar este rascunho até confirmar.');assert.equal(await page.locator('#curEntity').inputValue(),'Documentos');
        await openOfferContext();await page.locator('#curDiscardConfirm').click();await visible(page,'#curFields [name=quantidade_vagas]');assert.equal(await page.locator('#curEntity').inputValue(),'Ofertas');assert.equal(await page.locator('#curOperation').inputValue(),'UPDATE');assert.equal(await page.locator('#curTarget').inputValue(),'OF001');assert.equal(await page.locator('#curFields [name=quantidade_vagas]').inputValue(),'20');assert.equal(await page.locator('#curReason').inputValue(),'');
        assert.ok(await page.evaluate(()=>window.__calls.some(x=>x.name==='apiCurateInit'&&x.args[1]==='Ofertas'&&x.args[3]?.target==='OF001'&&x.args[3]?.token==='synthetic')));assert.ok(await page.evaluate(()=>!window.__calls.some(x=>x.name==='apiCurateSubmit')));await noOverflow(page);
      }
      await page.locator('#logout').click();await visible(page,'#loginWrap');await hidden(page,'#workspace');assert.equal(await page.locator('#loginEmail').inputValue(),'');assert.equal(await page.evaluate(()=>document.activeElement.id),'loginEmail');assert.equal(await page.locator('[data-tab=Processos]').getAttribute('aria-current'),'page');assert.equal(await page.locator('#stats .stat-card').count(),0);assert.equal(await page.locator('#curTarget option').count(),0);assert.equal(await page.locator('#researchInstitutions tbody tr').count(),0);assert.equal(await page.locator('#metricRecords tbody tr').count(),0);assert.equal(await page.locator('#metricCatalog tbody tr').count(),0);assert.equal(await page.locator('#quantBody').textContent(),'');assert.equal(await page.locator('#qualityResults tbody tr').count(),0);assert.equal(await page.locator('#qualityGroup').inputValue(),'CATALOGO');assert.equal(await page.locator('#historyYear').inputValue(),'');assert.deepEqual(errors,[]);await page.close();console.log('OK interno '+label);count++;
    }
    const expiryPage=await browser.newPage({viewport:{width:800,height:900}});await expiryPage.clock.install();await expiryPage.route('**/*',r=>r.abort());await expiryPage.evaluate(installMock,'RESEARCHER');await expiryPage.setContent(html);
    await expiryPage.locator('#loginEmail').fill('pesquisador@example.test');await expiryPage.locator('#requestCode').click();await visible(expiryPage,'#verifyForm');await expiryPage.locator('#loginCode').fill('12345678');await expiryPage.locator('#verifyCode').click();await visible(expiryPage,'#stats .stat-card');
    await expiryPage.clock.fastForward(8*3600000+1000);await visible(expiryPage,'#loginWrap');await hidden(expiryPage,'#workspace');assert.match(await expiryPage.locator('#authStatus').textContent(),/sessão expirou/);assert.equal(await expiryPage.locator('#stats .stat-card').count(),0);assert.equal(await expiryPage.locator('#loginEmail').inputValue(),'');await expiryPage.close();console.log('OK encerramento visual por expiração');count++;
    for(const [label,viewport] of [['desktop',{width:1440,height:1000}],['mobile',{width:390,height:844}]]){
      const p=await browser.newPage({viewport});const errors=[];p.on('pageerror',e=>errors.push(e.message));await p.route('**/*',r=>r.abort());await p.setContent(sample);
      assert.equal(await p.locator('#nOffers').textContent(),'10');assert.equal(await p.locator('#nProcesses').textContent(),'8');assert.equal(await p.locator('#nInstitutions').textContent(),'5');assert.match(await p.locator('#filterStatus').textContent(),/1 sem instituição atribuída/);await noOverflow(p);
      await p.screenshot({path:path.join(out,'publico-'+label+'.png'),fullPage:true});
      await p.locator('#region').selectOption('Sul');assert.equal(await p.locator('#nOffers').textContent(),'3');assert.equal(await p.locator('#nProcesses').textContent(),'2');
      await p.locator('#search').fill('inexistente');await visible(p,'#empty');assert.equal(await p.locator('#nOffers').textContent(),'0');
      await p.locator('#clear').click();await hidden(p,'#empty');assert.equal(await p.locator('#rows tr').count(),10);
      await p.locator('#rows button').first().click();await visible(p,'#detail');assert.match(await p.locator('#detailBody').textContent(),/SIM-D01/);assert.match(await p.locator('#detailBody').textContent(),/Participante do recorte/);await p.locator('#close').click();await hidden(p,'#detail');assert.deepEqual(errors,[]);await p.close();console.log('OK público '+label);count++;
    }
    fs.copyFileSync(path.join(root,'preview/public/index.html'),path.join(out,'publico-demonstracao.html'));
    console.log(count+' cenários de navegador aprovados (RPC e dados simulados).');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
