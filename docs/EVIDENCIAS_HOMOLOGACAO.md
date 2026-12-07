# Evidências de homologação — 0.11.11-dev

As seis rotinas privadas verificam versão e checkpoint antes/depois de cada fase, identidade da rodada e verificações esperadas. Os resumos PILOT_EVIDENCE_V1 não incluem registros científicos, e-mails, tokens, digests da fila ou mensagens originais de exceção. Não escrevem na base, enviam OTP, alteram permissões ou implantam código. A CI da versão 0.11.11-dev aprovou 16 testes de evidências simuladas; a rodada real exige referência vigente (última observada 0.213/VS178) e evidências próprias; H00–H12 reais ainda pendentes.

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
| H11, depois de H00 | pilotEvidenceQualityPerformance_ | quality_performance.json |

A conferência da versão antes/depois não é transação e pode não detectar edição manual sem atualização da referência. Coordenar a janela de teste com a pesquisa; não interromper a coleta ou modificar a base sem autorização.

5. Verificar formalmente os arquivos com:

```sh
node scripts/review-pilot.cjs review ../piloto-evidencias-001
```

H00 PASS significa apenas que os quatro resumos são formalmente coerentes e declaram os controles esperados aprovados, não prova da origem. Saída PENDING ou BLOCKED mantém a etapa pendente. Depois de H00, executar H01–H12 do roteiro real. H11 requer performance.json e quality_performance.json coerentes na mesma referência e teste manual de desempenho, segurança e acessibilidade. No round.json, preencher cada teste somente após execução efetiva, com status PASS ou BLOCKED, checkedAt ISO UTC com milissegundos, e evidenceRef local opaca no formato EV-H01-001. Não inserir e-mails, tokens, URLs privadas ou conteúdo científico. Manter evidências originais em local protegido. Preservar versões anteriores do registro de aceite; não editar relatórios de máquina para forçar aprovação.

H04 pode ser marcado DEFERRED_EXTERNAL com justificativa/evidência privada se a autorização externa ainda não existir. Isso não conclui H04 nem H00–H12 integralmente. Não abrir acesso externo sem autorização específica e política Workspace confirmada.

## Resultado e limites

FORMAL_COMPLETE_REVIEW_REQUIRED: todos os registros formalmente completos, ainda exigem revisão humana e comprovação da origem. RESTRICTED_SCOPE_REVIEW_REQUIRED: H04 explicitamente adiado; não equivale ao aceite integral. PENDING/BLOCKED: não prosseguir como se homologado. Em todos os resultados canDeploy=false e canApply=false; nenhum comando envia código ou dados ao Google. O validador local não autentica quem produziu os JSONs, não prova identidade do projeto, execução real, evidências manuais, conformidade científica ou autorização. A regra atual exige a mesma referência em H00 e H11; se a pesquisa evoluir durante a rodada, repetir as verificações em nova rodada.

## Medições H11 e continuidade

A segunda rotina mede dez verificações: referência inicial, seis grupos de auditoria, duas fontes de controles registrados e referência final. Cada consulta solicita a primeira página; mede tempo do servidor e caracteres JSON, não bytes transmitidos. Orçamento preventivo de 120 segundos verificado entre chamadas, sem cancelamento de chamada em curso. Falha ou limite atingido bloqueia o resumo. Aferir separadamente navegador, concorrência prudente e acessibilidade, conforme HOMOLOGACAO.md. Nenhum cache persistente ou autorização automática. Rodadas anteriores não equivalem à versão atual; arquivar sem editar e iniciar nova rodada. Histórico I8–I11 preservado no commit 6c1085922e6f2ed69ec641ffa30790064bc81f1b e no ROADMAP.md.
