# Find and Replace in Expressions

Painel (ScriptUI) para **Adobe After Effects** que localiza e substitui texto dentro das **expressões** do projeto, com pré-visualização, validação e relatório.

## Recursos

- **Escopos:** todas as composições, composições selecionadas no painel Project, composição ativa, layers selecionados ou propriedades selecionadas.
- **Incluir precomps:** procura também dentro das precomps usadas, em todos os níveis.
- **Opções:** diferenciar maiúsculas, palavra inteira (funciona com acentos) e expressão regular (com `$1`, `$&` e `$$` no texto de substituição).
- **Pré-visualização:** lista Composição › Layer › Propriedade com o número de ocorrências e mostra a expressão antes e depois. Você pode aplicar em todos os itens ou só nos selecionados.
- **Segurança:**
  - Se uma substituição faz uma expressão que funcionava passar a dar erro, ela é revertida automaticamente.
  - Expressões que mudaram entre a busca e a aplicação são ignoradas.
  - Layers travados (locked) são destravados durante a troca e travados de novo depois.
  - Tudo vira um único passo de desfazer (Ctrl+Z).
- **Relatório:** status de cada propriedade, com antes e depois, que pode ser salvo em `.txt`.
- **Lembra os valores:** textos e opções ficam salvos entre as sessões do After Effects.
- **Interface:** em português e responsiva (opções e botões ficam empilhados quando o painel está estreito), com barra de progresso em projetos grandes.
- **Sem duplicação de texto:** cada expressão recebe uma única substituição global. Trocar `Comp` por `Comp - Logística`, por exemplo, não repete o texto.

## Instalação

1. Copie `Find and Replace in Expressions.jsx` para:
   - **Windows:** `C:\Program Files\Adobe\Adobe After Effects <versão>\Support Files\Scripts\ScriptUI Panels\`
   - **macOS:** `/Applications/Adobe After Effects <versão>/Scripts/ScriptUI Panels/`
2. Reinicie o After Effects.
3. Abra o painel pelo menu **Window › Find and Replace in Expressions.jsx**.

Também é possível rodar o script sem instalar, em **File › Scripts › Run Script File...**. Nesse caso ele abre como uma janela flutuante.

## Como usar

1. Digite o texto em **Localizar** e o novo texto em **Substituir por**. Deixe "Substituir por" vazio para apagar o texto encontrado.
2. Escolha o **Escopo** e as opções.
3. Clique em **Localizar** para ver o que seria alterado, ou em **Substituir** para aplicar. Com "Pré-visualizar antes de substituir" marcado, a lista aparece antes de qualquer alteração.
4. Use **Relatório** para rever a última substituição e salvá-la em `.txt`.

### Exemplo: corrigir texto repetido

Para transformar `Curso - Logística - Logística - Logística` em `Curso - Logística`:

- Marque **Expressão regular**
- Localizar: `( - Logística)+`
- Substituir por: ` - Logística` (com o espaço no início)

## Licença

Distribuído sob a licença [MIT](LICENSE).
