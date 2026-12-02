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
  return {id:row.id_versao, content:row.versao_conteudo, schema:row.versao_esquema, environment:row.ambiente, status:row.situacao, approval:row.situacao_aprovacao, app:APP.version};
}
function versionKey_(version) { return [version.id,version.content,version.schema,version.environment,version.status,version.approval].join('|'); }
function snapshot_(requested, expected) {
  const names = [...new Set(['Versoes','Catalogo_tabelas','Dicionario',...requested])];
  const raw = batchRead_(names);
  const version = currentVersion_(raw.Versoes);
  const token = versionKey_(version);
  if (expected && token !== expected) throw new Error('A versão da base mudou. Recarregue a página.');
  const catalog = records_('Catalogo_tabelas',raw.Catalogo_tabelas,APP.tables.Catalogo_tabelas,'nome_aba');
  const dictionary = records_('Dicionario',raw.Dicionario,APP.tables.Dicionario);
  const declared = new Set(dictionary.map(r => r.tabela+'|'+r.cabecalho_atual));
  const tables = Object.create(null);
  requested.forEach(name => {
    const entry = catalog.find(r => r.nome_aba === name);
    if (!entry || !entry.chave_primaria || entry.chave_primaria === '—') throw new Error('Tabela sem chave no catálogo: ' + name);
    const fields = APP.tables[name];
    if (fields.concat(entry.chave_primaria).some(f => !declared.has(name+'|'+f))) throw new Error('Campo não declarado no dicionário: ' + name);
    tables[name] = records_(name,raw[name],fields,entry.chave_primaria);
  });
  const after = currentVersion_(batchRead_(['Versoes']).Versoes);
  if (versionKey_(after) !== token) throw new Error('A base mudou durante a consulta. Tente novamente.');
  return {tables,version,token};
}
