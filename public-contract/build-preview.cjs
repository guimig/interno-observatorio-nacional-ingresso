'use strict';
const fs=require('node:fs'),path=require('node:path'),{validateDemoRelease}=require('./validate.cjs');
const root=path.resolve(__dirname,'..'),files=['index.html','analises.html'].map(p=>path.join(root,'preview/public',p)),data=JSON.parse(fs.readFileSync(path.join(__dirname,'demo-release.json'),'utf8'));
const summary=validateDemoRelease(data),json=JSON.stringify(data).replace(/</g,'\\u003c'),tag='<script type="application/json" id="demoData">'+json+'</script>';
const pattern=/<script type="application\/json" id="demoData">[\s\S]*?<\/script>/g;
const changes=files.map(file=>{const original=fs.readFileSync(file,'utf8');if([...original.matchAll(pattern)].length!==1)throw new Error('Marcador único obrigatório em '+path.basename(file));return {file,original,next:original.replace(pattern,()=>tag)}});
const args=process.argv.slice(2);if(args.length>1||args.length===1&&args[0]!=='--check')throw new Error('Use sem argumentos para regenerar ou --check.');
if(args[0]==='--check'){if(changes.some(r=>r.original!==r.next))throw new Error('Prévia desatualizada: regenere com node public-contract/build-preview.cjs.')}
else for(const r of changes)if(r.original!==r.next)fs.writeFileSync(r.file,r.next);
console.log('Prévia offline coerente: '+data.releaseId+' · '+summary.offers+' ofertas fictícias · nenhuma autorização de publicação.');
