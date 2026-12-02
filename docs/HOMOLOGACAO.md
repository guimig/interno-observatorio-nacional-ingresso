# Roteiro de homologação do ambiente interno (v0.10.4-dev)

## Pré-condições

- Criar projeto Apps Script independente, **sem implantação pública**, com conta que possua leitura autorizada da base documental rc9. Preferir conta/projeto de homologação com privilégio mínimo. Não compartilhar a planilha científica ou fila com pesquisadores.
- Copiar todos os arquivos de src; habilitar manifesto e Sheets v4. O repositório é a fonte do código; não copiar tokens, .clasp.json ou segredos para Git.
- Configurar Script Properties AUTH_SECRET (32 bytes aleatórios em hex) e AUTH_USERS_JSON (um administrador ativo, com e-mail real). Ver README. Executar setupCuration_ no editor. Conferir ID da fila distinto da base e proteção/compartilhamento. Não usar a base principal como staging.
- Autorizar escopos Sheets e MailApp. Manter webapp MYSELF, USER_DEPLOYING, abrir teste /dev. A versão anterior não deve ser publicada externamente. Não implantar API executable.

## H00 — pré-diagnóstico

Seguir [INSTALACAO_PILOTO.md](INSTALACAO_PILOTO.md). Executar pilotPreflight_ antes e depois da criação isolada da fila; depois pilotReadSmoke_. Fonte, configuração de autenticação, quota, fila e consultas devem ser verificadas no Google. Não enviar OTP nem efetuar gravação por H00. Falha bloqueia piloto externo. H00 em simulação não equivale a execução real.

## Execução e critérios

| ID | Teste | Evidência esperada |
|---|---|---|
| H01 | Login administrador, OTP válido/expirado/inválido/reutilizado, limites e saída | Sessão válida apenas no caso autorizado; nenhuma sessão/código em logs |
| H02 | Acesso não cadastrado/inativo, revogação, alteração de perfil | Dados/admin bloqueados no servidor; nenhum envio para não cadastrado |
| H03 | Leitura real de Instituições/Processos/Ofertas, documento/evidência | Contagens da versão efetiva, IDs, fontes, paginação e ausência sem inferência |
| H04 | Pesquisador e revisor de domínios distintos em implantação **versionada de teste**, se política permitir | Autenticação por e-mail, sem compartilhar a planilha; negar leitor na curadoria e autoaprovação |
| H05 | Inclusão/alteração nas oito entidades | Fila isolada com antes/depois, autor/justificativa; nenhuma gravação na base científica |
| H06 | Cotas/demanda por alvo, zero/vazio, QD e chaves compostas | Referências corretas, razão não editável, recortes e alertas |
| H07 | TSV válido/inválido, reenvio, conflito e mudança da base | Uma chamada de gravação por lote válido; nada em lote inválido; reenvio sem duplicidade |
| H08 | Aprovar/rejeitar, diagnóstico de lote, mudança posterior de referência | Revisão independente, revalidação, bloqueios explícitos, canApply=false |
| H09 | createCurationCheckpoint_ no editor | Nova planilha de checkpoint, digest e contagens conferidos, ID distinto, nenhuma alteração de ponteiro |
| H10 | rehearseCurationRecovery_ no editor | Nova planilha de ensaio, digest igual ao checkpoint, nenhum redirecionamento |
| H11 | Segurança e desempenho real | Checar políticas do Workspace, acessos, envio, limites, latência e interface móvel/desktop; registrar falhas |
| H12 | Conferência pós-teste | Base científica sem registros artificiais, versões/portões preservados, fila e arquivos de teste identificados |

Não confundir o modo /dev (somente editores do projeto) com /exec. Para testar usuários externos, após H01–H03, criar uma implantação versionada de teste como implantador, com acesso ANYONE (contas Google externas) ou ANYONE_ANONYMOUS **apenas se política permitir e houver autorização explícita**. A tela de login pode ser acessível a terceiros; dados dependem de sessão interna. Não distribuir o link amplamente. Rever segurança e quotas antes da ampliação. Não usar e-mails reais de terceiros sem consentimento/coordenação do piloto.

## Recuperação e reversão

- Suspender novas operações se surgir divergência de fila, lote parcial, problema de permissão ou vazamento.
- Desativar implantação candidata; preservar logs úteis sem OTP, tokens ou dados pessoais desnecessários. Manter fila e checkpoint intactos.
- Checkpoint e ensaio da fila são modos incompatíveis com o staging ativo; **não trocar Script Properties para apontar à cópia**. A recuperação operacional real ainda depende de autorização, comparação das mudanças posteriores ao checkpoint e procedimento testado.
- Nunca retornar a versão sem autenticação com acesso externo. Não alterar a base documental, o esquema, PL007/PL008 ou a publicação por simples sucesso do CI.

## Ponto de retomada após piloto

Registrar ID/versão do projeto e implantação de teste (em local privado), resultado H01–H12, data, conta implantadora, limitações e evidência de cada teste. Corrigir achados. Somente então elaborar fluxo de aplicação científica em **cópia distinta**: lote autorizado, chaves e grupos definitivos, atualização coerente das tabelas dependentes, versões, trilha, validação global e ensaio de recuperação integral. Separar publicação pública E10-C/E12. Nenhum teste H01–H12 foi declarado executado no Google nesta entrega; CI usa simulação.

## Complemento H11 — experiência e desempenho

Após H00, executar pilotPerformance_ no editor, uma vez por rodada, e registrar somente tempos/contagens agregados. A função percorre bootstrap, página de ofertas, diagnóstico, perfil, comparação, opções de escopo e versão final. Se houver bloqueio, não interpretar o resultado como latência normal. Aferir separadamente a resposta no navegador e com usuários simultâneos, sem testes de carga que esgotem quotas. Conferir navegação por Tab/Enter/Escape, foco, leitor de tela, zoom 200%, contraste e telas móveis; validar duas instituições e ano exato, troca de filtros durante consulta, lista de escolhas paginada, referência obsoleta e limpeza de sessão. Não declarar conformidade WCAG somente por aprovação Chromium.

Complemento da revisão pré-implantação: executar os cenários de vínculo institucional e expiração descritos em [PRE_IMPLANTACAO.md](PRE_IMPLANTACAO.md), inclusive ao voltar de uma aba suspensa. O servidor continua sendo a autoridade do prazo da sessão. Não declarar os testes reais realizados por aprovação do CI.

## Complemento I5.A

Após H00–H12, utilizar o roteiro ENSAIO_CIENTIFICO.md para pré-ensaio somente leitura em cópia científica distinta. O diagnóstico de aplicação continua sem gravador e canApply=false. A CI do módulo não equivale a execução real no Google ou validação integral da cópia.

## Complemento I8 — registro de evidências

Na versão 0.11.5-dev, usar o roteiro EVIDENCIAS_HOMOLOGACAO.md para associar os diagnósticos H00 e H11 à mesma rodada, versão e referência científica e registrar H01–H12 manualmente. O deferimento de H04 não completa o piloto integral. Todos os resultados do validador mantêm canApply e canDeploy falsos.

Complemento I11.A (0.11.10-dev): H11 requer também pilotEvidenceQualityPerformance_ após H00 na mesma rodada e referência, com medição dos seis grupos de auditoria e duas fontes de controles registrados. Guardar quality_performance.json junto de performance.json. Aprovação formal não substitui medição real ou revisão humana. Ver EVIDENCIAS_HOMOLOGACAO.md.
