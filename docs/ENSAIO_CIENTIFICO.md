# I5.A — pré-ensaio científico em cópia isolada (v0.11.3-dev)

## Propósito e fronteira

A etapa prepara a aplicação científica sem habilitar qualquer escrita. A rotina privada scientificRehearsalPreflight_ é executável apenas pelo editor, não por google.script.run. Ela reconstitui o plano de propostas aprovadas a partir da fila e da referência, verifica o digest do plano e uma cópia distinta, compara as linhas afetadas e simula alterações tipadas **exclusivamente em memória**. Não cria arquivo, não reserva IDs, não escreve na fonte, na cópia ou na fila, não promove versões, não altera compartilhamento e não publica. O canApply permanece falso.

## Pré-condições para execução futura

1. Integrar e validar o pacote; realizar H00–H12, inclusive revisão de permissões e recuperação. Não executar em produção ou promover uma versão.
2. No ambiente restrito, gerar o diagnóstico de até 10 propostas aprovadas com revisão independente. Exportar o diagnóstico JSON somente para armazenamento privado autorizado. Anotar planId, sourceToken e proposalId de cada item.
3. Criar manualmente uma cópia integral da referência vigente, com acesso restrito e sem pesquisadores como editores. Preservar Versoes tal como na origem; a cópia não é registrada como referência atual. Verificar que ID é distinto da base, fila e checkpoints. Não executar enquanto a coleta estiver mudando a referência.
4. Apenas na cópia, criar a aba Ensaio_config com as cinco linhas abaixo, em A1:B5, sem fórmulas, preservando texto literal:

| A | B |
|---|---|
| modo | ENSAIO_CIENTIFICO_LEITURA_V1 |
| marcador | marcador aleatório hexadecimal de 32 a 64 caracteres |
| base_referencia | ID exato da base científica atual |
| referencia | sourceToken do diagnóstico |
| plano | planId do diagnóstico |

5. No editor, configurar Script Property SCIENTIFIC_REHEARSAL_JSON com exatamente as propriedades abaixo (substituir os exemplos pelos valores privados verificados; não fazer commit nem enviar e-mails):

```json
{
  "mode": "ENSAIO_CIENTIFICO_LEITURA_V1",
  "copyId": "ID_DA_COPIA_DISTINTA",
  "marker": "MARCADOR_HEXADECIMAL",
  "planId": "PLAN-DIGEST_HEXADECIMAL",
  "proposalIds": ["CP_ID_DE_UMA_PROPOSTA_APROVADA"]
}
```

6. Executar scientificRehearsalPreflight_ no editor. Em caso de bloqueio, investigar a causa e regenerar a referência/diagnóstico quando necessário; não contornar as verificações. Remover a configuração de ensaio após a rodada; preservar evidências de forma restrita.

## Verificações

- Identidade distinta da base, fila e últimos checkpoints de recuperação; marcador e referência exatos.
- Plano regenerado a partir de aprovações vigentes, digest determinístico, alvos únicos, sem inclusão ou revisão conjunta pendente.
- Cabeçalhos e índices de chaves idênticos nas tabelas afetadas; chaves preenchidas sem duplicidade.
- Comparação da linha afetada completa, inclusive campos não projetados, em FORMATTED_VALUE, UNFORMATTED_VALUE e FORMULA. Fingerprint da projeção original igual ao aprovado. Simulação de alteração com zero numérico e nulo distintos, sem tocar demais células. Fórmula existente, texto potencialmente interpretável como fórmula e alteração de tipo bloqueiam a simulação.
- Comparação repetida das mesmas leituras, digest da fila e versão no fim. Não é snapshot transacional; não cobre a íntegra dos arquivos nem estilos, proteções, validações de célula ou dependências externas. Por isso, não autoriza aplicação.

Nesta fase, são bloqueadas inclusões, alterações de componentes imutáveis, datas (inclusive limpeza), quantidade de vagas em Ofertas (MC001), valores/qualidade de cotas e contagens/qualidade de demanda (reconciliação derivada ainda não homologada). Não se aplicam as alterações de modo parcial quando houver um bloqueio. O limite de 10 itens, 40 mil posições de índice e 200 colunas é conservador; medir quotas reais no piloto. A simulação não significa que as dependências científicas estejam reconciliadas.

## Testes e checkpoint

O módulo EnsaioCientifico.gs e tests/rehearsal.test.cjs foram executados localmente em Node 22, com 13 verificações aprovadas, dependências e dados fictícios. Os hashes Git dos dois arquivos foram comparados com os blobs remotos: c29bc191969266f83b6d27e773a3266469d23db0 e e68baee50cc9a2a8610f9c819be16770a1d60250. A regressão adicional usa o plano, fila e mocks existentes; aguarda CI. A função de plano foi separada em planCur_ (privada), mantendo a autorização da RPC apiCuratePlan. Não foi executado ensaio real no Google, nem criada a cópia. Nenhuma autorização para execução em produção.

I5.B: depois da CI e de H00–H12, ensaiar em cópia restrita. Definir uma política de alocação de IDs e revisão integrada, mapeamento de datas/formatos, dependências, diário de aplicação, verificação pós-gravação e rollback em cópia descartável. Somente depois implementar gravador limitado, em etapa distinta, com autorização explícita e sem ponteiro para a fonte viva.
