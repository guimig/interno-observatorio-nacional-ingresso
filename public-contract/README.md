# E10-C — contrato público candidato 0.2.0-draft

Amostra normalizada única para as duas páginas offline. Todos os registros, nomes, fontes e valores são fictícios. O validador aceita exclusivamente DEMONSTRACAO; não há leitor da planilha nem liberação de dados científicos.

- demo-release.json: instituições, recortes, ofertas, documentos e vínculos; catálogo demonstrativo de métricas, modalidades, quadros de cotas, relatórios de demanda e observações históricas.
- metrics.cjs: catálogo fechado de cinco unidades/definições exclusivamente sintéticas; não equivale a metodologia científica homologada.
- validate.cjs: validação estrutural e relacional, rejeição de campos extras, referências não sintéticas e universos incompatíveis.
- test.cjs: casos positivos e negativos.
- build-preview.cjs: incorpora o mesmo JSON nas duas páginas, sem chamadas de rede, somente após validação. --check verifica desatualização.

Executar:
```sh
node public-contract/test.cjs
node public-contract/validate.cjs public-contract/demo-release.json
node public-contract/build-preview.cjs
node public-contract/build-preview.cjs --check
```

A amostra inclui deliberadamente quadro parcial, quadro com categorias sobrepostas, divergência de total, valores nulos, zero, razão literal, oferta não atribuída e recorte compartilhado. A validação estrutural permite conservar esses estados; a interface bloqueia a agregação indevida. Nunca inferir completude por igualdade aritmética. A indicação COMPLETE é declaração da fixture sintética, não comprovação científica. Os quadros só exibem soma e participação quando declarados completos, exclusivos e reconciliados.

Séries históricas possuem identidade de universo, métrica, coorte e documento. Opções de concorrência não são inscrições nem pessoas. A fonte histórica de cada observação é fictícia. O contrato não implementa PNP, não valida metodologia real, não comprova publicidade de textos e URLs e nunca autoriza publicação. Ver docs/EXPORTACAO_PUBLICA.md.
