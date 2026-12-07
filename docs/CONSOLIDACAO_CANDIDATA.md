# Consolidação e verificação do pacote

## Portão da candidata 0.11.11-dev / rc11 (07/12/2026)

Os registros e comandos com 0.11.10-dev abaixo são históricos e não autorizam instalação contra rc11. Para a nova versão, aguardar CI integral e integração; obter o SHA completo da execução aprovada da main por canal independente, definir TRUSTED_COMMIT, conferir o checkout, preparar o pacote e executar `node scripts/verify-pilot.cjs dist 0.11.11-dev . "$TRUSTED_COMMIT"`. Exigir GIT_COMMIT_BYTES_MATCH e conferir relatório I14. Sem aprovação ou implantação real nesta etapa.

## Referência aprovada em 02/12/2026

PR #29 integrado à main no commit 6c1085922e6f2ed69ec641ffa30790064bc81f1b. [CI da candidata](https://github.com/guimig/interno-observatorio-nacional-ingresso/actions/runs/46982650467) e [CI posterior ao merge](https://github.com/guimig/interno-observatorio-nacional-ingresso/actions/runs/46991634068) aprovadas.

| Suíte | Verificações |
|---|---:|
| Consulta e contrato interno | 25 |
| Autenticação | 15 |
| Curadoria | 84 |
| Acompanhamento | 11 |
| Indicadores | 9 |
| Ensaio científico | 13 |
| Evidências de homologação | 16 |
| Qualidade | 23 |
| Pacote | 11 |
| Total interno | 207 |

Também passaram 16 verificações do contrato demonstrativo e 8 cenários Chromium (6 internos e 2 da prévia pública sintética). Não representam execução real no Google.

## Atualização I13 — 03/12/2026

PR #31 integrado no commit 5b3fe46ef01b4330978d1a3ffebc00902b19db50. [CI da candidata](https://github.com/guimig/interno-observatorio-nacional-ingresso/actions/runs/47081711601) e [CI da main](https://github.com/guimig/interno-observatorio-nacional-ingresso/actions/runs/47100054706) aprovadas: 214 verificações internas (18 do pacote, demais suítes inalteradas) e 8 cenários Chromium. [Artefato da candidata I13](https://github.com/guimig/interno-observatorio-nacional-ingresso/actions/runs/47081711601/artifacts/15707300807), sem relatório I14. A versão funcional e src permanecem inalterados. As contagens acima são históricas da I11.A.

## Identidade do artefato histórico I11.A

- [Pacote restrito da CI](https://github.com/guimig/interno-observatorio-nacional-ingresso/actions/runs/46982650467/artifacts/15661510068), ID 15661510068, 113928 bytes.
- SHA-256 ZIP informado pelo GitHub: f19343fda2562458cd2871b55a96901991a9ef2567e6acc72b487509c9db9e76.
- Relatório pilot-checksums.json, SHA-256 registrado no checkpoint I12: 14a494e409120d711c338901d72300470e8a5cbdfbdb1bf9bbc80b06ac70f944.
- O checkpoint I12 registra conferência independente de 23/23 arquivos (SHA-256 e Git blob SHA-1 contra src), 14 arquivos GS e 8 scripts HTML com sintaxe verificada, manifesto MYSELF/USER_DEPLOYING, Sheets v4, escopos restritos e ausência de executionApi. Esses registros são históricos, não uma nova execução nesta consolidação documental.

O ZIP tem retenção limitada no Actions. Preservar cópia privada; não publicar ou inserir credenciais. O hash do ZIP regenerado pode diferir conforme o empacotamento; conferir os arquivos, o relatório e a referência confiável.

## Procedimento reproduzível

Em checkout privado aprovado que inclua a ferramenta I13, Node 22 e Git. O SHA completo fixa a fonte funcional aprovada; se src já tiver outra versão, verificar o artefato histórico em vez de reconstruir a partir dela:

```sh
node scripts/prepare-pilot.cjs
node tests/package.test.cjs
node scripts/verify-pilot.cjs dist 0.11.10-dev . 6c1085922e6f2ed69ec641ffa30790064bc81f1b
```

Para artefato baixado, extrair em diretório vazio, usar o verificador com o diretório contendo pilot/ e pilot-checksums.json e comparar o relatório com a origem confiável. Conferir a lista integral de src e comparar cada arquivo com o commit aprovado. O modo de dois argumentos valida os checksums declarados e o manifesto, mas não confirma a origem. A ferramenta I13, obtida de um checkout privado confiável que contenha a implementação atualizada, permite conferir a composição e os bytes contra o commit aprovado, inclusive se o artefato e o relatório tiverem sido adulterados em conjunto.

```sh
node scripts/verify-pilot.cjs /caminho/extraido 0.11.10-dev . 6c1085922e6f2ed69ec641ffa30790064bc81f1b
```

O SHA completo deve ser obtido da referência aprovada por canal independente, nunca do próprio artefato. O Git local precisa conter esse commit; a comparação usa a árvore src commitada, não alterações na cópia de trabalho. Resultado GIT_COMMIT_BYTES_MATCH confirma igualdade de conteúdo e composição; SELF_REPORTED_CHECKSUMS_ONLY indica que a origem não foi conferida. Nenhum modo autentica autoria, aprovação, segurança semântica do código ou execução no Google. Não usar ferramentas ou repositórios não confiáveis. Checksums não são assinatura.

## Portão automático I14

A CI executa o verificador com a referência Git efetivamente em checkout e exige GIT_COMMIT_BYTES_MATCH antes de disponibilizar o artefato de código. Além dos 23 arquivos em pilot/ e de pilot-checksums.json, o ZIP inclui pilot-verification.json com versão, contagem, SHA-256 do relatório, modo de origem e commit, manifesto e indicação de não implantação. O commit é o HEAD efetivamente testado; em pull_request pode ser um merge sintético, não necessariamente o HEAD da branch anunciado pela API. Preferir artefato de execução aprovada da main. Conferir a referência e a execução diretamente no GitHub, comparar o relatório com a origem confiável e repetir a verificação local. Não confiar no ZIP para indicar o próprio commit aprovado. O relatório não é uma assinatura ou atestação independente, nem autorização de instalação externa. Artefatos anteriores a I14 não o contêm. A disponibilidade do pacote depende da aprovação da etapa de servidor; verificar também a conclusão integral da CI antes de usar.

## Portões

Somente código em pilot/ deve ser copiado para projeto Apps Script novo, independente e restrito. Seguir [instalação](INSTALACAO_PILOTO.md), [homologação](HOMOLOGACAO.md) e [evidências](EVIDENCIAS_HOMOLOGACAO.md). H00–H12 ainda pendentes, I11.B depende de tempos reais e I5.B/I5.C de aceite e ensaio em cópia distinta. Sem deploy, escrita científica ou publicação. Histórico I7 preservado no Git e no [roadmap](ROADMAP.md). Reversão da consolidação documental por revert do PR, sem modificar código ou dados.
