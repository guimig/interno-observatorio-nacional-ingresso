# Instalação do piloto restrito — 0.11.11-dev

## 1. Portão de instalação

PR #34 integrado em `a09b0f150543cf0e9c75e11fd73f6b83ece6ac80`; [CI PR](https://github.com/guimig/interno-observatorio-nacional-ingresso/actions/runs/47866350097) e [CI main](https://github.com/guimig/interno-observatorio-nacional-ingresso/actions/runs/47867141799) aprovadas. 217 verificações internas (incluindo 18 de pacote), 16 do contrato demonstrativo, 8 cenários de navegador (6 internos e 2 públicos sintéticos). [Pacote I14 da main](https://github.com/guimig/interno-observatorio-nacional-ingresso/actions/runs/47867141799/artifacts/16080652358), 23 arquivos verificados; retenção até 21/12/2026. Sem implantação Google. A CI e o pacote da versão anterior 0.11.10-dev são históricos. Não instalar artefato rc9 contra rc11. Consulte [CONSOLIDACAO_CANDIDATA.md](CONSOLIDACAO_CANDIDATA.md). Isso não é homologação real nem autorização de acesso externo.

Criar projeto Apps Script novo, independente, vazio, exclusivo do piloto, em https://script.google.com/. A conta autorizada deve possuir preferencialmente apenas leitura da base científica e ser proprietária da fila isolada. Conferir identidade, projeto e permissões; não reutilizar projeto existente. Manifesto MYSELF / USER_DEPLOYING, V8, Sheets v4, escopos Sheets e envio de e-mail; sem executionApi. O escopo Sheets inclui escrita para fila/checkpoints, não autorização de modificar a base.

## 2. Obter e verificar o código

Preferir o artefato apps-script-piloto-restrito de uma [execução aprovada da main](https://github.com/guimig/interno-observatorio-nacional-ingresso/actions/workflows/ci.yml) da versão funcional 0.11.11-dev. Definir TRUSTED_COMMIT como o SHA completo dessa execução, conferido independentemente no GitHub; não extraí-lo do artefato. Em reconstrução, fazer checkout dessa referência (Node 22 e Git). Preservar artefatos antigos em local privado; não misturar versões.

```sh
git clone https://github.com/guimig/interno-observatorio-nacional-ingresso.git
cd interno-observatorio-nacional-ingresso
git checkout --detach "$TRUSTED_COMMIT"
node scripts/prepare-pilot.cjs
node tests/package.test.cjs
node scripts/verify-pilot.cjs dist 0.11.11-dev . "$TRUSTED_COMMIT"
```

Para artefato baixado, extrair em diretório vazio e executar o verificador com esse diretório, contendo pilot/ e pilot-checksums.json. Usar os dois argumentos adicionais de origem (repositório local confiável e SHA completo da fonte, como acima). Exigir GIT_COMMIT_BYTES_MATCH; SELF_REPORTED_CHECKSUMS_ONLY não verifica origem. Relatório não é assinatura. A partir de I14, o artefato inclui também pilot-verification.json: conferir o modo GIT_COMMIT_BYTES_MATCH, o commit efetivamente usado na execução (em PR pode ser um merge sintético; preferir artefatos da main), a versão e o hash do relatório de checksums. Obter a referência confiável do GitHub independentemente do ZIP e repetir a verificação local. Nenhum dos dois JSONs é arquivo a enviar ao Apps Script. Em divergência, parar. O empacotador recusa destino existente.

## 3. Instalar somente no projeto novo

Opção manual: copiar os 23 arquivos de pilot/ com nomes e tipos corretos (GS, HTML e appsscript.json; habilitar visualização do manifesto). Não copiar testes, scripts Node, evidências ou credenciais.

Opção local com clasp: habilitar API Apps Script na conta autorizada em https://script.google.com/home/usersettings; consultar https://developers.google.com/apps-script/guides/clasp e https://github.com/google/clasp para a versão instalada. Em terminal privado:

```sh
npm install -g @google/clasp
clasp login
clasp show-authorized-user
```

Criar .clasp.json local, ignorado pelo Git, com scriptId do projeto novo conferido e rootDir apontando exclusivamente para ./dist/pilot (ajustar ao caminho do pacote verificado):

```json
{"scriptId":"ID_DO_PROJETO_NOVO_E_VAZIO","rootDir":"./dist/pilot"}
```

```sh
clasp show-file-status
clasp push
clasp open-script
```

Conferir conta, ID e lista antes do push, que substitui conteúdo remoto. Não usar --force. Se comandos divergirem na versão instalada, verificar a ajuda local; não contornar permissões. Nenhum deploy automático por Actions.

## 4. Configuração privada e isolamento

No editor, confirmar manifesto, serviço Sheets v4 e escopos. Configurar Script Properties:

- AUTH_SECRET: 32 bytes aleatórios em hex (64 caracteres), gerados localmente, por exemplo com openssl rand -hex 32.
- AUTH_USERS_JSON: objeto JSON contendo primeiro administrador autorizado, por exemplo {"admin@example.org":{"role":"ADMIN","active":true}}; substituir pelo e-mail real.
- PILOT_ROUND_ID: configurar após inicialização da rodada privada, conforme [EVIDENCIAS_HOMOLOGACAO.md](EVIDENCIAS_HOMOLOGACAO.md).

Nunca registrar segredo, cadastro real, .clasprc.json, ID de projeto/fila ou tokens no Git/chat. Executar pilotPreflight_ antes da fila: SOURCE_CONTRACT, AUTH_CONFIG, MAIL_QUOTA devem passar; STAGING_CONFIG inicialmente bloqueado é esperado. Executar setupCuration_ uma vez após confirmar conta e permissões. Conferir fila privada recém-criada, ID distinto da fonte, proteção e compartilhamento. Se falhar parcialmente, investigar sem redirecionar propriedades nem apagar arquivos.

## 5. H00 e continuidade

Seguir [HOMOLOGACAO.md](HOMOLOGACAO.md) e [EVIDENCIAS_HOMOLOGACAO.md](EVIDENCIAS_HOMOLOGACAO.md); passo a passo do operador em [CHECKLIST_H00.md](CHECKLIST_H00.md). Após criar fila, executar quatro resumos H00 (preflight, smoke, metrics, quantitative); depois os testes manuais H01–H12 e os dois resumos H11 (performance e quality_performance). Guardar somente evidências permitidas, fora do Git. Testar /dev como implantador. Não abrir acesso externo por sucesso da CI ou H00.

O contrato operacional prevê 23 abas/298 campos; auditorias especializadas usam projeções adicionais. Conferir referência e checkpoint efetivos na execução. A última fotografia documental conhecida (0.103/VS067) não é prova de versão vigente nem H00 real. A leitura antes/depois não garante transação. Ver [PRE_IMPLANTACAO.md](PRE_IMPLANTACAO.md) para riscos residuais.

Estado em 07/12/2026: pacote 0.11.11-dev aprovado e conferido, instalação e H00–H12 não executados. Referência atual observada 0.213/VS178, rc11; reconferir antes de H00. Não foi encontrada capacidade conectada para criar/executar projeto Apps Script neste fluxo. Histórico anterior integral no commit 6c1085922e6f2ed69ec641ffa30790064bc81f1b.
