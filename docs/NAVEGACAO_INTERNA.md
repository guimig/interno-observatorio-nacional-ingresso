# I4 — navegação contextual entre consulta e curadoria (v0.11.2-dev)

Em 02/12/2026, a prioridade continua sendo exclusivamente a aplicação interna Google Apps Script. Não há avanço em GitHub Pages, publicação científica ou implantação.

## Fluxo

- Acompanhamento: abrir uma oferta diretamente do sinal de revisão; no perfil institucional, consultar demanda histórica com instituição já selecionada.
- Detalhe de processo/oferta: propor alteração do registro consultado.
- Detalhe quantitativo: incluir modalidade de cota no recorte; incluir demanda por modalidade quando contexto conciliado; propor alteração de uma linha existente. Linhas de demanda com vínculo incompatível não oferecem esse atalho.
- A ação abre a composição individual na curadoria, não envia proposta, não grava a fonte e não aprova revisão. Somente ADMIN, RESEARCHER e REVIEWER têm acesso aos atalhos.

A transição preserva rascunhos em memória até confirmação explícita de descarte, inclusive importação em lote. Cancelar mantém a composição original. Um envio em andamento impede a troca. Contexto selecionado usa a mesma referência de versão: apiCurateInit recebe token e ID do alvo opcional e confirma existência, recorte, tipo e, em demanda, chaves imutáveis. O alvo validado é incluído na página inicial de opções mesmo fora das primeiras 40. apiCurateLoad revalida a referência e entrega o fingerprint para proposta. A fila isolada e revisão independente continuam obrigatórias. Não há atalho para aplicação de dados.

## Verificação direta do contrato

Em 02/12/2026, na versão científica 0.91 (VS004, VS055, esquema 1.0-rc9, EM_HOMOLOGACAO/NAO_SUBMETIDA), confirmou-se:
- 23 abas previstas presentes;
- 20 chaves de conteúdo coincidentes no Catalogo_tabelas;
- 283 campos de conteúdo declarados no Dicionario (297 campos configurados incluindo 14 campos de governança);
- cabeçalhos físicos de Metricas (25), Indicadores (18), Trajetoria (22), Demanda_historica (39), Cotas_oferta (10) conferidos, sem ausência/duplicidade;
- referência de versão igual antes/depois da leitura.

Isso verifica metadados da planilha via conector, não execução do Apps Script, integralidade de chaves/linhas ou validade científica. Sem alteração da base. H00 integral ainda deve ser executado no editor.

## Testes e próximos passos

Testes de regressão de servidor e Chromium, incluindo leitor sem ações de edição, alvo além da primeira página, referência obsoleta, escopo incompatível, rascunho preservado ao cancelar e carregamento correto ao confirmar. Aguardar resultados antes de integrar. I5: revisar experiência com pesquisadores e preparação do piloto restrito (H00, pilotReadSmoke_, pilotMetricsRead_, pilotQuantitativeRead_, H11); preparar protocolo/ensaio de aplicação científica em cópia distinta, sem promover a referência. Sem auto-deploy ou mudança de compartilhamento. Reversão por revert do PR.
