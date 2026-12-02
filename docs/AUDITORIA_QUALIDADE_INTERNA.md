# I10.A — auditoria interna de qualidade (0.11.7-dev)

Depende de I9, PR #26. Objetivo: localizar sinais de integridade e condições para conferência, sem escrever a fonte, aplicar propostas, inferir completude ou classificar instituições. Consulta autenticada, acessível aos papéis de leitura; nenhuma operação pública. Resultados por referência com checkpoint, tipo, regra, tabela, ID (quando formato permitido), posição de linha e campo. Paginação 10/25/50, resumo e escopo. Atalhos para detalhes existentes de processos, ofertas e demanda histórica, sem submissão automática.

## Grupos e regras

| Grupo | Verificação |
|---|---|
| CATALOGO | Chaves declaradas, definição única dos campos projetados, IDs de metadados e três regras explícitas de unidade (vagas/anos) |
| CADASTRO | Chaves, vínculos simples confirmados pelo dicionário, atribuição campus/processo incluindo participante |
| DOCUMENTAL | Chaves, documentos/evidências, vínculo polimórfico Processos/Ofertas e campo declarado |
| METRICAS | Chaves, identidade de métricas, alvos Ofertas/Processos, vínculos históricos e documentos candidatos |
| COTAS | Chaves, referências, contagem inteira, QD de ausência, quadro auxiliar associado ao processo da oferta |
| DEMANDA | Chaves, referências, tipos de alvo, recorte, instituição, contagens e QD de ausência |

A regra de vínculo simples só é executada quando o dicionário vigente declara relação FK para a tabela/chave esperada. Vínculo obrigatório explícito (Sim/Sim — estrutural) vazio é sinal; opcional vazio é contabilizado separadamente, sem erro. Vínculo candidato não vira fonte validada. Alvos de evidência fora da projeção (incluindo Regras) não são avaliados. QD02/03/04/05/12 exigem vazio conforme política de qualidade observada na base 0.92; zero é valor. Formato numérico não confirmado gera conferência, não conversão. Nenhuma soma ou recomputação. Auditoria de estrutura aceita linhas sem chave ou duplicadas para reportá-las em vez de falhar imediatamente; cabeçalho incompatível bloqueia a consulta. Não certifica integridade global, nem todos os 44 conjuntos.

As tabelas verticais usam colunas selecionadas, máximo de 40 mil posições por conjunto; limite após leitura, não garantia de quota. As demais leituras incluem campos originais da tabela, mas retornam apenas sinais; células fora da projeção não são analisadas semanticamente. Linhas vazias nas colunas verticais examinadas não podem ser diagnosticadas. O retorno é paginado, mas cada nova consulta repete o grupo; medir desempenho real antes de cache. Versão antes/depois não é transação. Duplicidades de referências não devem ser corrigidas automaticamente.

## Base e controles já existentes

A referência 0.92 / VS056 foi consultada em 02/12/2026: Dicionario confirma Ofertas.quantidade_vagas unidade anos (MC001), enquanto Cotas_modalidade.quantidade_vagas = vagas e Ofertas.duracao_anos = anos. Não alterado. Também existem Validacao (13 campos) e Auditoria_integridade (17 campos); a última contém resultados estáticos com referencia_snapshot. I10.B deverá apresentar separadamente esses registros existentes, sem confundi-los com auditoria ao vivo, e ampliar cobertura de Regras, cadeia documental e regras polimórficas após conferência. Não copiar resultados históricos como medição atual.

## Aceite e retomada

Testes de fixtures e RPC simulada adicionados à CI, inclusive leitor sem sessão, versão alterada, paginação, zero, duplicidades, campo ausente e vínculo ambíguo; CI integral ainda necessária. Pacote passa a 23 arquivos, projeção APP de 23 abas/298 campos permanece, metadados semânticos adicionais são verificados na auditoria própria. H00–H12 e avaliação real de desempenho continuam pendentes. Reversão por revert do PR, sem mudança científica. Próximo I10.B: controles registrados, ampliação criteriosa e validação real por leitura restrita. Nenhuma implantação, escrita ou avanço público.


## Complemento I10.B (0.11.8-dev) — controles registrados

A mesma área Qualidade oferece duas vistas separadas. Verificações atuais executa os grupos I10.A. Controles registrados lê exclusivamente Auditoria_integridade ou Validacao, com filtro de situação e busca por metadados, paginação e detalhe. A leitura confere chave id_controle, campos declarados no dicionário e a referência com checkpoint antes/depois. Não altera, recalcula, consolida contagens empíricas nem atribui atualidade a controles históricos. Auditoria_integridade conserva referencia_snapshot literal, omite o campo exemplos; Validacao não possui referência por linha, e seu resultado é mostrado apenas como registro. Dados não são retornados a sessão inválida. Os resumos contam controles por situação, não casos analisados.

Conferência de leitura em 02/12/2026 (0.92/VS056): Auditoria_integridade tem 169 chaves preenchidas e distintas (113 OK, 45 OK COM AUSÊNCIAS, 10 MONITORAR, 1 REVISAR), com referências registradas de conteúdo 0.40; Validacao tem 569 chaves distintas (496 OK, 65 MONITORAR, 8 PENDENTE), sem referência_snapshot por linha. Catálogo e dicionário confirmaram as duas chaves e os 30 cabeçalhos físicos. Trata-se de contagem dos controles registrados, não de reexecução. Nenhuma planilha modificada.

Testes de fixtures acrescentados para referências antigas, zero versus vazio, filtros, projeção sem exemplos, chaves duplicadas, dicionário inconsistente e token obsoleto; regressão visual com dados sintéticos. Candidata consolidada no PR #27 sobre I9. H00–H12 continuam pendentes; medir latência de todos os grupos no piloto. Próximo I10.C: cobertura adicional somente após examinar resultados do auditor e regras de Regras/cadeia documental, sem duplicar auditorias existentes. Prioridade para integração e homologação real; não habilitar escrita científica.

Validação local complementar: 16 verificações de servidor (6 grupos e controles registrados) aprovadas em Node 22 com dados fictícios e serviço Sheets simulado. O módulo Qualidade.gs reconstruído localmente coincide com o blob GitHub 8dbaccf9f831718a5d3b2a83c085f7562fc0570b. Corrigido fechamento de objeto no mock de testes. A validação local excluiu a verificação sintática da interface HTML e a suíte Chromium integral, ainda dependentes da CI. Sem execução real do Apps Script.


Regressão da interface: no commit 7d33b9b, servidor aprovado, Chromium desktop aprovado, mas controles registrados em celular de 390 px provocaram largura de 419 px. Ajuste localizado na largura e no recorte dos campos de busca, colunas com minmax(0,1fr), busca em linha integral no celular; testes agora verificam as duas fontes, o diálogo, a largura do campo e identificam elementos que extrapolam a tela. Aguardar CI do novo commit antes de integrar.

## I10.C — cadeia documental (0.11.9-dev)

O grupo DOCUMENTAL incorpora Regras, Revisoes, Revisao_documento e Documento_relacao com projeção restrita das chaves e vínculos, além de Mecanismos. Na referência 0.103/VS067 foram conferidos catálogo, cabeçalhos e dicionário: Regras.id_processo é PK/FK para Processos, id_mecanismo referencia Mecanismos; Revisoes.id_revisao é PK e id_processo_normalizado é FK opcional; Revisao_documento.id_vinculo é PK e seus vínculos apontam Revisoes/Documentos; Documento_relacao.id_relacao é PK e origem/destino apontam Documentos. Evidencia_alvo.id_alvo declara Processos; Ofertas; Regras, com campo_tecnico vinculado ao Dicionario. A regra é suspensa se o domínio não estiver confirmado. A verificação não estabelece autenticidade, cronologia de retificações, completude ou validade científica. Não interpreta os vínculos originais textuais. Índices em memória substituem buscas repetidas; sem cache persistente. Os quatro novos testes de fixtures cobrem alvos Regras, suspensão de regra, cadeia documental e metadados; aguardar CI. O contrato APP e pacote de 23 arquivos permanecem. Reversão por revert do PR; sem escrita científica, implantação ou publicação.
