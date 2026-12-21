# UX1 — experiência do pesquisador e futura consulta pública

## Decisões

- Navegação principal: Visão geral, Consulta, Curadoria (perfis autorizados), Administração (ADMIN). Consulta com subabas. Painel de administração não se mistura mais à consulta.
- Paleta verde-petróleo, cinzas frios, contraste alto, tipografia de sistema, tema escuro opcional. Identidade visual experimental e não oficial do IFC. Sem imagens ou bibliotecas remotas.
- Cartões abrem consultas correspondentes; barras usam contagem de registros por categoria, inclusive ausência. Não inferem vagas ou pessoas únicas. Sem gráfico de indicadores não homologados.
- Busca textual nas opções já retornadas pelo backend, com seleção preservada e filtragem sem acentos; não é ainda busca incremental no servidor. Atalhos de curadoria, realce de campos requeridos e diferenças propostas.
- Prévia pública inteiramente fictícia, arquivo HTML autocontido; filtros por região, instituição, ano e mecanismo; visualizações e tabela com metodologia e limitações. Não contém ID da base ou dados privados e não acessa o Google. Não é exportação científica.

## Homologação visual

CI testa desktop e celular em Chromium com RPC simulada, erros JS, navegação e limpeza de sessão, tema, consulta/filtro/paginação, seleção em curadoria e filtros da prévia pública. Capturas devem ser examinadas por pesquisadores antes de aceitar o desenho. Testes de navegador não são homologação do Apps Script nem prova de conformidade WCAG completa. Ver H00–H12.

## Retomada

Revisar capturas e priorizar UX2: busca incremental/paginação de referências no servidor; formulário por grupos e rascunhos somente em memória, confirmação de saída com alterações não salvas; fluxos de revisão por estado e acessibilidade com teclado/leitor de tela. Face pública: contrato de dados de release explícito, agregações metodológicas, perfis institucionais, fontes, histórico e exportação; repo/site público independente somente após aprovação. Não conectar diretamente à planilha interna.

## UX2 — refinamento após inspeção das capturas UX1

A tela de curadoria longa foi desmembrada em três subabas por tarefa. Formulário e fila não competem por espaço; importação usa apenas o contexto da entidade/recorte. Rascunhos permanecem em memória durante a navegação; confirmação inline impede perda acidental ao alterar referências ou limpar. Nenhum rascunho persiste após logout/reload, e não há garantia de restauração se a aba fechar. Testes de navegador abrangem troca de subabas, preservação, cancelamento e descarte confirmado. Próximas melhorias: busca incremental server-side e testes de acessibilidade com leitores de tela; contrato de release público. Não habilitar escrita científica nem publicar Pages.

## UX4–UX6 — acompanhamento, perfis e cobertura

Nova área de acompanhamento autenticada, com sinais de conferência e paginação de registros. Sinais são condições observáveis, não tarefas formalmente atribuídas nem erros. A próxima ação documental é literal da base. Cobertura = presença de pelo menos um registro/campo preenchido, não confirmação de completude, exclusividade ou validade. Zero explícito é preenchido; ausência preservada. Cotas e demanda quantitativa são lidas por projeção de colunas, com cabeçalho, catálogo/dicionário e versão revalidados; não são somadas. Demanda histórica separada. Ofertas somente atribuídas por campus institucional compatível com processo principal/participante; casos não conciliados exibidos nacionalmente. Processos compartilhados podem aparecer em vários perfis. Perfil acessível pela consulta de instituições ou acompanhamento. Dados não publicados. Limite: consultas ainda percorrem a projeção nacional a cada chamada; medição real de latência e cache com política de atualização ainda pendentes. Testes de navegador e lógica com dados fictícios.

## UX3 — busca paginada de referências

As listas retornadas na inicialização são limitadas a 40 opções (mais a referência atual, se fora da primeira página). Listas grandes têm pesquisa sem acentos, paginação e debounce; a seleção existente não é apagada por um filtro. O servidor valida sessão, papel, entidade, tipo de opção, recorte e versão; lê apenas a tabela de referência pertinente, ou o recorte quantitativo. O servidor ainda percorre a tabela para filtrar: não é índice persistente nem cache. Testar latência, quotas e acessibilidade no Google antes de implantar. Rótulos de seleções fora da página podem inicialmente aparecer apenas pelo ID até nova busca.

## UX7 — comparação interna por coorte

Na área Acompanhamento, compare duas instituições distintas em um ano de ingresso exato. A mesma leitura sustenta ambas; recortes compartilhados ficam identificados, ofertas atribuídas exigem vínculo campus/processo, e quantidades de registros não representam universo real nem indicador de desempenho. O quadro distingue denominador ausente e campos preenchidos. Não agrega vagas, inscrições ou pessoas. A comparação pública permanece apenas sintética.

## UX10 — acessibilidade e desempenho

Navegação principal com foco no título da área, atalho para conteúdo, marcação aria-current e cabeçalhos de tabela com scope. Diálogos possuem nome acessível e fechamento por Escape; estado de consulta aria-busy e paginação anunciada. Limpeza dos resultados obsoletos ao trocar coorte, atualizar ou encerrar a sessão. Não guardar dados científicos em cache persistente nesta fase. pilotPerformance_ mede sete leituras representativas sequenciais, duração de servidor e tamanho em caracteres do JSON; nenhum dado de linha é registrado. Medições reais, concorrência, leitor de tela e auditoria WCAG ainda pendentes. Testar H11 conforme roteiro.

## UX11 — propostas, revisão e exportação

Selo interno (texto oculto para leitores de tela) em "Curadoria" e "Fila e revisão"; resumo em região aria-live; botão "Marcar decisões como vistas" explícito. Revisão com comparação lado a lado (rótulo textual "alterado", não só cor; empilhada em telas estreitas), motivo padronizado obrigatório na rejeição, foco devolvido ao botão de origem e mensagem anunciada ao registrar. Atalhos J/K/R (fila) e A/R (diálogo) só atuam fora de campos de texto e nunca enviam a decisão; a ajuda está visível. Exportação CSV na Consulta com status em aria-live. Detalhes e limites em [CURADORIA_INTERNA.md](CURADORIA_INTERNA.md).
