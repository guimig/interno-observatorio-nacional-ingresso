# Observatório Nacional do Ingresso — ambiente interno

Aplicação de pesquisa em Google Apps Script, com código no GitHub privado. Consulta, acompanhamento e curadoria do ingresso no ensino médio integrado (EMI) da Rede Federal. A base científica é somente leitura para a aplicação; a curadoria registra propostas numa fila isolada.

## Estado atual — 0.11.10-dev (03/12/2026)

- Código integrado pelo PR #29, commit `6c1085922e6f2ed69ec641ffa30790064bc81f1b`. [CI da candidata](https://github.com/guimig/interno-observatorio-nacional-ingresso/actions/runs/46982650467) e [CI da main](https://github.com/guimig/interno-observatorio-nacional-ingresso/actions/runs/46991634068) aprovadas: 207 verificações internas, 16 do contrato demonstrativo e 8 cenários de navegador (6 internos, 2 públicos sintéticos). A I13 (PR #31, commit `5b3fe46ef01b4330978d1a3ffebc00902b19db50`) ampliou os testes para 214 internos, incluindo 18 do pacote, com [CI aprovada](https://github.com/guimig/interno-observatorio-nacional-ingresso/actions/runs/47081711601) e [CI da main aprovada](https://github.com/guimig/interno-observatorio-nacional-ingresso/actions/runs/47100054706).
- Pacote de 23 arquivos de código, manifesto MYSELF / USER_DEPLOYING. O fluxo I14 exige verificação Git antes do upload e gera `pilot-verification.json`; esse relatório auxilia a rastreabilidade, não substitui a conferência independente nem prova aprovação. Sem implantação no Google. H00–H12 ainda não realizados; desempenho real e acesso externo não homologados.
- Referência científica dinâmica, esquema 1.0-rc9, ambiente HOMOLOGACAO. Conferir versão e checkpoint no momento do uso; as fotografias documentadas não representam necessariamente a base atual.
- I11.A instrumentação integrada. I11.B depende de medições reais. I5.B/I5.C (aplicação científica e recuperação) permanecem bloqueadas. Face pública congelada: prévia fictícia, sem publicação.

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
- Perfis ADMIN (administração, pesquisa e revisão independente), REVIEWER (pesquisa e revisão independente), RESEARCHER (consulta e propostas), READER (leitura). O servidor verifica autorização a cada operação. Sem cadastro aberto; máximo inicial de 50 usuários. Autor não decide a própria proposta.
- OTP de 8 dígitos, 10 minutos, até cinco tentativas, limites de envio (1/min e 4/h por e-mail, 60/dia global, sujeitos à quota). Sessão em memória por até 8 horas; recarregar exige login. Novo login substitui sessão anterior; alterações de acesso revogam sessão/desafio. OTP comprova acesso à caixa postal, não MFA. Não elimina abuso de quota ou comprometimento de e-mail.
- Escopos Sheets e MailApp; a conta implantadora deve ter privilégio mínimo. Nunca compartilhar a base ou fila para contornar autenticação. Referência antes/depois não é transação. Fila aditiva com limite de 2.000 eventos; digest não é assinatura inviolável.
- Aprovação de proposta e diagnóstico não aplicam dados. `canApply=false`. Sem deploy automático, escrita científica ou publicação. A prévia pública usa exclusivamente dados fictícios.

## Começar pelo piloto restrito

1. [Instalação e configuração](docs/INSTALACAO_PILOTO.md): pacote aprovado, projeto novo e independente, conta autorizada, manifesto restrito, propriedades privadas e fila isolada.
2. [Homologação H00–H12](docs/HOMOLOGACAO.md): critérios e bloqueios; testes /dev antes de qualquer acesso externo.
3. [Evidências](docs/EVIDENCIAS_HOMOLOGACAO.md): uma rodada por versão/referência, seis resumos editor-only e avaliação formal.
4. [Curadoria](docs/CURADORIA_INTERNA.md): operação, revisão, limites e recuperação. [Ensaio em cópia](docs/ENSAIO_CIENTIFICO.md) somente após os portões de homologação.

Não copie segredos, dados pessoais, IDs privados de projeto/fila ou evidências ao Git. Não abra acesso externo sem autorização específica, política Workspace e verificação dos riscos. Não confundir /dev com /exec.

## Desenvolvimento e verificação offline

Node 22 e Git, checkout privado aprovado que inclua a ferramenta I13. O SHA completo abaixo identifica a fonte funcional aprovada; obter a referência por canal confiável, não pelo pacote. Testes e workflow em `.github/workflows/ci.yml`; executar as suítes conforme a CI. Sem credenciais Google.

```sh
node scripts/prepare-pilot.cjs
node tests/package.test.cjs
node scripts/verify-pilot.cjs dist 0.11.10-dev . 6c1085922e6f2ed69ec641ffa30790064bc81f1b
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
