# Roteiro de desenvolvimento interno — E10-A

## Estado de referência e retomada — I15 concluída (07/12/2026)

PR #34 integrado em `a09b0f150543cf0e9c75e11fd73f6b83ece6ac80`; [CI PR](https://github.com/guimig/interno-observatorio-nacional-ingresso/actions/runs/47866350097) e [CI main](https://github.com/guimig/interno-observatorio-nacional-ingresso/actions/runs/47867141799) aprovadas. 217 verificações internas (incluindo 18 de pacote), 16 do contrato demonstrativo, 8 cenários de navegador (6 internos e 2 públicos sintéticos). [Pacote I14 da main](https://github.com/guimig/interno-observatorio-nacional-ingresso/actions/runs/47867141799/artifacts/16080652358), 23 arquivos verificados; retenção até 21/12/2026. Sem implantação Google.

**Contrato e base:** Conferência externa somente leitura em 07/12/2026, após RV323: referência 0.213/1.0-rc11, VS004/VS178, EM_HOMOLOGACAO/NAO_SUBMETIDA; 23 cabeçalhos, 298 campos e 20 chaves do catálogo/dicionário; 41.071 chaves preenchidas em 20 tabelas, zero duplicidades e zero lacunas internas nas colunas lidas. Referência idêntica antes/depois. Não equivale ao H00 executado no editor, não prova ausência de linhas finais sem chave, integridade referencial integral, consistência transacional ou permissões da conta que executará o aplicativo. A conferência inicial incluiu 29 tabelas/343 campos (auditoria/metadados), sem ausência. RV323 ajustou PL003 na base ativa: 235 controles estruturais ativos OK, somente VL214–219 SUPERADO, 18 substitutos VL1687–1704 OK; oito cenários negativos bloquearam na cópia, com retorno OK; 1705 linhas de Validacao idênticas à fonte após restauração. Checkpoint VS178 com oito intervalos idênticos; AL0899–AL0902, PL014 textual atualizado a rc11, ainda PENDENTE. Conteúdo/esquema mantidos; identidade mudou por checkpoint. Não houve escrita pela aplicação nem aprovação de release.

**Pacote:** conferência independente local dos 23 blobs Git e 23 hashes SHA-256, sintaxe de 14 GS e 8 scripts HTML, manifesto MYSELF/USER_DEPLOYING e ausência de executionApi. SHA-256 ZIP `ec875a8146203ab5bff6b453f982e03a731bcec11fc7c670f3ef28a0a51883a9`; relatório `86f037655292d7efaa0755fd4f32e1af7a2c24644607488da6d8334bc216a367`. Ver consolidação e guia de instalação.

**Próxima ação:** H00 real no projeto Apps Script novo, restrito e autorizado, configurar conta/segredo/roster e validar SOURCE_CONTRACT, AUTH_CONFIG, MAIL_QUOTA, isolamento da fila e rodada de evidências. A conferência externa não substitui essas rotinas. Não foi identificada ação conectada para criar/executar projeto Apps Script. Não informar credenciais no Git. PL007–PL012/PL014 pendentes, PL013 monitorar. I11.B depende de medições H11; I5.B/I5.C de aceite real e cópia distinta. Face pública suspensa. Reconciliação formal de eventos legados sem checkpoint continua pendente, separada da compatibilidade I15. Se esquema mudar, repetir conferência sem flexibilizar portão. A fonte científica pode avançar; iniciar rodada apenas com referência vigente e estável. O restante é histórico.

## Estado histórico — I14 (03/12/2026)

**Versão funcional integrada:** 0.11.10-dev, PR #29, commit 6c1085922e6f2ed69ec641ffa30790064bc81f1b. CI da candidata 46982650467 e da main 46991634068 aprovadas. 214 verificações internas após I13 e 8 cenários de navegador; pacote restrito de 23 arquivos. Não houve execução no Google Apps Script.

| Etapa | Estado |
|---|---|
| I1–I10, I11.A | Integradas |
| I12.A | Verificação independente registrada no checkpoint I12 |
| I12.B | Oito documentos prioritários consolidados e integrados |
| I12.C | 43 links relativos dos oito documentos conferidos contra a árvore Git, sem destinos ausentes; diff exclusivamente Markdown |
| I12.D | PR #30 integrado após CI 47007488284, commit 86053b6022e51a2cae43148c4bcf5e3ce494d2a6 |
| I13 | PR #31 integrado (5b3fe46ef01b4330978d1a3ffebc00902b19db50); CI 47081711601 e 47100054706 aprovadas |
| I14 | Integrada pelo PR #32, commit 0ff3c1ee5019ade713efee5a85fcccd387396c7a; CI 47100428885 e 47100593840 aprovadas; pacote da main conferido independentemente |
| H00–H12 | Pendentes de ambiente Google restrito e evidências reais |
| I11.B | Pendente de medições reais H11 |
| I5.B/I5.C | Bloqueadas por homologação e ensaio em cópia distinta |
| Face pública | Suspensa |

**Próxima ação:** iniciar H00 no projeto Apps Script restrito autorizado, conforme guia de instalação, utilizando [pacote aprovado e conferido da main](https://github.com/guimig/interno-observatorio-nacional-ingresso/actions/runs/47100593840/artifacts/15715593331) ou reconstrução verificada. A preparação em Git está concluída; não há novo desenvolvimento prioritário independente da homologação identificado. I11.B depende de medições H11 e I5.B/I5.C de aceite real e cópia distinta. Código funcional permanece 0.11.10-dev; H00–H12 dependem do ambiente Google restrito. Para operação, seguir [README](../README.md), [instalação](INSTALACAO_PILOTO.md), [homologação](HOMOLOGACAO.md) e [evidências](EVIDENCIAS_HOMOLOGACAO.md). Não interpretar checkpoints antigos como status vigente. O restante deste documento é histórico cronológico preservado; sua indicação de próxima ação vale apenas para a data/versão descrita. Nenhuma autorização automática de deploy, aplicação ou publicação.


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

## Ponto de retomada histórico — 0.8.0-dev

2026-12-02: v0.8.0-dev, preparação de homologação H00. PR #6 integrado após CI verde. PR #5 integrado com CI verde. PR #4 integrado com CI verde. PR #3 integrado com CI verde. PR #2 integrado com CI verde. PR #1 integrado após CI verde. Contrato real reconferido: conteúdo v0.75, esquema rc9; 19 cabeçalhos, 198 campos, 16 chaves primárias no catálogo/dicionário; 26.144 chaves preenchidas sem duplicidade observada. Fila separada, propostas de inclusão/alteração e revisão independente para Documentos, Evidencias, Processos, Ofertas, Campi, Cursos, Cotas_modalidade e Demanda_modalidade preparadas. Nenhum acesso direto à planilha para pesquisadores, nenhum write científico, nenhuma implantação. PL007/PL008 e base de homologação não alterados.

## A.3 — critérios de homologação e próxima entrega

- Criar fila por setupCuration_ em projeto de teste; confirmar ID distinto, marcador e permissões restritas. Não criar registros artificiais na pesquisa.
- Simular dois pesquisadores de organizações diferentes e um revisor; submeter documento/evidência, observar antes/depois, confirmar visibilidade e proibir autoaprovação.
- Testar envio repetido, erro de transporte, alteração de versão, conflito de registro, FK ausente, capacidade, configuração errada e revogação de sessão. Verificar que a base documental não recebeu nenhuma gravação.
- Fazer ensaio de aplicação em cópia isolada com contrato de eventos, chaves estáveis, relações, log, versão, aprovação e checkpoint. Não promover automaticamente; definir tratamento de duas propostas conflitantes antes de escrita real.
- A.4/A.5: formulários de Processos, Ofertas, Campi e Cursos adicionados; validação de FKs, domínios, números e alertas de sobreposição. Atribuir IDs definitivos somente no fluxo de aplicação validado.

## A.4/A.5 — aceite e sequência

- Testar perfis reais, referência de cada entidade, edição parcial, taxas e quantidades nulas/zero, domínio de tipos, vínculo campus–instituição–processo, grupo lógico e conflitos após revisão.
- Testar edição de campi/cursos sem alterar referências territoriais ou presumir identidade. Verificar aplicação de alerta de duplicidade e não agregação de remanescentes.
- Pendências: A.6 cotas e demanda por modalidade implementadas; outros indicadores e demanda agregada aguardam contrato científico, A.7 importação em lote integrada; A.8 diagnóstico de aplicação; A.9 checkpoint e ensaio isolado da fila; aplicação científica em cópia de testes, recuperação integral e versões ainda pendentes e A.10 exportação homologada. Priorizar contrato de aplicação e ensaio de recuperação antes de qualquer write científico. Não habilitar implantação externa sem piloto A.2–A.5.

## A.6 — critérios de aceite quantitativo

- Consultar a oferta por ID e conferir apenas linhas correspondentes, inclusive blocos não contíguos e reordenação de colunas; medir latência/quotas reais.
- Testar criação e atualização de par oferta–modalidade, zero/ausência, documento e qualidade, identidade imutável, revisão após alteração da fonte e denominador zero.
- Demanda por oferta e histórica: validar vínculo polimórfico, instituição, recorte e coorte; não imputar valores; razão somente em futura aplicação com denominador positivo.
- A.7: importação de propostas TSV em lote, prévia assinada, detecção de conflitos e gravação idempotente em uma chamada na fila isolada. A.8/A.9: aplicação em cópia isolada, reconciliação de tabelas dependentes, checkpoint e registro de versão; PL007/PL008 pendentes. Não escrever na homologação antes da prova real.

## A.7 — aceite e sequência

- Testar TSV com campos multilinha, cabeçalho técnico, vazio vs __NULO__, lote inválido, conflito, atualização concorrente e recorte. Confirmar que a gravação integral em uma chamada e a detecção de repetição funcionam no Sheets real.
- Testar falha de transporte com resultado incerto: repetir a mesma requisição; se detectar gravação parcial, bloquear e reconciliar manualmente.
- A.8: prévia de aplicação controlada; distinguir aprovação de aplicação; verificar chaves, dependências e regras de transformação. A.9: checkpoint e ensaio de recuperação em cópia distinta. Não ativar escrita científica antes de homologação real da fila e autorização explícita.

## A.8/A.9 — diagnóstico e recuperação da fila

- Implementado diagnóstico de propostas aprovadas (prévia sem aplicação), com revalidação, valores tipados, impactos, dependências conjuntas e requisitos científicos/governança.
- Implementado digest, auditoria de eventos/lotes, checkpoint e ensaio de recuperação da fila em arquivos distintos; funções exclusivas do editor, sem troca de ponteiro.
- Ponto impeditivo de implantação: projeto Apps Script ainda não criado/conectado neste fluxo; testes reais H01–H12 não executados. Veja docs/HOMOLOGACAO.md. Não declarar E11/E12 concluídas.
- Próxima etapa: executar piloto real e corrigir achados; então implementar aplicação científica autorizada em cópia de testes, conciliando tabelas e versões. A.10/E10-C exportação pública só de recortes homologados; fonte atual é candidata, não publicada. Não alterar portões ou fonte por aprovação de CI.

## H00 — preparação de homologação real

- Diagnóstico de pré-instalação editor-only e smoke test de leitura de todas as oito entidades, sem gravação ou envio de e-mail.
- Pacote de instalação com manifesto restrito, checksums e CI sem deploy. Identidade das chaves das projeções fixada no contrato.
- Passos para vinculação local via clasp documentados em docs/INSTALACAO_PILOTO.md. Nenhum projeto criado, nenhuma credencial configurada, nenhuma fila real criada.
- Retomada obrigatória: criação do projeto independente vazio pela conta autorizada, envio do pacote, H00 real, setupCuration_, H00/leituras e H01–H12. Só após homologação, aplicação científica em cópia isolada e recuperação integral.

## UX1 — ciclo pré-implantação solicitado em 02/12/2026

v0.9.0-dev: preservar autenticação, curadoria e portões; visão geral, navegação por áreas, login, tema, filtros, paginação, busca de referências e estados vazios; prévia pública independente apenas com dados fictícios. Teste de navegador com RPC simulada e capturas de desktop/celular; sem deploy, dados reais, configuração de Pages ou escrita científica. Próximos passos: revisão visual com pesquisadores, homologação H00–H12, otimização de listas por consulta incremental, fluxo científico de aplicação em cópia isolada e contrato de exportação pública E10-C. Não promover prévia a site público sem aprovação explícita.

## UX2 — refinamento da curadoria antes do piloto

v0.9.1-dev: subabas de proposta, importação e revisão, preservação de rascunhos em memória e confirmação de descarte contextual; cabeçalho móvel mais compacto e atalho de teclado no iframe. UX1 integrado via PR #8. Revisar resultado das capturas e testes de navegador; continuar pela busca incremental, fluxo de aplicação isolada e homologação H00–H12. Nenhuma alteração da fonte ou implantação; prévia pública permanece sintética.

## UX4–UX6 — v0.10.0-dev

Acompanhamento de sinais observáveis, cobertura documental e quantitativa, perfis por instituição, paginação por sinal, filtros e acesso à proveniência. Leitura compacta de cotas/demanda; nenhuma gravação ou divulgação. UX3 (busca incremental de referências de curadoria) continua pendente, assim como UX7 comparação metodologicamente controlada, UX8/UX9 prévias públicas quantitativas/históricas e UX10 acessibilidade/desempenho. Próxima prioridade: UX3, depois comparações descritivas por unidade de análise e prévia pública com dados sintéticos. Piloto H00–H12 ainda bloqueado pela ausência de projeto Apps Script. Não confundir presença de dados com completude científica.

## UX3 — retomada, v0.10.1-dev

PR #10 (UX4–UX6) e PR #11 (UX7–UX9, demonstração sintética) integrados após CI. UX3 implementa seleção inicial de até 40 opções por lista, pesquisa paginada no servidor, preservação de seleção e isolamento dos alvos quantitativos. Validar regressão e navegador antes de integrar. Próximas prioridades: UX10 (acessibilidade, desempenho e consistência de estados), comparação interna descritiva e contrato E10-C de exportação aprovada. H00–H12 e aplicação científica continuam pendentes; nenhuma implantação ou publicação.

## UX7 interno — v0.10.2-dev

Comparação autenticada por duas instituições e ano exato, usando a mesma leitura do modelo. Separa participação de titularidade, explicita recortes compartilhados e exclui ofertas sem vínculo institucional dos perfis. Somente contagens e presença de campos, sem somar vagas ou demanda. Validar CI, integrar após UX3. Próxima etapa UX10, revisão de acessibilidade, latência real e contrato E10-C. Nenhuma publicação ou alteração da base.

## UX10 — v0.10.3-dev

Refinamento de navegação por teclado, títulos acessíveis de diálogos, limpeza de sessão, carregamento e invalidação de resultados, além de função editor-only pilotPerformance_ para H11. PR dependente de UX7 interno (#13) e UX3 (#12). Testes Chromium e simulados não substituem aferição no Apps Script ou auditoria assistiva. Próxima etapa: consolidar CI/merges e E10-C, contrato de exportação somente de release aprovado; publicação e aplicação científica continuam bloqueadas até piloto e autorização.


## Checkpoint E10-C.2 — 02/12/2026

PRs #12–#15 integrados com CI aprovada; versão interna 0.10.3-dev. Nova frente: contrato sintético 0.2.0-draft (SIM-R02) com pacote único para painel e análises, cinco métricas, cotas, demanda e história normalizadas. Validar testes de integridade, build determinístico e Chromium; integrar após CI. Próximas etapas: revisão crítica pré-implantação, matriz de campos e metodologia de exportação (referência científica vigente), piloto H00–H12 e ensaio de aplicação em cópia distinta. Sem mudança de fonte, publicação, cache persistente ou implantação. Não usar o contrato sintético como portão de release científico.


## Checkpoint interno I1 — 02/12/2026

PRs #18 e #19 integrados com 12 verificações de matriz e 14 simulações aprovadas. Diretriz do usuário: por enquanto somente Google Apps Script; suspender avanço na face pública. I1 v0.11.0-dev: catálogo vivo Metricas e observações de Indicadores/Trajetoria; definições, filtros, contagens por fonte, valores literais, proveniência e isolamento da sessão. Testes e pacote restrito. Próximos passos I2 (detalhe quantitativo de oferta), I3 (demanda histórica), I4 (UX, desempenho e preparação H00–H12). Nenhuma mudança científica, deploy ou publicação. Integrar somente após CI.


## Checkpoint interno I2–I3 — 02/12/2026

v0.11.1-dev, dependente de I1 (#20). Detalhe de oferta, cotas verticais e quadro auxiliar, demanda por modalidade, vínculos documentais e evidências; nova aba de demanda histórica por instituição, nível e ano de ingresso exato. Leituras recortadas de tabelas quantitativas, páginas separadas, valores literais, nenhum cálculo ou escrita. Próxima prioridade I4 (revisão UX, desempenho e piloto H00–H12), I5 (ensaio em cópia isolada). Integrar após CI e revisar o contrato na referência científica vigente. Não avançar na face pública nem implantar.


## Checkpoint interno I4 — 02/12/2026

v0.11.2-dev, dependente de I2–I3 (#21) e I1 (#20). Atalhos de Acompanhamento para oferta e histórico, detalhe para proposta contextual de processo/oferta/cotas/demanda, seleção preservada e proteção de rascunhos. Contrato de leitura da candidata v0.11.1 conferido na base 0.91/VS055: 23 tabelas presentes, 283 campos de conteúdo declarados, 20 chaves e cabeçalhos físicos das cinco tabelas novas/ampliadas sem divergência. Não equivale a H00 real. Próxima etapa: validar e integrar #20, #21, I4 na ordem; gerar pacote restrito, revisar telas e executar H00–H12 quando houver projeto Apps Script; preparar aplicação em cópia isolada. Nenhuma escrita científica, implantação ou publicação; face pública congelada.


## Checkpoint interno I5.A — 02/12/2026

PR #21 aprovado em CI (135 verificações internas, 6 cenários de navegador no total; inclui o código do #20). Ambos integrados à main, versão 0.11.1-dev, commit 1f0e49f02e585b8f135e662fc58521d314e135b7. PR #22 ainda pendente de CI ao registrar este checkpoint. I5.A v0.11.3-dev: ensaio científico privado de leitura e simulação em memória contra cópia distinta, plano regenerado e digest, alvos, chaves, valores brutos/formulados e consistência da fila/referência; limites conservadores, nenhum gravador. 13 testes locais aprovados com hashes dos arquivos confirmados no repositório; regressão integrada aguarda CI. Retomar #22 e I5.A, homologar pacote no editor (H00–H12) e realizar ensaio em cópia isolada antes de implementar aplicação científica. Face pública congelada; nenhuma implantação, escrita científica ou cópia real.


## Checkpoint I6 — 02/12/2026

Main 0.11.1-dev, CI #21 aprovado e pacote baixado conferido (20/20 hashes SHA-256). #22 e #23 aguardam check-runs. I6 candidata 0.11.4-dev: cartões responsivos para indicadores, cotas e demanda por modalidade, cabeçalhos associados, foco e fechamento fixo de detalhes; desktop preservado. Quatro testes locais com o pacote 0.11.1-dev e somente Indicadores.html alterado, blob confirmado. CI integrada e H00–H12 ainda pendentes. Ver UX_INTERNA_RESPONSIVA.md. Retomar validação dos PRs empilhados e homologação restrita; I5.B somente em cópia distinta. Nenhuma escrita, implantação ou publicação.


## Checkpoint I7 — 02/12/2026

Consolidação da candidata 0.11.4-dev no PR #24, agora com base main e ancestrais #22/#23. 21/21 blobs de src conferidos, 13 testes de ensaio + 7 integrações locais + 4 resoluções e 3 perfis Chromium aprovados sobre a candidata completa com dados fictícios. Empacotador original executado; verificador independente e 11 testes adicionados à CI. Trigger push específico para a candidata, sem deploy. Ver docs/CONSOLIDACAO_CANDIDATA.md. Retomar conferindo CI do #24, corrigir falhas ou integrar conjunto após aprovação e preparar H00–H12. Main 0.11.1-dev até confirmação; não implantar nem escrever dados científicos. Face pública congelada.


## Checkpoint I8 — 02/12/2026

Main 0.11.4-dev consolidada no PR #24 (d03f8bd1e9482b65524e4a8e9f04334e87fe0eed), CI da candidata e main aprovadas, 164 verificações internas. Candidata 0.11.5-dev: registro estruturado de rodada, resumos privados H00/H11 e revisão formal H01–H12 offline. 14 novos testes locais, 7 integrações e 11 de pacote aprovados; aguarda CI integral. Ver docs/EVIDENCIAS_HOMOLOGACAO.md. Próxima etapa: integrar após CI, obter projeto Apps Script novo restrito e executar os testes reais. I5.B/I5.C ainda bloqueadas. Nenhuma escrita científica, implantação ou publicação.

## Checkpoint I9 — 02/12/2026

PR #25 integrado (0.11.5-dev, aa5ec65e55e52eca5812b6c4c43d41cf68bbb8a9). Candidata 0.11.6-dev: referência com checkpoint, evidência vinculada, aprovação antiga sinalizada/bloqueada no ensaio, atualização explícita e administrador ativo em H00. Ver REFERENCIA_CIENTIFICA.md. CI integral pendente. Próximo: I10 auditor de qualidade somente leitura. H00–H12 e aplicação científica continuam pendentes; face pública congelada.

## Checkpoint I10.A — 02/12/2026

Candidata 0.11.7-dev dependente de I9 (#26): auditoria somente leitura em seis grupos, painel autenticado, filtros, paginação, sinais com tabela/ID/linha/campo e escopo explícito. Dicionário e QD conferidos na base 0.92/VS056; MC001 permanece sem correção. CI integral pendente. Próximo I10.B: leitura de Validacao/Auditoria_integridade como registros históricos e ampliar regras conforme contrato, depois H00–H12. Sem escrita, deploy ou publicação.

## Checkpoint I10.B — 02/12/2026

Candidata 0.11.8-dev no PR #27 (dependência #26): duas vistas Qualidade — seis grupos de sinais atuais e leitura de controles registrados de Auditoria_integridade/Validacao. Base 0.92/VS056: 169 e 569 registros com chave distinta; Auditoria_integridade remete a conteúdo 0.40, Validacao não possui snapshot por linha. Testes adicionais e documentação em AUDITORIA_QUALIDADE_INTERNA.md. I9: 15 testes locais de evidências e 7 integrações simuladas aprovadas, arquivos do núcleo idênticos aos blobs GitHub. CI completa ainda necessária. Próximas prioridades: integrar #26/#27 após CI, verificar auditor no piloto, I10.C ampliar regras em escopo confirmado; I11 medir desempenho real e avaliar necessidade de índices/cache. H00–H12 dependem de projeto Apps Script autorizado. Sem escrita, implantação ou avanço público.

Complemento de validação I10.B: 16 testes locais de servidor aprovados, módulo Qualidade.gs idêntico ao blob remoto, mock corrigido. Verificar CI #26/#27; não integrar sem regressão completa.


Complemento de continuidade I10.B: PR #26 integrado (c40f8301); no PR #27, CI de servidor aprovada e UI desktop aprovada, mas regressão móvel (390/419 px) na vista de controles registrados. Corrigida a contenção do campo de busca e reforçada a regressão Chromium. Integração condicionada à CI verde da nova revisão; em seguida I11.A (instrumentação sem escrita, antes de cache), I10.C condicionado à evidência do contrato e do piloto. Nenhuma implantação.

## Checkpoint I10.C — 02/12/2026

I10.B integrado no PR #27, main 0.11.8-dev a928c3a5be19483cf09063af8c247b6b78366671, CI da candidata 46975200365 e main 46980067379 aprovadas (199 verificações internas; seis cenários internos de navegador; contrato demonstrativo e dois cenários públicos preexistentes). A candidata 0.11.9-dev na branch feat/i10c-cadeia-documental recuperou os commits 23f87d3 (auditor), baa8a65 (testes), 01a4529 (configuração), 192b989 (revisor), 8d50285 (UI teste) e 96e2295 (interface). Conferência restrita da base 0.103/VS067: Regras 74, Revisoes 212, Revisao_documento 882 e Documento_relacao 34 chaves distintas; Evidencia_alvo 2591 vínculos (460 Processos, 1824 Ofertas, 307 Regras). A extensão DOCUMENTAL utiliza projeções parciais e relações confirmadas no dicionário, sem ampliar o contrato operacional APP. CI integral ainda necessária. Próximo: integrar I10.C somente após CI; I11.A medir os seis grupos e duas fontes de controles registrados no editor, sem cache ou persistência. H00–H12 e aplicação em cópia isolada ainda pendentes. Sem escrita científica, deploy ou avanço público.

## Checkpoint I11.A — 02/12/2026

I10.C integrado pelo PR #28, main 0.11.9-dev, fffbaddf2988011f24829b03d3c23b8358919062. CI 46981873018 aprovada: 203 verificações internas, 16 contrato demonstrativo, 6 cenários internos e 2 públicos preexistentes. Candidata 0.11.10-dev: função privada pilotQualityPerformance_ mede seis grupos, duas fontes de controles registrados, referência inicial e final (10 verificações), com orçamento preventivo de 120 s entre chamadas, sem interromper chamada em andamento. Nova fase QUALITY_PERFORMANCE na mesma rodada, referência e versão, requerida por H11 após H00; revisor formal e testes alinhados. Sem cache, sem deploy ou escrita. CI integral pendente. Próximo: integrar I11.A após testes; medir no Apps Script real antes de otimização I11.B; H00–H12 continuam pendentes. Nenhum avanço público.

## Checkpoint I12 — 02/12/2026

I11.A integrado no PR #29, main 0.11.10-dev, commit 6c1085922e6f2ed69ec641ffa30790064bc81f1b. CI 46982650467 e CI main 46991634068 aprovadas: 207 verificações internas, 16 do contrato demonstrativo e 8 cenários Chromium (6 internos, 2 públicos sintéticos). Artefato 15661510068 (113928 bytes) baixado e verificado independentemente: SHA-256 ZIP f19343fda2562458cd2871b55a96901991a9ef2567e6acc72b487509c9db9e76; relatório 14a494e409120d711c338901d72300470e8a5cbdfbdb1bf9bbc80b06ac70f944; 23/23 hashes SHA-256 e Git blob SHA-1 coincidentes com src no commit integrado; 14 GS e 8 scripts HTML com sintaxe Node 22.16.0 aprovada. Manifesto MYSELF/USER_DEPLOYING, Sheets v4, escopos restritos e sem executionApi. Nenhuma execução real no Google. I12 consolida documentação e fortalece verificação offline de origem do pacote; próximo H00–H12 em projeto independente autorizado. I11.B depende de tempos reais e I5.B do aceite do piloto. Sem escrita científica, deploy ou publicação.

## Checkpoint I13 — 02/12/2026

I12 integrado no PR #30 (86053b6022e51a2cae43148c4bcf5e3ce494d2a6), CI 47007488284 aprovada; 43 links relativos conferidos sem destinos ausentes, oito arquivos Markdown, sem alteração funcional. I13 na branch feat/i13-verificador-origem: verificador opcional compara composição e SHA-256 dos bytes com árvore src de commit local explícito (SHA completo), sem confiar no relatório do artefato ou worktree. Preserva modo anterior, identificado como SELF_REPORTED_CHECKSUMS_ONLY. Sete testes adicionais preparados, inclusive omissão/extra/adulteração com hashes refeitos, referência inválida e alterações locais. Documentação de uso atualizada. CI integral pendente; não confundir correspondência de conteúdo com assinatura, aprovação ou execução Google. Sem alteração de src, versão funcional, dados, implantação ou publicação.

## Checkpoint I14 — 03/12/2026

I13 integrada no PR #31, 5b3fe46ef01b4330978d1a3ffebc00902b19db50; CI 47081711601 e main 47100054706 aprovadas (214 verificações internas, 18 de pacote, 16 do contrato demonstrativo e 8 cenários de navegador). I14 (feat/i14-portao-pacote-ci) exige verificação de composição/bytes contra HEAD antes do upload, gera pilot-verification.json e desabilita persistência de credenciais no checkout de servidor. Relatório não equivale a assinatura nem à aprovação integral da CI. Guias atualizados. CI e integração I14 pendentes. src, dados, manifesto e versão funcional 0.11.10-dev inalterados. Próximo: validar I14 e conferir pacote; homologação real permanece dependente do ambiente Google.

## Fechamento I14 — 03/12/2026

PR #32 integrado: 0ff3c1ee5019ade713efee5a85fcccd387396c7a; CI da candidata 47100428885 e da main 47100593840 concluídas com sucesso (214 verificações internas, 16 contrato demonstrativo, 8 cenários Chromium). Artefato da candidata 15714652788, SHA-256 ZIP 7945d9d122121bf4fe78861c884d5910e4a1e3cc7c6e80fa057ff85a2b9d56b2, commit efetivamente testado 756974c4d049f98e7d24964cf4234fa223d521ed. Artefato da main 15715593331 (114420 bytes), SHA-256 ZIP 9eb679725809d02cf7785d810beb168627318fc3a62e0e09819d1004002af818. Ambos baixados e conferidos independentemente: 25 arquivos (23 funcionais e dois relatórios), 23 hashes SHA-256 e correspondência dos blobs Git; bytes funcionais da main idênticos aos da candidata; SHA-256 pilot-checksums.json 14a494e409120d711c338901d72300470e8a5cbdfbdb1bf9bbc80b06ac70f944. Relatório GIT_COMMIT_BYTES_MATCH aponta ao commit correto, manifesto MYSELF/USER_DEPLOYING, NOT_PERFORMED. Sem assinatura, homologação real ou implantação. Evidência também registrada na conversa do PR #32. Próxima ação H00: projeto novo e restrito, configuração privada, fila isolada, quatro resumos de pré-diagnóstico e, depois, H01–H12. A sessão de trabalho no GitHub não dispõe de ação para criar/executar projeto Apps Script. Não inventar evidências ou ampliar o acesso. I11.B e I5.B/I5.C permanecem condicionadas. Nenhuma alteração funcional em src, na base científica ou na face pública. Este checkpoint é apenas documental; a referência do pacote aprovado continua sendo o commit de integração acima.
