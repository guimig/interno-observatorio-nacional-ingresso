// All access goes through a fixed workbook and a fixed allowlist; never accept an ID/range from the browser.
function batchRead_(names) {
  if (names.some(n => !Object.prototype.hasOwnProperty.call(APP.tables,n))) throw new Error('Tabela fora do contrato.');
  const response = Sheets.Spreadsheets.Values.batchGet(APP.spreadsheetId, {
    ranges: names.map(n => "'" + n + "'"), majorDimension: 'ROWS', valueRenderOption: 'FORMATTED_VALUE'
  });
  if (!response.valueRanges || response.valueRanges.length !== names.length) throw new Error('Resposta incompleta da base.');
  return Object.fromEntries(names.map((n,i) => [n, response.valueRanges[i].values || []]));
}
function records_(name, matrix, fields, key) {
  if (!matrix.length) throw new Error('Tabela vazia ou ausente: ' + name);
  const headers = matrix[0].map(v => String(v).trim());
  const named = headers.filter(Boolean);
  if (new Set(named).size !== named.length) throw new Error('Cabeçalho duplicado: ' + name);
  const required = [...new Set(fields.concat(key ? [key] : []))];
  if (required.some(f => !headers.includes(f))) throw new Error('Campo obrigatório do aplicativo ausente: ' + name);
  const index = Object.fromEntries(required.map(f => [f,headers.indexOf(f)]));
  const seen = new Set();
  return matrix.slice(1).filter(row => row.some(v => v !== '' && v !== null && v !== undefined)).map(row => {
    const record = Object.fromEntries(required.map(f => [f, row[index[f]] === '' || row[index[f]] == null ? null : String(row[index[f]])]));
    if (key) {
      const id = record[key];
      if (!id || seen.has(id)) throw new Error('Chave ausente ou duplicada: ' + name);
      seen.add(id);
    }
    return record;
  });
}
function currentVersion_(matrix) {
  const rows = records_('Versoes',matrix,APP.tables.Versoes,'id_versao');
  const current = rows.filter(r => r.ambiente === APP.environment && r.papel_registro === 'ATUAL');
  if (current.length !== 1 || current[0].id_arquivo !== APP.spreadsheetId) throw new Error('Ambiente de homologação não confirmado.');
  const row = current[0];
  if (row.versao_esquema !== APP.schema || !row.versao_conteudo) throw new Error('Esquema incompatível; revisão técnica necessária.');
  if(typeof row.id_checkpoint_reversao!=='string'||!/^VS\d{3,10}$/.test(row.id_checkpoint_reversao))throw new Error('Checkpoint da referência ausente ou inválido.');
  return {id:row.id_versao, content:row.versao_conteudo, schema:row.versao_esquema, environment:row.ambiente, status:row.situacao, approval:row.situacao_aprovacao, checkpoint:row.id_checkpoint_reversao, app:APP.version};
}
function versionKey_(version) {
  const fields=[version.id,version.content,version.schema,version.environment,version.status,version.approval,version.checkpoint];
  if(fields.some(x=>typeof x!=='string'||!x||x.includes('|'))||!/^VS\d{3,10}$/.test(version.checkpoint))throw new Error('Identidade da referência inválida.');
  return fields.join('|');
}
// Historical identities remain immutable. Six components never imply a checkpoint.
function referenceIdentity_(token){
  if(typeof token!=='string'||token.length>300)return 'INVALID';
  const p=token.split('|');
  if(![6,7].includes(p.length)||p.some(x=>!x)||!/^VS\d{3,10}$/.test(p[0]))return 'INVALID';
  return p.length===6?'LEGACY_WITHOUT_CHECKPOINT':/^VS\d{3,10}$/.test(p[6])?'CHECKPOINT_RECORDED':'INVALID';
}
// Quantitative tables are queried by one documented target. The browser cannot
// choose arbitrary spreadsheet ranges or supply A1 notation.
function colA1_(n) {
  let out='';for(let k=n;k>0;k=Math.floor((k-1)/26))out=String.fromCharCode(65+(k-1)%26)+out;return out;
}
function validateScope_(scope) {
  const allowed={Cotas_modalidade:'id_oferta',Demanda_modalidade:'id_alvo'};
  if(!scope||!Object.prototype.hasOwnProperty.call(allowed,scope.name)||scope.field!==allowed[scope.name]||typeof scope.value!=='string'||!(scope.name==='Cotas_modalidade'?/^OF\d+$/:/^(?:OF|DH)\d+$/).test(scope.value))throw new Error('Recorte de leitura inválido.');
}
function scopedRead_(scope) {
  validateScope_(scope);
  const prefix="'"+scope.name+"'!";
  const get=ranges=>{
    const r=Sheets.Spreadsheets.Values.batchGet(APP.spreadsheetId,{ranges,majorDimension:'ROWS',valueRenderOption:'FORMATTED_VALUE'});
    if(!r.valueRanges||r.valueRanges.length!==ranges.length)throw new Error('Resposta incompleta do recorte.');
    return r.valueRanges.map(v=>v.values||[]);
  };
  const headers=get([prefix+'1:1'])[0][0]||[];
  const names=headers.map(v=>String(v).trim()),named=names.filter(Boolean);
  if(!names.includes(scope.field)||new Set(named).size!==named.length)throw new Error('Cabeçalho incompatível no recorte.');
  const col=colA1_(names.indexOf(scope.field)+1),last=colA1_(names.length);
  const index=get([prefix+col+'2:'+col])[0],positions=[];
  index.forEach((r,i)=>{if(String(r[0]??'')===scope.value)positions.push(i+2);});
  if(positions.length>1000)throw new Error('Recorte superior ao limite de leitura; solicite manutenção técnica.');
  const blocks=[];
  for(const pos of positions){const prior=blocks[blocks.length-1];if(prior&&prior[1]+1===pos)prior[1]=pos;else blocks.push([pos,pos]);}
  if(blocks.length>200)throw new Error('Recorte muito fragmentado; solicite manutenção técnica.');
  const matrix=[headers];
  for(let i=0;i<blocks.length;i+=40){
    const part=blocks.slice(i,i+40),ranges=part.map(b=>prefix+'A'+b[0]+':'+last+b[1]);
    const grids=get(ranges);
    grids.forEach((grid,j)=>{
      if(grid.length!==part[j][1]-part[j][0]+1||grid.some(r=>String(r[names.indexOf(scope.field)]??'')!==scope.value))throw new Error('Recorte alterado durante a leitura. Tente novamente.');
      matrix.push(...grid);
    });
  }
  return matrix;
}
function snapshot_(requested, expected, scope) {
  const names = [...new Set(['Versoes','Catalogo_tabelas','Dicionario',...requested])];
  const scopes=scope?(Array.isArray(scope)?scope:[scope]):[];
  scopes.forEach(validateScope_);
  const scopedNames=new Set(scopes.map(x=>x.name));
  if(scopedNames.size!==scopes.length||scopes.some(x=>!requested.includes(x.name)))throw new Error('Recorte fora da consulta ou repetido.');
  const raw=batchRead_(names.filter(n=>!scopedNames.has(n)));
  const version = currentVersion_(raw.Versoes);
  const token = versionKey_(version);
  if (expected && token !== expected) throw new Error('A versão da base mudou. Recarregue a página.');
  const contract = readContract_(raw);
  for(const x of scopes){projectionKey_(contract,x.name);raw[x.name]=scopedRead_(x);}
  const tables = Object.create(null);
  requested.forEach(name => {
    const key = projectionKey_(contract,name);
    tables[name] = records_(name,raw[name],APP.tables[name],key);
  });
  const after = currentVersion_(batchRead_(['Versoes']).Versoes);
  if (versionKey_(after) !== token) throw new Error('A base mudou durante a consulta. Tente novamente.');
  return {tables,version,token};
}

function readContract_(raw) {
  const catalog=records_('Catalogo_tabelas',raw.Catalogo_tabelas,APP.tables.Catalogo_tabelas,'nome_aba');
  const dictionary=records_('Dicionario',raw.Dicionario,APP.tables.Dicionario);
  return {catalog:new Map(catalog.map(r=>[r.nome_aba,r.chave_primaria])),declared:new Set(dictionary.map(r=>r.tabela+'|'+r.cabecalho_atual))};
}
function projectionKey_(contract,name) {
  if(!Object.prototype.hasOwnProperty.call(APP.primaryKeys,name))throw new Error('Tabela fora da projeção científica: '+name);
  const key=APP.primaryKeys[name],fields=APP.tables[name];
  if(contract.catalog.get(name)!==key)throw new Error('Chave do catálogo incompatível: '+name);
  if(fields.concat(key).some(f=>!contract.declared.has(name+'|'+f)))throw new Error('Campo não declarado no dicionário: '+name);
  return key;
}
