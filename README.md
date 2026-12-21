# Observatório Nacional do Ingresso — ambiente interno

Aplicação de pesquisa em Google Apps Script, com código no GitHub privado. Consulta, acompanhamento e curadoria do ingresso no ensino médio integrado (EMI) da Rede Federal. A base científica é somente leitura para a aplicação; a curadoria registra propostas numa fila isolada.

## Estado atual — 0.11.11-dev integrada / I15 (07/12/2026)

- Compatibilidade de leitura com o esquema 1.0-rc11. Referência científica observada: conteúdo 0.213, VS004, checkpoint VS178, em HOMOLOGACAO. Conferência somente leitura: 23 tabelas e 298 campos operacionais, 20 chaves do catálogo; incluindo projeções de auditoria e metadados, 29 tabelas e 343 campos requeridos, sem ausência de cabeçalho/dicionário ou divergência nas 20 chaves. Não equivale a teste H00, homologação científica ou verificação integral de dados.
- PR #34 integrado em `a09b0f150543cf0e9c75e11fd73f6b83ece6ac80`; [CI PR](https://github.com/guimig/interno-observatorio-nacional-ingresso/actions/runs/47866350097) e [CI main](https://github.com/guimig/interno-observatorio-nacional-ingresso/actions/runs/47867141799) aprovadas. 217 verificações internas (incluindo 18 de pacote), 16 do contrato demonstrativo, 8 cenários de navegador (6 internos e 2 públicos sintéticos). [Pacote I14 da main](https://github.com/guimig/interno-observatorio-nacional-ingresso/actions/runs/47867141799/artifacts/16080652358), 23 arquivos verificados; retenção até 21/12/2026. Sem implantação Google. A versão rc9/0.11.10-dev anterior é histórica; não instalar contra rc11. H00–H12 reais ainda não realizados.
- Conferência externa somente leitura em 07/12/2026, após RV323: referência 0.213/1.0-rc11, VS004/VS178, EM_HOMOLOGACAO/NAO_SUBMETIDA; 23 cabeçalhos, 298 campos e 20 chaves do catálogo/dicionário; 41.071 chaves preenchidas em 20 tabelas, zero duplicidades e zero lacunas internas nas colunas lidas. Referência idêntica antes/depois. Não equivale ao H00 executado no editor, não prova ausência de linhas finais sem chave, integridade referencial integral, consistência transacional ou permissões da conta que executará o aplicativo. PL003 passou a OK em RV323, sem liberação da base. PL007–PL012 e PL014 pendentes; PL013 monitorar.
- A mudança mantém projeções e autorização existentes; não habilita novas tabelas no leitor operacional, escrita científica, deploy ou publicação. Extremos históricos de Pontuacao_historica exigem revisão de supressão; não expor automaticamente. I11.B depende de medições reais e I5.B/I5.C de aceite e ensaio em cópia distinta.

## Funcionalidades

| Área | Escopo |
|---|---|
| Consulta | Instituições, processos, ofertas e detalhes documentais; filtros, paginação e proveniência |
| Acompanhamento | Cobertura descritiva, perfis institucionais e comparação no mesmo ano/recorte |
| Indicadores | Catálogo, observações literais de Indicadores/Trajetoria e fontes |
| Quantitativos | Oferta, cotas, demanda por modalidade e histórico; preservação de zero e ausência |
| Qualidade | Seis grupos de auditoria atual, cadeia documental e leitura separada dos controles registrados |
| Curadoria | Propostas em oito entidades, importação TSV, revisão independente, diagnóstico de aplicação |
| Administração | Cadastro de usuários, sessões revogáveis, auditoria da fila; checkpoints e ensaio de recuperação no editor |
| Ensaio científico | Simulação somente em memória contra cópia distinta, sem gravador |

Contagens cadastrais não são indicadores científicos homologados. Não somar universos sobrepostos; preservar recortes, qualidade e proveniência. PNP permanece separada. Nenhum resultado de auditoria certifica autenticidade ou completude documental.

## Arquitetura e segurança

- `src/Auth.gs`: OTP por e-mail e controle de sessão; `Config.gs`, `Repository.gs`, `Services.gs`: contrato de dados, projeções e fronteira de autorização.
- Módulos GS/HTML de Pesquisa, Indicadores, Quantitativos, Qualidade e Curadoria; `Piloto.gs`: diagnósticos privados do editor; `EnsaioCientifico.gs`: leitura e simulação.
- Perfis ADMIN (administração, pesquisa, propostas e revisão; pode decidir as próprias propostas, com marca de autorrevisão na trilha), REVIEWER (pesquisa, propostas e revisão independente), RESEARCHER (consulta e propostas), READER (leitura). O servidor verifica autorização a cada operação. Sem cadastro aberto; máximo inicial de 50 usuários. REVIEWER não decide a própria proposta.
- OTP de 8 dígitos, 10 minutos, até cinco tentativas, limites de envio (1/min e 4/h por e-mail, 60/dia global, sujeitos à quota). Sessão em memória por até 8 horas; recarregar exige login. Novo login substitui sessão anterior; alterações de acesso revogam sessão/desafio. OTP comprova acesso à caixa postal, não MFA. Não elimina abuso de quota ou comprometimento de e-mail.
- Escopos Sheets e MailApp; a conta implantadora deve ter privilégio mínimo. Nunca compartilhar a base ou fila para contornar autenticação. Referência antes/depois não é transação. Fila aditiva com limite de 2.000 eventos; digest não é assinatura inviolável.
- Aprovação de proposta e diagnóstico não aplicam dados. `canApply=false`. Sem deploy automático, escrita científica ou publicação. A prévia pública usa exclusivamente dados fictícios.

## Começar pelo piloto restrito

1. [Instalação e configuração](docs/INSTALACAO_PILOTO.md): pacote aprovado, projeto novo e independente, conta autorizada, manifesto restrito, propriedades privadas e fila isolada.
2. [Homologação H00–H12](docs/HOMOLOGACAO.md): critérios e bloqueios; testes /dev antes de qualquer acesso externo. [Checklist do H00](docs/CHECKLIST_H00.md): passo a passo do operador no editor.
3. [Evidências](docs/EVIDENCIAS_HOMOLOGACAO.md): uma rodada por versão/referência, seis resumos editor-only e avaliação formal.
4. [Curadoria](docs/CURADORIA_INTERNA.md): operação, revisão, limites e recuperação. [Ensaio em cópia](docs/ENSAIO_CIENTIFICO.md) somente após os portões de homologação.
5. [Ensaio de desempenho sintético](docs/ENSAIO_DESEMPENHO_SINTETICO.md): medição em Node com dados fictícios; não substitui o H11.

Não copie segredos, dados pessoais, IDs privados de projeto/fila ou evidências ao Git. Não abra acesso externo sem autorização específica, política Workspace e verificação dos riscos. Não confundir /dev com /exec.

## Desenvolvimento e verificação offline

Node 22 e Git, checkout privado aprovado que inclua a ferramenta I13. Definir TRUSTED_COMMIT como SHA completo do commit da execução aprovada da main, obtido diretamente no GitHub por canal confiável, não pelo pacote; conferir que o checkout corresponde a essa referência. Testes e workflow em `.github/workflows/ci.yml`; executar as suítes conforme a CI. Sem credenciais Google.

```sh
node scripts/prepare-pilot.cjs
node tests/package.test.cjs
node scripts/verify-pilot.cjs dist 0.11.11-dev . "$TRUSTED_COMMIT"
```

Para pacote já extraído, usar o diretório que contém pilot/ e pilot-checksums.json. A comparação com o commit deve retornar GIT_COMMIT_BYTES_MATCH; SELF_REPORTED_CHECKSUMS_ONLY não confirma origem. Checksums não são assinatura. Ver [consolidação do pacote](docs/CONSOLIDACAO_CANDIDATA.md).

## Índice documental

| Tema | Documento |
|---|---|
| Estado, sequência e histórico | [Roadmap](docs/ROADMAP.md) |
| Riscos e pré-implantação | [Pré-implantação](docs/PRE_IMPLANTACAO.md) |
| Referência e checkpoint | [Referência científica](docs/REFERENCIA_CIENTIFICA.md) |
| Auditoria atual e controles registrados | [Qualidade](docs/AUDITORIA_QUALIDADE_INTERNA.md) |
| Métricas e observações | [Indicadores](docs/INDICADORES_INTERNOS.md) |
| Cotas, demanda e histórico | [Quantitativos](docs/QUANTITATIVOS_INTERNOS.md) |
| Interface e navegação | [UX](docs/UX.md), [navegação interna](docs/NAVEGACAO_INTERNA.md), [responsividade](docs/UX_INTERNA_RESPONSIVA.md) |
| Matriz e futura divulgação (suspensa) | [Matriz científica](docs/MATRIZ_CIENTIFICA.md), [exportação](docs/EXPORTACAO_PUBLICA.md), [UX pública](docs/PUBLICO_UX.md) |

Os documentos especializados preservam registros históricos datados; para operação, prevalecem os roteiros consolidados desta versão, o código e o manifesto. A documentação anterior integral está no Git (commit 6c1085922e6f2ed69ec641ffa30790064bc81f1b). Nenhuma nova regra científica foi definida nesta consolidação.
