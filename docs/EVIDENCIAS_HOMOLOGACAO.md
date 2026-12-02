# I8 — evidências de homologação (v0.11.5-dev)

## Escopo e situação

A versão anterior 0.11.4-dev foi integrada pelo PR #24, merge d03f8bd1e9482b65524e4a8e9f04334e87fe0eed, CI da candidata e da main aprovadas (164 verificações internas e 6 cenários de navegador). Base conferida v0.92/VS056, esquema 1.0-rc9, 23 tabelas, 297 campos, 20 chaves e 31.212 chaves preenchidas sem duplicidade observada. É uma fotografia prévia, não H00 executado. Nova versão 0.11.5-dev adiciona somente evidências do piloto; não modifica regras de consulta, curadoria, manifesto ou permissões.

As funções existentes de diagnóstico permanecem disponíveis. Os cinco invólucros privados pilotEvidence* verificam a versão antes/depois de cada fase, a identidade da rodada, os IDs e resultados esperados. Emitem um resumo PILOT_EVIDENCE_V1, sem copiar registros, e-mails, tokens, digests da fila ou mensagens de exceção. As funções originais também emitem seus diagnósticos habituais. Não há acesso via navegador, escrita em Sheets, envio de OTP, alteração de compartilhamento ou implantação. As rotinas são separadas para não concentrar tudo em uma execução longa.

## Instalação e execução

1. Somente após CI aprovada, seguir INSTALACAO_PILOTO.md: projeto novo e vazio, conta autorizada, privilégios mínimos, manifesto MYSELF/USER_DEPLOYING. Configurar autenticação e conferir isolamento da fila. O Google continua exigindo operação autorizada; não copiar segredos ao Git, chat ou evidências.
2. Em checkout privado, Node 22, inicializar uma pasta **fora do repositório**, nova e de acesso restrito:

```sh
node scripts/review-pilot.cjs init ../piloto-evidencias-001
```

3. O round.json nasce com os 12 testes H01–H12 PENDING. Copiar seu roundId de 32 caracteres para a Script Property PILOT_ROUND_ID no editor. É identificador de correlação, não credencial. Uma rodada por versão instalada e janela estável da referência; não reutilizar o ID em outro projeto. Se código, configuração relevante, fila de teste ou referência mudar de maneira incompatível, arquivar a rodada e iniciar outra. Manter um registro local restrito da conta e do projeto testado, separado dos resumos.
4. Executar pilotPreflight_ antes da criação da fila. Se os controles iniciais passarem, executar setupCuration_ somente uma vez, conforme roteiro. Depois executar as funções abaixo individualmente e copiar **somente o último JSON PILOT_EVIDENCE_V1** do log de cada execução para o arquivo indicado, sem a linha de timestamp do log:

| Fase | Função do editor | Arquivo |
|---|---|---|
| H00.1 | pilotEvidencePreflight_ | preflight.json |
| H00.2 | pilotEvidenceSmoke_ | smoke.json |
| H00.3 | pilotEvidenceMetrics_ | metrics.json |
| H00.4 | pilotEvidenceQuantitative_ | quantitative.json |
| H11, depois de H00 | pilotEvidencePerformance_ | performance.json |

A conferência da versão antes/depois não é transação e pode não detectar edição manual sem atualização da referência. Coordenar a janela de teste com a pesquisa; não interromper a coleta ou modificar a base sem autorização.

5. Verificar formalmente os arquivos com:

```sh
node scripts/review-pilot.cjs review ../piloto-evidencias-001
```

H00 PASS significa apenas que os quatro resumos são formalmente coerentes e declaram os controles esperados aprovados, não prova da origem. Saída PENDING ou BLOCKED mantém a etapa pendente. Depois de H00, executar H01–H12 do roteiro real. H11 requer também performance.json coerente na mesma referência e teste manual de desempenho, segurança e acessibilidade. No round.json, preencher cada teste somente após execução efetiva, com status PASS ou BLOCKED, checkedAt ISO UTC com milissegundos, e evidenceRef local opaca no formato EV-H01-001. Não inserir e-mails, tokens, URLs privadas ou conteúdo científico. Manter evidências originais em local protegido. Preservar versões anteriores do registro de aceite; não editar relatórios de máquina para forçar aprovação.

H04 pode ser marcado DEFERRED_EXTERNAL com justificativa/evidência privada se a autorização externa ainda não existir. Isso não conclui H04 nem H00–H12 integralmente. Não abrir acesso externo sem autorização específica e política Workspace confirmada.

## Resultado e limites

FORMAL_COMPLETE_REVIEW_REQUIRED: todos os registros formalmente completos, ainda exigem revisão humana e comprovação da origem. RESTRICTED_SCOPE_REVIEW_REQUIRED: H04 explicitamente adiado; não equivale ao aceite integral. PENDING/BLOCKED: não prosseguir como se homologado. Em todos os resultados canDeploy=false e canApply=false; nenhum comando envia código ou dados ao Google. O validador local não autentica quem produziu os JSONs, não prova identidade do projeto, execução real, evidências manuais, conformidade científica ou autorização. A regra atual exige a mesma referência em H00 e H11; se a pesquisa evoluir durante a rodada, repetir as verificações em nova rodada.

## Testes e retomada

14 cenários locais aprovados em Node 22: versões/rodadas divergentes, IDs de verificações, falha/ausência, mensagens privadas, registros manuais incompletos, desempenho, deferimento externo e arquivos adulterados. As rotinas Google são simuladas; não houve instalação. Também passaram 7 verificações locais de integração de curadoria e 11 de pacote, com geração dos 21 arquivos. A CI integral da nova candidata permanece necessária. Após aprovação, retornar ao piloto real H00–H12. I5.B/I5.C permanecem bloqueados; nenhuma nova implementação pública. Reversão por revert do PR, sem dados científicos alterados.

## Complemento I9 (0.11.6-dev)

Referência inclui checkpoint obrigatório. Rodadas anteriores não equivalem às novas; preservar JSON e usar a ferramenta da versão correspondente. O diagnóstico continua formal e não autentica projeto ou execução real.

## Complemento I11.A (0.11.10-dev)

H11 exige dois resumos independentes, posteriores ao H00, na mesma referência e rodada: performance.json (pilotEvidencePerformance_) e quality_performance.json (pilotEvidenceQualityPerformance_). A segunda rotina mede dez verificações: referência inicial, seis grupos atuais, duas fontes de controles registrados e referência final. Cada consulta solicita somente a primeira página, registra tempo do servidor e tamanho da resposta JSON em caracteres, sem linhas ou exceções originais. O orçamento preventivo de 120 s é verificado entre chamadas; não cancela uma chamada em curso. Se atingir o limite ou falhar uma leitura, o resumo não passa. A revisão formal não comprova desempenho adequado, validade científica, concorrência ou execução real. Não reutilizar rodadas de versões anteriores. Medir separadamente latência no navegador e acessibilidade. Sem cache persistente e sem autorização automática de aplicação ou implantação.
