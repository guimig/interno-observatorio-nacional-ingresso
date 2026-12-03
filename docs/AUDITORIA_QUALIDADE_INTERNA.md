# Auditoria de qualidade interna — 0.11.10-dev

Objetivo: localizar sinais de integridade e condições para conferência, sem escrever a fonte, aplicar propostas, inferir completude ou classificar instituições. Consulta autenticada, acessível aos papéis de leitura; nenhuma operação pública. Resultados por referência com checkpoint, tipo, regra, tabela, ID (quando formato permitido), posição de linha e campo. Paginação 10/25/50, resumo e escopo. Atalhos para detalhes existentes de processos, ofertas e demanda histórica, sem submissão automática.

## Grupos e regras

| Grupo | Verificação |
|---|---|
| CATALOGO | Chaves declaradas, definição única dos campos projetados, IDs de metadados e três regras explícitas de unidade (vagas/anos) |
| CADASTRO | Chaves, vínculos simples confirmados pelo dicionário, atribuição campus/processo incluindo participante |
| DOCUMENTAL | Chaves, documentos/evidências, cadeia de revisão/documento, regras/mecanismos, vínculo polimórfico Processos/Ofertas/Regras e campo declarado |
| METRICAS | Chaves, identidade de métricas, alvos Ofertas/Processos, vínculos históricos e documentos candidatos |
| COTAS | Chaves, referências, contagem inteira, QD de ausência, quadro auxiliar associado ao processo da oferta |
| DEMANDA | Chaves, referências, tipos de alvo, recorte, instituição, contagens e QD de ausência |

A regra de vínculo simples só é executada quando o dicionário vigente declara relação FK para a tabela/chave esperada. Vínculo obrigatório explícito (Sim/Sim — estrutural) vazio é sinal; opcional vazio é contabilizado separadamente, sem erro. Vínculo candidato não vira fonte validada. Alvos fora dos três domínios confirmados (Processos, Ofertas, Regras) não são avaliados. QD02/03/04/05/12 exigem vazio conforme política de qualidade observada na base 0.92; zero é valor. Formato numérico não confirmado gera conferência, não conversão. Nenhuma soma ou recomputação. Auditoria de estrutura aceita linhas sem chave ou duplicadas para reportá-las em vez de falhar imediatamente; cabeçalho incompatível bloqueia a consulta. Não certifica integridade global, nem todos os 44 conjuntos.

As tabelas verticais e as tabelas adicionais da cadeia documental usam colunas selecionadas, máximo de 40 mil posições por conjunto; limite após leitura, não garantia de quota. As demais leituras incluem campos originais da tabela, mas retornam apenas sinais; células fora da projeção não são analisadas semanticamente. Linhas vazias nas colunas verticais examinadas não podem ser diagnosticadas. O retorno é paginado, mas cada nova consulta repete o grupo; medir desempenho real antes de cache. Versão antes/depois não é transação. Duplicidades de referências não devem ser corrigidas automaticamente.

## Cadeia documental

O grupo DOCUMENTAL incorpora Regras, Revisoes, Revisao_documento e Documento_relacao com projeção restrita das chaves e vínculos, além de Mecanismos. Na referência 0.103/VS067 foram conferidos catálogo, cabeçalhos e dicionário: Regras.id_processo é PK/FK para Processos, id_mecanismo referencia Mecanismos; Revisoes.id_revisao é PK e id_processo_normalizado é FK opcional; Revisao_documento.id_vinculo é PK e seus vínculos apontam Revisoes/Documentos; Documento_relacao.id_relacao é PK e origem/destino apontam Documentos. Evidencia_alvo.id_alvo declara Processos; Ofertas; Regras, com campo_tecnico vinculado ao Dicionario. A regra é suspensa se o domínio não estiver confirmado. A verificação não estabelece autenticidade, cronologia de retificações, completude ou validade científica. Não interpreta os vínculos originais textuais. Índices em memória substituem buscas repetidas; sem cache persistente. Os testes de fixtures cobrem alvos Regras, suspensão de regra, cadeia documental e metadados. O contrato APP e pacote de 23 arquivos permanecem. Reversão por revert do PR; sem escrita científica, implantação ou publicação.

## Controles registrados

A mesma área Qualidade oferece duas vistas separadas. Verificações atuais executa os grupos I10.A. Controles registrados lê exclusivamente Auditoria_integridade ou Validacao, com filtro de situação e busca por metadados, paginação e detalhe. A leitura confere chave id_controle, campos declarados no dicionário e a referência com checkpoint antes/depois. Não altera, recalcula, consolida contagens empíricas nem atribui atualidade a controles históricos. Auditoria_integridade conserva referencia_snapshot literal, omite o campo exemplos; Validacao não possui referência por linha, e seu resultado é mostrado apenas como registro. Dados não são retornados a sessão inválida. Os resumos contam controles por situação, não casos analisados.

## Fotografias históricas, não resultados atuais

Na referência 0.92/VS056 (02/12/2026), o dicionário registrava Ofertas.quantidade_vagas com unidade anos (MC001), enquanto Cotas_modalidade.quantidade_vagas = vagas e Ofertas.duracao_anos = anos. Nenhuma correção automática foi realizada. Conferir novamente antes de concluir que persiste.

Conferência de leitura em 02/12/2026 (0.92/VS056): Auditoria_integridade tem 169 chaves preenchidas e distintas (113 OK, 45 OK COM AUSÊNCIAS, 10 MONITORAR, 1 REVISAR), com referências registradas de conteúdo 0.40; Validacao tem 569 chaves distintas (496 OK, 65 MONITORAR, 8 PENDENTE), sem referência_snapshot por linha. Catálogo e dicionário confirmaram as duas chaves e os 30 cabeçalhos físicos. Trata-se de contagem dos controles registrados, não de reexecução. Nenhuma planilha modificada.

Na referência 0.103/VS067 foram observadas 74 chaves distintas em Regras, 212 em Revisoes, 882 em Revisao_documento e 34 em Documento_relacao; 2591 vínculos de Evidencia_alvo (460 Processos, 1824 Ofertas, 307 Regras). São contagens históricas, não reexecução da auditoria nem confirmação individual.

## Aceite e desempenho

I10.A–C e I11.A integradas pelos PRs #27–29; 23 verificações de qualidade e 16 de evidências passaram na CI da versão 0.11.10-dev, com serviços simulados. H00–H12 reais permanecem pendentes. Após H00, executar pilotEvidenceQualityPerformance_ conforme [homologação](HOMOLOGACAO.md) e [evidências](EVIDENCIAS_HOMOLOGACAO.md), verificar seis grupos e duas fontes registradas, medir também o navegador. I11.B depende dos resultados reais. Sem cache persistente, escrita ou publicação. Histórico completo dos testes e correções de interface preservado no Git (commit 6c1085922e6f2ed69ec641ffa30790064bc81f1b) e no [roadmap](ROADMAP.md).
