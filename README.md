# Observatório Nacional do Ingresso — ambiente interno

Aplicação Google Apps Script restrita a pesquisadores autorizados. Desenvolvimento em GitHub privado, independente do futuro GitHub Pages público.

## Estado atual: v0.9.1-dev (UX2 — curadoria por tarefa)

A consulta documental v0.1.0 foi preservada. Esta etapa adiciona autenticação por código temporário de e-mail, sessão revogável e cadastro de usuários. Os dados científicos permanecem somente leitura; propostas e revisões são gravadas exclusivamente em uma fila separada. Nenhuma alteração à base de homologação e nenhuma implantação remota realizada.

### Acesso de pesquisadores de qualquer organização

O aplicativo executa como o implantador (USER_DEPLOYING). Não depende de Session.getActiveUser().getEmail(), que pode ser vazio para usuários externos. O e-mail precisa estar previamente liberado pelo administrador; não há cadastro público. Não compartilhar a planilha com pesquisadores apenas para permitir uso do app. O navegador recebe somente a projeção autorizada; a sessão fica em memória, não em URL, cookie nem armazenamento persistente do navegador. Novo login substitui a sessão anterior do mesmo e-mail. Sessões expiradas em 8 horas; recarregar a página exige novo login.

Perfis: ADMIN (administração de acessos e leitura), RESEARCHER (consulta e propostas), REVIEWER (consulta, propostas e revisão independente), READER (somente leitura). ADMIN também pode realizar curadoria e revisão independente. A autorização é checada no servidor em toda chamada de dados/admin. O cadastro é interno às Script Properties; alterar acesso revoga sessão e desafio pendente. A administração não permite alterar o próprio perfil. Máximo inicial de 50 usuários. O código de 8 dígitos vence em 10 minutos, é consumido no uso, até cinco tentativas, 1 envio/minuto, 4/hora por e-mail, 60/dia global, sujeito à quota de MailApp. Respostas de solicitação são genéricas. Não há senha nem token em Git. Logs de alterações de acesso nesta etapa usam identificadores HMAC, não o código ou sessão.

### Instalação segura

1. Criar projeto independente em https://script.google.com/ com conta autorizada a ler a base de homologação. Usar manifesto e arquivos de src; habilitar serviço avançado Sheets v4 (e API no projeto Cloud próprio, se for o caso).
2. Em Configurações > Propriedades do script, configurar AUTH_SECRET com 32 bytes aleatórios em hexadecimal (64 caracteres; gerar localmente com `openssl rand -hex 32`) e AUTH_USERS_JSON como JSON: `{"admin@example.org":{"role":"ADMIN","active":true}}`. Substituir pelo e-mail real do responsável. Nunca inserir segredo ou cadastro real no Git. Não usar o exemplo como segredo. Após implantação, gerir usuários pela tela Administrativa, não editar simultaneamente as propriedades manualmente.
3. Autorizar Sheets (leitura e escrita, necessária para a fila isolada) e MailApp. O escopo é amplo, mas o código não oferece gravação na base científica; usar conta de implantação com mínimo acesso necessário. O manifesto mantém MYSELF por segurança até o teste inicial. Em Implantar > Testar implantações, usar /dev como implantador; validar entrada por e-mail, consultas, administração e saída. Não distribuir /dev (apenas editores do projeto).
4. Para piloto externo, criar implantação versionada /exec como implantador; depois de revisar segurança, selecionar acesso a qualquer usuário (ANYONE_ANONYMOUS se política permitir, ou ANYONE para contas Google de domínios distintos). A página de login poderá ser acessível por terceiros, porém os dados e operações exigem sessão autorizada. Não ativar implantação como executável de API. Se a política da organização impedir acesso externo ou envio, resolver com a administração do Workspace antes do piloto; não contornar políticas.
5. Testar com e-mail de outra organização, não autorizado, revogado, código reutilizado, permissões e limites. Conferir logs, cotas e dados reais antes de ampliar acesso. Manter a implantação restrita se falhar. Para reversão, desativar a implantação candidata ou retornar a uma versão anterior restrita (MYSELF); nunca publicar v0.1.0 para terceiros, pois ela não tinha autenticação interna. Para revogar todas as sessões, rotacionar AUTH_SECRET e remover registros AUTH_SESSION_* / AUTH_OTP_* em manutenção controlada.

## Contrato de dados

Base de homologação 1.0-rc9, 44 abas; VS004, ambiente HOMOLOGACAO. O ID fixo do arquivo é preservado do protótipo. Leitura por catálogo, dicionário e cabeçalhos, chaves estáveis, filtros e proveniência. A PNP permanece separada. Sem agregações que misturem recortes sobrepostos. A leitura revalida versão, mas não assegura snapshot transacional de edições manuais não versionadas.

## Código e testes

- src/Auth.gs: autenticação, autorização, sessões, limites e administração.
- src/Config.gs / Repository.gs / Services.gs: contrato, consultas e fronteira de autorização.
- src/Index.html: login, área de pesquisa e administração responsivas.
- src/appsscript.json: escopos de Sheets (fila isolada) e envio de código; acesso MYSELF por padrão.
- tests/test.cjs e tests/auth.test.cjs: simulações Node, sem acesso à base real. Executar `node tests/test.cjs && node tests/auth.test.cjs && node tests/curation.test.cjs`.
- docs/ROADMAP.md: plano e critérios de homologação; ponto de retomada.

## Limites e decisões

Autenticação por e-mail prova acesso à caixa postal, não é MFA; sujeita a comprometimento do e-mail, indisponibilidade/quotas e abuso de pedidos. Os limites reduzem abuso, mas não eliminam exaustão de execuções da plataforma. A UI não usa conteúdo de dados como HTML. Nenhum dado científico é escrito nesta versão. O cadastro de acesso permanece em Script Properties; a fila de curadoria usa eventos aditivos em planilha distinta, mas ainda não tem política de backup/recuperação homologada. Não é um log inviolável frente ao editor da planilha. Não publicar dados nem mudar status de liberação sem aprovação.

Documentação: https://developers.google.com/apps-script/guides/web ; https://developers.google.com/apps-script/reference/base/session ; https://developers.google.com/apps-script/manifest/web-app-api-executable ; https://developers.google.com/apps-script/reference/mail/mail-app .

Histórico do protótipo anterior disponível no Git. Próximo passo: piloto A.2–A.9 em ambiente isolado, conforme HOMOLOGACAO.md, com instalação/preflight conforme INSTALACAO_PILOTO.md.

## Fila de curadoria documental — piloto A.3

Após configurar o segredo e o primeiro administrador, executar **setupCuration_** uma vez no editor Apps Script, como implantador. A função cria uma NOVA planilha privada com Curadoria_config e Curadoria_eventos; registra o ID e marcador nas Script Properties. Nunca apontar essas propriedades para a base de pesquisa, um backup, ou outra planilha. Não compartilhar a fila com pesquisadores; não editar eventos diretamente. Reexecutar apenas para verificar a fila existente. Se a criação falhar parcialmente, inspecionar manualmente a fila isolada e as propriedades; não apagar nem redirecionar dados automaticamente.

Na aba Curadoria (ADMIN/REVIEWER/RESEARCHER), propor inclusão de documento/evidência/processo/oferta/campus/curso/cota/demanda por modalidade ou alteração de registro existente. Campos editáveis são definidos explicitamente no servidor; listas de IDs são lidas da base de homologação. Cada proposta exige justificativa, preserva o antes/depois dos campos alterados, identidade do autor, horário, versão e fingerprint do registro. Repetir a mesma requisição não duplica eventos. A fila usa valores RAW e bloqueio cooperativo. O revisor/administrador não pode decidir a própria proposta. Aprovação revalida a referência atual, mas **não aplica** alterações à base principal. Inclusões não reservam ID definitivo; relações documentais, normalização de datas e governança de versão precisam de etapa própria.

Limite inicial: 2.000 eventos por fila; não há descarte automático. Pesquisador vê apenas as próprias propostas; revisor e administrador veem todas. E-mails dos autores e revisores ficam somente na fila privada. O estado de aprovação é científico/provisório; não é publicação nem indicação de atualização do conteúdo. Falha de concorrência manual na origem ainda exige reconciliação humana. Evitar implantação externa sem homologação da autenticação, segurança e permissões.

### Processos, ofertas, campi e cursos (A.4/A.5)

As mesmas propostas e revisões são usadas para oito entidades. Consultas e listas de escolha carregam apenas as dependências de cada entidade. As inclusões não criam IDs definitivos nem dependem de IDs de propostas pendentes. Para processo, preservar ano de ingresso separado do ano de edital, grupo lógico e natureza das vagas. Para oferta, verificar processo/campus/curso e instituição; alertar para possível duplicidade, ano incompatível e remanescentes. Inteiros preservam zero explícito e vazio; valores de taxa/duração são normalizados como texto decimal canônico na proposta (conversão tipada na aplicação futura). Para campi/cursos, preservar o nome observado e a proveniência; não editar coordenadas, códigos territoriais ou vigência nesta interface, nem presumir equivalência pelo nome.

Limite conhecido: listas de referência ainda usam selects com IDs e rótulos; para volumes maiores, implementar busca incremental e cache versionado. Propostas conflitantes, vínculos entre propostas novas, IDs definitivos, atualizações de tabelas dependentes, log/versionamento e reversão pertencem ao fluxo de aplicação. Aprovação de proposta não resolve automaticamente alertas metodológicos.

### Cotas e demanda por modalidade (A.6)

Os formulários quantitativos exigem selecionar previamente a oferta ou a demanda histórica. O backend lê somente a coluna de recorte e os blocos de linhas correspondentes; não envia a tabela vertical inteira ao navegador. Verifica cabeçalhos/dicionário e chave dentro do recorte, com releitura de versão; auditoria global de integridade continua necessária. Limites de leitura: 1.000 linhas e 200 blocos por alvo; nenhuma alteração de chave composta pela interface.

Cotas_modalidade é a fonte normalizada, não a visão auxiliar Cotas_oferta. Qualidade de ausência exige vazio; QD01 exige contagens, e vagas informadas exigem documento/localizador. Não duplicar par oferta–modalidade existente. Para Demanda_modalidade, resolver tipo de alvo, processo/recorte e instituição pela referência efetivamente cadastrada; não deduzir coorte. Chave documento–alvo–modalidade preservada. Razão candidatos/vaga não é editável: será calculada na etapa de aplicação somente com contagens válidas e denominador positivo. Não somar elegibilidades/opções como pessoas. Alertas não certificam conciliação científica.

Ainda não há edição de indicadores, demanda agregada, histórico, regras ou definição de modalidades; esses contratos têm operadores/universos próprios. Não executar projeções, conciliações ou publicação automaticamente por aprovação individual. Antes da aplicação, construir lote aprovado com verificação de dependências, reconciliação das cotas e controle de versão.

### Importação em lote (A.7)

Na Curadoria, escolher uma entidade e, quando necessário, um recorte. A seção Importação em lote aceita TSV copiado de planilha ou arquivo .tsv/.txt, até 25 registros e 150.000 caracteres. O modelo usa operacao (INCLUIR ou ALTERAR), registro_id (vazio para inclusão, ID existente para alteração), justificativa e nomes técnicos dos campos. Célula vazia mantém valor anterior em ALTERAR; __NULO__ é marcador reservado de ausência explícita. No novo registro, campos de contexto fixo são resolvidos por referência conciliada, nunca por dedução de coorte.

A prévia é obrigatória e não grava. Cada registro é validado, com antes/depois e alertas. Lote inválido não pode ser enviado. O servidor revalida todas as linhas e a assinatura da prévia, confirma a versão e a impressão do registro atual, detecta conflitos e grava eventos RAW em uma única chamada append à fila isolada. Repetir a mesma solicitação retorna os eventos existentes; reaproveitar o ID de lote com conteúdo diferente ou identificar gravação parcial bloqueia novas inclusões. Não há aplicação científica em lote.

Propostas pendentes/aprovadas reservam conservadoramente a identidade candidata: uma alteração por registro, ou uma inclusão por chave composta/combinação indicativa. Isso pode exigir reconciliação humana quando recortes distintos têm identificação semelhante; rejeição libera a identidade. Uma aprovação não sobrescreve outra aprovação conflitante. O mecanismo não é uma certificação global de duplicidade documental nem transação sobre edições manuais da planilha. Até que exista aplicação/encerramento, aprovadas continuam reservando a identidade.

Próximo passo: prévia de aplicação de propostas aprovadas em lote, confronto de dependências, regras de derivação e checkpoints; execução real somente após homologação do ambiente e da recuperação.

### Diagnóstico de aplicação e auditoria (A.8/A.9)

Revisor/administrador seleciona até 25 propostas aprovadas e até 8 combinações de entidade/recorte, e gera diagnóstico de aplicação. O backend revalida aprovação, versão, fingerprint, campos e FKs; identifica conflitos e dependências conjuntas; apresenta valores tipados e razão matemática condicional para demanda. IDs de novas entidades não são reservados; chaves compostas são candidatas, não oficiais. O diagnóstico inclui verificações científicas e governança pendentes. **canApply é sempre false**. Exportação JSON é de uso interno, nunca artefato público.

A fila valida a ordem de eventos, IDs, papéis, lotes e tamanho declarado (lotes legados sem tamanho são sinalizados). A tela de administrador mostra contagens e digest observado. O digest detecta divergência frente a checkpoint conhecido; não é assinatura inviolável nem prova de integridade histórica.

Operações de manutenção somente no editor Apps Script (helpers privados, não acessíveis por google.script.run): após criar/configurar a fila, executar createCurationCheckpoint_ para criar planilha distinta de backup da fila, com modo específico e verificação de leitura/digest; executar rehearseCurationRecovery_ para verificar esse backup e copiar os eventos para outra planilha não ativa. Ambas mantêm o ponteiro da fila e a base científica inalterados. Em falha, não apontar para cópia parcial; investigar e preservar os arquivos. Nenhuma restauração em produção, nenhum backup integral da base documental, nenhuma publicação. Verificar compartilhamento dos novos arquivos e preservar acesso mínimo. Ver [HOMOLOGACAO](docs/HOMOLOGACAO.md) para os passos do piloto.

Bloqueio da sequência: executar o piloto real A.2–A.9 no projeto Apps Script. Somente depois, em cópia científica distinta e autorizada, implementar aplicação controlada, IDs definitivos, derivação/reconciliação, log/versões e recuperação. Não promover automaticamente nem publicar a homologação.

### Preparação do piloto real (0.8.0-dev)

Consulte [instalação do piloto](docs/INSTALACAO_PILOTO.md). O script `node scripts/prepare-pilot.cjs` prepara pacote estritamente de código em dist/pilot com manifesto MYSELF e checksums. CI gera artefato sem credenciais e sem executar deploy. Funções editor-only pilotPreflight_ e pilotReadSmoke_ realizam verificações de leitura, sem criar fila ou enviar OTP. A chave primária de cada projeção também passa a ser parte explícita do contrato do aplicativo, para falhar caso o catálogo passe a apontar para outra coluna. Verificação externa da base 0.75 (19 cabeçalhos, 198 campos, 26.144 chaves preenchidas) registrada no roteiro. Não substitui H00 no Google nem testes reais.

### UX1 — visualização e navegação

Visão geral interna com cartões de acesso a registros e distribuições de cobertura, tipo de seleção e ano de ingresso; consulta com paginação ajustável, limpeza de filtros e estados vazios; navegação por área, tema claro/escuro, curadoria com busca nas listas e atalhos. Distribuições são contagens cadastrais, não indicadores nacionais homologados. O tema permanece somente na sessão da página.

A prévia da futura face pública está em `preview/public/index.html`: arquivo independente, dados integralmente fictícios, sem acesso à planilha, credenciais, scripts externos ou publicação Pages. O pipeline de homologação/exportação continua pendente. Testes de navegador usam exclusivamente dados simulados e geram capturas para revisão em CI. Ver docs/UX.md.

### UX2 — curadoria por tarefa

Subabas de proposta individual, importação e fila/revisão. A alternância preserva o rascunho individual e TSV em memória; mudanças destrutivas de entidade, recorte, operação, registro, atualização ou limpeza exigem confirmação conforme o contexto. O envio definitivo e a autorização continuam no servidor. Rascunhos não são persistidos e são apagados ao sair/recarregar; alteração de entidade/recorte limpa o TSV após confirmação. A administração de diagnósticos e auditoria fica na fila. Cabeçalho móvel mais compacto e atalho de navegação corrigido para iframe. Ver docs/UX.md.

### UX4–UX6 — acompanhamento e perfis institucionais (v0.10.0-dev)

Área Acompanhamento, com diagnóstico descritivo de cobertura documental e preenchimento de vagas/cotas/demanda, sinais consultáveis por instituição e tipo de registro e perfil institucional acessível também na Consulta. As ofertas só são atribuídas à instituição com campus/processo compatíveis; processo conjunto aparece em ambos os perfis sem alterar o total nacional. A leitura quantitativa seleciona apenas colunas necessárias, sem enviar a tabela vertical ao navegador. Nenhum indicador de completude, qualidade ou prioridade é inferido. Ver docs/UX.md. Testes reais de latência ainda pendentes.

### UX3 (v0.10.1-dev)

Seletores limitados a 40 opções por página, consulta incremental autenticada e preservação de seleções fora do resultado. Alvos de cotas/demanda continuam restritos ao recorte. Sem gravação científica; a medição de latência e quotas no Apps Script real continua pendente.

### UX7 interno (v0.10.2-dev)

Comparar instituições na área Acompanhamento, por ano de ingresso exato e mesma referência. Contagens de registros e presença documental/quantitativa, não indicadores de qualidade. Sem dados publicados ou escrita científica.

### UX10 (v0.10.3-dev)

Estados de consulta e foco, navegação e diálogos acessíveis, limpeza de sessão e ferramenta de medição editor-only pilotPerformance_. Homologação real H11 e teste com tecnologia assistiva ainda necessários. Nenhum deploy.

### Revisão pré-implantação (v0.10.4-dev)

Atribuição institucional coerente entre consulta e acompanhamento, filtros de vínculo e encerramento visual por expiração. Ver docs/PRE_IMPLANTACAO.md. O servidor mantém a validação de sessão; não há escrita científica, implantação ou publicação.

### I1 — Indicadores internos (v0.11.0-dev)

Catálogo e observações de Indicadores/Trajetoria, consulta autenticada por métrica e fonte, valores literais e proveniência. Ver docs/INDICADORES_INTERNOS.md. Executar node tests/metrics.test.cjs e pilotMetricsRead_ no editor após H00. Desenvolvimento da face pública suspenso nesta fase.

### I2–I3 — Quantitativos internos (v0.11.1-dev)

Detalhe de oferta, cotas, demanda por modalidade e consulta histórica. Leituras recortadas, proveniência e limites. Ver docs/QUANTITATIVOS_INTERNOS.md; executar pilotQuantitativeRead_ após H00. Sem cálculo, escrita ou implantação.

### I4 — Navegação contextual (v0.11.2-dev)

Atalhos de pesquisa para consulta e curadoria, com confirmação de versão/alvo e proteção de rascunhos. Ver docs/NAVEGACAO_INTERNA.md. Ações abrem propostas sem submissão automática. Foco no Google Apps Script interno.

### I5.A — Ensaio científico somente leitura (v0.11.3-dev)

Verificação privada do plano aprovado e da cópia científica; simulação tipada em memória, sem alterações. Ver docs/ENSAIO_CIENTIFICO.md. Executar node tests/rehearsal.test.cjs; não habilita gravação. O ensaio real depende de homologação e cópia distinta configurada pelo implantador.

### I6 — Interface responsiva (0.11.4-dev)

Tabelas de indicadores e detalhes quantitativos com cartões em telas pequenas, cabeçalhos semânticos e fechamento fixo. Ver docs/UX_INTERNA_RESPONSIVA.md. Teste local limitado ao pacote 0.11.1-dev com novo renderer; validar candidata completa em CI e no Google.
