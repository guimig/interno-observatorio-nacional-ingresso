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
