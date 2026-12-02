'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm');
const ROOT=path.resolve(__dirname,'..'),SOURCE=path.join(ROOT,'src'),DIST=path.join(ROOT,'dist'),OUT=path.join(DIST,'pilot');
const EXPECTED=['Auth.gs','Config.gs','Curadoria.gs','Curadoria.html','CuradoriaAuditoria.gs','CuradoriaLote.gs','CuradoriaLote.html','CuradoriaPlano.gs','CuradoriaPlano.html','EnsaioCientifico.gs','Index.html','Indicadores.gs','Indicadores.html','Piloto.gs','Pesquisa.gs','Pesquisa.html','Quantitativos.gs','Quantitativos.html','Qualidade.gs','Qualidade.html','Repository.gs','Services.gs','appsscript.json'].sort();
const entries=fs.readdirSync(SOURCE,{withFileTypes:true});
if(entries.some(e=>!e.isFile())||JSON.stringify(entries.map(e=>e.name).sort())!==JSON.stringify(EXPECTED))throw Error('Conteúdo de src mudou: revise a lista explícita de empacotamento.');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const data=Object.fromEntries(EXPECTED.map(n=>[n,fs.readFileSync(path.join(SOURCE,n))]));
const manifest=JSON.parse(data['appsscript.json']);
if(manifest.webapp?.access!=='MYSELF'||manifest.webapp?.executeAs!=='USER_DEPLOYING'||manifest.executionApi||manifest.runtimeVersion!=='V8'||JSON.stringify(manifest.oauthScopes)!==JSON.stringify(['https://www.googleapis.com/auth/spreadsheets','https://www.googleapis.com/auth/script.send_mail']))throw Error('Manifesto incompatível com piloto restrito.');
const code=EXPECTED.filter(n=>n.endsWith('.gs')).map(n=>data[n].toString('utf8')).join('\n');
new vm.Script(code);
for(const n of EXPECTED.filter(n=>n.endsWith('.html'))){
  for(const m of data[n].toString('utf8').matchAll(/<script>([\s\S]*?)<\/script>/g))new vm.Script(m[1]);
}
const appVersion=/version:\s*'([^']+)'/.exec(data['Config.gs'].toString('utf8'))?.[1];
if(!appVersion)throw Error('Versão da aplicação não encontrada.');
if(fs.existsSync(OUT)||fs.existsSync(path.join(DIST,'pilot-checksums.json')))throw Error('Destino existente. Preserve o pacote anterior e remova apenas os artefatos locais gerados antes de repetir.');
fs.mkdirSync(OUT,{recursive:true});
for(const n of EXPECTED)fs.writeFileSync(path.join(OUT,n),data[n],{flag:'wx'});
const report={appVersion,mode:'RESTRICTED_PILOT_SOURCE_ONLY',files:EXPECTED.map(n=>({file:n,bytes:data[n].length,sha256:sha(data[n])})),deployment:'NOT_PERFORMED'};
fs.writeFileSync(path.join(DIST,'pilot-checksums.json'),JSON.stringify(report,null,2)+'\n',{flag:'wx'});
for(const row of report.files)if(sha(fs.readFileSync(path.join(OUT,row.file)))!==row.sha256)throw Error('Divergência no pacote.');
console.log(appVersion+' | '+report.files.length+' arquivos | manifesto MYSELF | nenhuma implantação.');
