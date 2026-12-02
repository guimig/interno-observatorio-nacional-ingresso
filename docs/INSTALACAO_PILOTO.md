# Instalação do piloto restrito — v0.10.4-dev

## Objetivo e limites

O repositório privado é a fonte do código. O projeto deve ser **novo, independente, exclusivo do piloto**, sem implantação pública e sem vínculo a uma planilha. A base de pesquisa atual continua somente leitura na lógica da aplicação; o escopo Sheets é amplo para permitir criar/gravar fila e checkpoints. Preferir conta de implantação que possua somente leitura da base científica e seja proprietária da fila de teste. Não usar token de outro projeto, não compartilhar credenciais ou conceder acesso adicional sem necessidade.

O workflow de CI não implanta no Google. Ele prepara um pacote de código com manifesto restrito e checksums. Não inclui .clasp.json, .clasprc.json, segredos, cadastro real, dados científicos ou IDs de uma implantação Google.

## 1. Criar o projeto

- Na conta de implantação autorizada, abrir https://script.google.com/ e criar um projeto independente vazio, denominado "Observatório Nacional do Ingresso — piloto interno".
- Conferir conta, título e ID do projeto em Configurações. Não usar um projeto existente.
- Opção de instalação manual: copiar todos os arquivos de src para o novo projeto com os nomes e tipos corretos (GS, HTML e manifesto appsscript.json; mostrar manifesto nas configurações).
- Opção recomendada para reduzir trabalho: usar clasp local, com Node 22 e API Apps Script habilitada em https://script.google.com/home/usersettings. Instalar versão atual de clasp seguindo https://developers.google.com/apps-script/guides/clasp e https://github.com/google/clasp. O projeto usa apenas JavaScript V8, sem compilação ou bibliotecas externas.

## 2. Envio com clasp (somente projeto novo, vazio)

Em terminal local, com acesso ao GitHub privado:

```sh
git clone https://github.com/guimig/interno-observatorio-nacional-ingresso.git
cd interno-observatorio-nacional-ingresso
node tests/test.cjs
node tests/auth.test.cjs
node tests/curation.test.cjs
node scripts/prepare-pilot.cjs
npm install -g @google/clasp
clasp login
clasp show-authorized-user
```

Criar localmente, na raiz clonada, o arquivo **.clasp.json** (ignorado pelo Git), substituindo apenas o ID pelo ID verificado do projeto novo:

```json
{"scriptId":"ID_DO_PROJETO_NOVO_E_VAZIO","rootDir":"./dist/pilot"}
```

```sh
clasp show-file-status
clasp push
clasp open-script
```

O push substitui o conteúdo remoto: conferir antes se o alvo é o novo projeto vazio e se a lista de arquivos contém somente o pacote. Não usar --force nem apontar para outro projeto. Se a confirmação de conta/ID falhar, interromper. Nenhuma implantação automática por Actions.

## 3. Pré-diagnóstico H00 e preparação

No editor, conferir manifesto MYSELF / USER_DEPLOYING, serviço avançado Sheets v4 e escopos. Configurar Script Properties AUTH_SECRET (32 bytes aleatórios gerados localmente, 64 caracteres hex) e AUTH_USERS_JSON (primeiro administrador autorizado; ver README). Nunca enviar o segredo ou arquivo .clasprc.json pelo chat ou commit.

Executar `pilotPreflight_` no editor. SOURCE_CONTRACT, AUTH_CONFIG, MAIL_QUOTA devem passar; antes de configurar a fila, STAGING_CONFIG ficará bloqueado. A função é somente leitura, não envia e-mail nem cria arquivo. Executar `setupCuration_` uma única vez, após confirmar a conta e permissões; conferir a planilha recém-criada, ID distinto da base e compartilhamento restrito. Reexecutar `pilotPreflight_` e `pilotReadSmoke_`. O primeiro verifica estrutura, chaves preenchidas, versões, quota e fila. O segundo percorre leituras reais de consulta e curadoria de todas as oito entidades, incluindo um recorte de cada tabela quantitativa, sem escrita.

Registrar os resultados, sem incluir e-mails, tokens, segredo, planilha de fila ou conteúdo dos registros no Git. Se algum teste falhar, não habilitar acesso externo. Quando H00 passar, usar o roteiro H01–H12 em HOMOLOGACAO.md e testar /dev apenas como implantador. Não confundir passagem de H00 com homologação.

## 4. Estado observado (2026-12-02)

Base consultada via conector de planilhas, VS004, conteúdo 0.75, esquema 1.0-rc9, estado EM_HOMOLOGACAO/NAO_SUBMETIDA. 19 cabeçalhos com 198 campos esperados presentes e sem duplicidades; 16 projeções de conteúdo com chaves coerentes no catálogo/dicionário. Foram conferidas 26.144 chaves preenchidas nessas 16 tabelas, sem duplicidade observada. Versão 0.75 conferida novamente ao final. Não equivale a snapshot transacional nem validação global de FKs/linhas vazias. Nenhuma gravação na base.

Não foi encontrado projeto Apps Script correspondente na busca por Observatório nas contas DAP e funcional; não há ação conectada para criação/configuração de projeto Apps Script no fluxo utilizado. H00 foi preparado para execução futura no editor; H01–H12 e acesso externo ainda não realizados.

Complemento: para H11, executar pilotPerformance_ depois do pré-diagnóstico H00 e registrar exclusivamente resultados agregados. Não interpretar medições simuladas como latência real.

Revisar também [PRE_IMPLANTACAO.md](PRE_IMPLANTACAO.md), com os riscos residuais de OTP, permissões, concorrência e aceite adicional.

Complemento v0.11.0-dev: o pacote inclui Indicadores.gs e Indicadores.html. H00 verifica 22 tabelas/263 campos e 19 projeções de chaves; executar também pilotMetricsRead_ após H00. A verificação de 19 tabelas/198 campos acima é uma fotografia histórica, não resultado real da nova versão.

Complemento v0.11.1-dev: pacote inclui Quantitativos.gs e Quantitativos.html. H00 prevê 23 tabelas, 297 campos e 20 projeções de chaves. Após H00 executar pilotMetricsRead_ e pilotQuantitativeRead_. Os números de testes simulados não substituem verificação no Google.


## Complemento de consolidação I7 — 0.11.4-dev (candidata)

Antes de usar o pacote, conferir CI integral aprovada para o commit de origem. Ver docs/CONSOLIDACAO_CANDIDATA.md. O pacote de 21 arquivos inclui EnsaioCientifico.gs, somente leitura. Executar o verificador em checkout privado: node scripts/verify-pilot.cjs DIRETORIO_EXTRAIDO 0.11.4-dev e conferir o SHA-256 do relatório com a origem confiável. A verificação local não habilita implantação nem substitui H00–H12. Os números históricos deste documento não equivalem a teste real da candidata.

## Complemento I8 — evidências da homologação

Para a versão 0.11.5-dev, seguir também [EVIDENCIAS_HOMOLOGACAO.md](EVIDENCIAS_HOMOLOGACAO.md) e gerar uma rodada privada antes de executar os cinco resumos no editor. O manifesto e os 21 arquivos de src continuam restritos. Não copiar scripts Node ou evidências para o projeto Apps Script. A análise dos JSONs é formal, não prova execução real nem autoriza implantação ou escrita.

## Complemento I9–I10.A

A candidata 0.11.7-dev inclui checkpoint na referência (23 abas/298 campos) e Qualidade.gs/Qualidade.html (23 arquivos no pacote). A área Qualidade é exclusivamente diagnóstica; verificar os seis grupos durante o piloto e registrar tempos/limitações. Não editar metadados para forçar aprovação. Ver REFERENCIA_CIENTIFICA.md e AUDITORIA_QUALIDADE_INTERNA.md.

Complemento I10.B (0.11.8-dev): a área Qualidade inclui Controles registrados. Conferir leitura de Auditoria_integridade e Validacao separada das verificações atuais, sem considerar os resultados históricos como nova auditoria. Os 23 arquivos de src e o manifesto restrito permanecem o pacote previsto.

Complemento I10.C (0.11.9-dev): conferir no piloto os vínculos DOCUMENTAL de Regras, Revisoes, Revisao_documento e Documento_relacao, com projeções parciais, além dos três domínios de Evidencia_alvo. Não interpretar sinais como confirmação da autenticidade ou autorização de correção. Pacote de 23 arquivos e manifesto restrito preservados.
