# Revisão crítica pré-implantação — v0.10.4-dev

## Correções desta rodada

1. **Atribuição institucional.** A consulta de Ofertas e o módulo Acompanhamento usam a mesma função de atribuição derivada. Um campus precisa ter instituição cadastrada e vínculo compatível com a instituição principal ou participante do processo. Sem vínculo conciliado, a oferta permanece visível no universo nacional, mas não é atribuída a uma instituição por sigla literal ou participação no edital. A consulta permite filtrar vínculos conciliados ou sem atribuição; Processo continua permitindo principal ou participante. Campos de atribuição são calculados e não gravados.
2. **Prazo da sessão.** O servidor já rejeita sessões expiradas. A interface agora encerra localmente a sessão ao atingir o prazo recebido do servidor, incluindo verificação ao retornar à janela e antes/depois de uma chamada. O prazo é conservador (desconta a latência observada) e não amplia o prazo do servidor. Não persistir token ou dados em armazenamento local. Rascunhos não enviados são descartados, como no logout. A alteração de e-mail durante a solicitação de OTP fica bloqueada. Os testes de navegador usam relógio simulado; não representam funcionamento real no iframe do Apps Script.

## Riscos restantes e portões

- **H00–H12:** ainda não executados no Google Apps Script. O pacote permanece MYSELF e USER_DEPLOYING; não abrir a implantação externa antes de piloto restrito, verificação de política Workspace e autorização explícita.
- **Autenticação:** OTP de e-mail prova acesso à caixa postal, não é identidade federada ou MFA. Cotas de solicitação limitam abuso, mas não eliminam disparos para endereços conhecidos, esgotamento da quota global, diferenças de tempo entre respostas ou riscos de comprometimento de caixa postal. Rever em piloto, limitar participantes (máximo atual 50) e não registrar tokens/OTP. Revogação vale para novas RPCs; não revoga dados já vistos ou arquivos exportados.
- **Privilégios:** o escopo Sheets com escrita é necessário à fila isolada, mas a conta implantadora precisa de acesso mínimo aos arquivos. Testar isolamento da fila e impedir a aplicação científica sem autorização. Não compartilhar a base com usuários para contornar o login.
- **Concorrência:** leitura com versão antes/depois não é transação sobre edição manual da planilha; preservar janela de atualização/revisão e validar novamente os valores de origem. Não introduzir cache persistente que esconda atualizações.
- **Desempenho:** medir diagnóstico, comparação, consulta, seletores e fila com pilotPerformance_, H11 e usuários externos autorizados. Quotas e latência reais continuam desconhecidas.
- **Acessibilidade:** CI Chromium cobre navegação e estados, mas não é auditoria WCAG nem substitui leitor de tela/zoom.
- **Exportação:** contrato demonstrativo não constitui release científico. E10-C real exige matriz metodológica validada, revisão de divulgação e aprovação independente; nenhuma publicação Pages.
- **Reversão:** suspender o piloto, desativar a implantação candidata e preservar fila/checkpoint; não expor versões sem autenticação. Reverter código por commit/PR, sem reescrever histórico ou alterar ponteiros da base.

## Aceite adicional

Na consulta, verificar recorte compartilhado, campus com instituição própria/participante e campus incompatível; a soma de ofertas por instituição não pode inflar total nacional. Conferir filtros de atribuição e campos derivados no navegador. Testar expiração sem nova RPC, suspensão/retorno de aba, relógio local discrepante, sessão revogada e troca de e-mail durante login; nenhuma resposta obsoleta deve repor registros após saída. A aprovação de CI não libera implantação.
