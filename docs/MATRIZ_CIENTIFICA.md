# Matriz científica e fronteira de divulgação — E10-C.3

## Referência

Consulta de metadados realizada em 02/12/2026, inicialmente na versão 0.84, seguida de revalidação na 0.85, ambas esquema 1.0-rc9, ambiente HOMOLOGACAO, aprovação NAO_SUBMETIDA. Checkpoints VS048 e VS049, respectivamente. Foram conferidos 186 campos selecionados em 18 tabelas, 73 métricas e 12 códigos de qualidade. As demais tabelas e os registros empíricos não foram auditados nesta etapa. Nenhum dado da planilha foi alterado.

O contrato demonstrativo (public-contract) utiliza apenas dados fictícios. O novo diretório scientific-contract registra metadados internos reais para planejar adaptadores e revisão; não deve ser transportado à face pública. A base permanece em evolução, e a revalidação deverá ocorrer antes da implementação de cada adaptador.

## Mapeamento operacional candidato

| Grupo | Origem e regra |
|---|---|
| Identidade | Instituicoes, Campi, Cursos, Mecanismos; preservar identidade, vigência e correspondência |
| Processos | Processos e Instituicoes; recorte, grupo, ano de edital, ingresso e semestre separados |
| Ofertas | Ofertas, Campi, Processos; MT001/MT002, titularidade conciliada, natureza da vaga |
| Proveniência | Documentos, Processo_documento, Evidencias, Evidencia_alvo; pertinência e versão, vínculos candidatos não confirmam a fonte |
| Cotas | Cotas_modalidade, Modalidades_cotas e referência total_edital de Cotas_oferta; MT023, partição exclusiva, vigência e completude |
| Demanda por modalidade | Demanda_modalidade, alvo tipado, modalidade, universo e fonte; MT067, denominador positivo e literal separado |
| Histórico | Demanda_historica; coorte exata, nível, fontes, unidades e distinção de inscrições/pessoas |
| Indicadores | Indicadores e Demanda_resumo; ID de métrica, unidade de análise e definição, sem duplicar agregados e detalhes |
| Trajetória | Trajetoria; estudo, coorte, horizonte, desfecho, natureza e fonte |
| PNP | MT026–MT030 bloqueados por falta de ficha confirmada nesta etapa |
| Métricas futuras | Rota de revisão sem adaptador; verificar coleta, universo e fontes |

Cada grupo tem lista explícita de campos em scientific-contract/field-map.json. Os seis operadores do catálogo são SOMA_DISJUNTA (15), EXIBIR_LITERAL (25), RAZAO_SOMAS (21), MEDIANA_OFERTAS (1), RAZAO_REGISTRO (6) e BLOQUEIO_FICHA_OFICIAL (5). O auditor não executa nenhum desses cálculos; identifica os requisitos para sua implementação e sinaliza casos bloqueados.

## Correção de arquitetura frente à política GV017

**Não utilizar a projeção detalhada da demonstração como contrato de publicação real.** Ela é um protótipo de interação. A política GV017, lida na base, exige somente recortes agregados autorizados, revisados e acompanhados de unidade, cobertura, fontes e limites, com supressão de células pequenas e complementares segundo política aprovada. PL012 e GV018 ainda exigem revisão de divulgação, aprovação explícita e portões concluídos.

Separar quatro componentes:

1. Adaptador privado: normalizar fontes, preservando nulos, IDs, definição, vigência, nível, qualidade e vínculos. Resolver por ID, não rótulo; nenhuma inferência de contagem por razão.
2. Motor científico privado: operadores selecionados pelo catálogo da referência, não pela interface. Exigir chaves compatíveis e evidência de disjunção, completude e denominador conforme cada caso; cobertura explícita. Preservar literal quando não há cálculo autorizado; QD01 não prova comparabilidade.
3. Revisão de divulgação: seleção explícita dos agregados, dimensões e fontes a divulgar, supressão primária/complementar e exame de inferência por diferenças; fixar escopos e impedir reconstrução de células suprimidas por filtros, totais, séries ou exportação. O limiar ainda está a deliberar: não inventar valor padrão. Nenhum componente atual libera dados reais.
4. Saída pública futura: apenas agregados aprovados e metadados de release públicos, sem microdados, acervo interno, IDs de arquivos privados, filas de curadoria, credenciais ou campos não aprovados. Validar manifesto, cobertura, versão, política e decisões; revisão independente e promoção explícita. O contrato de agregados real ainda será definido, distinto do sintético.

## Pendências e sequência

- MC001: conferir unidade de Ofertas.quantidade_vagas ("anos" no Dicionario) contra fonte e MT001/MT002, registrar proposta de correção; não converter nem inferir numericamente.
- MC002: política de divulgação e supressão, inclusive composição de consultas, revisões e saídas CSV. A aprovação metodológica não substitui aprovação de publicação.
- MC003: confirmar edição, ficha, universo e ano-base PNP; manter estudos e séries próprias separados.
- Desenvolvimento: implementar adaptadores privados de leitura versionada e validação de tipos (sem gravar), começando por contagens cadastrais e proveniência. Depois operadores e testes com casos sintéticos e amostras autorizadas, inspeção no piloto, PL007/PL008 e revisão dos demais portões. Não testar agregações de registros ainda não conciliados como se fossem resultados.
- Implantação: versão interna 0.10.4-dev; projeto Apps Script e ensaios H00–H12 continuam pendentes; ambiente restrito MYSELF. Nenhuma publicação, escrita científica ou mudança de permissão.

Ver scientific-contract/README.md para execução offline e checkpoints. Reversão: retirar o PR/commit por revert; nenhum estado da base é dependente desta matriz.
