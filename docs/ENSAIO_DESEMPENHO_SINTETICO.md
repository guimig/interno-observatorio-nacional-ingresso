# Ensaio de desempenho com dados sintéticos

> **Este ensaio NÃO equivale a latência, quota ou ao limite de 6 minutos reais do Google Apps Script e NÃO substitui o H11** (`pilotEvidencePerformance_` e `pilotEvidenceQualityPerformance_` no ambiente real, mais os testes manuais). Mede apenas trabalho de CPU do código `src/*.gs` em Node, sobre uma API de planilhas simulada em memória.

## O que é

Ferramentas de desenvolvimento em `tools/perf/` (fora do pacote de 23 arquivos do piloto; não são enviadas ao Apps Script e não alteram o comportamento de produção; nenhum cache foi adicionado):

| Arquivo | Função |
|---|---|
| `synthetic-data.cjs` | Gera, de forma determinística (`--seed`), uma planilha **inteiramente fictícia** na escala aproximada da base: 41.071 chaves em 20 tabelas, esquema 1.0-rc11. Usa a lista de tabelas, campos e chaves de `src/Config.gs`, as projeções de `src/Qualidade.gs` e os metadados (métricas e códigos QD) de `scientific-contract/`. IDs, textos e URLs (`example.invalid`) são inventados; linhas têm células finais vazias aparadas, como a Sheets API real. Inclui ~0,5% de vínculos inexistentes para exercitar os sinais da Qualidade. |
| `mock-sheets.cjs` | Simula `Sheets.Spreadsheets.Values.batchGet` e conta chamadas, ranges, células e caracteres entregues, por tabela. Seu próprio tempo é descontado da medição. |
| `measure.cjs` | Carrega `src/*.gs` num contexto `vm` e mede cada rota/serviço. |

## Como executar

```sh
node tools/perf/measure.cjs                      # escala 1, 3 repetições
node tools/perf/measure.cjs --repeat 5 --json    # saída JSON
node tools/perf/measure.cjs --scale 0.1 --only qualityAudit
```

`tests/perf-tools.test.cjs` (na CI) garante determinismo, a escala de 41.071 chaves e que todas as rotas executam em escala reduzida. Não impõe limites de tempo.

## Rotas medidas

bootstrap; consulta (`explore_` de Instituições, Processos, Ofertas e Demanda histórica; `processDetail_`); acompanhamento (`researchDashboard_` por processo e por oferta, `researchProfile_`, `researchComparison_`); indicadores (`metricCatalog_`, `metricObservations_` de Indicadores e Trajetória); quantitativos (`quantitativeDetail_` de oferta e de histórico); Qualidade (`qualityAudit_` nos seis grupos e `qualityRecorded_` nas duas fontes).

Por rota, o relatório traz: chamadas `batchGet`, ranges, células e caracteres lidos, tabela dominante, tempo em Node (relógio de parede menos o tempo do mock), CPU (`process.cpuUsage`, de resolução grosseira em alguns sistemas) e tamanho da resposta JSON.

## Resultados de referência (escala 1)

Máquina de desenvolvimento, Node 26, mediana de 5 repetições. Os valores variam entre execuções e máquinas; servem para comparar rotas entre si.

| Rota | batchGet | Células lidas | Tempo Node (ms) |
|---|---|---|---|
| bootstrap | 2 | ~141 mil | ~90–110 |
| explore Ofertas | 2 | ~152 mil | ~225–240 |
| processDetail | 2 | ~180 mil | ~125–140 |
| researchDashboard / Profile / Comparison | 6 | ~411 mil | ~270–430 |
| metricCatalog / metricObservations | 2 | 49–78 mil | ~30–75 |
| quantitativeDetail oferta | 8 | ~324 mil | ~140–190 |
| qualityAudit CADASTRO / METRICAS | 2 | 215–296 mil | ~145–210 |
| qualityAudit DOCUMENTAL | 4 | ~304 mil | ~245–300 |
| qualityAudit COTAS / DEMANDA | 4 | 236–294 mil | ~155–185 |
| qualityAudit CATALOGO | 2 | ~3 mil | ~2–3 |
| qualityRecorded (2 fontes) | 3 | ~6 mil | ~6–13 |

## Pontos quentes observados

1. **Acompanhamento (Pesquisa)**: as quatro rotas releem ~411 mil células (6 `batchGet`, 31 ranges) a cada chamada, e a tabela Ofertas domina; são as de maior volume e tempo (≈ 0,3–0,4 s em Node).
2. **Ofertas** é a tabela dominante em quase todas as rotas pesadas (Qualidade, quantitativos, acompanhamento); `explore` de Ofertas faz uma leitura completa mais enriquecimento por Campi/Processos/Instituições.
3. **Qualidade DOCUMENTAL** é o grupo mais lento (27 ranges em 4 `batchGet`); METRICAS e CADASTRO leem ~215–296 mil células cada.
4. **Releitura**: não há cache; cada rota relê a referência (início e fim) e as tabelas necessárias. `processDetail` lê ~180 mil células (Evidencias, Evidencia_alvo) para devolver um único processo.
5. Rotas com Dicionário/Catálogo (≈ 3 mil células) são desprezíveis.

Interpretação: em Node, nenhuma rota passa de ~0,5 s de CPU do aplicativo. No Apps Script o custo real inclui latência e quota da Sheets API, transferência, V8 do Google e concorrência, o que não é simulado aqui. O H11 e a otimização I11.B dependem de tempos reais.

## Limites

- Dados fictícios: distribuição, tamanhos de texto e esparsidade diferem da base real.
- Sem latência de rede, quota, limite de 6 minutos, serialização do `google.script.run`, nem comportamento de navegador.
- Tempo de CPU em Node não é tempo de execução no Apps Script.
- Os resultados não são portão científico nem de aceite.
