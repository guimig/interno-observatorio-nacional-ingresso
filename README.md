# Ingresso EMI — aplicação de homologação, v0.1.0

Ponto de retomada: 02/12/2026, E10.1 — protótipo de leitura. Código-fonte local, não implantado.

## Contrato observado

- Base documental de homologação: `1Y7r1Ctbwo3wAeLEakke6L4p-tT8Z0tM7SDTK2HUeOag`.
- Esquema aceito nesta versão: exclusivamente `1.0-rc9`; conteúdo pode avançar independentemente (v0.65 no momento da consulta). Registro atual VS004, ambiente HOMOLOGACAO, aprovação NAO_SUBMETIDA.
- Base estatística PNP separada; não há integração estatística nesta versão.
- Consulta de 02/12/2026: 44 abas, 39 instituições, 75 processos/recortes, 1.864 ofertas, 421 documentos, 573 evidências, 356 vínculos processo-documento, 1.593 vínculos evidência-alvo. Os oito conjuntos usados foram conferidos por suas colunas de chave: sem duplicidades nas chaves lidas; ofertas e vínculos processo-documento sem órfãos nas referências verificadas. Não é uma auditoria integral.
- PL003 continua bloqueado; PL007 e PL008 (E10) continuam pendentes de aceitação. Nenhuma mudança nos portões, versão ou dados da planilha foi feita.

## Instalação de teste manual

1. Abra https://script.google.com/ com a conta que tem acesso à base de homologação (por exemplo, a conta DAP). Crie um projeto **independente** chamado `Ingresso EMI — Homologação`.
2. Em Configurações do projeto, habilite a exibição do manifesto `appsscript.json`. No editor, substitua seu conteúdo pelo arquivo `src/appsscript.json`.
3. Crie os arquivos de script `Config`, `Repository`, `Services` e o HTML `Index`; copie o conteúdo de cada arquivo correspondente de `src/`. Remova o `myFunction` de exemplo. O manifesto habilita o serviço avançado Sheets v4; confira se aparece em Serviços. Se usar projeto Cloud padrão próprio, confirme também a habilitação da Google Sheets API no Cloud Console.
4. Salve. Em Implantar > Testar implantações, selecione App da Web e abra a URL `/dev`. Autorize somente a leitura solicitada; confirme que a conta tem acesso à planilha. Para uma implantação restrita de homologação, mantenha a opção de acesso somente ao implantador e execução como usuário que acessa. Não selecione acesso público ou domínio inteiro sem revisão.
5. Confirme que a versão aparece; teste IFC (PS049), IFAC, busca por Agropecuária, filtros de ano e mecanismo, paginação e abertura de evidências. Compare contagens com a versão corrente da base, não com uma fotografia antiga. Nenhuma ação de gravação é necessária.

Alternativamente, quem já usa `clasp` pode criar o projeto independente com `src` como diretório raiz e enviar os cinco arquivos do pacote. Não inclua credenciais ou token no projeto. Nenhum projeto remoto foi criado aqui.

Documentação oficial: https://developers.google.com/apps-script/guides/web ; https://developers.google.com/apps-script/advanced/sheets ; https://developers.google.com/workspace/sheets/api/reference/rest/v4/spreadsheets.values/batchGet .

## Estrutura

- Config.gs — ID permitido, esquema, projeção de campos, tabelas consultáveis.
- Repository.gs — leitura em lote por Sheets API, cabeçalhos, catálogo, dicionário, chaves, identificação do ambiente e controle de mudança de versão.
- Services.gs — contagens cadastrais, busca, filtros, paginação e detalhe documental.
- Index.html — interface responsiva sem dependências externas; texto renderizado com textContent e URLs limitadas a HTTP(S).
- appsscript.json — V8, serviço avançado Sheets, escopo spreadsheets.readonly, configuração restrita de web app.
- tests/test.cjs — testes locais com dados simulados, sem acesso ao Google nem alteração da planilha. Executar `node tests/test.cjs`.

## Limites e decisões

- Sem edição, publicação, triggers, credenciais, agregação de vagas/inscritos ou indicadores inferenciais. Contagens exibidas são registros, não totais nacionais de editais ou de pessoas. Fontes e limitações são mantidas como texto.
- Valores formatados lidos como texto para apresentação; ausências são null, zero explícito não é ausência. A conversão tipada e as regras de qualidade/denominador pertencem ao motor E10.2.
- Releitura do registro de versão reduz o risco de misturar lotes versionados. Não garante consistência transacional durante edições manuais ou lotes ainda não versionados. Atualize a versão ao concluir cada lote. Sem cache compartilhado nesta fase, para não introduzir obsolescência durante a coleta; consultas são em lote, limitadas às tabelas necessárias. Medir latência e implementar cache versionado/privado se necessário.
- Compatibilidade com reordenação de colunas e adição de campos não consumidos. Renomeação/remoção de campos requer revisão. Se o esquema mudar, a versão atual do app bloqueia a leitura até que seja validada.
- Testes locais e inspeção do contrato real não substituem execução em Apps Script, inspeção visual no navegador, testes de autorização, carga, concorrência ou recuperação. A URL de implantação não existe ainda.

## Retomada do desenvolvimento

1. E10.1b: criar projeto independente, executar teste /dev com dados reais, validar perfis de acesso e latência, corrigir achados. Só após aceite técnico, atualizar PL007 com evidência real (não nesta entrega).
2. E10.2: motor metodológico, tipos/ausência/qualidade, operadores e compatibilidade de coortes/universos, conciliação de cotas, proveniência por campo. Começar pelo contrato Metricas/Protocolo_coortes/Metodologia e criar casos-limite antes de agregar.
3. E10.3: exploração por campus/curso, regras, cotas, demanda, documentos e séries, incluindo a PNP como fonte separada; mapear chaves territoriais com qualificação de correspondência. Evitar comparação direta de ingresso 2027 com estatísticas de ano-base diferente.
4. E10.4: somente depois de autorização específica, curadoria assistida e escrita idempotente, revisão, logs e checkpoint. Nunca escrever na base de pesquisa original ou em backups.
5. E11: regressão integrada, testes de expansão e concorrência, ensaio de recuperação, permissões e inspeção visual. E12: aprovação explícita e publicação somente de recortes autorizados.
