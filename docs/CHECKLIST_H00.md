# Checklist executável do H00 — 0.11.11-dev

Guia curto para o operador. Resume, sem acrescentar comportamento, o que já está em [INSTALACAO_PILOTO.md](INSTALACAO_PILOTO.md), [HOMOLOGACAO.md](HOMOLOGACAO.md) e [EVIDENCIAS_HOMOLOGACAO.md](EVIDENCIAS_HOMOLOGACAO.md); em divergência, valem esses documentos e o código de `src/Piloto.gs`. H00–H12 reais continuam pendentes: este checklist não é execução nem aprovação de nada. Não registrar no Git segredos, e-mails reais, IDs de projeto/planilha/fila, `.clasprc.json`, tokens ou conteúdo científico.

## 0. Antes de abrir o editor

- [ ] Pacote de 23 arquivos verificado a partir de um commit confiável, com `GIT_COMMIT_BYTES_MATCH` (INSTALACAO_PILOTO, seção 2).
- [ ] **Validade do pacote I14 da main: retenção até 21/12/2026.** Após essa data o artefato pode não estar mais disponível. Para regerar a partir do commit confiável (Node 22, `TRUSTED_COMMIT` = SHA completo conferido no GitHub):
  ```sh
  git checkout --detach "$TRUSTED_COMMIT"
  node scripts/prepare-pilot.cjs
  node tests/package.test.cjs
  node scripts/verify-pilot.cjs dist 0.11.11-dev . "$TRUSTED_COMMIT"
  ```
  O empacotador recusa `dist/pilot` ou `dist/pilot-checksums.json` já existentes: remover os artefatos locais antes de repetir. Exigir `GIT_COMMIT_BYTES_MATCH`; `SELF_REPORTED_CHECKSUMS_ONLY` não verifica origem.
- [ ] Projeto Apps Script **novo, vazio e exclusivo do piloto**, com a conta autorizada (privilégio mínimo; preferencialmente só leitura da base; proprietária da fila isolada).
- [ ] Pasta de evidências **fora do repositório**, de acesso restrito: `node scripts/review-pilot.cjs init ../piloto-evidencias-001`.

## 1. No editor do Apps Script

1. Instalar os 23 arquivos de `pilot/` (GS, HTML e `appsscript.json`; habilitar a visualização do manifesto) ou usar `clasp push` conforme INSTALACAO_PILOTO, seção 3. Não copiar testes, scripts Node, evidências nem os JSONs de checksums. Não usar `--force`.
2. Conferir manifesto MYSELF / USER_DEPLOYING, V8, serviço Sheets v4 e escopos (Sheets e envio de e-mail; sem `executionApi`).
3. Em Propriedades do script, configurar `AUTH_SECRET` (64 caracteres hex, gerados localmente, por exemplo `openssl rand -hex 32`) e `AUTH_USERS_JSON` (primeiro administrador).
4. Copiar o `roundId` de 32 caracteres do `round.json` (criado pelo `init`) para a propriedade `PILOT_ROUND_ID`. É identificador de correlação, não credencial; uma rodada por versão instalada e janela estável da referência.

## 2. Fases, função e critérios

Executar uma função por vez, no seletor de funções do editor, em ordem. Para cada fase de evidência, copiar **somente o último JSON `PILOT_EVIDENCE_V1`** do log da execução, sem a linha de timestamp, para o arquivo indicado na pasta privada.

| Ordem | Função | Esperado | Falha / ação |
|---|---|---|---|
| 1 | `pilotPreflight_` | SOURCE_CONTRACT, AUTH_CONFIG e MAIL_QUOTA passam. STAGING_CONFIG **bloqueado é esperado** antes de criar a fila. | Qualquer outro bloqueio: corrigir a causa e repetir; não seguir. |
| 2 | `setupCuration_` | Somente após o passo 1 e conferência de conta e permissões. Executar **uma única vez**. Cria a fila isolada. É operação preparatória, não verificação H00. | Falha parcial: investigar sem redirecionar propriedades nem apagar arquivos. Conferir ID da fila distinto da fonte, proteção e compartilhamento. |
| 3 | `pilotEvidencePreflight_` (H00.1) → `preflight.json` | Resumo com verificações esperadas aprovadas, referência e checkpoint antes/depois idênticos. | Erro ou verificação reprovada: corrigir e repetir; não editar o JSON. |
| 4 | `pilotEvidenceSmoke_` (H00.2) → `smoke.json` | Idem. | Idem. |
| 5 | `pilotEvidenceMetrics_` (H00.3) → `metrics.json` | Idem. | Idem. |
| 6 | `pilotEvidenceQuantitative_` (H00.4) → `quantitative.json` | Idem. | Idem. |

Notas, conforme o código e a documentação:

- Os resumos são somente leitura: `readOnly` verdadeiro, `canApply` falso e `canDeploy` falso; não gravam na base, não enviam OTP, não alteram permissões nem implantam código.
- `PILOT_ROUND_ID` ausente ou inválido interrompe as rotinas de evidência.
- A conferência de versão antes/depois não é transação. Não modificar a base nem interromper a coleta da pesquisa durante a janela.
- Se código, configuração relevante, fila de teste ou referência mudar de forma incompatível, arquivar a rodada e iniciar outra; não reutilizar o ID em outro projeto.
- H11 (`pilotEvidencePerformance_` e `pilotEvidenceQualityPerformance_`) só depois de H00, na mesma rodada e referência; ver HOMOLOGACAO.md. Tempos do ensaio sintético em Node ([ENSAIO_DESEMPENHO_SINTETICO.md](ENSAIO_DESEMPENHO_SINTETICO.md)) não os substituem.

## 3. Validação formal e critério de resultado

Na pasta privada:

```sh
node scripts/review-pilot.cjs review ../piloto-evidencias-001
```

- **H00 PASS** significa apenas que os quatro resumos são formalmente coerentes e declaram os controles esperados aprovados; não prova a origem nem a execução real.
- `PENDING` ou `BLOCKED`: a etapa continua pendente; não prosseguir como se homologado e não editar relatórios para forçar aprovação.
- Só então executar os testes manuais H01–H12.

## 4. Onde guardar as evidências (privadas, fora do Git)

- Pasta `../piloto-evidencias-001` (ou equivalente), fora do checkout, de acesso restrito: `round.json`, `preflight.json`, `smoke.json`, `metrics.json`, `quantitative.json` e depois `performance.json` e `quality_performance.json`.
- Registro local restrito da conta e do projeto testados, separado dos resumos.
- No `round.json`, preencher cada teste só após execução efetiva (PASS ou BLOCKED, `checkedAt` ISO UTC com milissegundos, `evidenceRef` opaca como `EV-H01-001`). Não inserir e-mails, tokens, URLs privadas ou conteúdo científico.
- Preservar versões anteriores do registro; arquivar rodadas antigas sem editar.

## 5. Parar e não prosseguir se

- o verificador de origem divergir, ou o projeto Apps Script não for novo e exclusivo;
- qualquer controle fora do esperado do item 2, ou `PILOT_ROUND_ID` inconsistente;
- a referência (versão/checkpoint) mudar durante a rodada;
- houver dúvida sobre permissões da conta ou isolamento da fila.

Sucesso da CI ou do H00 não autoriza acesso externo.
