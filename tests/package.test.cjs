'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),crypto=require('node:crypto'),{verify}=require('../scripts/verify-pilot.cjs');
const dist=path.join(__dirname,'../dist'),version=JSON.parse(fs.readFileSync(path.join(dist,'pilot-checksums.json'),'utf8')).appVersion;
let n=0;
function test(name,fn){const d=fs.mkdtempSync(path.join(os.tmpdir(),'emi-pilot-'));try{fs.cpSync(dist,d,{recursive:true});fn(d);n++;console.log('OK '+name)}finally{fs.rmSync(d,{recursive:true,force:true})}}
function modify(d,name,fn){const p=path.join(d,'pilot',name),next=fn(fs.readFileSync(p,'utf8'));fs.writeFileSync(p,next);const rp=path.join(d,'pilot-checksums.json'),r=JSON.parse(fs.readFileSync(rp,'utf8')),f=r.files.find(x=>x.file===name),b=Buffer.from(next);f.bytes=b.length;f.sha256=crypto.createHash('sha256').update(b).digest('hex');fs.writeFileSync(rp,JSON.stringify(r))}
test('pacote original',d=>assert.equal(verify(d,version).verifiedFiles,JSON.parse(fs.readFileSync(path.join(d,'pilot-checksums.json'),'utf8')).files.length));
test('versao divergente',d=>assert.throws(()=>verify(d,'9.9.9-dev'),/versao divergente/));
test('arquivo modificado',d=>{fs.appendFileSync(path.join(d,'pilot','Config.gs'),'\n// alterado');assert.throws(()=>verify(d,version),/Integridade divergente/)});
test('arquivo ausente',d=>{fs.unlinkSync(path.join(d,'pilot','Index.html'));assert.throws(()=>verify(d,version),/ausentes ou extras/)});
test('credencial extra',d=>{fs.writeFileSync(path.join(d,'pilot','.clasprc.json'),'{}');assert.throws(()=>verify(d,version),/ausentes ou extras/)});
test('caminho adulterado',d=>{const p=path.join(d,'pilot-checksums.json'),r=JSON.parse(fs.readFileSync(p));r.files[0].file='../Config.gs';fs.writeFileSync(p,JSON.stringify(r));assert.throws(()=>verify(d,version),/Nomes de arquivos/)});
test('manifesto publico mesmo com hashes refeitos',d=>{modify(d,'appsscript.json',s=>JSON.stringify({...JSON.parse(s),webapp:{access:'ANYONE',executeAs:'USER_DEPLOYING'}}));assert.throws(()=>verify(d,version),/Manifesto fora/)});
test('API executavel proibida',d=>{modify(d,'appsscript.json',s=>JSON.stringify({...JSON.parse(s),executionApi:{access:'MYSELF'}}));assert.throws(()=>verify(d,version),/Manifesto fora/)});
test('escopo extra proibido',d=>{modify(d,'appsscript.json',s=>{const m=JSON.parse(s);m.oauthScopes.push('https://www.googleapis.com/auth/drive');return JSON.stringify(m)});assert.throws(()=>verify(d,version),/Manifesto fora/)});
test('symlink com bytes iguais',d=>{const p=path.join(d,'pilot','Config.gs'),original=fs.readFileSync(p),target=path.join(d,'target');fs.writeFileSync(target,original);fs.unlinkSync(p);fs.symlinkSync(target,p);assert.throws(()=>verify(d,version),/Arquivo nao regular/)});
test('codigo de outra versao com hash refeito',d=>{modify(d,'Config.gs',s=>s.replace("version: '"+version+"'","version: '9.9.9-dev'"));assert.throws(()=>verify(d,version),/Versao do codigo divergente/)});
console.log(n+' verificacoes independentes do pacote passaram.');
