---
name: figueolis-ux-ui
description: UX e UI dos produtos Figueolis's - a marca (o F e o sol), o que entra em cada tela, os quatro estados obrigatórios, formulários que a pessoa termina, avisos, acessibilidade e texto de interface em português. Carregue ao desenhar tela nova, revisar fluxo, criar componente ou escrever texto de UI. Para cores, tokens e classes use figueolis-design-tema.
---

# UX e UI

`figueolis-design-tema` diz **com o que** desenhar: cores, tokens, `.btn`, `.input`, `.panel`. Esta diz **como decidir**: o que entra na tela, em que ordem, o que acontece quando dá errado e como o texto fala. As duas andam juntas.

## Quem usa

Quem abre nossas telas não é de tecnologia e muitas vezes está no celular, com pressa, em pé, com a internet oscilando. Isso decide tudo o que vem abaixo: nada de jargão, nada de passo que só funciona no desktop, nada de trabalho perdido quando a conexão cai.

## A marca

O **F** de traço grosso com pontas redondas e o **sol** à direita, sobre verde-tinta. Mesma família da tipografia arredondada do tema.

- Arquivo: `marca/avatar.svg` (ladrilho `rounded`, para avatar, ícone de app e favicon).
- Cores fixas: fundo `#163F35` (`forest`), letra `#FAFBF8` (`paper`), sol `#F2C14E` (`sun`). A marca **não** troca com o tema claro/escuro.
- Construção, para gerar variantes (viewBox `0 0 460 460`): sol `circle cx=344 cy=116 r=44`; F em três traços `stroke-width=44` `stroke-linecap=round`, haste `M160 142 C 153 210, 153 268, 160 330`, braço de cima `M163 140 C 205 132, 246 134, 278 141`, braço do meio `M159 228 C 189 221, 217 223, 242 229`.
- O que não fazer: esticar, girar, trocar as cores, pôr sombra ou contorno, encostar o sol no F, usar o F sem o sol como se fosse outra marca.
- Em fundo claro, use o ladrilho inteiro — não jogue o F branco solto no papel.

## Toda tela tem quatro estados

Nenhuma tela é entregue só com o estado "deu certo". Os quatro, sempre:

1. **Carregando** — esqueleto no lugar do conteúdo, nunca um spinner no meio do nada. O que já chegou aparece.
2. **Vazio** — explica o que vai aparecer ali e dá o botão que começa ("Nenhuma ficha ainda. As fichas que suas clientes preencherem aparecem aqui.").
3. **Erro** — diz o que aconteceu e o que fazer agora. Nunca código, nunca "algo deu errado".
4. **Pronto** — o conteúdo.

## Formulário que a pessoa termina

- **Uma coluna**, rótulo em cima do campo, agrupado por assunto (quem é, onde mora, como falar, documentos).
- **Máscara e teclado certos**: CPF, CEP, telefone e data com máscara; `inputMode` numérico onde é número; CEP preenche endereço sozinho.
- **Validação no sair do campo**, não a cada tecla. O erro fica embaixo do campo, em texto, dizendo como arrumar — e some quando arruma.
- **O que foi digitado não se perde**: rascunho salvo local a cada mudança, retomável.
- **Um botão primário por tela.** O secundário é texto ou contorno. Botão desabilitado precisa dizer por quê.
- **Documento é foto**: aceitar a câmera do celular direto, mostrar a miniatura do que foi anexado e deixar trocar.
- **Campo que o sistema já sabe, o sistema preenche** — e deixa ver, não esconde.

## Avisos e retorno

- Aviso de evento (ficha nova, pedido novo) é **toast no canto superior direito**, com título curto, uma linha de contexto e **botão que leva ao evento**. Classe `.notice-in`, respeita `prefers-reduced-motion`.
- Confirmação de ação fica na própria tela, perto do que mudou, não em toast.
- Ação destrutiva pede confirmação dizendo o que será apagado e se dá para voltar atrás.
- Nada bloqueia a tela sem motivo: modal só para decisão que não pode continuar sem resposta.

## Hierarquia e layout

- Uma pergunta por tela. Se a tela responde a duas coisas, são duas telas ou duas abas.
- O que a pessoa veio fazer fica acima da dobra no celular; o resto desce.
- Lista longa: filtro no topo, estado de cada item visível por cor **e** por texto (nunca só cor).
- Largura de leitura: texto corrido não passa de ~70 caracteres por linha.
- Mobile-first, testado em 360px. Nada com largura fixa.

## Acessibilidade (não é opcional)

- Alvo de toque mínimo 44×44.
- Foco visível em tudo que recebe teclado; ordem de tabulação igual à ordem visual.
- Rótulo de verdade em todo campo (`<label for>`), não placeholder no lugar do rótulo.
- Estado também em texto ou ícone, nunca só em cor; contraste conferido nos dois temas.
- `aria-current="page"` na navegação, `aria-live` onde o conteúdo muda sozinho, `lang="pt-BR"`.
- Imagem que informa tem `alt`; imagem decorativa tem `alt=""`.

## Texto de interface

- Português humano, tom direto, sem jargão: "Pedir correção", não "Solicitar retificação cadastral".
- Botão é verbo do que vai acontecer, e o nome não muda no meio do caminho: quem clica em "Aprovar" recebe "Ficha aprovada".
- Erro diz o que houve e o caminho: "O CEP não bate com a rua. Confira o número do CEP." — nunca o código do erro.
- Vazio convida: diz o que aparece ali e oferece a ação.
- Nada de "Ops!", "Oops" ou exclamação em erro. Nada de culpar quem usa.
- Data e hora no formato do Brasil; dinheiro em real com vírgula.

## Antes de entregar a tela

- [ ] Os quatro estados existem.
- [ ] Funciona em 360px e com o teclado.
- [ ] Claro e escuro conferidos.
- [ ] Nenhuma cor fora dos tokens (ver `figueolis-design-tema`).
- [ ] Todo texto revisado em português de quem usa.
- [ ] Foco visível e rótulos ligados aos campos.
