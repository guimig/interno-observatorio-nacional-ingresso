# E10-C — arquitetura e contrato candidato de exportação

## Situação e escopo

Em 02/12/2026: ambiente privado de pesquisa no Apps Script em desenvolvimento; GitHub Pages ainda não autorizado. Base científica de homologação não equivale a release. Este contrato candidato não altera o banco, não declara aprovação científica e não publica nenhuma informação. O protótipo atual aceita exclusivamente dados sintéticos. Ver public-contract/README.md.

## Projeção inicial

| Objeto público | Fonte conceitual interna | Condições |
|---|---|---|
| Instituição | Instituicoes | Identidade estável, região e denominação verificadas |
| Recorte | Processos | ID, ano exato ou ausência, mecanismo; principal/participante separados |
| Oferta | Ofertas + Campi + Processos | Vínculo de instituição conciliado ou explicitamente ausente; não duplicar em processos conjuntos |
| Documento | Documentos | Somente metadados e links efetivamente aprovados para divulgação |
| Vínculo | Processo_documento | IDs existentes, versão e relação verificadas |

A projeção sintética normalizada possui campos explicitamente permitidos. Não é uma cópia das abas e não traz e-mails, filas de propostas, propriedades de autenticação, IDs de planilhas, registros de acesso, observações internas ou campos não aprovados. Na projeção real, textos e URLs exigirão revisão de conteúdo; uma whitelist de campos, isoladamente, não comprova segurança ou publicidade.

## Expansões condicionadas à metodologia

- Cotas: quadro por oferta, modalidade, versão/fonte, vigência, qualidade, quantidade e regra de agregação. Somar somente categorias exclusivas e reconciliadas, não total horizontal mais vertical.
- Demanda: separar inscrições brutas, homologadas, pessoas únicas e opções de concorrência; preservar razões literais e numeradores/denominadores quando disponíveis; não agregar universos sobrepostos.
- Histórico e PNP: identificar ano-base, edição, coorte, definição, unidade, cobertura e limites de cruzamento; manter proveniência e série própria. Não imputar nem fundir por sigla/ano sem correspondência demonstrada.
- Indicadores: cada métrica terá ID, versão metodológica, universo, unidade, regra de agregação, numerador, denominador, restrições e evidência. A presença de registro não é completude nem desempenho.

## Pipeline futuro, ainda não executável para dados reais

1. Fixar checkpoint científico identificado, conferir conteúdo/esquema, aprovação, portões PL007/PL008 e E11/E12. Registrar recortes autorizados e exclusões. Nenhum aprovador fictício, token ou campo de planilha isolado substitui a autorização.
2. Ler apenas a projeção autorizada em ambiente privado, verificar versão antes/depois, reconciliar identidade e proveniência. Não publicar a planilha nem transportar dados privados para a face pública.
3. Transformar por contrato versionado, validar tipos, integridade de chaves e relações, conteúdo, limites de comparabilidade e regras de ausência. Produzir manifesto com ID de release, referência científica, esquema, metodologia, data, evidência de autorização, universo, ressalvas, checksums e contagens.
4. Revisão independente da amostra exportada, dos campos/URLs e do manifesto. Falha bloqueia promoção; dados incompletos somente se autorizados e identificados como tais. Nenhuma publicação automática baseada apenas em sucesso de CI.
5. Enviar somente artefatos autorizados para repositório público separado; implantação estática sem acesso à planilha. Preservar release anterior íntegro e manter procedimento de reversão testado.

## Validação desta etapa

O validador atual é deliberadamente limitado ao modo DEMONSTRACAO. Rejeita campos desconhecidos, chaves não sintéticas, metadados não previstos, referências pendentes, duplicidade e valores inválidos. Não gera dados reais ou release autorizado. Os testes verificam casos normais e negativos com fixtures fictícias. Nenhum workflow de publicação foi criado.

## Retomada

Revisar contrato com pesquisadores, consolidar escopos aprovados e mapeamento do dicionário/Metricas da base vigente. Só então desenvolver projeção real em área privada, com validação científica e portão manual. Integrar o protótipo da face pública ao contrato sintético sem antecipar acesso ao banco. A aplicação científica em cópia e a homologação H00–H12 continuam pendentes.


## E10-C.2 — contrato demonstrativo 0.2.0-draft

A amostra SIM-R02 unifica painel e análises. Os dados de ambas as páginas são incorporados pelo mesmo build determinístico local. O validador verifica igualdade do catálogo de cinco métricas, tipos, campos permitidos, IDs, vínculos, unicidade, ofertas e documentos dos relatórios. A interface deriva as contagens a partir dos objetos normalizados em vez de manter tabelas de comparação independentes.

As quantidades de vagas, registros de demanda e observações históricas não são intercambiáveis. A indicação de completude, exclusividade e reconciliação é necessária conjuntamente para exibir participação de modalidades; estados parciais e divergentes permanecem visíveis. A razão literal é preservada quando existente, mesmo se não calculável. Os universos históricos APPLICATIONS e OPTIONS têm métricas distintas. Ausência de observação, valor ausente e zero não devem ser equiparados.

Limitações: as cinco métricas e os tipos de universo constituem apenas um contrato demonstrativo, não tradução homologada das tabelas científicas. As fontes históricas são sintéticas; não há correspondência real com a PNP. Antes de qualquer exportação real, elaborar matriz de campos e mapeamento do dicionário e Metricas da referência vigente, verificar sigilo/publicidade dos textos, revisar regra de qualidade por indicador, identificar recortes e a autoridade da aprovação. O pacote sintético não é apto para promover dados científicos.
