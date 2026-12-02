const APP = Object.freeze({
  version: '0.3.0-dev',
  spreadsheetId: '1Y7r1Ctbwo3wAeLEakke6L4p-tT8Z0tM7SDTK2HUeOag',
  schema: '1.0-rc9', environment: 'HOMOLOGACAO', maxPage: 100,
  tables: {
    Instituicoes: ['id_instituicao','sigla','uf','regiao','denominacao','evidencia_regular','nivel_documental_maximo_regular','cobertura_integral_ofertas'],
    Processos: ['id_processo','id_instituicao','id_instituicao_participante','sigla_if_principal','sigla_if_participante','ano_ingresso','tipo_selecao','edital_original','mecanismo_original','id_mecanismo','id_processo_grupo','escopo','nivel_documental','grau_evidencia','quantidade_vagas_emi_escopo','natureza_vagas','pendencias_limites','fonte_principal_url','id_documento_principal','ano_edital_confirmado','semestre_ingresso','proxima_acao_documental','criterios_informados','tipo_recorte'],
    Ofertas: ['id_oferta','id_processo','sigla_if_original','campus_original','curso_original','ano_ingresso','turno_original','quantidade_vagas','fonte_url','situacao','id_campus','id_curso','status_correspondencia_url'],
    Documentos: ['id_documento','sigla_if_universo_original','ids_processos_original','tipo_documental','numero_ato','versao','data_ato_publicacao_original','fonte_url','data_consulta','acesso_leitura','localizador','limite_proxima_acao','data_ato_publicacao_exata','precisao_data','id_instituicao','tipo_evento_data_normalizada'],
    Processo_documento: ['id_vinculo','id_processo','id_documento','limite'],
    Evidencias: ['id_evidencia','id_processo','id_documento','campo','achado','localizador','situacao_original','fonte_url','data_consulta','ressalva','id_qualidade','nivel_documental_achado'],
    Evidencia_alvo: ['id_vinculo','id_evidencia','tabela_alvo','id_alvo','campo_tecnico','tipo_vinculo','limite'],
    Qualidade_dados: ['id_qualidade','situacao','definicao'],
    Mecanismos: ['id_mecanismo','familia','modalidade_especifica'],
    Versoes: ['id_versao','ambiente','papel_registro','versao_conteudo','versao_esquema','id_arquivo','situacao','situacao_aprovacao'],
    Catalogo_tabelas: ['nome_aba','chave_primaria'],
    Dicionario: ['tabela','cabecalho_atual','nome_tecnico','tipo_dado']
  },
  explore: ['Instituicoes','Processos','Ofertas']
});
