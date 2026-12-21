'use strict';
// Medição sintética por rota/serviço. NÃO equivale a latência, quota ou limite de 6 minutos
// reais do Google Apps Script e NÃO substitui o H11 (ver docs/ENSAIO_DESEMPENHO_SINTETICO.md).
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {generate}=require('./synthetic-data.cjs'),{createMock}=require('./mock-sheets.cjs');
const ROOT=path.join(__dirname,'../..');
const FILES=['Config','Repository','Services','Pesquisa','Indicadores','Quantitativos','Piloto','Qualidade'];
const GROUPS=['CATALOGO','CADASTRO','DOCUMENTAL','METRICAS','COTAS','DEMANDA'];
const WARNING='AVISO: medição em Node com dados 100% sintéticos e API simulada. NÃO equivale a latência, quota ou ao limite de 6 minutos reais do Google e NÃO substitui o H11.';

function load(mock){
  const ctx=vm.createContext({console:{info(){},log(){}},Sheets:mock.api});
  vm.runInContext(FILES.map(f=>fs.readFileSync(path.join(ROOT,'src',f+'.gs'),'utf8')).join('\n'),ctx);
  return ctx;
}

function routes(s){
  const base={page:1,limit:25};
  return [
    ['bootstrap','bootstrap',(c)=>c.bootstrap_(),false],
    ['consulta','explore Instituicoes',(c,t)=>c.explore_({table:'Instituicoes',token:t,...base})],
    ['consulta','explore Processos',(c,t)=>c.explore_({table:'Processos',token:t,...base})],
    ['consulta','explore Ofertas',(c,t)=>c.explore_({table:'Ofertas',token:t,...base})],
    ['consulta','explore Demanda_historica',(c,t)=>c.explore_({table:'Demanda_historica',token:t,...base})],
    ['consulta','processDetail',(c,t)=>c.processDetail_(s.process,t)],
    ['acompanhamento','researchDashboard processo',(c,t)=>c.researchDashboard_({token:t,kind:'process',...base})],
    ['acompanhamento','researchDashboard oferta',(c,t)=>c.researchDashboard_({token:t,kind:'offer',...base})],
    ['acompanhamento','researchProfile',(c,t)=>c.researchProfile_(s.institutions[0],t)],
    ['acompanhamento','researchComparison',(c,t)=>c.researchComparison_({token:t,a:s.institutions[0],b:s.institutions[1],year:s.year})],
    ['indicadores','metricCatalog',(c,t)=>c.metricCatalog_(t)],
    ['indicadores','metricObservations Indicadores',(c,t)=>c.metricObservations_({source:'Indicadores',metricId:s.metric,token:t,search:'',page:1,limit:10})],
    ['indicadores','metricObservations Trajetoria',(c,t)=>c.metricObservations_({source:'Trajetoria',metricId:s.metric,token:t,search:'',page:1,limit:10})],
    ['quantitativos','quantitativeDetail oferta',(c,t)=>c.quantitativeDetail_({kind:'offer',id:s.offer,token:t,quotaPage:1,demandPage:1})],
    ['quantitativos','quantitativeDetail histórico',(c,t)=>c.quantitativeDetail_({kind:'history',id:s.history,token:t,quotaPage:1,demandPage:1})],
    ...GROUPS.map(g=>['qualidade','qualityAudit '+g,(c,t)=>c.qualityAudit_({group:g,token:t,...base,level:'',code:''})]),
    ['qualidade','qualityRecorded Auditoria_integridade',(c,t)=>c.qualityRecorded_({source:'Auditoria_integridade',token:t,...base,status:'',search:''})],
    ['qualidade','qualityRecorded Validacao',(c,t)=>c.qualityRecorded_({source:'Validacao',token:t,...base,status:'',search:''})]
  ];
}

const median=a=>{const b=[...a].sort((x,y)=>x-y);return b[Math.floor(b.length/2)];};
const cpuMs=u=>(u.user+u.system)/1000;

function runMeasurements({scale=1,seed=20261221,repeat=3,only=null}={}){
  const data=generate({scale,seed}),mock=createMock(data.matrices,data.app.spreadsheetId),ctx=load(mock);
  mock.reset();
  const token=ctx.bootstrap_().token;
  const out=[];
  for(const [service,name,fn] of routes(data.samples)){
    if(only&&!(service.includes(only)||name.toLowerCase().includes(only.toLowerCase())))continue;
    const runs=[];let result,error=null,io=null;
    for(let i=0;i<repeat;i++){
      mock.reset();
      const c0=process.cpuUsage(),w0=process.hrtime.bigint();
      try{result=fn(ctx,token);}catch(e){error=e.message;}
      const wall=Number(process.hrtime.bigint()-w0)/1e6,cpu=cpuMs(process.cpuUsage(c0));
      runs.push({cpu:Math.max(0,cpu-mock.stats.mockMs),wall:Math.max(0,wall-mock.stats.mockMs)});
      if(i===0)io={calls:mock.stats.calls,ranges:mock.stats.ranges,cells:mock.stats.cells,chars:mock.stats.chars,byTable:JSON.parse(JSON.stringify(mock.stats.byTable))};
      if(error)break;
    }
    const top=Object.entries(io.byTable).sort((a,b)=>b[1].cells-a[1].cells)[0];
    out.push({service,route:name,ok:!error,error,...io,topTable:top?top[0]:null,topTableCells:top?top[1].cells:0,
      cpuColdMs:runs[0].cpu,cpuMedianMs:median(runs.map(r=>r.cpu)),wallMedianMs:median(runs.map(r=>r.wall)),
      responseChars:error?0:JSON.stringify(result).length});
  }
  return {warning:WARNING,stats:data.stats,repeat,routes:out};
}

function format(r){
  const f=n=>n.toFixed(1),L=[r.warning,'',`Escala ${r.stats.scale}, semente ${r.stats.seed}: ${r.stats.keys} chaves em ${r.stats.tables} tabelas (repetições: ${r.repeat}).`,''];
  L.push('serviço | rota | batchGet | ranges | células lidas | MB lidos (chars) | tabela dominante | tempo Node ms (mediana) | CPU ms (mediana; resolução grosseira) | resposta KB | ok');
  for(const x of r.routes)L.push([x.service,x.route,x.calls,x.ranges,x.cells,(x.chars/1e6).toFixed(2),x.topTable,f(x.wallMedianMs),f(x.cpuMedianMs),(x.responseChars/1024).toFixed(1),x.ok?'OK':'ERRO: '+x.error].join(' | '));
  const ok=r.routes.filter(x=>x.ok);
  L.push('','Tempo Node = relógio de parede da rota menos o tempo do mock da Sheets API.','Pontos quentes por tempo Node (mediana):');
  for(const x of [...ok].sort((a,b)=>b.wallMedianMs-a.wallMedianMs).slice(0,5))L.push(`  ${x.route}: ${f(x.wallMedianMs)} ms, ${x.cells} células`);
  L.push('Pontos quentes por volume lido (células):');
  for(const x of [...ok].sort((a,b)=>b.cells-a.cells).slice(0,5))L.push(`  ${x.route}: ${x.cells} células em ${x.calls} batchGet, dominante ${x.topTable}`);
  L.push('',r.warning);
  return L.join('\n');
}

if(require.main===module){
  const a=process.argv.slice(2),opt={};
  for(let i=0;i<a.length;i++){
    if(a[i]==='--scale')opt.scale=Number(a[++i]);else if(a[i]==='--seed')opt.seed=Number(a[++i]);else if(a[i]==='--repeat')opt.repeat=Number(a[++i]);else if(a[i]==='--only')opt.only=a[++i];else if(a[i]==='--json')opt.json=true;
    else{console.error('Uso: node tools/perf/measure.cjs [--scale N] [--seed N] [--repeat N] [--only trecho] [--json]');process.exit(2);}
  }
  const r=runMeasurements(opt);
  console.log(opt.json?JSON.stringify(r,null,2):format(r));
  if(r.routes.some(x=>!x.ok))process.exitCode=1;
}
module.exports={runMeasurements,format,WARNING};
