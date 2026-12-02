# I7 — consolidação e verificação do pacote candidato

## Referência e resultados de 02/12/2026

Main: 0.11.1-dev, commit 1f0e49f02e585b8f135e662fc58521d314e135b7; CI de push 46934692064 aprovada. PRs #22 (I4), #23 (I5.A) e #24 (I6) não apresentavam check-runs. O PR #24 foi redirecionado para main, consolidando os ancestrais #22/#23; base comum f0aeb23aac5fecb7ccff94e9cd59b422c299debd. Não integrar versões intermediárias separadamente sem CI.

A candidata 0.11.4-dev foi reconstruída a partir do pacote anterior e das alterações registradas no Git. Todos os 21 arquivos src e o empacotador coincidiram com os blobs do commit 5a86d736b608793aa2a437a95a89ec71dbd3290e. Não houve alteração em src nesta etapa I7. Testes locais:
- 13 testes do ensaio científico do repositório, blob e68baee50cc9a2a8610f9c819be16770a1d60250.
- 7 verificações integradas independentes: alvo além da primeira página, recorte incompatível, leitor/sessão/referência inválidos, demanda divergente, fila e plano real do código com serviços simulados, cópia adulterada e proposta pendente. As duas únicas escritas no ensaio integrado válido foram eventos na fila fictícia (submissão e aprovação), nunca na referência ou cópia. Teste local não substitui a suíte do repositório.
- 4 cenários Chromium nas resoluções 1440x1000, 740x900, 390x844 e 320x740, agora com os 21 arquivos da candidata: layout, filtros, semântica, zero, fechamento, tema e logout.
- 3 cenários Chromium (pesquisador, administrador, leitor): ação contextual, preservação de rascunho ao cancelar, alvo correto ao confirmar, ausência de submissão automática, restrição de edição e limpeza de sessão.
- Empacotador original executado, manifesto MYSELF / USER_DEPLOYING, 21 arquivos. SHA-256 do relatório pilot-checksums.json: f4d758ba6c9ae21501b6cce394e54abcd06abb6e53a7944227b1b1e69cc4f6b3.
- 11 testes do novo verificador offline de pacote aprovados localmente, incluindo arquivo adulterado/ausente/extra, symlink, manifesto público/API executable/escopo extra, versão e caminhos inválidos.

## Verificação de instalação

Executar, em checkout privado da candidata (Node 22):
```sh
node scripts/prepare-pilot.cjs
node tests/package.test.cjs
node scripts/verify-pilot.cjs dist 0.11.4-dev
```
Para um artefato já baixado, extrair em diretório vazio e usar o último comando com o caminho extraído contendo pilot/ e pilot-checksums.json. Comparar SHA-256 do relatório com o artefato da origem privada confiável. Checksums não são assinatura, não comprovam autenticidade se o relatório também for substituído, e não homologam a aplicação. Não copiar verificador, testes ou documentação para o projeto Apps Script; somente pilot/.

CI: incluir os testes independentes após empacotamento. Adotado também trigger push restrito à branch da candidata para possibilitar validação da pilha mesmo com ausência de resultados das execuções por PR. Pode haver execução redundante por PR/push; não é automação de deploy, não usa credenciais Google. Rever o trigger específico após consolidar a branch.

## Portões

A versão integrada permanece 0.11.1-dev até aprovação da CI integral. Se #24 passar, verificar main e head novamente, integrar o conjunto, conferir #22/#23 incorporados e registrar a versão efetiva. Se houver falha, corrigir na candidata e repetir. Não contornar os testes por aprovação local parcial. A CI não atesta Apps Script real. Para H00–H12: projeto novo, proprietário autorizado, base somente leitura pela conta, fila isolada, configuração privada, teste /dev, acessos externos somente com autorização específica e política Workspace confirmada. Nenhuma instalação, alteração científica, compartilhamento, habilitação de escrita ou publicação ocorreu.
