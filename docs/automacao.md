# Automações do canal

## 1. Um comando só para produzir o vídeo

```bash
node tools/produzir.mjs                      # usa o projeto-*.zip mais novo da pasta Downloads
node tools/produzir.mjs projects/<nome>      # um projeto que já está no kit (também serve para vídeo longo)
```

Ele faz tudo em ordem e para no primeiro erro:

1. extrai o zip **sempre na pasta do kit**, de onde quer que você rode (nada de zip extraído na pasta errada);
2. gera a voz **só se ela ainda não existir**. Antes de gastar crédito do ElevenLabs, pergunta e mostra quantos
   caracteres vai usar. Se a narração mudou depois da voz, pergunta se quer gerar de novo (o padrão é não);
3. guarda uma cópia do projeto em `~/Backup-videos/<nome>` (de novo no fim, já com o vídeo e a capa);
4. monta as cenas, valida, renderiza e faz a capa (no instante `capa` do storyboard, ou 1 s);
5. mostra título, descrição, fontes, créditos, hashtags e o comentário para fixar, prontos para colar no Studio.

Opções: `--sim` (não pergunta antes da voz), `--velocidade 1.1` (o padrão), `--sem-render` (para depois de validar),
`--abrir` (abre a pasta render no fim).

Só um render roda por vez: se você tentar outro enquanto um está rodando, o `render.mjs` recusa e diz qual está em
andamento. Dois renders juntos deixavam tudo lento e derrubavam o Chrome ("Target closed").

## 2. Responder comentários sozinho

Um atalho agendado na extensão Claude in Chrome responde os comentários sem resposta, com os fatos da descrição de
cada vídeo. Passo a passo e texto do atalho: `docs/comentarios.md`.

## 3. Postar e agendar

O `tools/postar.mjs` já envia com título, descrição, capa e horário, mas o Google trava como privado todo vídeo enviado
pela API até o projeto passar por uma auditoria. Até lá, agende a semana de uma vez pelo Studio. Detalhes e o que a
auditoria pede: `docs/postar.md`.
