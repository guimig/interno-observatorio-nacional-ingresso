const APP = Object.freeze({
  version: '0.11.11-dev',
  spreadsheetId: '1Y7r1Ctbwo3wAeLEakke6L4p-tT8Z0tM7SDTK2HUeOag',
  schema: '1.0-rc11', environment: 'HOMOLOGACAO', maxPage: 100,
  tables: {
    Instituicoes: ['id_instituicao','sigla','uf','regiao','denominacao','evidencia_regular','nivel_documental_maximo_regular','cobertura_integral_ofertas'],
    Processos: ['id_processo','id_instituicao','id_instituicao_participante','sigla_if_principal','sigla_if_participante','ano_ingresso','tipo_selecao','edital_original','mecanismo_original','id_mecanismo','id_processo_grupo','escopo','nivel_documental','grau_evidencia','quantidade_vagas_emi_escopo','natureza_vagas','pendencias_limites','fonte_principal_url','id_documento_principal','ano_edital_confirmado','semestre_ingresso','proxima_acao_documental','criterios_informados','tipo_recorte','taxa_inscricao_brl','tipo_fonte','fonte_complementar_url','data_consulta','revisao_versao','ids_documentos_original','localizador_verificado'],
    Ofertas: ['id_oferta','id_processo','sigla_if_original','campus_original','curso_original','ano_ingresso','turno_original','quantidade_vagas','fonte_url','situacao','id_campus','id_curso','status_correspondencia_url','duracao_anos','data_consulta','id_documento_url_candidato','ids_documentos_url_ambiguos'],
    Documentos: ['id_documento','sigla_if_universo_original','ids_processos_original','tipo_documental','numero_ato','versao','data_ato_publicacao_original','fonte_url','data_consulta','acesso_leitura','localizador','limite_proxima_acao','data_ato_publicacao_exata','precisao_data','id_instituicao','tipo_evento_data_normalizada'],
    Processo_documento: ['id_vinculo','id_processo','id_documento','limite'],
    Evidencias: ['id_evidencia','id_processo','id_documento','campo','achado','localizador','situacao_original','fonte_url','data_consulta','ressalva','id_qualidade','nivel_documental_achado'],
    Evidencia_alvo: ['id_vinculo','id_evidencia','tabela_alvo','id_alvo','campo_tecnico','tipo_vinculo','limite'],
    Campi: ['id_campus','id_instituicao','nome_observado','nome_oficial','denominacoes_alternativas','municipio','codigo_ibge','uf','regiao','latitude','tipo_unidade','longitude','inicio_vigencia','fim_vigencia','id_oferta_fonte','fonte_url','situacao_validacao','sigla_instituicao_original','situacao_institucional'],
    Cursos: ['id_curso','denominacao_observada','denominacoes_alternativas','eixo_tecnologico','codigo_oficial','versao_cnct','situacao_correspondencia','id_oferta_fonte','fonte_url','observacoes','denominacao_padronizada'],
    Modalidades_cotas: ['id_modalidade','codigo_padrao','denominacao','natureza','vigencia','regra_agregacao'],
    Cotas_modalidade: ['id_registro_cota','id_oferta','id_modalidade','quantidade_vagas','id_qualidade','id_documento','localizador_documental','fonte_url','vigencia','observacoes'],
    Demanda_modalidade: ['id_demanda_modalidade','id_alvo','tipo_alvo','id_recorte','id_instituicao','coorte','id_modalidade','rotulo_original','vagas_publicadas','candidatos_publicados','candidatos_por_vaga','universo_candidatos','id_documento','localizador','id_qualidade','data_consulta'],
    Demanda_historica: ['id_demanda_historica','sigla_if_original','ano_relatorio','coorte_original','nivel','campus_unidade','vagas','inscritos','homologados','provas_realizadas','matriculas_acumuladas','inscritos_por_vaga','homologados_por_vaga','proporcao_homologacao','proporcao_presenca','fonte_url','localizador','limite_interpretacao','data_consulta','id_instituicao','ano_ingresso_exato','semestre_ingresso_exato','id_historico','id_documento','mecanismo_aplicavel','razao_cv_publicada','pontuacao_max_classificados','pontuacao_min_classificados','id_documento_pontuacao','inscritos_relatorio_prova','ausentes_prova','taxa_abstencao','presentes_calculados','campus_original','curso_original','turno_original','id_documento_url_candidato','ids_documentos_url_ambiguos','status_correspondencia_url'],
    Cotas_oferta: ['id_oferta','id_processo','total_edital','total_calculado','diferenca','id_documento','localizador','triagem_aritmetica','ressalva','fonte_url'],
    Historico: ['id_historico','id_instituicao_historica','sigla_if_epoca_original','ingresso_intervalo_original','ano_ingresso_exato','semestre_ingresso_exato'],
    Qualidade_dados: ['id_qualidade','situacao','definicao'],
    Mecanismos: ['id_mecanismo','familia','modalidade_especifica'],
    Metricas: ['id_metrica','nome','unidade','dimensao','definicao_metodologica','numerador','denominador','formula_conceitual','universo_unidade_analise','regra_agregacao','ponderacao','fonte_metodologica','restricoes_comparabilidade','situacao','chave_analitica','operador_analitico','fonte_operacional','unidade_contagem','requisito_denominador','modo_escopo','chaves_compatibilidade','politica_ausencia','politica_qualidade','natureza_referencia','limite_inferencia'],
    Indicadores: ['id_indicador','id_alvo','ano_ingresso','data_referencia','indicador_original','numerador','denominador','unidade_original','valor','definicao_universo','fonte_url','qualidade_limite','id_metrica','natureza_valor','unidade_analise','id_documento_url_candidato','ids_documentos_url_ambiguos','status_correspondencia_url'],
    Trajetoria: ['id_trajetoria','sigla_if_universo_original','unidade_escopo','curso_original','ano_periodo_original','coorte_original','grupo','mecanismo_original','tipo_dado','indicador_original','numerador','denominador','valor','unidade_original','id_documento','fonte_url','localizador','limite_interpretacao','data_consulta','id_metrica','natureza_valor','id_instituicao'],
    Versoes: ['id_versao','ambiente','papel_registro','versao_conteudo','versao_esquema','id_arquivo','situacao','situacao_aprovacao','id_checkpoint_reversao'],
    Catalogo_tabelas: ['nome_aba','chave_primaria'],
    Dicionario: ['tabela','cabecalho_atual','nome_tecnico','tipo_dado']
  },
  primaryKeys: {
    Instituicoes:'id_instituicao',Processos:'id_processo',Ofertas:'id_oferta',Documentos:'id_documento',
    Processo_documento:'id_vinculo',Evidencias:'id_evidencia',Evidencia_alvo:'id_vinculo',Campi:'id_campus',
    Cursos:'id_curso',Modalidades_cotas:'id_modalidade',Cotas_modalidade:'id_registro_cota',Cotas_oferta:'id_oferta',
    Demanda_modalidade:'id_demanda_modalidade',Demanda_historica:'id_demanda_historica',Historico:'id_historico',
    Qualidade_dados:'id_qualidade',Mecanismos:'id_mecanismo',Metricas:'id_metrica',Indicadores:'id_indicador',Trajetoria:'id_trajetoria'
  },
  explore: ['Instituicoes','Processos','Ofertas','Demanda_historica']
});
