# Roteiro de desenvolvimento interno — E10-A

- A.1: preservar o leitor rc9, versionar em Git, estabelecer testes de regressão. Protótipo v0.1.0 preservado; v0.2.0-dev integrada (PR #1).
- A.2: autenticação por e-mail autorizado, sessão com expiração e revogação, autorização server-side, administração de acessos. Testes CI aprovados e PR #1 integrado; piloto real e revisão de segurança pendentes.
- A.3: criar formulários por entidade, primeiro Documentos e Evidencias; gravação apenas em cópia isolada. Definir contrato de alteração, identificadores estáveis, revisão esperada, validação de FK e dicionário, registro auditável, idempotência e rollback. Não permitir edição arbitrária de células.
- A.4: processos, ofertas, regras, cotas, demanda; curadoria, revisão científica, importação por lote, trilha e checkpoints. Acesso de escrita só após testes e aceite.
- C: exportação de recortes homologados para futura interface pública independente. Nenhuma publicação automática de dados brutos.
- E11/E12: testes integrados, restauração, verificação de permissões, aceite e publicação explícita.

## Critérios do piloto A.2

1. Implantador + usuário externo de outro Workspace e, se a política permitir, e-mail sem conta Google.
2. Código válido, inválido, expirado e reutilizado; reenvio e limites; acesso não cadastrado, inativo, revogado e alteração de perfil.
3. Chamada direta de cada endpoint sem sessão e com sessão falsa; usuário não administrador não pode listar ou alterar acessos.
4. Conferir que a base não foi compartilhada com os pesquisadores e que somente a fila isolada recebe gravações; escopo Sheets ampliado para staging na A.3.
5. Testar duas sessões concorrentes; a mais recente substitui a anterior. Verificar comportamento ao atualizar o navegador e logout.
6. Testar UI móvel, latência e quotas, política de envio e acesso externo. Não ativar em produção sem aceite.

## Ponto de retomada

2026-12-02: v0.4.0-dev, E10-A.4/A.5. PR #2 integrado com CI verde. PR #1 integrado após CI verde. Contrato real consultado: conteúdo v0.72, esquema rc9; Documentos, Evidencias e Qualidade_dados conferidos. Fila separada, propostas de inclusão/alteração e revisão independente para Documentos, Evidencias, Processos, Ofertas, Campi e Cursos preparadas. Nenhum acesso direto à planilha para pesquisadores, nenhum write científico, nenhuma implantação. PL007/PL008 e base de homologação não alterados.

## A.3 — critérios de homologação e próxima entrega

- Criar fila por setupCuration_ em projeto de teste; confirmar ID distinto, marcador e permissões restritas. Não criar registros artificiais na pesquisa.
- Simular dois pesquisadores de organizações diferentes e um revisor; submeter documento/evidência, observar antes/depois, confirmar visibilidade e proibir autoaprovação.
- Testar envio repetido, erro de transporte, alteração de versão, conflito de registro, FK ausente, capacidade, configuração errada e revogação de sessão. Verificar que a base documental não recebeu nenhuma gravação.
- Fazer ensaio de aplicação em cópia isolada com contrato de eventos, chaves estáveis, relações, log, versão, aprovação e checkpoint. Não promover automaticamente; definir tratamento de duas propostas conflitantes antes de escrita real.
- A.4/A.5: formulários de Processos, Ofertas, Campi e Cursos adicionados; validação de FKs, domínios, números e alertas de sobreposição. Atribuir IDs definitivos somente no fluxo de aplicação validado.

## A.4/A.5 — aceite e sequência

- Testar perfis reais, referência de cada entidade, edição parcial, taxas e quantidades nulas/zero, domínio de tipos, vínculo campus–instituição–processo, grupo lógico e conflitos após revisão.
- Testar edição de campi/cursos sem alterar referências territoriais ou presumir identidade. Verificar aplicação de alerta de duplicidade e não agregação de remanescentes.
- Pendências: A.6 cotas e demanda (contrato científico, modalidades e distinção de unidades), A.7 importação em lote, A.8 revisão/aplicação controlada em cópia de testes, A.9 recuperação/versões e A.10 exportação homologada. Priorizar contrato de aplicação e ensaio de recuperação antes de qualquer write científico. Não habilitar implantação externa sem piloto A.2–A.5.
