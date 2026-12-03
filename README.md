# Kit de Vídeos 3D Explicativos

Crie **Shorts, Reels e TikToks verticais (1080×1920)** de animação 3D explicativa — bonequinhos low-poly, cenário completo, narração, legendas, trilha e capa — conversando com um **agente de IA** (Claude Code, Codex ou outro que leia arquivos e rode comandos).

Você diz **a ideia** e **a duração**. O agente lê o arquivo [`AGENTE.md`](AGENTE.md) e faz o resto: pesquisa, roteiro que prende, voz, cenas 3D animadas, validação, render, capa e texto de postagem.

<p align="center">
  <img src="docs/imagens/exemplo-casa.png" width="250" alt="Exemplo: por que a casa não afunda? Casa no campo com o construtor ao lado">
  <img src="docs/imagens/exemplo-asfalto-camadas.png" width="250" alt="Exemplo: camadas do asfalto com setas mostrando o peso do carro">
  <img src="docs/imagens/exemplo-asfalto-cidade.png" width="250" alt="Exemplo: operário na calçada com um táxi passando na cidade">
</p>
<p align="center"><sub>Quadros dos dois vídeos de exemplo que vêm no kit (<code>projects/exemplo-casa</code> e <code>projects/exemplo-asfalto</code>).</sub></p>

**Sempre animado de verdade:** o motor mostra o processo acontecendo (pedra caindo, líquido jorrando, fumaça, máquinas funcionando, peças girando) sobre um cenário real (campo, cidade, floresta, deserto, litoral, indústria ou sala). O validador recusa cenas paradas e fundo de cor sólida.

---

## Sumário

- [Requisitos](#requisitos)
- [Instalação](#instalação)
- [Seu primeiro vídeo](#seu-primeiro-vídeo)
- [Comandos principais](#comandos-principais)
- [Estrutura de pastas](#estrutura-de-pastas)
- [Dicas e problemas comuns](#dicas-e-problemas-comuns)
- [Licenças](#licenças)

---

## Requisitos

| Programa | Para quê | Como conferir |
|---|---|---|
| [Node.js](https://nodejs.org) **18 ou mais** | roda o motor e as ferramentas | `node -v` |
| [ffmpeg](https://ffmpeg.org) | monta o vídeo e mistura o som | `ffmpeg -version` |
| **Chrome, Chromium, Edge ou Brave** | desenha os quadros (o render usa o navegador) | — (se não for achado, defina `CHROME_PATH`) |
| **Python 3** | voz grátis (Kokoro + Whisper) e extração de alguns pacotes | `python3 --version` |
| **unzip** | descompacta os pacotes baixados | `unzip -v` |
| Um agente de IA | quem "dirige" o kit | Claude Code, Codex... |

Testado no Linux (as ferramentas também tratam o Windows). Depois de instalar, `node tools/voz.mjs diagnostico` confere tudo de uma vez.

---

## Instalação

### 1. Clonar e instalar o motor

```bash
git clone https://github.com/janailsonf-a/kit-video-3d.git
cd kit-video-3d
npm install            # instala o motor (three.js e puppeteer-core); pequeno, não baixa navegador
```

### 2. Baixar sons e modelos 3D (pacotes de terceiros)

Os sons e os modelos 3D de outros autores **não vêm no repositório**: cada pessoa baixa direto da fonte original, com as licenças deles.

```bash
npm run baixar -- sons      # ~80 MB
npm run baixar -- modelos   # ~9 MB
npm run baixar -- extras    # ~65 MB
# ou tudo de uma vez:
npm run baixar -- tudo
```

| Comando | O que baixa | Licença |
|---|---|---|
| `sons` | 320 efeitos sonoros ([wyzowl/sfx-kit](https://github.com/wyzowl/sfx-kit)) em `assets/sons/efeitos/` | CC0 (sem crédito) |
| | 3 trilhas de fundo de Tanner Helland ([free-music](https://github.com/tannerhelland/free-music)) em `assets/sons/musica/` | **CC BY 4.0** — o kit põe o crédito na `postagem.md` sozinho |
| `modelos` | KayKit: cidade, móveis, restaurante e base espacial | CC0 |
| `extras` | Kenney (móveis, comida, carros, trens, personagens, espaço, mercado, plataforma, natureza, cidade, prédio), Quaternius (personagem com dezenas de animações), peças eletrônicas (iPoly3D) e satélites/telescópios da NASA | CC0; NASA: sem copyright, cite a NASA sem sugerir endosso |

Para ver a lista sem baixar: `node tools/baixar.mjs extras --listar`. A escala e a frente de cada pacote já vêm calibradas (`assets/modelos/<pacote>/pacote.json`). No fim, o comando indexa os modelos e atualiza o catálogo (`npm run modelos`).

> Se algum pacote da Kenney der "não achei o link do .zip", baixe pelo navegador em [kenney.nl](https://kenney.nl) e rode `node tools/baixar.mjs pasta ~/Downloads`.

### 3. Escolher a voz da narração

Siga [`docs/voz.md`](docs/voz.md) (ou deixe o agente fazer isso por você).

| | **Grátis — Kokoro + Whisper** | **Paga — ElevenLabs** |
|---|---|---|
| Onde roda | no seu computador | na nuvem da ElevenLabs |
| Instalação | `node tools/voz.mjs diagnostico` e depois `node tools/voz.mjs instalar` (baixa ~0,5–1 GB em `.voz/`) | copie `.env.example` para `.env` e cole sua chave em `ELEVENLABS_API_KEY=`; depois `node tools/voz.mjs vozes` e `node tools/voz.mjs configurar-paga --voz <id>` |
| Teste | `node tools/voz.mjs testar` | `node tools/voz.mjs testar` |

> **Chaves:** o arquivo `.env` fica só no seu computador (está no `.gitignore`). Edite você mesmo; não cole a chave no chat do agente.

### 4. Conferir

```bash
npm run check      # testa personagens, animações, cenário, catálogo e os exemplos
npm run preview    # abre http://localhost:5173 para ver personagens, animações e cenário
```

---

## Seu primeiro vídeo

### Pelo agente de IA (recomendado)

1. Abra o agente **dentro da pasta do kit** (no Claude Code, o `CLAUDE.md` já carrega as instruções; em outros, os `AGENTS.md`).
2. Diga: **"leia o AGENTE.md"**.
3. Dê a ideia e a duração, por exemplo:
   > *Quero um vídeo de 45 segundos sobre como um elevador funciona.*

Na primeira vez ele pergunta o nome do canal, o nicho e a voz (ou usa padrões e avisa). Depois mostra a sinopse para você aprovar, gera a narração, monta as cenas, confere os quadros e entrega `render/video.mp4`, `render/capa.png` e `postagem.md` (título, descrição, hashtags e comentário fixado). Para não ter perguntas no meio, peça **modo automático**. O arquivo [`PROMPT.md`](PROMPT.md) tem um prompt pronto para copiar e preencher.

### Pelo terminal

Se o projeto já existe em `projects/<nome>/` (com `narracao.txt` e o `storyboard.json` ou o gerador de cenas), um comando faz tudo:

```bash
node tools/produzir.mjs projects/<nome>
```

Ele gera a voz só se faltar (e **pergunta antes de gastar crédito** da voz paga), faz backup em `~/Backup-videos`, monta as cenas, valida, renderiza e faz a capa. Sem argumento, ele pega o `projeto-*.zip` mais novo da pasta Downloads. Detalhes em [`docs/automacao.md`](docs/automacao.md).

Para experimentar sem voz nem agente, renderize um exemplo:

```bash
node tools/render.mjs projects/exemplo-casa --previa   # 540×960 rápido → projects/exemplo-casa/render/previa.mp4
```

---

## Comandos principais

```bash
node tools/novo-projeto.mjs "Título"                 # cria projects/<nome>/
node tools/voz.mjs gerar projects/<nome>             # narração + tempo de cada palavra (também: diagnostico | instalar | testar)
node tools/validar.mjs projects/<nome>               # confere o storyboard (erros e avisos de qualidade)
node tools/render.mjs projects/<nome> --quadros      # 2 imagens por cena em render/quadros/, para conferir
node tools/render.mjs projects/<nome> --previa       # prévia 540×960 rápida
node tools/render.mjs projects/<nome>                # vídeo final 1080×1920, 30 fps
node tools/render.mjs projects/<nome> --capa 1.2     # capa em PNG no instante 1,2 s
node tools/produzir.mjs [zip | projects/<nome>]      # tudo de uma vez: voz → backup → cenas → validação → render → capa
node tools/compilar.mjs novo "Título" proj1 proj2 …  # vídeo longo (16:9) juntando Shorts já renderizados
node tools/compilar.mjs projects/longo-<nome>        # renderiza o vídeo longo, capa 1280×720 e capítulos na postagem.md
node tools/som.mjs listar                            # trilhas e efeitos disponíveis
node tools/som.mjs projects/<nome>                   # põe/troca trilha e efeitos num vídeo já renderizado
node tools/postar.mjs projects/<nome> --simular      # confere o envio ao YouTube (veja docs/postar.md)
npm run check                                        # testa o kit todo
npm run modelos                                      # indexa assets/modelos e atualiza o catálogo
npm run baixar -- url <link-ou-arquivo> <pasta> --licenca CC0   # instala outro pacote 3D (zip/glb)
```

A lista completa está na seção "Comandos rápidos" do [`AGENTE.md`](AGENTE.md).

---

## Estrutura de pastas

```
kit-video-3d/
├── AGENTE.md            instruções do agente (fluxo, regras de roteiro e de storyboard)
├── PROMPT.md            prompt pronto para colar no agente
├── CLAUDE.md, AGENTS.md apontam o agente para o AGENTE.md
├── catalog/             RESUMO.md (leia primeiro) e CATALOG.md: personagens, animações e cenário
├── docs/                storyboard, roteiro viral, processos, voz, postagem, automação, postar
├── engine/              motor que desenha o vídeo (câmera, personagens, fluxos, legendas)
├── tools/               comandos: voz, validar, render, produzir, compilar, som, postar, baixar…
├── assets/
│   ├── characters/      11 personagens com o mesmo esqueleto
│   ├── animations/      20 animações (andar, cavar, martelar, empurrar…)
│   ├── scenery/         casas, prédios, ruas, veículos, máquinas animadas, formas livres
│   ├── modelos/         modelos 3D baixados (só a calibragem pacote.json vai no git)
│   └── sons/            efeitos e trilhas baixados
├── templates/           modelos de canal, voz, ideia e storyboard
├── config/              canal.json e voz.json do SEU canal (criados na primeira vez, fora do git)
├── preview/             páginas para ver os assets no navegador
└── projects/
    ├── exemplo-casa/    exemplo curto completo
    └── exemplo-asfalto/ exemplo de 120 s: o padrão de qualidade
```

Cada vídeo fica em `projects/<nome>/`: `ideia.md` (fatos e fontes), `narracao.txt`, áudio, `storyboard.json`, `render/` e `postagem.md`. Seus projetos não vão para o git (só os dois exemplos).

---

## Dicas e problemas comuns

- **Um render por vez.** O `render.mjs` recusa um segundo render enquanto o primeiro não termina. Dois navegadores renderizando juntos deixam tudo lento e podem dar o erro **"Target closed"**; nesse caso, espere o render atual acabar (ou feche-o) e rode de novo.
- **Render lento:** confira antes com `--quadros` e `--previa`; o final em 1080×1920 leva de 1 a poucos minutos num computador comum.
- **Voz paga:** o `produzir.mjs` mostra quantos caracteres vai gastar e **pergunta antes**; use `--sim` só se quiser pular a pergunta.
- **Postar pelo terminal:** projetos novos da API do YouTube enviam vídeos **travados como privados** até o Google aprovar a auditoria, e a cota é de uns 6 vídeos por dia. Até lá, poste pelo YouTube Studio. Configuração e auditoria em [`docs/postar.md`](docs/postar.md); credenciais ficam em `.youtube/`, fora do git.
- **Vídeo sem efeitos sonoros:** faltou `npm run baixar -- sons`.
- **"Não consegui carregar o modelo":** faltou baixar o pacote (`npm run baixar -- extras`) ou o nome está errado; confira em `catalog/RESUMO.md`.
- **Render falha com "navegador" ou "ffmpeg":** instale o que falta ou defina `CHROME_PATH` com o caminho do navegador.
- Mais sintomas e consertos na tabela "Falhas comuns" do [`AGENTE.md`](AGENTE.md).
- Antes de monetizar, confira as regras atuais da plataforma sobre conteúdo feito com IA.

---

## Licenças

- **Código e conteúdo do kit** (motor, ferramentas, personagens e cenário próprios, docs, exemplos): [MIT](LICENSE).
- **Fonte Montserrat** (legendas): SIL Open Font License, em [`engine/fonts/OFL-Montserrat.txt`](engine/fonts/OFL-Montserrat.txt).
- **Pacotes baixados com `npm run baixar`** têm licenças próprias e **não fazem parte deste repositório**:
  - efeitos sonoros wyzowl/sfx-kit — CC0;
  - trilhas de Tanner Helland — CC BY 4.0 (crédito obrigatório; o kit escreve na `postagem.md`);
  - KayKit, Kenney, Quaternius e iPoly3D — CC0;
  - NASA 3D Resources — sem copyright; cite a NASA e não sugira endosso nem use a insígnia.

  A licença e o crédito de cada pacote ficam em `assets/modelos/<pacote>/pacote.json`, em `assets/sons/musica/musicas.json` e no `catalog/RESUMO.md`. Se você instalar outro pacote com `npm run baixar -- url`, informe a licença com `--licenca` e respeite-a.
- Dependências npm (three.js, puppeteer-core) seguem as licenças delas.
