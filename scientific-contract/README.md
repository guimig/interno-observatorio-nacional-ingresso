# E10-C.3 — matriz científica candidata (uso exclusivamente privado)

Fotografia de metadados (não de observações empíricas) da base v0.84, esquema 1.0-rc9, VS004 / VS048, coletada em 02/12/2026. Durante a conferência houve mudança para v0.85 / VS049. A leitura comparativa subsequente confirmou igualdade dos 73 registros de Metricas nos campos selecionados, das 186 definições mapeadas, das 18 chaves primárias e dos 12 códigos de qualidade. Os cabeçalhos físicos de todos os 186 campos foram conferidos na referência v0.85. Ver recheck-metadata.json e recheck-headers-*.json. A fotografia antiga foi preservada, inclusive headers-01.json; não atribuir a ela uma auditoria física integral. A revalidação por versão antes/depois não é uma transação sobre a planilha, nem constitui auditoria integral do dicionário.

## Conteúdo

- reference.json e metrics-*.json: 73 métricas, 6 operadores, políticas de ausência/qualidade, 11 conjuntos de chaves de compatibilidade e 12 códigos QD. A seleção preserva os campos metodológicos necessários à revisão, mas não replica integralmente a aba Metricas.
- field-map.json: 11 grupos de planejamento, 18 tabelas, 186 campos, chaves e metadados do dicionário. Todas as 73 métricas têm pelo menos uma rota de revisão (inclusive rotas sem adaptador e bloqueadas). Não significa que todas tenham dados ou sejam calculáveis.
- audit.cjs e test.cjs: verificação offline dos metadados capturados; resolução de métrica por ID, classificação conservadora e guardas de qualidade. Não calcula resultados, não consulta a base ou o PNP e não publica nada.
- headers-01.json: primeira conferência parcial na referência histórica.
- recheck-*.json: evidência da segunda conferência.

Executar na raiz:
```sh
node scientific-contract/test.cjs
node scientific-contract/audit.cjs
node scientific-contract/audit.cjs MT023
node scientific-contract/audit.cjs MT067
```

O comando de revisão apresenta operador, fonte operacional, unidade, modo de escopo, denominador, chaves de compatibilidade, políticas e limite de inferência. Nenhuma saída dessa rotina é resultado científico ou autorização de publicação.

## Limites

A fonte é a base de homologação, não uma versão aprovada. Os arquivos deste diretório são exclusivamente privados; não entram no pacote de instalação Apps Script nem na prévia pública. Não transportar para GitHub Pages. Metadados devem ser revalidados na referência vigente antes de implementar adaptadores. MC001: unidade de Ofertas.quantidade_vagas no dicionário consta como "anos"; sem correção automática, revisar a semântica e a unidade em curadoria. MC002: GV017 e PL012 exigem recortes agregados revisados, aprovação e supressão de células pequenas e complementares. MC003: indicadores oficiais PNP MT026–MT030 bloqueados até ficha específica, edição, ano-base e universo. O catálogo por ID prevalece sobre homônimos; não substituir indicadores oficiais por resultados de estudos. H00–H12 e PL007–PL012/PL014 não foram concluídos por esta verificação. A aprovação científica, a autoridade responsável e a política de divulgação permanecem pendentes.
