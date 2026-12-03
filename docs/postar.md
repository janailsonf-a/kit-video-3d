# Postar no YouTube pelo terminal

O comando `node tools/postar.mjs projects/<nome>` envia o vídeo com título, descrição (com fontes e créditos), hashtags, categoria e o aviso de conteúdo feito com IA, tudo tirado da `postagem.md`. Ele usa o programa [youtubeuploader](https://github.com/porjo/youtubeuploader) (licença Apache-2.0).

## Antes de usar: duas limitações do Google

1. **Vídeos travados como privados.** Projetos novos da API do YouTube enviam vídeos que ficam restritos ao modo privado até o projeto passar por uma auditoria de conformidade do Google. A auditoria é pedida pelo formulário "YouTube API Services - Audit and Quota Extension". Até lá, poste pelo YouTube Studio como de costume.
2. **Cota diária.** Por padrão dá para enviar só uns 6 vídeos a cada 24 horas.

## Configuração (uma vez só)

1. Em https://console.cloud.google.com, crie um projeto (ex.: "kit-video-3d").
2. Em **APIs e serviços → Ativar APIs e serviços**, ative a **YouTube Data API v3**.
3. Em **APIs e serviços → Tela de consentimento OAuth**, configure o app e, em **Público → Usuários de teste**, adicione a conta Google do seu canal.
4. Em **APIs e serviços → Credenciais → Criar credenciais → ID do cliente OAuth**, escolha **Aplicativo da Web** e adicione o URI de redirecionamento autorizado `http://localhost:8080/oauth2callback`.
5. Baixe o JSON da credencial e salve como `.youtube/client_secrets.json` na pasta do kit. A pasta `.youtube/` não é servida pela prévia nem vai para o git.
6. Baixe o youtubeuploader para o seu sistema em https://github.com/porjo/youtubeuploader/releases, extraia e ponha o executável em `.youtube/` (ou em qualquer pasta do PATH).

## Uso

```bash
node tools/postar.mjs projects/<nome> --simular                  # mostra o que vai ser enviado
node tools/postar.mjs projects/<nome>                            # envia como privado
node tools/postar.mjs projects/<nome> --agendar 2026-11-25T18:00:00-03:00
node tools/postar.mjs projects/<nome> --publico                  # só depois da auditoria
```

Na primeira vez, o navegador abre para você autorizar o canal; o token fica em `.youtube/request.token`.

Opções: `--titulo 2` usa a segunda opção de título da postagem.md; `--capa` envia `render/capa.png` como miniatura (exige canal verificado e, em Shorts, acesso a miniaturas personalizadas); `--sem-ia` declara que o vídeo não tem conteúdo sintético (o padrão declara que tem, porque a narração é uma voz de IA). O vídeo enviado é o primeiro que existir entre `render/video-com-som.mp4`, `render/video-final.mp4` e `render/video.mp4`.

Depois de publicar, fixe o comentário da postagem.md (o comando o mostra no final).

## Enquanto a auditoria não sai: agendar a semana pelo Studio

Vídeo enviado pela API antes da auditoria fica travado como privado para sempre (não dá para recorrer nem tornar público:
seria preciso enviar de novo pelo Studio). Por isso, até lá, o caminho mais rápido é:

1. Produza os vídeos da semana com `node tools/produzir.mjs` (um por vez). No fim, ele mostra título, descrição, fontes,
   hashtags e o comentário para fixar, prontos para colar.
2. No YouTube Studio, envie todos de uma vez (Criar > Enviar vídeos aceita vários arquivos) e, em Visibilidade, use
   **Programar** com um dia e horário para cada um (por exemplo, todo dia às 8:45).
3. Depois que cada um sair, fixe o comentário.

## Liberar a postagem automática (auditoria da API)

Só a auditoria libera o `--agendar` e o `--publico` deste comando. O pedido é feito pelo formulário
"YouTube API Services - Audit and Quota Extension" (https://support.google.com/youtube/contact/yt_api_form) e pede, entre
outras coisas:

- um site e uma página de política de privacidade, os dois com endereço https (dá para usar o GitHub Pages);
- a descrição do uso (ferramenta pessoal que envia vídeos só para o seu canal) e o número do projeto no Google Cloud;
- para envio de vídeos, um script de envio funcionando ou um vídeo de tela mostrando o envio até o vídeo publicado
  (imagens paradas não bastam), em 720p ou mais e com menos de 10 MB.

A análise do Google pode demorar semanas e não tem resultado garantido. Depois de aprovada, o fluxo fica:
`node tools/produzir.mjs` e, em seguida, `node tools/postar.mjs projects/<nome> --agendar 2026-12-01T08:45:00-03:00 --capa`.
