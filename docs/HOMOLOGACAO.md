# Roteiro de homologação do ambiente interno — 0.11.11-dev

## Estado e pré-condições

PR #34 integrado em `a09b0f150543cf0e9c75e11fd73f6b83ece6ac80`; [CI PR](https://github.com/guimig/interno-observatorio-nacional-ingresso/actions/runs/47866350097) e [CI main](https://github.com/guimig/interno-observatorio-nacional-ingresso/actions/runs/47867141799) aprovadas. 217 verificações internas (incluindo 18 de pacote), 16 do contrato demonstrativo, 8 cenários de navegador (6 internos e 2 públicos sintéticos). [Pacote I14 da main](https://github.com/guimig/interno-observatorio-nacional-ingresso/actions/runs/47867141799/artifacts/16080652358), 23 arquivos verificados; retenção até 21/12/2026. Sem implantação Google. Conferência externa somente leitura em 07/12/2026, após RV323: referência 0.213/1.0-rc11, VS004/VS178, EM_HOMOLOGACAO/NAO_SUBMETIDA; 23 cabeçalhos, 298 campos e 20 chaves do catálogo/dicionário; 41.071 chaves preenchidas em 20 tabelas, zero duplicidades e zero lacunas internas nas colunas lidas. Referência idêntica antes/depois. Não equivale ao H00 executado no editor, não prova ausência de linhas finais sem chave, integridade referencial integral, consistência transacional ou permissões da conta que executará o aplicativo. H00–H12 reais permanecem pendentes. Seguir [INSTALACAO_PILOTO.md](INSTALACAO_PILOTO.md): projeto independente novo, pacote de 23 arquivos verificado, conta autorizada com privilégio mínimo, base preferencialmente somente leitura, fila separada, manifesto MYSELF / USER_DEPLOYING e Sheets v4. Não compartilhar a base/fila nem colocar credenciais no Git.

## H00 — pré-diagnóstico e evidências

Passo a passo do operador no editor: [CHECKLIST_H00.md](CHECKLIST_H00.md).

Executar pilotPreflight_ antes de criar a fila: SOURCE_CONTRACT, AUTH_CONFIG e MAIL_QUOTA devem passar; STAGING_CONFIG inicialmente bloqueado é esperado. A criação isolada por setupCuration_ é uma operação preparatória separada, não uma verificação H00. Confirmar ID distinto, propriedade e permissões da fila. Depois, iniciar a rodada privada e executar os quatro resumos, conforme [EVIDENCIAS_HOMOLOGACAO.md](EVIDENCIAS_HOMOLOGACAO.md):

| Fase | Função privada do editor |
|---|---|
| H00.1 | pilotEvidencePreflight_ |
| H00.2 | pilotEvidenceSmoke_ |
| H00.3 | pilotEvidenceMetrics_ |
| H00.4 | pilotEvidenceQuantitative_ |

Conferir fonte, contrato, referência e checkpoint, autenticação, quota, fila e consultas. H00 não envia OTP ou grava dados. Se falhar, corrigir causa e repetir; não editar evidências. A aprovação formal não autentica execução. H00 deve anteceder os testes manuais e os dois resumos H11. O teste /dev é restrito a editores; não é piloto externo.

## Execução e critérios

| ID | Teste | Evidência esperada |
|---|---|---|
| H01 | Login administrador, OTP válido/expirado/inválido/reutilizado, limites e saída | Sessão válida apenas no caso autorizado; nenhuma sessão/código em logs |
| H02 | Acesso não cadastrado/inativo, revogação, alteração de perfil | Dados/admin bloqueados no servidor; nenhum envio para não cadastrado |
| H03 | Consulta, acompanhamento, indicadores, quantitativos e auditoria; conferir documento/evidência | Contagens e fontes da referência efetiva, recortes, paginação, zero/vazio; controles registrados separados da auditoria atual |
| H04 | Pesquisador e revisor de domínios distintos em implantação **versionada de teste**, se política permitir | Autenticação por e-mail, sem compartilhar a planilha; negar leitor na curadoria e autoaprovação |
| H05 | Inclusão/alteração nas oito entidades | Fila isolada com antes/depois, autor/justificativa; nenhuma gravação na base científica |
| H06 | Cotas/demanda por alvo, zero/vazio, QD e chaves compostas | Referências corretas, razão não editável, recortes e alertas |
| H07 | TSV válido/inválido, reenvio, conflito e mudança da base | Uma chamada de gravação por lote válido; nada em lote inválido; reenvio sem duplicidade |
| H08 | Aprovar/rejeitar, diagnóstico de lote, mudança posterior de referência | Revisão independente, revalidação, bloqueios explícitos, canApply=false |
| H09 | createCurationCheckpoint_ no editor | Nova planilha de checkpoint, digest e contagens conferidos, ID distinto, nenhuma alteração de ponteiro |
| H10 | rehearseCurationRecovery_ no editor | Nova planilha de ensaio, digest igual ao checkpoint, nenhum redirecionamento |
| H11 | Segurança, desempenho real e acessibilidade | Dois resumos de desempenho após H00 na mesma rodada; evidências manuais de latência, limites, acesso, navegador e acessibilidade |
| H12 | Conferência pós-teste | Base científica sem registros artificiais, versões/portões preservados, fila e arquivos de teste identificados |

Não confundir o modo /dev (somente editores do projeto) com /exec. Para testar usuários externos, após H01–H03, criar uma implantação versionada de teste como implantador, com acesso ANYONE (contas Google externas) ou ANYONE_ANONYMOUS **apenas se política permitir e houver autorização explícita**. A tela de login pode ser acessível a terceiros; dados dependem de sessão interna. Não distribuir o link amplamente. Rever segurança e quotas antes da ampliação. Não usar e-mails reais de terceiros sem consentimento/coordenação do piloto.

## Recuperação e reversão

- Suspender novas operações se surgir divergência de fila, lote parcial, problema de permissão ou vazamento.
- Desativar implantação candidata; preservar logs úteis sem OTP, tokens ou dados pessoais desnecessários. Manter fila e checkpoint intactos.
- Checkpoint e ensaio da fila são modos incompatíveis com o staging ativo; **não trocar Script Properties para apontar à cópia**. A recuperação operacional real ainda depende de autorização, comparação das mudanças posteriores ao checkpoint e procedimento testado.
- Nunca retornar a versão sem autenticação com acesso externo. Não alterar a base documental, o esquema, PL007/PL008 ou a publicação por simples sucesso do CI.

## Ponto de retomada após piloto

Registrar ID/versão do projeto e implantação de teste (em local privado), resultado H01–H12, data, conta implantadora, limitações e evidência de cada teste. Corrigir achados. Somente então elaborar fluxo de aplicação científica em **cópia distinta**: lote autorizado, chaves e grupos definitivos, atualização coerente das tabelas dependentes, versões, trilha, validação global e ensaio de recuperação integral. Separar publicação pública E10-C/E12. Nenhum teste H01–H12 foi declarado executado no Google nesta entrega; CI usa simulação.

## H11 — desempenho, segurança e experiência

Após H00, executar separadamente pilotEvidencePerformance_ e pilotEvidenceQualityPerformance_ na mesma rodada e referência. Guardar performance.json e quality_performance.json. A primeira rotina mede bootstrap, oferta, acompanhamento, perfil, comparação, seleção de recorte e referência final. A segunda mede referência inicial, seis grupos de auditoria e duas fontes de controles registrados e referência final. Resultados são tempos do servidor e caracteres JSON; não são bytes, SLA, validade científica ou latência do navegador. Orçamento preventivo de 120 s na segunda rotina entre chamadas; não interrompe chamada em andamento. Falha bloqueia o resumo. O [ensaio sintético em Node](ENSAIO_DESEMPENHO_SINTETICO.md) apenas orienta pontos quentes e não substitui estas medições reais.

Aferir separadamente latência no navegador e concorrência prudente, sem esgotar quotas. Conferir política Workspace, OTP, expiração/revogação e retorno de aba suspensa, vínculo institucional, troca de filtros, seletores paginados, referência obsoleta e limpeza da sessão. Testar teclado Tab/Enter/Escape, foco, leitor de tela, zoom 200%, contraste, celular e desktop. Não declarar conformidade WCAG por aprovação Chromium. Ver [PRE_IMPLANTACAO.md](PRE_IMPLANTACAO.md).

## Registro e portões

Usar [EVIDENCIAS_HOMOLOGACAO.md](EVIDENCIAS_HOMOLOGACAO.md) para registro privado e revisão formal. H04 pode ser explicitamente adiado (DEFERRED_EXTERNAL) quando faltar autorização/política, mas não conta como homologação integral. Todos os resultados do revisor mantêm canApply=false e canDeploy=false. Requer revisão humana, evidências de origem e aceite real.

Somente após H00–H12 e aceite pertinente, seguir [ENSAIO_CIENTIFICO.md](ENSAIO_CIENTIFICO.md) para pré-ensaio de leitura em cópia distinta; a escrita I5.B/I5.C segue bloqueada. Otimização I11.B depende de tempos reais. A face pública permanece suspensa. Histórico anterior integral no Git (commit 6c1085922e6f2ed69ec641ffa30790064bc81f1b).
