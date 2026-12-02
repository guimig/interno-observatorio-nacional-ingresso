# I2–I3 — consulta quantitativa e demanda histórica (v0.11.1-dev)

## Escopo

Foco exclusivo no Google Apps Script interno. Amplia a área Consulta, sem alterar registros científicos nem introduzir motor de agregação ou publicação. Preserva a curadoria existente e o mesmo controle de referência e sessão.

## I2 — detalhe de oferta

Na tabela Ofertas, Ver oferta abre um diálogo de detalhe. Atribuição institucional usa a mesma função offerInstitution_ da consulta e do acompanhamento; se o vínculo não for compatível, não atribuir pela sigla literal. Mostra quantidade registrada, quadro auxiliar Cotas_oferta (total_edital, total_calculado, diferença e triagem **literais**), fonte primária vertical Cotas_modalidade, demanda por modalidade com valores e universo publicados, qualidade, documento e vigência. A visão auxiliar nunca entra em soma com a vertical. Não interpretar reconciliação aritmética como prova de completude ou partição exclusiva.

## I3 — demanda histórica

Nova aba em Consulta: instituição registrada, ano de ingresso exato opcional, nível e busca textual; não usar ano de relatório como substituto de coorte. Colunas de identificação e contagens originais; Ver demanda apresenta também presença, abstenção, matrícula, razões, fontes e limites conforme a base. Instituição de origem e atribuição conciliada do detalhe são mostradas separadamente. O detalhe não exibe quadro de cotas de oferta. A demanda por modalidade é lida pelo tipo de alvo Demanda_historica. Não somar níveis sobrepostos.

## Isolamento e proveniência

snapshot_ aceita um ou dois recortes estritamente permitidos; valida tipo/ID e duplicidade antes de consultar, versão e contrato antes das leituras recortadas. A consulta das tabelas verticais lê a coluna-chave, posições e blocos correspondentes, não todos os campos da tabela. Cada recorte mantém os limites existentes de mil linhas e 200 blocos; paginação de 40 linhas em cada quadro no navegador. Outras tabelas de contexto são lidas integralmente no servidor. A verificação antes/depois não é uma transação sobre edições manuais. Não há cache persistente.

Registros de demanda com mesmo ID e tipo de alvo diferente ficam separados e contabilizados, sem devolver seus valores; divergências de recorte ou instituição do tipo correto são explicitadas. Evidencias e Evidencia_alvo são relacionadas por tipo e ID explícitos; exibe até 100 vínculos com aviso quando houver mais. A proveniência distingue documento candidato por URL, vínculo registrado e ausência; nenhum constitui confirmação automática. As URLs são verificadas quanto ao protocolo no navegador. Não recalcular razões, interpretar formatação como escala ou normalizar ausência para zero.

## Homologação e retomada

H00 inclui Cotas_oferta e todos os 39 campos de Demanda_historica; previsão de 23 tabelas, 297 campos projetados e 20 chaves de conteúdo. Executar pilotQuantitativeRead_ no editor após H00, além de pilotMetricsRead_. Registra apenas contagens e tempos agregados, sem dados de linhas. Testes simulados verificam leitura recortada, tipos, vínculos, paginação e navegador. Nenhuma execução real ou implantação nesta etapa.

I4: revisão de acessibilidade e fluxo de pesquisa, aferição de tamanho/latência no Google e preparação do piloto. I5: ensaio científico de aplicação de propostas em cópia isolada, revisão independente e recuperação; não aplicar à fonte viva. A face pública permanece congelada.
