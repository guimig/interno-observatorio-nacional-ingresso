# I6 — apresentação responsiva da aplicação interna (0.11.4-dev)

## Diagnóstico e intervenção

Inspeção direta do artefato de interface do CI 46933501773 (0.11.1-dev) mostrou rolagem horizontal no catálogo em celular, com perda visual da identidade da métrica ao focar a ação. O quadro de observações e os detalhes quantitativos também exigiam deslocamento lateral para interpretar valores e rótulos. O código Indicadores.html da candidata I5.A é idêntico ao arquivo do pacote 0.11.1-dev (blob 4cd1eddc6019a721eed433a46d3f9a696f4c11ec).

O renderer compartilhado metricTable_ agora mantém uma única estrutura tabular com papéis semânticos explícitos, IDs de cabeçalho únicos, relação headers e rótulos visuais ocultos às tecnologias assistivas para evitar duplicação. Até 740 px as linhas são apresentadas como cartões, com rótulo e valor lado a lado; até 360 px há uma coluna quando necessário. No desktop mantém tabela e a metodologia em duas colunas. Fonte de observações e ações têm espaço adequado. Fechar permanece visível durante a rolagem nos diálogos de indicadores e quantitativos. Preservadas as consultas, filtros, paginação, valores literais, ausência, proveniência, sessão e permissões.

## Validação

Pacote oficial do CI 0.11.1-dev baixado (20 arquivos), com todos os tamanhos e SHA-256 conferidos. Teste local sobre o pacote oficial, substituindo apenas Indicadores.html pelo arquivo desta alteração: Chromium 144.0.7559.96 em 1440x1000, 740x900, 390x844 e 320x740, com RPCs e dados fictícios. Quatro cenários aprovados (login, catálogo, filtros, semântica cabeçalho/célula, zero, largura sem rolagem horizontal nos quadros, detalhe quantitativo, botão de fechar após rolagem, tema, logout, sem erros JS). Inspeção visual de captura de celular confirmou identidade e rótulos visíveis. Blob testado: 84d55abb2776ee197982c573720ec4ce71be29a5. O restante da candidata I4/I5 não integrou esse teste local; o CI desta branch contém cenários adicionais que verificam a integração completa. Não é teste real no iframe Apps Script, leitor de tela ou conformidade WCAG; requer avaliação com pesquisadores.

## Retomada

Main 0.11.1-dev, #20/#21 integrados. #22 (I4) e #23 (I5.A) sem check-runs disponíveis no momento desta revisão. I6 depende desses PRs, não foi implantada. Integrar somente com CI aprovada e árvore conferida. H00–H12, ensaio real I5.B e política de aplicação controlada I5.C permanecem pendentes. Não habilitar escrita científica nem publicar. Reverter por revert do PR, sem mudança de dados. A face pública permanece congelada.
