'use strict';
// Offline artifact integrity check. Does not attest publisher identity or grant deployment.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm');
const {execFileSync}=require('node:child_process');
const check=(ok,msg)=>{if(!ok)throw Error(msg)};
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const restrictedScopes=['https://www.googleapis.com/auth/spreadsheets','https://www.googleapis.com/auth/script.send_mail'];
function regular(p){const s=fs.lstatSync(p);check(s.isFile()&&!s.isSymbolicLink(),'Arquivo nao regular: '+path.basename(p));return s;}
// Read the committed source tree, never the mutable worktree or a reference supplied by the package.
function trustedSource_(repository,commit){
  check(typeof commit==='string'&&/^[a-f0-9]{40}$/.test(commit),'Informe o SHA completo do commit confiavel.');
  check(typeof repository==='string'&&repository.trim().length>0,'Informe o repositorio local confiavel.');
  const cwd=path.resolve(repository);
  const env={...process.env,GIT_NO_REPLACE_OBJECTS:'1',GIT_TERMINAL_PROMPT:'0'};
  // Do not allow inherited Git overrides to redirect the selected repository/index/object store.
  for(const key of Object.keys(env))if(/^GIT_/.test(key)&&!['GIT_NO_REPLACE_OBJECTS','GIT_TERMINAL_PROMPT'].includes(key))delete env[key];
  const git=args=>execFileSync('git',['--no-replace-objects','-C',cwd,...args],{env,stdio:['ignore','pipe','ignore'],maxBuffer:16*1024*1024,timeout:15000});
  try{
    check(git(['cat-file','-t',commit]).toString().trim()==='commit','Referencia Git nao e commit.');
    const entries=git(['ls-tree','-z',commit+':src']).toString('utf8').split('\0').filter(Boolean);
    check(entries.length>0&&entries.length<=100,'Arvore src invalida.');
    const source=new Map();
    for(const entry of entries){
      const m=/^100(?:644|755) blob ([a-f0-9]{40})\t([A-Za-z][A-Za-z0-9_]*\.(?:gs|html)|appsscript\.json)$/.exec(entry);
      check(m&&!source.has(m[2]),'Entrada inesperada na arvore src confiavel.');
      const bytes=git(['cat-file','blob',m[1]]);
      check(bytes.length>0,'Arquivo vazio na arvore src confiavel.');
      source.set(m[2],{bytes:bytes.length,sha256:sha(bytes)});
    }
    return source;
  }catch(_){throw Error('Nao foi possivel validar a arvore src do commit confiavel.');}
}
function verify(dir,expectedVersion,origin=null){
  check(typeof expectedVersion==='string'&&/^\d+\.\d+\.\d+-dev$/.test(expectedVersion),'Informe a versao candidata exata (x.y.z-dev).');
  const base=path.resolve(dir),pilot=path.join(base,'pilot'),reportPath=path.join(base,'pilot-checksums.json');
  check(fs.lstatSync(base).isDirectory()&&fs.lstatSync(pilot).isDirectory(),'Diretorio do pacote invalido.');
  regular(reportPath);const report=JSON.parse(fs.readFileSync(reportPath,'utf8'));
  check(report&&report.mode==='RESTRICTED_PILOT_SOURCE_ONLY'&&report.deployment==='NOT_PERFORMED'&&report.appVersion===expectedVersion&&Array.isArray(report.files)&&report.files.length>0&&report.files.length<=100,'Metadados do pacote invalidos ou versao divergente.');
  check(report.files.every(r=>r&&typeof r==='object'&&!Array.isArray(r)),'Registro de integridade invalido.');
  const names=report.files.map(r=>r.file);
  check(names.every(n=>typeof n==='string'&&/^[A-Za-z][A-Za-z0-9_]*\.(?:gs|html)$|^appsscript\.json$/.test(n))&&new Set(names).size===names.length,'Nomes de arquivos invalidos ou duplicados.');
  check(names.includes('appsscript.json')&&names.includes('Config.gs')&&names.includes('Index.html'),'Arquivos essenciais ausentes.');
  check(same(fs.readdirSync(pilot).sort(),names.slice().sort()),'Arquivos ausentes ou extras no diretorio pilot.');
  const trusted=origin===null?null:trustedSource_(origin.repository,origin.commit);
  if(trusted)check(same(names.slice().sort(),[...trusted.keys()].sort()),'Composicao divergente da arvore src confiavel.');
  const contents={};
  for(const item of report.files){
    check(Number.isSafeInteger(item.bytes)&&item.bytes>0&&typeof item.sha256==='string'&&/^[a-f0-9]{64}$/.test(item.sha256),'Registro de integridade invalido.');
    const target=path.join(pilot,item.file),stat=regular(target),data=fs.readFileSync(target);
    check(stat.size===item.bytes&&data.length===item.bytes&&sha(data)===item.sha256,'Integridade divergente: '+item.file);if(trusted){const expected=trusted.get(item.file);check(expected.bytes===data.length&&expected.sha256===item.sha256,'Conteudo divergente do commit confiavel: '+item.file);}contents[item.file]=data.toString('utf8');
  }
  const m=JSON.parse(contents['appsscript.json']);
  check(m.webapp?.access==='MYSELF'&&m.webapp?.executeAs==='USER_DEPLOYING'&&!Object.hasOwn(m,'executionApi')&&m.runtimeVersion==='V8'&&same(m.oauthScopes,restrictedScopes),'Manifesto fora do perfil restrito.');
  check(same(m.dependencies?.enabledAdvancedServices,[{userSymbol:'Sheets',serviceId:'sheets',version:'v4'}]),'Servico avancado Sheets v4 divergente.');
  check(/version:\s*'([^']+)'/.exec(contents['Config.gs'])?.[1]===expectedVersion,'Versao do codigo divergente.');
  new vm.Script(names.filter(n=>n.endsWith('.gs')).sort().map(n=>contents[n]).join('\n'));
  for(const name of names.filter(n=>n.endsWith('.html')))for(const match of contents[name].matchAll(/<script>([\s\S]*?)<\/script>/g))new vm.Script(match[1]);
  return {appVersion:expectedVersion,verifiedFiles:names.length,checksumReportSha256:sha(fs.readFileSync(reportPath)),manifest:'MYSELF/USER_DEPLOYING',deployment:'NOT_PERFORMED',origin:trusted?{mode:'GIT_COMMIT_BYTES_MATCH',commit:origin.commit}:{mode:'SELF_REPORTED_CHECKSUMS_ONLY',commit:null},limitation:trusted?'Correspondencia com o commit indicado pelo operador; nao autentica autoria ou aprovacao do commit. Sem execucao Google ou autorizacao.':'Checksums nao sao assinatura; origem Git nao verificada. Sem execucao Google ou autorizacao.'};
}
if(require.main===module){try{check([4,6].includes(process.argv.length),'Uso: node scripts/verify-pilot.cjs DIRETORIO_EXTRAIDO VERSAO [REPOSITORIO_CONFIAVEL SHA_COMPLETO]');const origin=process.argv.length===6?{repository:process.argv[4],commit:process.argv[5]}:null;console.log(JSON.stringify(verify(process.argv[2],process.argv[3],origin),null,2))}catch(e){console.error('Pacote bloqueado: '+e.message);process.exitCode=1}}
module.exports={verify};
