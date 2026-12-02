# E10-C — contrato público candidato 0.1.0-draft

Este diretório define uma **primeira projeção demonstrativa normalizada** para separar a consulta pública da planilha interna. Ainda não é contrato científico homologado. A validação aceita exclusivamente pacotes sintéticos: IDs SIM, nomes fictícios, sem URLs, sem identificadores de arquivos Google, sem registros de pesquisadores e sem autorização de publicação.

- demo-release.json: exemplo normalizado com instituições, recortes, ofertas, documentos e vínculos; zero e ausência preservados.
- validate.cjs: validação estrita de estrutura e relações no modo DEMONSTRACAO.
- test.cjs: cenários de integridade e exclusão de campos fora da projeção.

Executar node public-contract/test.cjs e node public-contract/validate.cjs public-contract/demo-release.json. Não há leitura da planilha, geração de release real, credenciais, nem deploy.

A futura exportação real deve seguir docs/EXPORTACAO_PUBLICA.md, com autorização científica independente e evidência de release. A validação de estrutura não comprova que um texto seja público, que o documento exista ou que os dados estejam homologados.
