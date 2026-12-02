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
