# I1 — catálogo e observações metodológicas no Google Apps Script (v0.11.0-dev)

Escopo determinado em 02/12/2026: desenvolvimento do ambiente interno; não avançar na publicação externa ou GitHub Pages. Os contratos científicos e simulações anteriores são referências de engenharia e revisão, não o motor implantado.

## Funcionalidade

A área Indicadores consulta a referência ativa pelo mesmo snapshot_ e sessão do restante do aplicativo. Metricas, Indicadores e Trajetoria foram adicionadas à projeção explícita de leitura (25, 18 e 22 campos, respectivamente). Catalogo_tabelas e Dicionario continuam obrigatórios. O catálogo resolve identidade por id_metrica, exibe dimensão, unidade, operador e contagens de registros em cada uma das duas fontes; informa IDs ausentes ou desconhecidos. Não implica inexistência de dados nas demais tabelas ou cobertura empírica.

A seleção permite examinar definição, universo, regras, políticas QD, compatibilidade, natureza e limites. Os registros são filtrados no servidor por métrica e fonte; busca textual e paginação preservam a referência. O detalhe apresenta valor original, numerador, denominador, unidade e limites, sem converter proporções ou inferir contagens. Em Indicadores, id_documento_url_candidato permanece candidato; em Trajetoria, id_documento é vínculo registrado. Nenhum é automaticamente evidência validada. Ausência e zero literal continuam distintos. Fontes históricas preservam ano/período e coorte originais.

## Segurança e limitações

As duas RPCs exigem autenticação em todos os papéis de leitura, sem aceitar tabela/range arbitrários. Respostas e diálogos são invalidados ao alterar referência ou encerrar sessão; não há cache persistente, escrita, envio de dados ou exportação. Dados da planilha permanecem em formato FORMATTED_VALUE; esta fase não executa operadores numéricos. Leitura das tabelas selecionadas ainda integral no servidor, resposta paginada. Metadados técnicos são lidos da referência atual, não incorporados da fotografia do contrato científico. Sem PNP ou interface pública nova. O campo de unidade incorreto identificado em Ofertas continua pendente de revisão.

## Validação

Node tests/metrics.test.cjs; regressão de autenticação, H00, browser Playwright (desktop, móvel e leitor). A função privada pilotMetricsRead_ deve ser executada no editor depois de H00, retornando somente contagens de catálogo, amostras paginadas das duas fontes e versão final. Não registra valores/IDs empíricos. H00 passa a verificar 22 tabelas, 263 campos projetados e 19 chaves de conteúdo. Nenhuma execução real no Google Apps Script ocorreu. Antes de permitir acesso externo, completar H00–H12 conforme roteiro e confirmar permissões.

## Retomada

I2: ampliar detalhe de oferta com cotas, demanda e proveniência por alvo recortado, sem agregações. I3: consulta histórica de demanda por nível/coorte, sem somar níveis sobrepostos. I4: revisão de fluidez, desempenho e roteiro do piloto; manter a aplicação científica em cópia isolada e aprovação real em etapas próprias. A interface pública permanece congelada.
