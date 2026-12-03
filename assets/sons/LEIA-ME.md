# Sons do kit

- `efeitos/`: 320 efeitos sonoros CC0 do [wyzowl/sfx-kit](https://github.com/wyzowl/sfx-kit), com ponto de sincronia e nível de cada um (`sounds.json`). Não exigem crédito.
- `musica/`: trilhas de fundo listadas em `musicas.json`. As três que vêm com o kit são originais de Tanner Helland em CC BY 4.0: o crédito vai sozinho para a `postagem.md` quando a trilha é usada.

Instale ou atualize com `npm run baixar -- sons`. Veja o que existe com `node tools/som.mjs listar`.

## Usar outra música

O jeito mais simples: `node tools/som.mjs adicionar caminho/da/musica.mp3 --id nome --clima "animada, ~120 bpm" --licenca CC0 [--credito "..."]`. O kit copia a música para cá, mede o volume e a coloca em `musicas.json`.


Ponha o arquivo (mp3, wav, ogg, m4a) em `musica/` e use o nome dele no storyboard (`"trilha": "minha-musica"`), ou acrescente uma entrada em `musicas.json` com `id`, `arquivo`, `clima`, `licenca` e `credito`. O volume é medido sozinho. Boas fontes: a Biblioteca de Áudio do YouTube Studio (músicas liberadas para o canal) e a música do seu plano pago do ElevenLabs. Confira sempre a licença antes de postar.
