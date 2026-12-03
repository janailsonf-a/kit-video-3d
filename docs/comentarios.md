# Responder comentários sozinho (Claude in Chrome)

A extensão Claude in Chrome pode guardar um pedido como **atalho** e rodar esse atalho **sozinha, nos horários que você
escolher**. Com o atalho abaixo, ela abre o YouTube Studio, lê a descrição de cada vídeo (onde estão os fatos e as fontes)
e responde os comentários sem resposta, no estilo do canal. Como ela tira os fatos da descrição, o atalho serve para
qualquer vídeo novo, sem precisar mudar nada.

## Configurar (uma vez só)

1. No Chrome, abra o YouTube Studio já logado na conta do canal.
2. Abra a extensão Claude, cole o texto do atalho (abaixo) e rode uma vez **olhando**: confira se as respostas saíram
   boas e se ela pulou o que devia pular.
3. Salve esse pedido como **atalho** (shortcut), com o nome `responder-comentarios`. Depois ele aparece quando você digita
   `/` no chat da extensão, e dá para editar ou apagar nas configurações dela.
4. No **ícone de relógio** do painel da extensão, agende o atalho para rodar todo dia, por exemplo às 12h e às 20h.

Para rodar nos horários agendados, o computador precisa estar ligado e o Chrome aberto, logado no YouTube. A extensão é
dos planos pagos do Claude. Nas primeiras vezes, dê uma olhada na lista que ela mostra no fim.

## Texto do atalho

```
Responda os comentários novos do meu canal Tech por Dentro no YouTube Studio.

1. Abra https://studio.youtube.com, vá em Community > Comments, aba Published, com o filtro "Response status: Unresponded".
2. Responda no máximo 40 comentários por vez, dos mais recentes para os mais antigos. Para cada um:
   - Pule, sem responder: spam, links, propaganda, ofensas, pedidos de dados pessoais e comentários que já tenham resposta do canal.
   - Antes de responder os comentários de um vídeo, abra a descrição dele uma vez. Use só os fatos que estão lá: não invente números, nomes nem promessas.
   - Português do Brasil, tom de amigo gamer, 1 ou 2 frases curtas, no máximo 2 emojis.
   - Reaja ao que a pessoa disse (o número, o jogo, o celular) e, quando couber, dê uma dica que esteja na descrição.
   - Exagero engraçado ("ping 10000", "FPS 1") pede uma piada, não uma aula.
   - Cada resposta diferente das outras; não comece sempre do mesmo jeito.
   - Sem links, sem preço e sem recomendar marca ou loja.
   - Se o vídeo pergunta "isso ou aquilo", respeite as duas escolhas.
   - Se perguntarem algo que a descrição não responde, agradeça e diga que pode virar vídeo.
3. Dê coração nos 3 comentários mais engraçados ou interessantes de cada vídeo.
4. Não apague, edite, oculte, fixe nem denuncie nada, e não mexa em nenhuma configuração.
5. No fim, me mostre a lista: comentário → resposta publicada, e quais você pulou e por quê.
```

## Dicas

- Os comentários que viram "pode virar vídeo" são ótimas ideias de pauta: junte-os de vez em quando.
- Se uma resposta sair errada, apague-a você mesmo no Studio e ajuste o texto do atalho (por exemplo, acrescentando
  uma regra).
