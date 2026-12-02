# Roteiro de desenvolvimento interno — E10-A

- A.1: preservar o leitor rc9, versionar em Git, estabelecer testes de regressão. Protótipo v0.1.0 preservado; v0.2.0-dev em revisão.
- A.2: autenticação por e-mail autorizado, sessão com expiração e revogação, autorização server-side, administração de acessos. Piloto real e revisão de segurança pendentes.
- A.3: criar formulários por entidade, primeiro Documentos e Evidencias; gravação apenas em cópia isolada. Definir contrato de alteração, identificadores estáveis, revisão esperada, validação de FK e dicionário, registro auditável, idempotência e rollback. Não permitir edição arbitrária de células.
- A.4: processos, ofertas, regras, cotas, demanda; curadoria, revisão científica, importação por lote, trilha e checkpoints. Acesso de escrita só após testes e aceite.
- C: exportação de recortes homologados para futura interface pública independente. Nenhuma publicação automática de dados brutos.
- E11/E12: testes integrados, restauração, verificação de permissões, aceite e publicação explícita.

## Critérios do piloto A.2

1. Implantador + usuário externo de outro Workspace e, se a política permitir, e-mail sem conta Google.
2. Código válido, inválido, expirado e reutilizado; reenvio e limites; acesso não cadastrado, inativo, revogado e alteração de perfil.
3. Chamada direta de cada endpoint sem sessão e com sessão falsa; usuário não administrador não pode listar ou alterar acessos.
4. Conferir que a base não foi compartilhada com os pesquisadores e que o escopo Sheets é de leitura.
5. Testar duas sessões concorrentes; a mais recente substitui a anterior. Verificar comportamento ao atualizar o navegador e logout.
6. Testar UI móvel, latência e quotas, política de envio e acesso externo. Não ativar em produção sem aceite.

## Ponto de retomada

2026-12-02: v0.2.0-dev, E10-A.2. Código e testes de simulação preparados; implantação e teste de entrega real do código pendentes. A.3 ainda sem escrita científica. PL007/PL008 e base de homologação não alterados.
