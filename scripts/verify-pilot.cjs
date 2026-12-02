'use strict';
// Offline artifact integrity check. Does not attest publisher identity or grant deployment.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm');
const check=(ok,msg)=>{if(!ok)throw Error(msg)};
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const restrictedScopes=['https://www.googleapis.com/auth/spreadsheets','https://www.googleapis.com/auth/script.send_mail'];
function regular(p){const s=fs.lstatSync(p);check(s.isFile()&&!s.isSymbolicLink(),'Arquivo nao regular: '+path.basename(p));return s;}
function verify(dir,expectedVersion){
  check(typeof expectedVersion==='string'&&/^\d+\.\d+\.\d+-dev$/.test(expectedVersion),'Informe a versao candidata exata (x.y.z-dev).');
  const base=path.resolve(dir),pilot=path.join(base,'pilot'),reportPath=path.join(base,'pilot-checksums.json');
  check(fs.lstatSync(base).isDirectory()&&fs.lstatSync(pilot).isDirectory(),'Diretorio do pacote invalido.');
  regular(reportPath);const report=JSON.parse(fs.readFileSync(reportPath,'utf8'));
  check(report&&report.mode==='RESTRICTED_PILOT_SOURCE_ONLY'&&report.deployment==='NOT_PERFORMED'&&report.appVersion===expectedVersion&&Array.isArray(report.files)&&report.files.length>0&&report.files.length<=100,'Metadados do pacote invalidos ou versao divergente.');
  const names=report.files.map(r=>r.file);
  check(names.every(n=>typeof n==='string'&&/^[A-Za-z][A-Za-z0-9_]*\.(?:gs|html)$|^appsscript\.json$/.test(n))&&new Set(names).size===names.length,'Nomes de arquivos invalidos ou duplicados.');
  check(names.includes('appsscript.json')&&names.includes('Config.gs')&&names.includes('Index.html'),'Arquivos essenciais ausentes.');
  check(same(fs.readdirSync(pilot).sort(),names.slice().sort()),'Arquivos ausentes ou extras no diretorio pilot.');
  const contents={};
  for(const item of report.files){
    check(Number.isSafeInteger(item.bytes)&&item.bytes>0&&typeof item.sha256==='string'&&/^[a-f0-9]{64}$/.test(item.sha256),'Registro de integridade invalido.');
    const target=path.join(pilot,item.file),stat=regular(target),data=fs.readFileSync(target);
    check(stat.size===item.bytes&&data.length===item.bytes&&sha(data)===item.sha256,'Integridade divergente: '+item.file);contents[item.file]=data.toString('utf8');
  }
  const m=JSON.parse(contents['appsscript.json']);
  check(m.webapp?.access==='MYSELF'&&m.webapp?.executeAs==='USER_DEPLOYING'&&!Object.hasOwn(m,'executionApi')&&m.runtimeVersion==='V8'&&same(m.oauthScopes,restrictedScopes),'Manifesto fora do perfil restrito.');
  check(same(m.dependencies?.enabledAdvancedServices,[{userSymbol:'Sheets',serviceId:'sheets',version:'v4'}]),'Servico avancado Sheets v4 divergente.');
  check(/version:\s*'([^']+)'/.exec(contents['Config.gs'])?.[1]===expectedVersion,'Versao do codigo divergente.');
  new vm.Script(names.filter(n=>n.endsWith('.gs')).sort().map(n=>contents[n]).join('\n'));
  for(const name of names.filter(n=>n.endsWith('.html')))for(const match of contents[name].matchAll(/<script>([\s\S]*?)<\/script>/g))new vm.Script(match[1]);
  return {appVersion:expectedVersion,verifiedFiles:names.length,checksumReportSha256:sha(fs.readFileSync(reportPath)),manifest:'MYSELF/USER_DEPLOYING',deployment:'NOT_PERFORMED',limitation:'Checksums are not a signature; compare the report against the trusted private repository/CI artifact. No Google execution or release approval.'};
}
if(require.main===module){try{check(process.argv.length===4,'Uso: node scripts/verify-pilot.cjs DIRETORIO_EXTRAIDO VERSAO');console.log(JSON.stringify(verify(process.argv[2],process.argv[3]),null,2))}catch(e){console.error('Pacote bloqueado: '+e.message);process.exitCode=1}}
module.exports={verify};
