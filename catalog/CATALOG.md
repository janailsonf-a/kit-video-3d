# Catálogo de assets — Kit de vídeo 3D simples

> Gerado automaticamente por `npm run catalog` a partir do código em `assets/`. Não edite à mão.
> Você (Claude) é o **diretor**: escolhe personagens e animações deste catálogo e escreve só o roteiro de cenas.
> **Não reescreva os personagens nem as animações.** Se faltar algo, crie um asset novo em `assets/` e rode `npm run catalog`.

## 1. Como usar

```js
import * as THREE from 'three';
import { makePreset, animate, moveSpeed } from './assets/index.js';

const guia = makePreset('construtor');            // personagem pronto
scene.add(guia.root);                             // guia.root é um THREE.Group
guia.root.position.set(0, 0, 0);
guia.root.rotation.y = Math.PI / 2;               // vira para +X (padrão: olha para +Z)

// A CADA FRAME, com t em segundos (nunca use relógio/requestAnimationFrame para animar):
animate(guia, [
  [ { clip: 'walk', start: 0, end: 3 },
    { clip: 'point', start: 3, end: 6, params: { dir: 'up' } } ],           // camada 0: corpo
  [ { clip: 'talk', start: 1, end: 6, mask: ['head', 'face'] } ],           // camada 1: sobrepõe só cabeça/rosto
], t);

// Enquanto ele anda, mova o personagem na velocidade certa (pés não patinam):
guia.root.position.x = moveSpeed(guia, 'walk') * Math.min(t, 3);
```

- **Variações**: `makePreset('construtor', { name: 'construtor2', top: { color: '#c0392b' }, hat: { color: '#ffffff' } })`. Dê um `name` único para cada cópia (muda o ritmo do piscar).
- **Personagem novo do zero**: `makeCharacter({ ... })` (ver opções na seção 4).
- **Um clip só**: `playClip(personagem, 'wave', t)`.
- **Resultado é função pura de `t`**: pode renderizar qualquer frame em qualquer ordem (obrigatório para gerar vídeo frame a frame no HyperFrames/Remotion).
- Prévia visual: `npm run preview` e abra http://localhost:5173 (escolha personagem, animação e expressão).

## 2. Convenções

| Item | Valor |
|---|---|
| Unidades | metros; pés em y = 0 |
| Direção | o personagem olha para **+Z**; `root.rotation.y` gira o personagem |
| Lado | esquerdo do personagem = **+X** |
| Altura | adulto ≈ 1.72 m; criança usa escala ≈ 0.64 |
| Esqueleto | o MESMO para todos: hips, spine, chest, neck, head, armL, forearmL, handL, armR, forearmR, handR, legL, shinL, footL, legR, shinR, footR |
| Grupos de máscara | `torso`, `head`, `face`, `armL`, `armR`, `arms`, `legs`, `legL`, `legR` |
| Escala dos clips | `seatHeight` e afins estão em metros do personagem **antes** da escala `height` |

## 3. Personagens prontos

| id | papel sugerido | altura aprox. | chapéu | cabelo | camisa | veste | na mão |
|---|---|---|---|---|---|---|---|
| `construtor` | Protagonista / narrador. Mestre de obras: explica o passo a passo da construção. | 1.72 m | hardhat | short | #f28c28 (manga curta) | pants | — |
| `engenheiro` | Especialista técnico. Entra para explicar cálculo, projeto e normas. Já vem com prancheta na mão esquerda. | 1.75 m | hardhat | short | #7fb3d5 (manga longa) | pants | clipboard (esquerda) |
| `engenheira` | Especialista técnica / supervisora de obra. Voz de autoridade amigável. | 1.65 m | hardhat | ponytail | #ff8a3d (manga longa) | pants | — |
| `servente` | Ajudante de obra. Faz o trabalho braçal (cava, carrega, empurra). Já vem com pá na mão direita. | 1.72 m | hardhat | short | #9aa0a6 (manga curta) | shorts | shovel (direita) |
| `homem` | Morador / pessoa comum (dono da casa, passante, curioso fazendo a pergunta do vídeo). | 1.72 m | — | fringe | #5fae6b (manga curta) | pants | — |
| `mulher` | Moradora / pessoa comum (vizinha, mãe, passageira). | 1.63 m | — | long | #d96c8c (manga curta) | skirt | — |
| `velhinho` | Idoso curioso ou sábio. Bom para perguntas ("como isso se sustenta?") e humor. | 1.62 m | — | sides | #8a6d4b (manga longa) | pants | — |
| `velhinha` | Idosa curiosa ou sábia. Boa para reações e comentários simpáticos. | 1.55 m | — | bun | #b08fd0 (manga longa) | skirt | — |
| `crianca` | Criança curiosa (menino). Faz as perguntas ingênuas que puxam a explicação. | 1.1 m | cap | short | #f2d13a (manga curta) | shorts | — |
| `menina` | Criança curiosa (menina). Faz perguntas e reage com surpresa. | 1.07 m | — | ponytail | #e8586a (manga curta) | skirt | — |
| `motorista` | Motorista (carro, ônibus, caminhão, metrô). Use com a animação sit (params: { arms: "wheel" }). | 1.72 m | cap | short | #34495e (manga curta) | pants | — |

Dicas de elenco: `construtor` é o protagonista/narrador; `engenheiro`/`engenheira` explicam o técnico; `servente` faz o braçal; `homem`, `mulher`, `velhinho`, `velhinha`, `crianca`, `menina` são moradores/curiosos que fazem as perguntas; `motorista` dirige. Mantenha o MESMO personagem para o MESMO papel durante o vídeo inteiro (consistência).

## 4. Opções para criar/ajustar personagens (`makeCharacter` / overrides de `makePreset`)

| Campo | Valores |
|---|---|
| `skin` | cor hex (ex.: #f3cfae, #e0ac69, #c68642, #8d5524, #5c3a21) |
| `height` | escala uniforme (adulto 1, criança ≈ 0.64) |
| `build` | largura do corpo (0.85 magro … 1.3 largo) |
| `headScale` | cabeça maior/menor (crianças ≈ 1.18) |
| `top` | `{ color, stripe (cor das faixas ou null), sleeves: 'short' \| 'long' }` |
| `bottom` | `{ color, type: 'pants' \| 'shorts' \| 'skirt' }` |
| `shoes` | cor hex |
| `hair` | `{ style: 'bald' | 'short' | 'fringe' | 'long' | 'ponytail' | 'bun' | 'curly' | 'sides', color }` (com chapéu, o topo do cabelo some) |
| `hat` | `{ type: 'none' | 'hardhat' | 'cap' | 'fone', color }` |
| `face` | `{ brow, glasses, mustache, beard, facialHairColor }` |
| `held` | `{ R, L }` com 'none' | 'hammer' | 'clipboard' | 'shovel' | 'celular' | 'controle' | 'celular_jogo' |
| `stoop` | costas curvadas em graus (idosos ≈ 10) |

## 5. Animações

Todas funcionam em QUALQUER personagem. "Loop" repete; os demais tocam uma vez e **seguram a pose final**.

| clip | o que faz | loop | duração | afeta | parâmetros |
|---|---|---|---|---|---|
| `idle` | Em pé parado, respirando e balançando de leve. Pose padrão quando nada está acontecendo. | sim | 4s | torso, head, arms, legs | — |
| `walk` | Andar em linha reta. Mova o personagem à frente na velocidade certa (use walkSpeed) para os pés não "patinarem". Desloca-se a 0.943 m/s (adulto, speed=1). | sim | 1s | torso, head, arms, legs | — |
| `run` | Correr. Mais rápido, braços dobrados, tronco inclinado e pequenos saltos. Desloca-se a 2.781 m/s (adulto, speed=1). | sim | 0.6s | torso, head, arms, legs | — |
| `wave` | Acenar com a mão (cumprimento). Bom para apresentar o personagem ou se despedir. | sim | 1.2s | armR, head, face | `side` (padrão "R"): 'R' acena com o braço direito, 'L' com o esquerdo |
| `point` | Apontar com o braço para mostrar algo. Pose de uma vez só: o braço sobe e fica apontando. | não | 0.5s | armR, head | `side` (padrão "R"): 'R' ou 'L': qual braço aponta<br>`dir` (padrão "forward"): forward | forwardUp | up | side (para fora do corpo) | down |
| `talk` | Falar gesticulando: mão direita e esquerda acompanham a fala, cabeça mexe, boca abre e fecha. Use enquanto toca a narração. | sim | 2.4s | armR, armL, head, face, torso | `mouthOpen` (padrão null): Opcional 0..1: abertura da boca vinda do áudio (lip-sync). Se omitido, usa fala simulada.<br>`energy` (padrão 1): Intensidade dos gestos (0.5 calmo ... 1.5 empolgado) |
| `hammer` | Martelar (bater prego, construir). Funciona melhor com o item "hammer" na mão direita. | sim | 0.9s | armR, armL, torso, head, legs | `side` (padrão "R"): 'R' ou 'L': qual braço bate |
| `carry` | Carregar uma caixa/saco com os dois braços à frente. Use walking=1 para andar carregando, 0 para ficar parado. Desloca-se a 0.943 m/s (adulto, speed=1). | sim | 1s | torso, head, arms, legs | `walking` (padrão 1): 0 = parado carregando, 1 = andando carregando |
| `push` | Empurrar algo pesado à frente (carrinho de mão, parede, porta), inclinado e com passos curtos. Desloca-se a 0.597 m/s (adulto, speed=1). | sim | 1.2s | torso, head, arms, legs | — |
| `dig` | Cavar com a pá (use o item "shovel"). Abaixa, enfia, levanta. | sim | 1.6s | torso, head, arms, legs | — |
| `cheer` | Comemorar pulando com os braços para cima (sucesso, "funcionou!", final do vídeo). | sim | 0.8s | torso, head, arms, legs, face | — |
| `surprised` | Susto/surpresa: recua o corpo, abre os braços, olhos e boca arregalados. Pose de uma vez só. | não | 0.35s | torso, head, arms, face | — |
| `think` | Pensar: mão no queixo, cabeça inclinada, olhando para cima. Bom antes de uma explicação ou pergunta. | sim | 3s | torso, head, arms, face | — |
| `look_around` | Olhar ao redor, virando a cabeça e o corpo devagar para os lados. | sim | 4s | head, torso, face | — |
| `nod` | Balançar a cabeça dizendo "sim". | não | 0.9s | head, face | — |
| `shake_head` | Balançar a cabeça dizendo "não". | não | 0.9s | head, face | — |
| `shrug` | Dar de ombros ("não sei" / "talvez"): braços abertos e cabeça inclinada. Pose de uma vez só. | não | 0.45s | arms, head, torso, face | — |
| `crouch` | Agachar para olhar/mexer em algo no chão (inspecionar fundação, fiação, encanamento). | não | 0.6s | torso, head, arms, legs | — |
| `sit` | Sentar (cadeira, banco, banco do carro). Ajuste seatHeight à altura do assento e arms ao uso. | não | 0.5s | torso, head, arms, legs | `seatHeight` (padrão 0.34): Altura do assento em metros (unidades do personagem, antes da escala). 0.34 = pés tocam o chão.<br>`arms` (padrão "lap"): 'lap' (mãos no colo), 'wheel' (mãos no volante, para dirigir), 'table' (braços sobre a mesa), 'celular' (olhando o celular na mão esquerda; use held: { L: 'celular' }) , 'controle' (jogando videogame, olhando para a frente; use held: { L: 'controle' }) ou 'jogo' (jogando no celular deitado, olhando para ele; use held: { L: 'celular_jogo' }) |
| `read_clipboard` | Ler/anotar na prancheta (use com engenheiro, que já tem prancheta na mão esquerda). | sim | 3s | arms, head, torso, face | — |

Regras da linha do tempo (`animate`):
- Cada **camada** é uma lista de segmentos `{ clip, start, end?, speed?, params?, fade?, mask?, expression? }` em ordem de início.
- Camada 0 = corpo base (sem segmento ativo → `idle`). Camadas seguintes **sobrepõem só** as juntas do clip; use `mask` (ex.: `['head','face']`, `['armR']`) para limitar.
- Entre segmentos seguidos da mesma camada há transição suave de `fade` segundos (padrão 0.3).
- `speed` acelera/desacelera o clip. Clips de um lado só aceitam `params: { side: 'L' }`.
- Para andar/correr/empurrar/carregar, mova `root.position` com `moveSpeed(personagem, clip, params)`.
- Lip-sync: no clip `talk`, passe `params: { mouthOpen }` (0..1, vindo do volume do áudio) a cada frame; sem isso a boca usa fala simulada.

## 6. Expressões

`neutral`, `happy`, `laugh`, `sad`, `angry`, `surprised`, `worried`, `thinking`, `sleepy` — use `expression: 'happy'` no segmento (ou em `playClip`). O clip pode ter rosto próprio (ex.: `talk`); a expressão informada prevalece. Os personagens piscam sozinhos.

## 7. Cenário

Mesmas convenções dos personagens (metros, frente para **+Z**, origem no centro da base, `y = 0` é o chão). Todos os assets têm **variantes** prontas (`makeScenery('casa_simples', { variant: 'verde' })`) e parâmetros (`makeScenery('arvore_redonda', { height: 8, seed: 4 })`); o `seed` varia o formato de árvores, mantendo o mesmo resultado para o mesmo número.

```js
import { makeScenery, setProgress, updateScenery, rollWheels, setupEnvironment, makePreset } from './assets/index.js';

setupEnvironment(scene, { time: 'dia', area: 20 });          // céu, luz e sombra padrão ('dia' | 'tarde' | 'nublado')
const chao = makeScenery('chao', { type: 'grama', size: 60 }); scene.add(chao);
const casa = makeScenery('casa_simples', { variant: 'verde' });
casa.position.set(-8, 0, -6); casa.rotation.y = Math.PI / 2;  // gira a fachada (padrão: olha para +Z)
scene.add(casa);

const obra = makeScenery('casa_obra'); scene.add(obra);
setProgress(obra, t / 20);                                    // etapa 0..1 em função do tempo (frame a frame)

const taxi = makeScenery('carro_sedan', { variant: 'taxi' }); scene.add(taxi);
taxi.position.z = 4 * t; rollWheels(taxi, 4 * t);             // anda e as rodas giram juntas
updateScenery(betoneira, t);                                  // tambor da betoneira gira
```

**Alturas do piso** (onde pôr `personagem.root.position.y`): chão/grama 0; asfalto 0.06; calçada 0.20 (meio-fio); tabuleiro da ponte = parâmetro `height`.
**Escala de referência:** adulto 1.72 m; porta ≈ 2.1 m; pé-direito 2.8 m; carro 4.4 m.
**Peso:** cada malha é um objeto; prédios com muitas janelas têm 100–200. Evite muitas cópias dos maiores (`predio_apartamentos`, `predio_estrutura`) na mesma cena.
**Como animar:** `setProgress(obj, 0..1)` nos assets marcados "etapas"; `updateScenery(obj, t)` nos marcados "tempo"; `rollWheels(obj, metros)` em veículos, carrinho de mão e rolo compressor.

### Casas

| id | o que é | tamanho (x × z × altura) | parâmetros | variantes | animação |
|---|---|---|---|---|---|
| `casa_simples` | Casa térrea de telhado de duas águas, porta central, duas janelas na frente e chaminé. 6 × 7 m. | 6.8 × 8.3 × 5.2 m | `wall` ("#f2e2bf"): cor da parede<br>`roof` ("#d2693a"): cor das telhas<br>`door` ("#7a4a2b"): cor da porta<br>`trim` ("#ffffff"): cor de portas e janelas (molduras)<br>`chimney` (true): mostrar chaminé | `verde`, `azul`, `amarela` | — |
| `casa_colonial` | Casa grande de telhado de quatro águas com varanda de colunas, portas duplas e janelas com venezianas. 9 × 7 m (+2 m de varanda). | 10 × 9.8 × 5.3 m | `wall` ("#f6edd2"): cor da parede<br>`roof` ("#c8593a"): cor das telhas<br>`shutter` ("#3f7f5a"): cor das venezianas<br>`trim` ("#ffffff"): cor das colunas e molduras | `rosa`, `azul` | — |
| `sobrado` | Casa de dois andares com garagem, porta de entrada, sacada sobre a garagem e telhado de duas águas. 6,5 × 8 m, 5,6 m de parede. | 7.3 × 9.5 × 7.8 m | `wall` ("#e6dcc8"): cor da parede<br>`roof` ("#a8402c"): cor das telhas<br>`garage` ("#9aa3ad"): cor do portão da garagem<br>`trim` ("#ffffff"): cor das molduras | `cinza`, `salmao` | — |
| `casa_moderna` | Casa de linhas retas: dois volumes, laje plana, janelas grandes e garagem. 9 × 7 m, 6 m de altura. | 9.5 × 7.7 × 6.3 m | `wall` ("#f1f1ee"): cor do volume de baixo<br>`accent` ("#8f9aa5"): cor do volume de cima<br>`wood` ("#a9743f"): cor do portão e detalhes de madeira | `escura`, `quente` | — |

### Prédios e pontes

| id | o que é | tamanho (x × z × altura) | parâmetros | variantes | animação |
|---|---|---|---|---|---|
| `predio_apartamentos` | Prédio residencial com térreo de entrada, janelas e sacadas em cada andar, platibanda e caixa d'água. 14 × 10 m; cada andar 3 m. | 14.3 × 11.4 × 20.4 m | `floors` (6): número de andares (incluindo o térreo)<br>`wall` ("#e9d8b4"): cor da parede<br>`accent` ("#b9855a"): cor do térreo, sacadas e detalhes<br>`balconies` (true): sacadas na frente | `azul`, `rosa`, `alto` | — |
| `arranha_ceu` | Torre de escritórios com fachada de vidro, faixas de laje a cada andar, base (pódio), coroa e antena. 16 × 16 m; cada andar 4 m. | 22.1 × 22.2 × 71.8 m | `floors` (14): número de andares (cada um tem 4 m)<br>`glass` ("#5b8fb9"): cor do vidro<br>`band` ("#dfe7ee"): cor das faixas de laje | `verde`, `escuro`, `alto` | — |
| `loja` | Loja de rua com vitrine grande, porta de vidro, toldo listrado e letreiro. 8 × 8 m, 4 m de altura. | 8.4 × 9.6 × 4.3 m | `wall` ("#f0e6d2"): cor da parede<br>`awning` ("#d9473a"): cor do toldo (alterna com branco)<br>`sign` ("#3d6fb6"): cor do letreiro | `padaria`, `mercado` | — |
| `galpao` | Galpão industrial de telhado metálico, portão de enrolar, janelas altas e chaminé. 24 × 14 m, 6 m de parede. | 25 × 15 × 15.5 m | `wall` ("#c9cdd2"): cor das paredes<br>`roof` ("#6d7783"): cor do telhado<br>`door` ("#d9473a"): cor do portão | `azul`, `verde` | — |
| `ponte_viga` | Ponte de concreto sobre um rio: tabuleiro com pista, guarda-corpo, dois pilares com travessa e encontros nas pontas. Vão de 24 m ao longo de X, 8 m de largura. | 40.5 × 14 × 5.6 m | `length` (24): comprimento do vão em metros (ao longo de X)<br>`height` (4.5): altura do tabuleiro acima da água<br>`river` (true): mostrar o rio embaixo | `longa`, `baixa` | — |

### Em construção (animáveis)

| id | o que é | tamanho (x × z × altura) | parâmetros | variantes | animação |
|---|---|---|---|---|---|
| `casa_obra` | Casa sendo construída: setProgress(p) mostra fundação (0–0.12), pilares (–0.25), paredes de tijolo (–0.55), laje (–0.65), madeiramento (–0.82) e telhas (–1). 6 × 7 m. | 6.8 × 7.9 × 5 m | `progress` (1): etapa inicial 0..1 (depois use setProgress)<br>`brick` ("#b8573b"): cor dos tijolos<br>`tile` ("#d2693a"): cor das telhas | `fundacao`, `paredes`, `madeiramento` | etapas (`setProgress`) |
| `predio_estrutura` | Esqueleto de concreto (pilares e lajes) subindo andar por andar: setProgress(p) constrói de 0 a todos os andares. 15 × 10 m, andares de 3,2 m. | 16.2 × 11.2 × 26.4 m | `floors` (8): número de andares<br>`progress` (1): etapa inicial 0..1<br>`concrete` ("#b9b9b4"): cor do concreto | `baixo`, `meio` | etapas (`setProgress`) |
| `rua_camadas` | Bloco em corte mostrando as camadas de uma rua: solo compactado, sub-base de brita, base, asfalto base e capa de rolamento (+ faixa). setProgress(p) empilha as camadas. 8 × 8 m, 1,35 m de altura. | 8 × 8 × 1.4 m | `progress` (1): etapa inicial 0..1 | `subleito`, `quase` | etapas (`setProgress`) |
| `corte_terreno` | Bloco de solo em corte com grama, terra, argila e rocha — para explicar fundações e muros de arrimo. setProgress(p) revela as camadas de baixo para cima. 8 × 6 m, 2,4 m de altura. | 8 × 6 × 2.4 m | `progress` (1): etapa inicial 0..1 | `so_rocha` | etapas (`setProgress`) |
| `guindaste` | Guindaste de torre com lança, contrapeso, cabo e gancho. setProgress(p) gira a lança uma volta. Torre de 22 m. | 21 × 4 × 26.9 m | `height` (22): altura da torre<br>`jib` (16): comprimento da lança<br>`angle` (0): giro inicial da lança (radianos) | `baixo` | etapas (`setProgress`) |

### Árvores e plantas

| id | o que é | tamanho (x × z × altura) | parâmetros | variantes | animação |
|---|---|---|---|---|---|
| `arvore_redonda` | Árvore clássica de tronco marrom e copa arredondada de várias bolas. Altura padrão 5 m. | 3.8 × 3.2 × 4.4 m | `height` (5): altura total em metros<br>`leaf` ("#5fae4e"): cor da copa<br>`trunk` ("#8a5a34"): cor do tronco<br>`seed` (1): número que varia o formato da copa | `clara`, `escura`, `grande`, `outono` | — |
| `arvore_frutifera` | Árvore de copa redonda com frutas (bolinhas coloridas), tipo laranjeira ou macieira. 4 m. | 3.7 × 2.8 × 4.1 m | `fruit` ("#e8452c"): cor das frutas<br>`leaf` ("#4f9d4a"): cor da copa<br>`seed` (2): varia o formato | `laranja`, `limao` | — |
| `arvore_pinheiro` | Árvore em forma de cone, feita de camadas empilhadas. Altura padrão 6 m. | 3 × 3 × 6.2 m | `height` (6): altura total<br>`leaf` ("#2f7d4a"): cor da folhagem<br>`layers` (4): número de camadas (3 a 6) | `clara`, `alta`, `nevada` | — |
| `palmeira` | Palmeira de tronco levemente curvo em gomos e folhas compridas. 7 m. | 4.5 × 4.5 × 7.8 m | `height` (7): altura total<br>`leaf` ("#4faa52"): cor das folhas<br>`seed` (1): varia a curvatura | `baixa`, `alta` | — |
| `arbusto` | Moita baixa de bolas verdes, para cercas vivas e jardins. 1,2 m. | 1.8 × 1.6 × 1.5 m | `leaf` ("#4f9d4a"): cor<br>`flowers` (false): com florzinhas<br>`seed` (1): varia o formato | `florido`, `claro` | — |

### Ruas e terreno

| id | o que é | tamanho (x × z × altura) | parâmetros | variantes | animação |
|---|---|---|---|---|---|
| `rua_reta` | Trecho de rua com asfalto, faixa central, meio-fio e calçadas dos dois lados. Corre ao longo de Z. | 11.7 × 20 × 0.2 m | `length` (20): comprimento em metros (ao longo de Z)<br>`lanes` (2): número de faixas (2 ou 4)<br>`laneWidth` (3.4): largura de cada faixa<br>`sidewalk` (2.2): largura da calçada (0 = sem calçada)<br>`crosswalk` (false): faixa de pedestre no meio | `larga`, `sem_calcada`, `com_faixa` | — |
| `cruzamento` | Encontro de duas ruas em cruz, com faixas de pedestre nas quatro pontas e quarteirões de calçada nos cantos. 7 m de pista, braços de 8 m. | 27 × 27 × 0.2 m | `arm` (8): comprimento de cada braço a partir do centro do cruzamento<br>`lanes` (2): faixas por rua | `longo` | — |
| `chao` | Placa de chão quadrada com manchas de cor: grama, terra, areia, concreto ou asfalto. | 20 × 20 × 0.3 m | `type` ("grama"): 'grama' | 'terra' | 'areia' | 'concreto' | 'asfalto'<br>`size` (20): lado da placa em metros<br>`seed` (1): varia as manchas | `terra`, `areia`, `concreto`, `asfalto` | — |
| `campo_futebol` | Gramado listrado com linhas brancas (área, círculo central) e duas traves. 40 × 26 m (reduzido). | 30 × 44 × 2.8 m | `length` (40): comprimento (ao longo de Z)<br>`width` (26): largura (ao longo de X) | `pequeno` | — |

### Veículos

| id | o que é | tamanho (x × z × altura) | parâmetros | variantes | animação |
|---|---|---|---|---|---|
| `carro_sedan` | Carro de passeio com porta-malas. 1,8 × 4,4 m. Rodas giram com rollWheels(). | 2.1 × 4.5 × 1.5 m | `color` ("#d9473a"): cor da carroceria<br>`taxi` (false): luminoso de táxi no teto | `azul`, `branco`, `taxi`, `verde` | rodas (`rollWheels`) |
| `carro_hatch` | Carro compacto de traseira alta. 1,8 × 3,8 m. | 2.1 × 3.9 × 1.5 m | `color` ("#3d6fb6"): cor da carroceria | `vermelho`, `amarelo`, `preto` | rodas (`rollWheels`) |
| `onibus` | Ônibus urbano com janelões, letreiro e portas. 2,5 × 10 m, 3,1 m de altura. | 2.6 × 10.1 × 3.3 m | `color` ("#f2c94c"): cor da carroceria<br>`stripe` ("#3d6fb6"): cor da faixa | `vermelho`, `azul`, `verde` | rodas (`rollWheels`) |
| `caminhao_cacamba` | Caminhão basculante para terra e entulho. setProgress(0..1) levanta a caçamba. 2,5 × 10 m. | 2.6 × 9.1 × 2.9 m | `cab` ("#f28c28"): cor da cabine<br>`bed` ("#7b8794"): cor da caçamba<br>`tilt` (0): inclinação inicial da caçamba 0..1 | `amarelo`, `azul`, `levantada` | etapas (`setProgress`), rodas (`rollWheels`) |
| `betoneira` | Caminhão de concreto com tambor listrado que gira (updateScenery(obj, t)). 2,5 × 9 m. | 2.6 × 9.5 × 4.4 m | `cab` ("#f2f2f2"): cor da cabine<br>`drum` ("#f28c28"): cor do tambor | `verde`, `azul` | tempo (`updateScenery`), rodas (`rollWheels`) |
| `rolo_compressor` | Máquina de compactar asfalto e solo, com dois tambores de aço e cabine aberta. 1,9 × 3,6 m. Os tambores giram com rollWheels(). | 1.7 × 4.4 × 3.1 m | `color` ("#f2c94c"): cor do corpo | `laranja`, `azul` | rodas (`rollWheels`) |
| `vibroacabadora` | Máquina que espalha o asfalto quente em camada uniforme: caçamba na frente (recebe a massa do caminhão), esteiras e a régua alisadora atrás. 2,9 × 6 m. | 3.4 × 6 × 3.2 m | `color` ("#f2c94c"): cor do corpo | `laranja`, `azul` | — |
| `espargidor` | Caminhão-tanque que espalha o ligante asfáltico líquido (imprimação e pintura de ligação). setProgress(1) liga o jato e deixa a faixa escura atrás. 2,6 × 10 m. | 2.9 × 17.3 × 3.3 m | `cab` ("#f2f2f2"): cor da cabine<br>`tank` ("#2f3338"): cor do tanque<br>`spraying` (false): jato ligado | `jorrando`, `vermelho` | etapas (`setProgress`), rodas (`rollWheels`) |

### Objetos de rua e obra

| id | o que é | tamanho (x × z × altura) | parâmetros | variantes | animação |
|---|---|---|---|---|---|
| `cone` | Cone laranja com faixa branca e base quadrada. 0,6 m. | 0.4 × 0.4 × 0.7 m | `color` ("#f28c28"): cor do cone | `amarelo` | — |
| `barreira` | Cavalete com tábuas listradas vermelho/branco para isolar uma área. 2 × 1 m. | 2 × 0.7 × 1.1 m | `length` (2): comprimento | `longa` | — |
| `pilha_tijolos` | Pilha de tijolos sobre um pallet de madeira. 1,2 × 0,8 m, 0,8 m de altura. | 1.2 × 0.9 × 0.8 m | `brick` ("#b8573b"): cor dos tijolos<br>`rows` (6): fileiras de altura | `baixa`, `clara` | — |
| `saco_cimento` | Pilha de sacos de cimento com etiqueta azul. 0,6 m de lado. | 1.3 × 0.4 × 0.4 m | `count` (6): quantidade de sacos (1 a 12) | `um`, `muitos` | — |
| `carrinho_mao` | Carrinho de obra com caçamba, uma roda e dois cabos. 0,7 × 1,5 m. A roda gira com rollWheels(). | 0.7 × 2.1 × 0.7 m | `color` ("#f2c94c"): cor da caçamba | `azul`, `vermelho` | rodas (`rollWheels`) |
| `escada` | Escada de madeira inclinada (encostada). 2,4 m. | 0.6 × 0.7 × 2.4 m | `height` (2.4): altura | `alta` | — |
| `poste_luz` | Poste de rua com braço e lâmpada acesa. 6 m. | 0.3 × 1.5 × 6 m | `height` (6): altura<br>`color` ("#7b8794"): cor do poste | `baixo` | — |
| `semaforo` | Semáforo de poste com três luzes; escolha qual está acesa. | 0.4 × 0.5 × 3.9 m | `state` ("vermelho"): 'vermelho' | 'amarelo' | 'verde' | `amarelo`, `verde` | — |
| `placa_pare` | Placa octogonal vermelha em poste. 2,4 m. | 1.2 × 0.1 × 2.9 m | — | — | — |
| `banco` | Banco de madeira com pés de ferro. 1,6 × 0,6 m. | 1.6 × 0.6 × 1 m | `color` ("#a9743f"): cor da madeira | `verde` | — |
| `cerca` | Trecho de cerca de madeira com mourões e duas travas. 4 m (ajustável). | 4.1 × 0.1 × 1 m | `length` (4): comprimento<br>`color` ("#a9743f"): cor | `branca` | — |
| `muro` | Trecho de muro de alvenaria com capeamento. 4 m de comprimento, 2,2 m de altura. | 4.1 × 0.3 × 2.3 m | `length` (4): comprimento<br>`height` (2.2): altura<br>`color` ("#e8dcc4"): cor do reboco | `tijolo`, `cinza` | — |
| `hidrante` | Hidrante vermelho de calçada. 0,7 m. | 0.4 × 0.3 × 0.8 m | — | — | — |
| `lixeira` | Lixeira de rua com tampa. 0,9 m. | 0.6 × 0.7 × 0.9 m | `color` ("#4f9d5a"): cor | `azul`, `amarela` | — |
| `caixa_madeira` | Caixote de madeira com travessas em X. 0,8 m. | 0.9 × 0.9 × 0.8 m | `size` (0.8): lado | `grande` | — |
| `bueiro` | Grade de escoamento de água da chuva, ao nível do asfalto junto ao meio-fio. 0,9 × 0,5 m. | 0.9 × 0.6 × 0.1 m | — | — | — |

### Formas e peças livres (para montar qualquer coisa)

| id | o que é | tamanho (x × z × altura) | parâmetros | variantes | animação |
|---|---|---|---|---|---|
| `forma` | Peça básica para montar qualquer coisa (tanque, bloco, pilar, bola, lâmpada, quadro...). Empilhe várias para criar máquinas, diagramas e cenários novos. Combine com "anim", "opacidade" e "fluxos". | 1 × 1 × 1 m | `tipo` ("caixa"): 'caixa' | 'cilindro' | 'esfera' | 'cone' | 'toro' | 'capsula'<br>`tamanho` ([1,1,1]): [largura, altura, profundidade] em metros<br>`cor` ("#8a95a3"): cor<br>`brilho` (false): superfície metálica/brilhante<br>`emissivo` (false): brilha sozinha (lâmpada, brasa, tela)<br>`apoiada` (true): true: a base fica no chão (y=0); false: centrada em y=0 | `tanque`, `bola`, `lampada` | — |
| `tubo` | Tubulação por pontos [x,y,z] (cano, fio, mangueira, veia). Use junto de um fluxo com "caminho" igual aos pontos para mostrar o que passa dentro, e "opacidade" 0.35 para enxergar o fluxo. | 3.3 × 0.3 × 2.3 m | `pontos` ([[0,0,0],[0,2,0],[3,2,0]]): lista de pontos [x,y,z] (relativos ao objeto)<br>`raio` (0.15): raio do tubo<br>`cor` ("#9aa7b5"): cor | `vermelho`, `azul`, `cobre` | — |
| `tela` | Tela de celular, TV, monitor ou placar com texto LEGÍVEL dentro da cena (número, contador, preço, mensagem, aviso). Use "estados" para trocar o conteúdo no tempo (ex.: ping 20 ms → 180 ms em vermelho) e "piscar" para alerta. Brilha sozinha; a frente fica em +Z. Prefira isto a etiquetas quando o texto faz parte do objeto. | 0.6 × 0 × 0.4 m | `largura` (0.6): largura da área da tela (m)<br>`altura` (0.34): altura da área da tela (m)<br>`fundo` ("#101820"): cor de fundo da tela<br>`moldura` ("#1c1d21"): cor do corpo do aparelho em volta da tela ('' = sem moldura)<br>`borda` (0.025): espessura da moldura em volta da tela (m)<br>`profundidade` (0.02): espessura do aparelho (m)<br>`linhas` ([{"texto":"PING 20 ms","cor":"#3ddc84"}]): texto: lista de { texto, cor, tamanho (fração 0..1 da altura), negrito } (ou só strings)<br>`estados` ([]): conteúdo que muda no tempo: [{ de: segundos, linhas: [...], fundo }]; cada um vale até o próximo "de"<br>`piscar` (0): piscadas por segundo do texto (0 = fixo)<br>`alinhar` ("centro"): 'centro' | 'esquerda'<br>`apoiada` (false): true: a base fica no chão (y=0); false: centrada em y=0 | `celular`, `celular_deitado`, `tv`, `placar` | — |

### Máquinas e processos animados

| id | o que é | tamanho (x × z × altura) | parâmetros | variantes | animação |
|---|---|---|---|---|---|
| `engrenagem` | Engrenagem que gira sozinha (eixo para a câmera, +Z). Use duas lado a lado com velocidades opostas e "fase" diferente para mostrar transmissão. update(t). | 2.4 × 0.4 × 2.4 m | `dentes` (12): número de dentes<br>`raio` (1): raio<br>`cor` ("#c9a227"): cor<br>`velocidade` (60): graus por segundo (negativo = outro sentido)<br>`fase` (0): ângulo inicial em graus | `prata`, `vermelha` | tempo (`updateScenery`) |
| `helice` | Hélice, pá de ventilador ou turbina que gira sozinha (eixo +Z). update(t). | 2.5 × 0.4 × 2.4 m | `pas` (4): número de pás<br>`raio` (1.2): raio<br>`cor` ("#e8eef5"): cor das pás<br>`velocidade` (360): graus por segundo | `turbina`, `ventilador` | tempo (`updateScenery`) |
| `esteira` | Esteira com material andando sobre ela (pedra, areia, grão, carvão...). Pode ser inclinada. update(t). | 6.4 × 1.1 × 1.1 m | `comprimento` (6): comprimento em metros<br>`largura` (0.9): largura<br>`inclinacao` (0): graus de subida<br>`material` ("pedra"): 'pedra' | 'brita' | 'areia' | 'terra' | 'concreto' | 'grao' | 'carvao'<br>`velocidade` (1): velocidade (1 = normal) | `subindo`, `graos`, `areia` | tempo (`updateScenery`) |
| `monte` | Pilha de pedra, areia, terra, grão, carvão ou asfalto. setProgress(0..1) faz o monte CRESCER (combine com um fluxo caindo em cima). | 3.2 × 3.1 × 1 m | `material` ("pedra"): 'pedra' | 'brita' | 'areia' | 'terra' | 'concreto' | 'grao' | 'carvao' | 'asfalto'<br>`raio` (1.6): raio da base<br>`progress` (1): tamanho inicial 0..1 | `areia`, `terra`, `grao`, `pequeno` | etapas (`setProgress`) |
| `tanque` | Reservatório (água, leite, grão, combustível) com casca transparente e o conteúdo visível. setProgress(0..1) muda o NÍVEL (encher/esvaziar). | 2.6 × 2.6 × 3.1 m | `raio` (1.2): raio<br>`altura` (3): altura<br>`liquido` ("#3fa5e0"): cor do conteúdo<br>`casca` ("#cfd8e3"): cor da casca<br>`nivel` (0.6): nível inicial 0..1 | `agua`, `leite`, `oleo`, `grao` | etapas (`setProgress`) |
| `misturador` | Tanque aberto com pás girando e o conteúdo sendo misturado (massa, tinta, concreto, comida). Visto de cima fica bonito. update(t). | 2.8 × 2.8 × 2.3 m | `raio` (1.4): raio<br>`conteudo` ("#9a8f7a"): cor da mistura<br>`pas` ("#f2c94c"): cor das pás<br>`velocidade` (90): graus por segundo | `tinta`, `concreto`, `massa` | tempo (`updateScenery`) |
| `escavadeira` | Escavadeira que cava, gira e despeja em ciclo (update). Para mostrar terraplenagem, mineração, obra. Cava na frente (+Z) e despeja à esquerda (-X, uns 5 m); ponha um "monte" lá. Use "fase" = -(início da cena) para o ciclo começar com a cena. | 3.6 × 10.2 × 3.9 m | `cor` ("#f2c94c"): cor do corpo<br>`ciclo` (6): segundos por ciclo de escavação<br>`fase` (0): segundos de deslocamento do ciclo (use -início da cena) | `laranja`, `rapida` | tempo (`updateScenery`) |
| `fabrica_processo` | Linha de processamento animada: 3 silos de matéria-prima, esteira subindo até um tambor rotativo aquecido (com chama), chaminé soltando fumaça e torre com bica de descarga. Serve para usinas, fábricas de cimento, de ração, de plástico etc. update(t). 22 × 14 m. Caminhão no ponto [9.5, 0, 3.6] (giro 0) recebe a carga. | 25.2 × 15 × 22 m | `material` ("pedra"): material nas esteiras: 'pedra' | 'areia' | 'grao' | 'carvao'<br>`carregando` (true): bica despejando material para o caminhão<br>`velocidade` (1): velocidade da linha | `graos`, `areia` | tempo (`updateScenery`) |

### Modelos 3D importados (GLB/glTF)

| id | o que é | tamanho (x × z × altura) | parâmetros | variantes | animação |
|---|---|---|---|---|---|
| `modelo` | Modelo 3D de um pacote externo (GLB/glTF) em assets/modelos: escolha o arquivo na seção "Modelos 3D importados" do catálogo; tamanho em metros, base no chão e frente para +Z já acertados pelo pacote | 1 × 1 × 1 m | `arquivo` (""): modelo no formato "pacote/nome" (lista na seção "Modelos 3D importados" do catálogo)<br>`altura` (0): força a altura final em metros (0 = tamanho do pacote)<br>`largura` (0): força a largura final (eixo X) em metros, se não houver "altura" (0 = tamanho do pacote)<br>`girar` (0): graus extras para acertar a frente do modelo (somados ao giro do pacote)<br>`animacao` (""): animação embutida no arquivo ("" = Idle, se houver; "nenhuma" = parado)<br>`velocidade` (1): velocidade da animação embutida<br>`fase` (0): segundos de adiantamento da animação (para cópias não ficarem sincronizadas) | — | — |

- `rua_camadas` empilha, de baixo para cima: solo compactado (subleito) → sub-base de brita → base de brita graduada → asfalto base (binder) → capa de rolamento (asfalto).
- `corte_terreno` empilha, de baixo para cima: rocha → argila → terra → grama.
- `casa_obra`: fundação (0–0.1) → pilares (–0.25) → paredes de tijolo (–0.55) → laje (–0.65) → madeiramento (–0.82) → telhas (–1).
- `predio_estrutura`: cada andar sobe (pilares, depois laje) em sequência até o último.

## 8. Limites conhecidos (seja honesto no roteiro)

- Corpo de peças rígidas (sem pele/skinning): braços e pernas não deformam; mãos sem dedos.
- Na caminhada o pé pode afundar até ~3 cm no chão no fim do passo e o pé de apoio desliza ~0.15 m/s: invisível em plano aberto, evite close nos pés.
- `sit` não cria a cadeira: posicione o assento em `seatHeight`; mãos em `arms: 'wheel'` não seguram um volante real.
- `think` levanta a mão esquerda até o queixo: com a prancheta do `engenheiro` fica estranho; use `read_clipboard`.
- Itens nas mãos são rígidos e não mudam a pose automaticamente (use `hammer` com martelo, `dig` com pá).
- Cenário: fachadas só têm janelas/portas "coladas" (sem buracos nas paredes) e não há interior das casas. O telhado não tem calhas nem beiral detalhado.
- `predio_apartamentos` e `predio_estrutura` têm muitas peças; não há estádio, metrô, elevador nem interior de prédio ainda.
- Veículos: sem interior detalhado e sem motorista. Para pôr o `motorista`, posicione-o dentro e use `sit` com `arms: 'wheel'`.

## 9. Modelos 3D importados (asset `modelo`)

Arquivos GLB/glTF de pacotes externos (Kenney, Quaternius, KayKit...) em `assets/modelos/<pacote>/`, indexados por `npm run modelos`. Use como qualquer objeto do storyboard:

```json
{ "id": "predio1", "asset": "modelo", "params": { "arquivo": "pacote/nome" }, "pos": [0, -6], "giro": 0 }
```

- Os tamanhos abaixo já estão em metros, com a frente para **+Z** e a base no chão (escala e giro do `pacote.json`).
- `altura` ou `largura` forçam o tamanho final; `girar` corrige a frente de um modelo; o `escala` do objeto continua valendo.
- `animacao` escolhe a animação embutida (ex.: `Walk` enquanto o objeto anda, `Idle` parado; `nenhuma` congela); `fase` dessincroniza cópias; `velocidade` acelera.
- Prefira os assets nativos quando existirem (eles têm etapas, rodas que giram e as animações do kit). Use modelos para o que falta.
- Modelos importados não têm `etapa` nem rodas que giram. Personagens importados só fazem as animações do próprio arquivo (sem fala nem expressões).
- Se a licença do pacote não for CC0, ponha o crédito pedido na `postagem.md`.

### eletronicos — Lowpoly Electronic Components (iPoly3D) (licença CC0, 1 modelos)

| `arquivo` | L × P × A (m) | Animações |
|---|---|---|
| `eletronicos/Electronic Components` | 24.94 × 15.96 × 5.04 | — |

### kaykit-cidade — KayKit City Builder Bits (licença CC0, 41 modelos)

| `arquivo` | L × P × A (m) | Animações |
|---|---|---|
| `kaykit-cidade/base` | 10 × 10 × 0.5 | — |
| `kaykit-cidade/bench` | 2 × 0.75 × 0.5 | — |
| `kaykit-cidade/box_A` | 1 × 1.02 × 0.88 | — |
| `kaykit-cidade/box_B` | 0.76 × 0.77 × 0.85 | — |
| `kaykit-cidade/building_A` | 10 × 10 × 8.25 | — |
| `kaykit-cidade/building_A_withoutBase` | 6.03 × 7.25 × 7.75 | — |
| `kaykit-cidade/building_B` | 10 × 10 × 8.25 | — |
| `kaykit-cidade/building_B_withoutBase` | 8.03 × 6.5 × 7.75 | — |
| `kaykit-cidade/building_C` | 10 × 10 × 14.88 | — |
| `kaykit-cidade/building_C_withoutBase` | 6.03 × 6.5 × 11.25 | — |
| `kaykit-cidade/building_D` | 10 × 10.1 × 14.85 | — |
| `kaykit-cidade/building_D_withoutBase` | 8.03 × 6.5 × 11.25 | — |
| `kaykit-cidade/building_E` | 10.03 × 10 × 11.75 | — |
| `kaykit-cidade/building_E_withoutBase` | 10.03 × 7.25 × 11.25 | — |
| `kaykit-cidade/building_F` | 10.03 × 10 × 11.75 | — |
| `kaykit-cidade/building_F_withoutBase` | 10.03 × 6.5 × 11.25 | — |
| `kaykit-cidade/building_G` | 10.03 × 10 × 14.88 | — |
| `kaykit-cidade/building_G_withoutBase` | 10.03 × 7.25 × 11.25 | — |
| `kaykit-cidade/building_H` | 10.03 × 10 × 15.25 | — |
| `kaykit-cidade/building_H_withoutBase` | 10.03 × 6.5 × 14.75 | — |
| `kaykit-cidade/bush` | 0.95 × 1 × 1.9 | — |
| `kaykit-cidade/car_hatchback` | 2.09 × 4.03 × 1.84 | — |
| `kaykit-cidade/car_police` | 2.09 × 4.69 × 2.06 | — |
| `kaykit-cidade/car_sedan` | 2.09 × 4.69 × 1.84 | — |
| `kaykit-cidade/car_stationwagon` | 2.09 × 4.69 × 1.84 | — |
| `kaykit-cidade/car_taxi` | 2.09 × 4.69 × 2.17 | — |
| `kaykit-cidade/dumpster` | 2.83 × 1.76 × 1.59 | — |
| `kaykit-cidade/firehydrant` | 0.68 × 0.66 × 1.12 | — |
| `kaykit-cidade/road_corner` | 10 × 10 × 0.5 | — |
| `kaykit-cidade/road_corner_curved` | 10 × 10 × 0.5 | — |
| `kaykit-cidade/road_junction` | 10 × 10 × 0.5 | — |
| `kaykit-cidade/road_straight` | 10 × 10 × 0.5 | — |
| `kaykit-cidade/road_straight_crossing` | 10 × 10 × 0.5 | — |
| `kaykit-cidade/road_tsplit` | 10 × 10 × 0.5 | — |
| `kaykit-cidade/streetlight` | 1.35 × 0.35 × 4.8 | — |
| `kaykit-cidade/trafficlight_A` | 0.87 × 0.75 × 3.65 | — |
| `kaykit-cidade/trafficlight_B` | 1.4 × 0.75 × 4.8 | — |
| `kaykit-cidade/trafficlight_C` | 3.99 × 1.36 × 4.85 | — |
| `kaykit-cidade/trash_A` | 0.63 × 0.67 × 0.26 | — |
| `kaykit-cidade/trash_B` | 0.34 × 0.35 × 0.2 | — |
| `kaykit-cidade/watertower` | 2.49 × 2.49 × 3.35 | — |

### kaykit-espaco — KayKit Space Base Bits (licença CC0, 57 modelos)

| `arquivo` | L × P × A (m) | Animações |
|---|---|---|
| `kaykit-espaco/basemodule_A` | 8.99 × 8.7 × 4 | — |
| `kaykit-espaco/basemodule_B` | 8.32 × 9.27 × 4 | — |
| `kaykit-espaco/basemodule_C` | 8 × 8.82 × 4 | — |
| `kaykit-espaco/basemodule_D` | 9.78 × 8.58 × 4 | — |
| `kaykit-espaco/basemodule_E` | 8.89 × 9.11 × 6.6 | — |
| `kaykit-espaco/basemodule_garage` | 8 × 9.5 × 4 | — |
| `kaykit-espaco/cargo_A` | 2 × 2.08 × 2.08 | — |
| `kaykit-espaco/cargo_A_packed` | 2.08 × 2.08 × 2.12 | — |
| `kaykit-espaco/cargo_A_stacked` | 4.08 × 4.08 × 4.08 | — |
| `kaykit-espaco/cargo_B` | 2 × 2.08 × 2.08 | — |
| `kaykit-espaco/cargo_B_packed` | 2.08 × 2.08 × 2.12 | — |
| `kaykit-espaco/cargo_B_stacked` | 4.08 × 4.08 × 4.08 | — |
| `kaykit-espaco/cargodepot_A` | 8.29 × 8.33 × 4.48 | — |
| `kaykit-espaco/cargodepot_B` | 8.33 × 8.71 × 4.08 | — |
| `kaykit-espaco/cargodepot_C` | 8.29 × 8.38 × 4.08 | — |
| `kaykit-espaco/containers_A` | 2 × 2 × 0.8 | — |
| `kaykit-espaco/containers_B` | 2 × 2 × 0.8 | — |
| `kaykit-espaco/containers_C` | 2 × 2 × 0.8 | — |
| `kaykit-espaco/containers_D` | 2 × 2 × 0.8 | — |
| `kaykit-espaco/drill_structure` | 7 × 7 × 8 | — |
| `kaykit-espaco/lander_A` | 5.49 × 5.69 × 4.77 | — |
| `kaykit-espaco/lander_B` | 5.49 × 5.69 × 4.38 | — |
| `kaykit-espaco/lander_base` | 5.37 × 5.37 × 2 | — |
| `kaykit-espaco/landingpad_large` | 10 × 10 × 2 | — |
| `kaykit-espaco/landingpad_small` | 7.6 × 7.6 × 2 | — |
| `kaykit-espaco/lights` | 2.72 × 2.72 × 3.99 | — |
| `kaykit-espaco/rock_A` | 2.13 × 2 × 1 | — |
| `kaykit-espaco/rock_B` | 2.78 × 3.21 × 1.61 | — |
| `kaykit-espaco/rocks_A` | 5.26 × 6.57 × 1.42 | — |
| `kaykit-espaco/rocks_B` | 7.52 × 6.95 × 4.27 | — |
| `kaykit-espaco/roofmodule_base` | 5.58 × 5.58 × 0.8 | — |
| `kaykit-espaco/roofmodule_cargo_A` | 5.58 × 5.58 × 2.88 | — |
| `kaykit-espaco/roofmodule_cargo_B` | 5.58 × 5.58 × 4.88 | — |
| `kaykit-espaco/roofmodule_cargo_C` | 5.58 × 5.58 × 4.88 | — |
| `kaykit-espaco/roofmodule_solarpanels` | 5.58 × 5.58 × 2.28 | — |
| `kaykit-espaco/solarpanel` | 3.6 × 1.8 × 1.48 | — |
| `kaykit-espaco/spacetruck` | 1.96 × 3.57 × 2.26 | — |
| `kaykit-espaco/spacetruck_large` | 2.02 × 4.11 × 2.74 | — |
| `kaykit-espaco/spacetruck_trailer` | 1.92 × 4 × 1.35 | — |
| `kaykit-espaco/structure_low` | 7 × 7 × 4 | — |
| `kaykit-espaco/structure_tall` | 7 × 7 × 8 | — |
| `kaykit-espaco/terrain_low` | 8 × 8 × 4 | — |
| `kaykit-espaco/terrain_low_curved` | 8 × 8 × 4 | — |
| `kaykit-espaco/terrain_mining` | 8 × 8 × 8.29 | — |
| `kaykit-espaco/terrain_slope` | 8 × 8 × 8 | — |
| `kaykit-espaco/terrain_slope_inner_corner` | 8 × 8 × 8 | — |
| `kaykit-espaco/terrain_slope_outer_corner` | 8 × 8 × 8 | — |
| `kaykit-espaco/terrain_tall` | 8 × 8 × 8 | — |
| `kaykit-espaco/terrain_tall_curved` | 8 × 8 × 8 | — |
| `kaykit-espaco/tunnel_diagonal_long_A` | 11.76 × 11.76 × 2.4 | — |
| `kaykit-espaco/tunnel_diagonal_long_B` | 11.76 × 11.76 × 2.4 | — |
| `kaykit-espaco/tunnel_diagonal_short_A` | 3.76 × 3.76 × 2.4 | — |
| `kaykit-espaco/tunnel_diagonal_short_B` | 3.76 × 3.76 × 2.4 | — |
| `kaykit-espaco/tunnel_straight_A` | 8 × 3.72 × 2.4 | — |
| `kaykit-espaco/tunnel_straight_B` | 8 × 3.2 × 2.4 | — |
| `kaykit-espaco/windturbine_low` | 4.57 × 5.16 × 5.86 | — |
| `kaykit-espaco/windturbine_tall` | 6.66 × 4 × 12 | — |

### kaykit-moveis — KayKit Furniture Bits (licença CC0, 53 modelos)

| `arquivo` | L × P × A (m) | Animações |
|---|---|---|
| `kaykit-moveis/armchair` | 1.3 × 1.15 × 0.88 | — |
| `kaykit-moveis/armchair_pillows` | 1.3 × 1.15 × 0.88 | — |
| `kaykit-moveis/bed_double_A` | 2.23 × 2.16 × 0.72 | — |
| `kaykit-moveis/bed_double_B` | 2.23 × 2.16 × 0.72 | — |
| `kaykit-moveis/bed_single_A` | 1.15 × 2.16 × 0.72 | — |
| `kaykit-moveis/bed_single_B` | 1.15 × 2.16 × 0.72 | — |
| `kaykit-moveis/book_set` | 0.56 × 0.26 × 0.36 | — |
| `kaykit-moveis/book_single` | 0.19 × 0.26 × 0.36 | — |
| `kaykit-moveis/cabinet_medium` | 1.44 × 0.72 × 0.72 | — |
| `kaykit-moveis/cabinet_medium_decorated` | 1.47 × 0.72 × 1.32 | — |
| `kaykit-moveis/cabinet_small` | 0.72 × 0.72 × 0.72 | — |
| `kaykit-moveis/cabinet_small_decorated` | 0.75 × 0.79 × 1.16 | — |
| `kaykit-moveis/cactus_medium_A` | 0.63 × 0.6 × 0.6 | — |
| `kaykit-moveis/cactus_medium_B` | 0.63 × 0.6 × 0.6 | — |
| `kaykit-moveis/cactus_small_A` | 0.36 × 0.36 × 0.4 | — |
| `kaykit-moveis/cactus_small_B` | 0.36 × 0.36 × 0.4 | — |
| `kaykit-moveis/chair_A` | 0.54 × 0.61 × 0.91 | — |
| `kaykit-moveis/chair_A_wood` | 0.54 × 0.61 × 0.91 | — |
| `kaykit-moveis/chair_B` | 0.54 × 0.61 × 0.91 | — |
| `kaykit-moveis/chair_B_wood` | 0.54 × 0.61 × 0.91 | — |
| `kaykit-moveis/chair_C` | 0.54 × 0.67 × 0.87 | — |
| `kaykit-moveis/chair_stool` | 0.54 × 0.54 × 0.36 | — |
| `kaykit-moveis/chair_stool_wood` | 0.54 × 0.54 × 0.36 | — |
| `kaykit-moveis/couch` | 2.16 × 1.15 × 0.88 | — |
| `kaykit-moveis/couch_pillows` | 2.16 × 1.15 × 0.88 | — |
| `kaykit-moveis/lamp_standing` | 0.72 × 0.72 × 1.81 | — |
| `kaykit-moveis/lamp_table` | 0.72 × 0.72 × 0.74 | — |
| `kaykit-moveis/pictureframe_large_A` | 0.73 × 0.14 × 0.86 | — |
| `kaykit-moveis/pictureframe_large_B` | 1.44 × 0.14 × 0.86 | — |
| `kaykit-moveis/pictureframe_medium` | 0.5 × 0.14 × 0.65 | — |
| `kaykit-moveis/pictureframe_small_A` | 0.36 × 0.14 × 0.43 | — |
| `kaykit-moveis/pictureframe_small_B` | 0.5 × 0.14 × 0.32 | — |
| `kaykit-moveis/pictureframe_small_C` | 0.36 × 0.14 × 0.36 | — |
| `kaykit-moveis/pictureframe_standing_A` | 0.36 × 0.27 × 0.45 | — |
| `kaykit-moveis/pictureframe_standing_B` | 0.5 × 0.26 × 0.34 | — |
| `kaykit-moveis/pillow_A` | 0.47 × 0.36 × 0.14 | — |
| `kaykit-moveis/pillow_B` | 0.47 × 0.36 × 0.14 | — |
| `kaykit-moveis/rug_oval_A` | 2.16 × 1.44 × 0.07 | — |
| `kaykit-moveis/rug_oval_B` | 2.16 × 1.44 × 0.07 | — |
| `kaykit-moveis/rug_rectangle_A` | 2.16 × 1.44 × 0.07 | — |
| `kaykit-moveis/rug_rectangle_B` | 2.16 × 1.44 × 0.07 | — |
| `kaykit-moveis/rug_rectangle_stripes_A` | 2.16 × 1.44 × 0.07 | — |
| `kaykit-moveis/rug_rectangle_stripes_B` | 2.16 × 1.44 × 0.07 | — |
| `kaykit-moveis/shelf_A_big` | 1.44 × 0.36 × 0.29 | — |
| `kaykit-moveis/shelf_A_small` | 0.72 × 0.36 × 0.29 | — |
| `kaykit-moveis/shelf_B_large` | 1.44 × 0.36 × 0.29 | — |
| `kaykit-moveis/shelf_B_large_decorated` | 1.44 × 0.36 × 0.59 | — |
| `kaykit-moveis/shelf_B_small` | 0.72 × 0.36 × 0.29 | — |
| `kaykit-moveis/shelf_B_small_decorated` | 0.72 × 0.41 × 0.73 | — |
| `kaykit-moveis/table_low` | 1.73 × 1.08 × 0.36 | — |
| `kaykit-moveis/table_medium` | 1.44 × 1.44 × 0.72 | — |
| `kaykit-moveis/table_medium_long` | 2.16 × 1.44 × 0.72 | — |
| `kaykit-moveis/table_small` | 0.72 × 0.72 × 0.72 | — |

### kaykit-restaurante — KayKit Restaurant Bits (licença CC0, 144 modelos)

| `arquivo` | L × P × A (m) | Animações |
|---|---|---|
| `kaykit-restaurante/bowl` | 0.68 × 0.68 × 0.22 | — |
| `kaykit-restaurante/bowl_dirty` | 0.68 × 0.68 × 0.22 | — |
| `kaykit-restaurante/bowl_small` | 0.54 × 0.54 × 0.22 | — |
| `kaykit-restaurante/chair_A` | 0.54 × 0.57 × 0.87 | — |
| `kaykit-restaurante/chair_B` | 0.54 × 0.57 × 0.87 | — |
| `kaykit-restaurante/chair_stool` | 0.54 × 0.54 × 0.36 | — |
| `kaykit-restaurante/crate` | 1.44 × 1.44 × 0.58 | — |
| `kaykit-restaurante/crate_buns` | 1.44 × 1.44 × 0.58 | — |
| `kaykit-restaurante/crate_carrots` | 1.44 × 1.44 × 0.68 | — |
| `kaykit-restaurante/crate_cheese` | 1.44 × 1.44 × 0.68 | — |
| `kaykit-restaurante/crate_ham` | 1.44 × 1.44 × 0.64 | — |
| `kaykit-restaurante/crate_lettuce` | 1.44 × 1.44 × 0.72 | — |
| `kaykit-restaurante/crate_lid` | 1.44 × 1.44 × 0.14 | — |
| `kaykit-restaurante/crate_onions` | 1.44 × 1.44 × 0.66 | — |
| `kaykit-restaurante/crate_potatoes` | 1.44 × 1.44 × 0.7 | — |
| `kaykit-restaurante/crate_steak` | 1.44 × 1.44 × 0.63 | — |
| `kaykit-restaurante/crate_tomatoes` | 1.44 × 1.44 × 0.66 | — |
| `kaykit-restaurante/cuttingboard` | 1.08 × 0.72 × 0.11 | — |
| `kaykit-restaurante/dishrack` | 0.86 × 0.86 × 0.43 | — |
| `kaykit-restaurante/dishrack_plates` | 0.86 × 0.86 × 0.79 | — |
| `kaykit-restaurante/door_A` | 1.15 × 0.56 × 2.02 | — |
| `kaykit-restaurante/door_B` | 1.15 × 0.56 × 2.02 | — |
| `kaykit-restaurante/extractorhood` | 1.44 × 1.16 × 1.44 | — |
| `kaykit-restaurante/floor_kitchen` | 2.88 × 2.88 × 0.36 | — |
| `kaykit-restaurante/floor_kitchen_small` | 1.44 × 1.44 × 0.36 | — |
| `kaykit-restaurante/food_burger` | 0.68 × 0.68 × 0.62 | — |
| `kaykit-restaurante/food_dinner` | 0.75 × 0.68 × 0.65 | — |
| `kaykit-restaurante/food_ingredient_bun` | 0.5 × 0.5 × 0.37 | — |
| `kaykit-restaurante/food_ingredient_bun_bottom` | 0.5 × 0.5 × 0.14 | — |
| `kaykit-restaurante/food_ingredient_bun_top` | 0.5 × 0.5 × 0.22 | — |
| `kaykit-restaurante/food_ingredient_burger_cooked` | 0.5 × 0.5 × 0.14 | — |
| `kaykit-restaurante/food_ingredient_burger_trash` | 0.5 × 0.5 × 0.14 | — |
| `kaykit-restaurante/food_ingredient_burger_uncooked` | 0.5 × 0.5 × 0.14 | — |
| `kaykit-restaurante/food_ingredient_carrot` | 0.4 × 0.4 × 0.91 | — |
| `kaykit-restaurante/food_ingredient_carrot_chopped` | 0.96 × 0.41 × 0.4 | — |
| `kaykit-restaurante/food_ingredient_carrot_pieces` | 0.39 × 0.52 × 0.23 | — |
| `kaykit-restaurante/food_ingredient_cheese` | 0.7 × 0.52 × 0.36 | — |
| `kaykit-restaurante/food_ingredient_cheese_chopped` | 0.73 × 0.52 × 0.36 | — |
| `kaykit-restaurante/food_ingredient_cheese_slice` | 0.59 × 0.59 × 0.08 | — |
| `kaykit-restaurante/food_ingredient_ham` | 1 × 0.6 × 0.6 | — |
| `kaykit-restaurante/food_ingredient_ham_cooked` | 1 × 0.6 × 0.6 | — |
| `kaykit-restaurante/food_ingredient_ham_trash` | 1 × 0.6 × 0.6 | — |
| `kaykit-restaurante/food_ingredient_lettuce` | 0.8 × 0.82 × 0.59 | — |
| `kaykit-restaurante/food_ingredient_lettuce_chopped` | 1.29 × 0.87 × 0.58 | — |
| `kaykit-restaurante/food_ingredient_lettuce_slice` | 0.58 × 0.58 × 0.06 | — |
| `kaykit-restaurante/food_ingredient_onion` | 0.54 × 0.54 × 0.62 | — |
| `kaykit-restaurante/food_ingredient_onion_chopped` | 0.88 × 0.54 × 0.54 | — |
| `kaykit-restaurante/food_ingredient_onion_rings` | 0.56 × 0.53 × 0.08 | — |
| `kaykit-restaurante/food_ingredient_potato` | 0.43 × 0.49 × 0.56 | — |
| `kaykit-restaurante/food_ingredient_potato_chopped` | 0.75 × 0.5 × 0.43 | — |
| `kaykit-restaurante/food_ingredient_potato_mashed` | 0.43 × 0.46 × 0.15 | — |
| `kaykit-restaurante/food_ingredient_steak` | 0.76 × 0.65 × 0.2 | — |
| `kaykit-restaurante/food_ingredient_steak_pieces` | 0.47 × 0.45 × 0.31 | — |
| `kaykit-restaurante/food_ingredient_tomato` | 0.54 × 0.54 × 0.5 | — |
| `kaykit-restaurante/food_ingredient_tomato_slice` | 0.47 × 0.47 × 0.07 | — |
| `kaykit-restaurante/food_ingredient_tomato_slices` | 0.55 × 0.47 × 0.22 | — |
| `kaykit-restaurante/food_ingredient_vegetableburger_cooked` | 0.52 × 0.52 × 0.16 | — |
| `kaykit-restaurante/food_ingredient_vegetableburger_uncooked` | 0.52 × 0.52 × 0.16 | — |
| `kaykit-restaurante/food_stew` | 0.68 × 0.68 × 0.27 | — |
| `kaykit-restaurante/food_vegetableburger` | 0.68 × 0.68 × 0.62 | — |
| `kaykit-restaurante/fridge_A` | 1.44 × 1.61 × 1.8 | — |
| `kaykit-restaurante/fridge_A_decorated` | 1.44 × 1.61 × 1.8 | — |
| `kaykit-restaurante/fridge_B` | 1.44 × 1.61 × 1.8 | — |
| `kaykit-restaurante/jar_A_large` | 0.36 × 0.36 × 0.54 | — |
| `kaykit-restaurante/jar_A_medium` | 0.36 × 0.36 × 0.47 | — |
| `kaykit-restaurante/jar_A_small` | 0.41 × 0.41 × 0.4 | — |
| `kaykit-restaurante/jar_B_large` | 0.36 × 0.36 × 0.54 | — |
| `kaykit-restaurante/jar_B_medium` | 0.36 × 0.36 × 0.47 | — |
| `kaykit-restaurante/jar_B_small` | 0.41 × 0.41 × 0.4 | — |
| `kaykit-restaurante/jar_C_large` | 0.36 × 0.36 × 0.54 | — |
| `kaykit-restaurante/jar_C_medium` | 0.36 × 0.36 × 0.47 | — |
| `kaykit-restaurante/jar_C_small` | 0.41 × 0.41 × 0.4 | — |
| `kaykit-restaurante/jar_D_large` | 0.36 × 0.36 × 0.54 | — |
| `kaykit-restaurante/jar_D_medium` | 0.36 × 0.36 × 0.47 | — |
| `kaykit-restaurante/jar_D_small` | 0.41 × 0.41 × 0.4 | — |
| `kaykit-restaurante/ketchup` | 0.22 × 0.22 × 0.56 | — |
| `kaykit-restaurante/kitchencabinet` | 1.44 × 0.75 × 1.44 | — |
| `kaykit-restaurante/kitchencabinet_corner` | 1.44 × 1.44 × 1.44 | — |
| `kaykit-restaurante/kitchencabinet_corner_half` | 1.44 × 1.44 × 0.72 | — |
| `kaykit-restaurante/kitchencabinet_half` | 1.44 × 0.75 × 0.72 | — |
| `kaykit-restaurante/kitchencounter_innercorner` | 1.44 × 1.44 × 0.72 | — |
| `kaykit-restaurante/kitchencounter_innercorner_backsplash` | 1.44 × 1.44 × 0.86 | — |
| `kaykit-restaurante/kitchencounter_outercorner` | 1.44 × 1.44 × 0.72 | — |
| `kaykit-restaurante/kitchencounter_outercorner_backsplash` | 1.44 × 1.44 × 0.86 | — |
| `kaykit-restaurante/kitchencounter_sink` | 1.44 × 1.47 × 1.3 | — |
| `kaykit-restaurante/kitchencounter_sink_backsplash` | 1.44 × 1.47 × 1.3 | — |
| `kaykit-restaurante/kitchencounter_straight_A` | 1.44 × 1.47 × 0.72 | — |
| `kaykit-restaurante/kitchencounter_straight_A_backsplash` | 1.44 × 1.47 × 0.86 | — |
| `kaykit-restaurante/kitchencounter_straight_A_decorated` | 1.44 × 1.63 × 1.51 | — |
| `kaykit-restaurante/kitchencounter_straight_B` | 1.44 × 1.47 × 0.72 | — |
| `kaykit-restaurante/kitchencounter_straight_B_backsplash` | 1.44 × 1.47 × 0.86 | — |
| `kaykit-restaurante/kitchencounter_straight_decorated` | 1.44 × 1.47 × 1.38 | — |
| `kaykit-restaurante/kitchentable_A` | 1.44 × 1.44 × 0.72 | — |
| `kaykit-restaurante/kitchentable_A_large` | 2.16 × 1.44 × 0.72 | — |
| `kaykit-restaurante/kitchentable_A_large_decorated` | 2.16 × 1.44 × 1.39 | — |
| `kaykit-restaurante/kitchentable_B` | 1.44 × 1.44 × 0.72 | — |
| `kaykit-restaurante/kitchentable_B_large` | 2.16 × 1.44 × 0.72 | — |
| `kaykit-restaurante/kitchentable_sink` | 1.44 × 1.44 × 1.3 | — |
| `kaykit-restaurante/kitchentable_sink_large` | 2.16 × 1.44 × 1.3 | — |
| `kaykit-restaurante/kitchentable_sink_large_decorated` | 2.16 × 1.44 × 1.4 | — |
| `kaykit-restaurante/knife` | 0.18 × 0.07 × 0.83 | — |
| `kaykit-restaurante/lid_A` | 0.72 × 0.72 × 0.14 | — |
| `kaykit-restaurante/lid_B` | 0.72 × 0.72 × 0.14 | — |
| `kaykit-restaurante/lid_large` | 1.08 × 0.86 × 0.22 | — |
| `kaykit-restaurante/menu` | 0.36 × 0.22 × 0.58 | — |
| `kaykit-restaurante/mustard` | 0.22 × 0.22 × 0.56 | — |
| `kaykit-restaurante/oven` | 1.44 × 1.69 × 1.45 | — |
| `kaykit-restaurante/pan_006` | 0.54 × 0.92 × 0.25 | — |
| `kaykit-restaurante/pan_A` | 0.72 × 1.08 × 0.18 | — |
| `kaykit-restaurante/pan_B` | 0.72 × 1.08 × 0.18 | — |
| `kaykit-restaurante/papertowel` | 0.36 × 0.36 × 0.66 | — |
| `kaykit-restaurante/pillar_A` | 0.43 × 0.43 × 2.95 | — |
| `kaykit-restaurante/pillar_B` | 0.72 × 0.72 × 2.95 | — |
| `kaykit-restaurante/plate` | 0.68 × 0.68 × 0.07 | — |
| `kaykit-restaurante/plate_dirty` | 0.68 × 0.68 × 0.07 | — |
| `kaykit-restaurante/plate_small` | 0.54 × 0.54 × 0.07 | — |
| `kaykit-restaurante/pot_A` | 1.01 × 0.72 × 0.36 | — |
| `kaykit-restaurante/pot_A_stew` | 1.01 × 0.72 × 0.37 | — |
| `kaykit-restaurante/pot_B` | 1.01 × 0.72 × 0.36 | — |
| `kaykit-restaurante/pot_B_stew` | 1.01 × 0.72 × 0.37 | — |
| `kaykit-restaurante/pot_large` | 1.44 × 0.86 × 0.54 | — |
| `kaykit-restaurante/shelf_papertowel` | 1.44 × 0.43 × 0.76 | — |
| `kaykit-restaurante/shelf_papertowel_decorated` | 1.44 × 0.45 × 1.23 | — |
| `kaykit-restaurante/stew_bowl` | 0.57 × 0.57 × 0.18 | — |
| `kaykit-restaurante/stew_pot` | 0.53 × 0.53 × 0.18 | — |
| `kaykit-restaurante/stove_multi` | 1.44 × 1.65 × 0.86 | — |
| `kaykit-restaurante/stove_multi_countertop` | 1.26 × 1.26 × 0.19 | — |
| `kaykit-restaurante/stove_multi_decorated` | 1.58 × 1.65 × 1.24 | — |
| `kaykit-restaurante/stove_single` | 1.44 × 1.65 × 0.87 | — |
| `kaykit-restaurante/stove_single_countertop` | 1.26 × 1.26 × 0.2 | — |
| `kaykit-restaurante/table_round_A` | 2.16 × 2.16 × 0.72 | — |
| `kaykit-restaurante/table_round_A_decorated` | 2.16 × 2.16 × 1.34 | — |
| `kaykit-restaurante/table_round_A_small` | 1.08 × 1.08 × 0.72 | — |
| `kaykit-restaurante/table_round_A_small_decorated` | 1.08 × 1.08 × 1.3 | — |
| `kaykit-restaurante/table_round_B` | 2.16 × 2.16 × 0.72 | — |
| `kaykit-restaurante/towelrail` | 1.15 × 0.33 × 0.42 | — |
| `kaykit-restaurante/wall` | 2.88 × 0.36 × 2.88 | — |
| `kaykit-restaurante/wall_decorated` | 2.88 × 2.1 × 2.88 | — |
| `kaykit-restaurante/wall_doorway` | 2.88 × 0.36 × 2.88 | — |
| `kaykit-restaurante/wall_half` | 1.44 × 0.36 × 2.88 | — |
| `kaykit-restaurante/wall_orderwindow` | 2.88 × 0.65 × 2.88 | — |
| `kaykit-restaurante/wall_orderwindow_decorated` | 2.88 × 0.65 × 2.88 | — |
| `kaykit-restaurante/wall_window_closed` | 2.88 × 0.36 × 2.88 | — |
| `kaykit-restaurante/wall_window_open` | 2.88 × 0.36 × 2.88 | — |

### kenney-carros — Kenney Car Kit (licença CC0, 50 modelos)

| `arquivo` | L × P × A (m) | Animações |
|---|---|---|
| `kenney-carros/ambulance` | 2.25 × 4.88 × 2.7 | — |
| `kenney-carros/box` | 1.07 × 1.07 × 1.07 | — |
| `kenney-carros/cone` | 0.71 × 0.71 × 0.89 | — |
| `kenney-carros/cone-flat` | 0.71 × 0.71 × 0.42 | — |
| `kenney-carros/debris-bolt` | 0.26 × 0.3 × 0.39 | — |
| `kenney-carros/debris-bumper` | 1.95 × 0.68 × 0.6 | — |
| `kenney-carros/debris-door` | 0.28 × 1.2 × 1.35 | — |
| `kenney-carros/debris-door-window` | 0.28 × 1.2 × 1.35 | — |
| `kenney-carros/debris-drivetrain` | 1.81 × 2.88 × 0.44 | — |
| `kenney-carros/debris-drivetrain-axle` | 1.81 × 0.52 × 0.44 | — |
| `kenney-carros/debris-nut` | 0.26 × 0.3 × 0.15 | — |
| `kenney-carros/debris-plate-a` | 1.35 × 1.35 × 0.15 | — |
| `kenney-carros/debris-plate-b` | 1.35 × 1.35 × 0.3 | — |
| `kenney-carros/debris-plate-small-a` | 0.68 × 0.68 × 0.15 | — |
| `kenney-carros/debris-plate-small-b` | 0.68 × 0.68 × 0.3 | — |
| `kenney-carros/debris-spoiler-a` | 1.65 × 0.36 × 0.45 | — |
| `kenney-carros/debris-spoiler-b` | 1.5 × 0.51 × 0.52 | — |
| `kenney-carros/debris-tire` | 0.52 × 0.9 × 0.9 | — |
| `kenney-carros/delivery` | 2.25 × 4.88 × 2.47 | — |
| `kenney-carros/delivery-flat` | 2.25 × 4.88 × 2.03 | — |
| `kenney-carros/firetruck` | 2.25 × 5.1 × 2.55 | — |
| `kenney-carros/garbage-truck` | 2.4 × 5.18 × 2.4 | — |
| `kenney-carros/hatchback-sports` | 1.95 × 4.28 × 1.65 | — |
| `kenney-carros/kart-oobi` | 1.46 × 2.14 × 1.99 | — |
| `kenney-carros/kart-oodi` | 1.46 × 2.14 × 1.99 | — |
| `kenney-carros/kart-ooli` | 1.46 × 2.14 × 1.99 | — |
| `kenney-carros/kart-oopi` | 1.46 × 2.14 × 1.99 | — |
| `kenney-carros/kart-oozi` | 1.46 × 2.14 × 1.99 | — |
| `kenney-carros/police` | 2.25 × 4.65 × 1.95 | — |
| `kenney-carros/race` | 1.95 × 3.84 × 1.1 | — |
| `kenney-carros/race-future` | 1.8 × 3.99 × 1.25 | — |
| `kenney-carros/sedan` | 2.25 × 3.82 × 1.95 | — |
| `kenney-carros/sedan-sports` | 1.95 × 3.82 × 1.65 | — |
| `kenney-carros/suv` | 2.25 × 4.05 × 1.95 | — |
| `kenney-carros/suv-luxury` | 2.25 × 4.28 × 1.95 | — |
| `kenney-carros/taxi` | 2.25 × 4.13 × 2.25 | — |
| `kenney-carros/tractor` | 2.01 × 3.3 × 2.4 | — |
| `kenney-carros/tractor-police` | 2.01 × 3.45 × 2.55 | — |
| `kenney-carros/tractor-shovel` | 2.49 × 3.71 × 2.27 | — |
| `kenney-carros/truck` | 2.25 × 4.43 × 1.95 | — |
| `kenney-carros/truck-flat` | 2.25 × 4.12 × 1.95 | — |
| `kenney-carros/van` | 2.25 × 4.13 × 2.03 | — |
| `kenney-carros/wheel-dark` | 0.6 × 0.9 × 0.9 | — |
| `kenney-carros/wheel-default` | 0.6 × 0.9 × 0.9 | — |
| `kenney-carros/wheel-racing` | 0.6 × 0.9 × 0.9 | — |
| `kenney-carros/wheel-tractor-back` | 0.81 × 1.31 × 1.31 | — |
| `kenney-carros/wheel-tractor-dark-back` | 0.81 × 1.31 × 1.31 | — |
| `kenney-carros/wheel-tractor-dark-front` | 0.55 × 0.81 × 0.81 | — |
| `kenney-carros/wheel-tractor-front` | 0.55 × 0.81 × 0.81 | — |
| `kenney-carros/wheel-truck` | 0.52 × 0.9 × 0.9 | — |

### kenney-cidade-bairro — Kenney City Kit (Suburban) (licença CC0, 40 modelos)

| `arquivo` | L × P × A (m) | Animações |
|---|---|---|
| `kenney-cidade-bairro/building-type-a` | 1.3 × 1.03 × 0.83 | — |
| `kenney-cidade-bairro/building-type-b` | 1.83 × 1.14 × 1.14 | — |
| `kenney-cidade-bairro/building-type-c` | 1.29 × 1.03 × 1.03 | — |
| `kenney-cidade-bairro/building-type-d` | 1.76 × 1.03 × 1.24 | — |
| `kenney-cidade-bairro/building-type-e` | 1.3 × 1.03 × 1.14 | — |
| `kenney-cidade-bairro/building-type-f` | 1.43 × 1.41 × 1.14 | — |
| `kenney-cidade-bairro/building-type-g` | 1.45 × 1.18 × 0.77 | — |
| `kenney-cidade-bairro/building-type-h` | 1.3 × 0.92 × 0.74 | — |
| `kenney-cidade-bairro/building-type-i` | 1.29 × 1.03 × 0.74 | — |
| `kenney-cidade-bairro/building-type-j` | 1.37 × 0.92 × 1.04 | — |
| `kenney-cidade-bairro/building-type-k` | 0.92 × 1.02 × 1.15 | — |
| `kenney-cidade-bairro/building-type-l` | 1.03 × 1.02 × 1.05 | — |
| `kenney-cidade-bairro/building-type-m` | 1.43 × 1.43 × 0.74 | — |
| `kenney-cidade-bairro/building-type-n` | 1.78 × 1.38 × 1.14 | — |
| `kenney-cidade-bairro/building-type-o` | 1.27 × 1.03 × 1.14 | — |
| `kenney-cidade-bairro/building-type-p` | 1.24 × 0.99 × 0.92 | — |
| `kenney-cidade-bairro/building-type-q` | 1.24 × 0.89 × 0.92 | — |
| `kenney-cidade-bairro/building-type-r` | 1.03 × 1.02 × 1.14 | — |
| `kenney-cidade-bairro/building-type-s` | 1.41 × 1.09 × 1.14 | — |
| `kenney-cidade-bairro/building-type-t` | 1.31 × 1.41 × 1.16 | — |
| `kenney-cidade-bairro/building-type-u` | 1.43 × 1.09 × 1.14 | — |
| `kenney-cidade-bairro/driveway-long` | 0.36 × 0.4 × 0.01 | — |
| `kenney-cidade-bairro/driveway-short` | 0.36 × 0.2 × 0.01 | — |
| `kenney-cidade-bairro/fence` | 0.47 × 0.07 × 0.27 | — |
| `kenney-cidade-bairro/fence-1x2` | 0.88 × 0.44 × 0.27 | — |
| `kenney-cidade-bairro/fence-1x3` | 1.27 × 0.44 × 0.27 | — |
| `kenney-cidade-bairro/fence-1x4` | 1.68 × 0.44 × 0.27 | — |
| `kenney-cidade-bairro/fence-2x2` | 0.88 × 0.84 × 0.27 | — |
| `kenney-cidade-bairro/fence-2x3` | 1.27 × 0.84 × 0.27 | — |
| `kenney-cidade-bairro/fence-3x2` | 0.88 × 1.24 × 0.27 | — |
| `kenney-cidade-bairro/fence-3x3` | 1.27 × 1.24 × 0.27 | — |
| `kenney-cidade-bairro/fence-low` | 1.27 × 0.84 × 0.17 | — |
| `kenney-cidade-bairro/path-long` | 0.2 × 0.4 × 0.01 | — |
| `kenney-cidade-bairro/path-short` | 0.2 × 0.2 × 0.01 | — |
| `kenney-cidade-bairro/path-stones-long` | 0.14 × 0.4 × 0.01 | — |
| `kenney-cidade-bairro/path-stones-messy` | 0.16 × 0.36 × 0.01 | — |
| `kenney-cidade-bairro/path-stones-short` | 0.14 × 0.2 × 0.01 | — |
| `kenney-cidade-bairro/planter` | 0.4 × 0.3 × 0.18 | — |
| `kenney-cidade-bairro/tree-large` | 0.21 × 0.24 × 0.77 | — |
| `kenney-cidade-bairro/tree-small` | 0.21 × 0.24 × 0.57 | — |

### kenney-cidade-comercio — Kenney City Kit (Commercial) (licença CC0, 41 modelos)

| `arquivo` | L × P × A (m) | Animações |
|---|---|---|
| `kenney-cidade-comercio/building-a` | 0.88 × 0.94 × 1.29 | — |
| `kenney-cidade-comercio/building-b` | 0.97 × 0.94 × 1.29 | — |
| `kenney-cidade-comercio/building-c` | 0.88 × 1.09 × 0.89 | — |
| `kenney-cidade-comercio/building-d` | 0.84 × 0.9 × 1.29 | — |
| `kenney-cidade-comercio/building-e` | 1.64 × 1.01 × 0.89 | — |
| `kenney-cidade-comercio/building-f` | 0.84 × 1.03 × 1.69 | — |
| `kenney-cidade-comercio/building-g` | 0.97 × 0.92 × 1.69 | — |
| `kenney-cidade-comercio/building-h` | 0.88 × 1.01 × 1.29 | — |
| `kenney-cidade-comercio/building-i` | 1.24 × 1.3 × 1.68 | — |
| `kenney-cidade-comercio/building-j` | 2.08 × 1.34 × 1.69 | — |
| `kenney-cidade-comercio/building-k` | 2.08 × 0.94 × 1.47 | — |
| `kenney-cidade-comercio/building-l` | 1.37 × 1.4 × 2.27 | — |
| `kenney-cidade-comercio/building-m` | 1.24 × 1.24 × 3.15 | — |
| `kenney-cidade-comercio/building-n` | 2.32 × 1.82 × 2.48 | — |
| `kenney-cidade-comercio/building-skyscraper-a` | 1.36 × 1.36 × 2.88 | — |
| `kenney-cidade-comercio/building-skyscraper-b` | 1.36 × 1.36 × 4.48 | — |
| `kenney-cidade-comercio/building-skyscraper-c` | 1.28 × 1.39 × 4.08 | — |
| `kenney-cidade-comercio/building-skyscraper-d` | 1.28 × 1.39 × 5.47 | — |
| `kenney-cidade-comercio/building-skyscraper-e` | 1.29 × 1.24 × 4.08 | — |
| `kenney-cidade-comercio/detail-awning` | 0.4 × 0.15 × 0.4 | — |
| `kenney-cidade-comercio/detail-awning-wide` | 0.8 × 0.15 × 0.4 | — |
| `kenney-cidade-comercio/detail-overhang` | 0.5 × 0.2 × 0.4 | — |
| `kenney-cidade-comercio/detail-overhang-wide` | 1 × 0.2 × 0.4 | — |
| `kenney-cidade-comercio/detail-parasol-a` | 0.35 × 0.4 × 0.45 | — |
| `kenney-cidade-comercio/detail-parasol-b` | 0.35 × 0.4 × 0.45 | — |
| `kenney-cidade-comercio/low-detail-building-a` | 0.5 × 0.5 × 2 | — |
| `kenney-cidade-comercio/low-detail-building-b` | 0.5 × 0.5 × 2.23 | — |
| `kenney-cidade-comercio/low-detail-building-c` | 0.5 × 0.5 × 2.25 | — |
| `kenney-cidade-comercio/low-detail-building-d` | 0.5 × 0.5 × 1.75 | — |
| `kenney-cidade-comercio/low-detail-building-e` | 0.5 × 0.5 × 1.8 | — |
| `kenney-cidade-comercio/low-detail-building-f` | 0.5 × 0.5 × 2 | — |
| `kenney-cidade-comercio/low-detail-building-g` | 0.5 × 0.5 × 2 | — |
| `kenney-cidade-comercio/low-detail-building-h` | 0.5 × 0.5 × 2.1 | — |
| `kenney-cidade-comercio/low-detail-building-i` | 0.5 × 0.5 × 1.77 | — |
| `kenney-cidade-comercio/low-detail-building-j` | 0.5 × 0.5 × 1.75 | — |
| `kenney-cidade-comercio/low-detail-building-k` | 0.5 × 0.5 × 1.55 | — |
| `kenney-cidade-comercio/low-detail-building-l` | 0.5 × 0.5 × 1.85 | — |
| `kenney-cidade-comercio/low-detail-building-m` | 0.5 × 0.5 × 1.98 | — |
| `kenney-cidade-comercio/low-detail-building-n` | 0.5 × 0.5 × 0.7 | — |
| `kenney-cidade-comercio/low-detail-building-wide-a` | 1 × 0.5 × 1.1 | — |
| `kenney-cidade-comercio/low-detail-building-wide-b` | 1 × 0.5 × 1.15 | — |

### kenney-cidade-industria — Kenney City Kit (Industrial) (licença CC0, 37 modelos)

| `arquivo` | L × P × A (m) | Animações |
|---|---|---|
| `kenney-cidade-industria/building-a` | 2.08 × 1.24 × 1.47 | — |
| `kenney-cidade-industria/building-b` | 2.08 × 1.26 × 1.47 | — |
| `kenney-cidade-industria/building-c` | 1.88 × 2.11 × 1.25 | — |
| `kenney-cidade-industria/building-d` | 0.88 × 1.42 × 1.41 | — |
| `kenney-cidade-industria/building-e` | 1.68 × 1.29 × 1.65 | — |
| `kenney-cidade-industria/building-f` | 1.79 × 1.28 × 1.93 | — |
| `kenney-cidade-industria/building-g` | 1.68 × 1.28 × 1.28 | — |
| `kenney-cidade-industria/building-h` | 1.32 × 1.31 × 0.73 | — |
| `kenney-cidade-industria/building-i` | 1.03 × 1.3 × 0.73 | — |
| `kenney-cidade-industria/building-j` | 1.03 × 1.3 × 0.86 | — |
| `kenney-cidade-industria/building-k` | 1.3 × 0.91 × 0.77 | — |
| `kenney-cidade-industria/building-l` | 2.08 × 1.87 × 1.93 | — |
| `kenney-cidade-industria/building-m` | 1.32 × 1.7 × 1.52 | — |
| `kenney-cidade-industria/building-n` | 0.98 × 1.42 × 1.9 | — |
| `kenney-cidade-industria/building-o` | 0.88 × 1.24 × 0.92 | — |
| `kenney-cidade-industria/building-p` | 1.68 × 0.99 × 0.71 | — |
| `kenney-cidade-industria/building-q` | 2.14 × 1.77 × 0.88 | — |
| `kenney-cidade-industria/building-r` | 2.48 × 1.27 × 1.39 | — |
| `kenney-cidade-industria/building-s` | 2.12 × 0.92 × 0.84 | — |
| `kenney-cidade-industria/building-t` | 1.72 × 1.39 × 1.01 | — |
| `kenney-cidade-industria/chimney-basic` | 0.2 × 0.2 × 1 | — |
| `kenney-cidade-industria/chimney-large` | 1.08 × 1.08 × 1.7 | — |
| `kenney-cidade-industria/chimney-medium` | 0.45 × 0.45 × 1.93 | — |
| `kenney-cidade-industria/chimney-small` | 0.3 × 0.3 × 0.75 | — |
| `kenney-cidade-industria/detail-tank` | 0.85 × 0.52 × 0.42 | — |
| `kenney-cidade-industria/detail-tank-large` | 1.51 × 1.65 × 0.96 | — |
| `kenney-cidade-industria/shipping-container-a` | 0.37 × 0.82 × 0.35 | — |
| `kenney-cidade-industria/shipping-container-b` | 0.37 × 0.82 × 0.35 | — |
| `kenney-cidade-industria/shipping-container-c` | 0.37 × 0.82 × 0.35 | — |
| `kenney-cidade-industria/solar-panel-flat` | 0.42 × 0.71 × 0.06 | — |
| `kenney-cidade-industria/solar-panel-landscape` | 0.71 × 0.4 × 0.26 | — |
| `kenney-cidade-industria/solar-panel-landscape-group` | 1.51 × 0.9 × 0.26 | — |
| `kenney-cidade-industria/solar-panel-portrait` | 0.42 × 0.65 × 0.41 | — |
| `kenney-cidade-industria/solar-panel-portrait-group` | 0.92 × 1.25 × 0.41 | — |
| `kenney-cidade-industria/water-tower` | 0.85 × 0.83 × 2.14 | — |
| `kenney-cidade-industria/windmill` | 0.6 × 1.13 × 2.31 | — |
| `kenney-cidade-industria/windmill-low` | 0.6 × 1.13 × 1.79 | — |

### kenney-cidade-ruas — Kenney City Kit (Roads) (licença CC0, 95 modelos)

| `arquivo` | L × P × A (m) | Animações |
|---|---|---|
| `kenney-cidade-ruas/bridge-pillar` | 0.1 × 0.1 × 0.5 | — |
| `kenney-cidade-ruas/bridge-pillar-wide` | 0.14 × 0.14 × 0.5 | — |
| `kenney-cidade-ruas/construction-barrier` | 0.14 × 0.23 × 0.13 | — |
| `kenney-cidade-ruas/construction-cone` | 0.07 × 0.07 × 0.09 | — |
| `kenney-cidade-ruas/construction-fence` | 0.07 × 0.38 × 0.18 | — |
| `kenney-cidade-ruas/construction-light` | 0.07 × 0.07 × 0.23 | — |
| `kenney-cidade-ruas/dumpster` | 0.28 × 0.37 × 0.21 | — |
| `kenney-cidade-ruas/electricity-pole` | 0.58 × 0.21 × 0.53 | — |
| `kenney-cidade-ruas/electricity-pole-single` | 0.08 × 0.21 × 0.53 | — |
| `kenney-cidade-ruas/electricity-pole-wide` | 1.08 × 0.21 × 0.53 | — |
| `kenney-cidade-ruas/electricity-side` | 0.56 × 0.43 × 0.53 | — |
| `kenney-cidade-ruas/electricity-side-single` | 0.06 × 0.43 × 0.53 | — |
| `kenney-cidade-ruas/electricity-side-wide` | 1.06 × 0.43 × 0.53 | — |
| `kenney-cidade-ruas/electricity-wires` | 0.51 × 0.18 × 0.06 | — |
| `kenney-cidade-ruas/electricity-wires-wide` | 1.01 × 0.18 × 0.1 | — |
| `kenney-cidade-ruas/light-curved` | 0.05 × 0.23 × 0.68 | — |
| `kenney-cidade-ruas/light-curved-cross` | 0.4 × 0.4 × 0.68 | — |
| `kenney-cidade-ruas/light-curved-double` | 0.05 × 0.4 × 0.68 | — |
| `kenney-cidade-ruas/light-square` | 0.05 × 0.24 × 0.6 | — |
| `kenney-cidade-ruas/light-square-cross` | 0.42 × 0.42 × 0.6 | — |
| `kenney-cidade-ruas/light-square-double` | 0.05 × 0.42 × 0.6 | — |
| `kenney-cidade-ruas/road-bend` | 1 × 1 × 0.02 | — |
| `kenney-cidade-ruas/road-bend-barrier` | 1 × 1 × 0.08 | — |
| `kenney-cidade-ruas/road-bend-sidewalk` | 1 × 1 × 0.02 | — |
| `kenney-cidade-ruas/road-bend-square` | 1 × 1 × 0.02 | — |
| `kenney-cidade-ruas/road-bend-square-barrier` | 1 × 1 × 0.08 | — |
| `kenney-cidade-ruas/road-bridge` | 1 × 1 × 0.52 | — |
| `kenney-cidade-ruas/road-crossing` | 1 × 1 × 0.02 | — |
| `kenney-cidade-ruas/road-crossroad` | 1 × 1 × 0.02 | — |
| `kenney-cidade-ruas/road-crossroad-barrier` | 1 × 1 × 0.08 | — |
| `kenney-cidade-ruas/road-crossroad-line` | 1 × 1 × 0.02 | — |
| `kenney-cidade-ruas/road-crossroad-path` | 1 × 1 × 0.02 | — |
| `kenney-cidade-ruas/road-curve` | 2 × 2 × 0.02 | — |
| `kenney-cidade-ruas/road-curve-barrier` | 2 × 2 × 0.08 | — |
| `kenney-cidade-ruas/road-curve-intersection` | 2 × 2 × 0.02 | — |
| `kenney-cidade-ruas/road-curve-intersection-barrier` | 2 × 2 × 0.08 | — |
| `kenney-cidade-ruas/road-curve-pavement` | 2 × 2 × 0.02 | — |
| `kenney-cidade-ruas/road-driveway-double` | 1 × 1 × 0.02 | — |
| `kenney-cidade-ruas/road-driveway-double-barrier` | 1 × 1 × 0.08 | — |
| `kenney-cidade-ruas/road-driveway-single` | 1 × 1 × 0.02 | — |
| `kenney-cidade-ruas/road-driveway-single-barrier` | 1 × 1 × 0.08 | — |
| `kenney-cidade-ruas/road-end` | 1 × 1 × 0.02 | — |
| `kenney-cidade-ruas/road-end-barrier` | 1 × 1 × 0.08 | — |
| `kenney-cidade-ruas/road-end-round` | 1 × 1 × 0.02 | — |
| `kenney-cidade-ruas/road-end-round-barrier` | 1 × 1 × 0.08 | — |
| `kenney-cidade-ruas/road-intersection` | 1 × 1 × 0.02 | — |
| `kenney-cidade-ruas/road-intersection-barrier` | 1 × 1 × 0.08 | — |
| `kenney-cidade-ruas/road-intersection-line` | 1 × 1 × 0.02 | — |
| `kenney-cidade-ruas/road-intersection-path` | 1 × 1 × 0.02 | — |
| `kenney-cidade-ruas/road-roundabout` | 3 × 3 × 0.02 | — |
| `kenney-cidade-ruas/road-roundabout-barrier` | 3 × 3 × 0.08 | — |
| `kenney-cidade-ruas/road-side` | 1 × 1.31 × 0.02 | — |
| `kenney-cidade-ruas/road-side-barrier` | 1.31 × 1 × 0.08 | — |
| `kenney-cidade-ruas/road-side-entry` | 1 × 1.31 × 0.02 | — |
| `kenney-cidade-ruas/road-side-entry-barrier` | 1.31 × 1 × 0.08 | — |
| `kenney-cidade-ruas/road-side-exit` | 1 × 1.31 × 0.02 | — |
| `kenney-cidade-ruas/road-side-exit-barrier` | 1.31 × 1 × 0.08 | — |
| `kenney-cidade-ruas/road-sign-empty` | 0.05 × 0.05 × 0.47 | — |
| `kenney-cidade-ruas/road-sign-empty-hanging` | 0.09 × 0.29 × 0.47 | — |
| `kenney-cidade-ruas/road-sign-object-stop` | 0.08 × 0.13 × 0.13 | — |
| `kenney-cidade-ruas/road-sign-object-street` | 0.04 × 0.19 × 0.06 | — |
| `kenney-cidade-ruas/road-sign-object-warning` | 0.08 × 0.13 × 0.13 | — |
| `kenney-cidade-ruas/road-sign-stop` | 0.08 × 0.14 × 0.49 | — |
| `kenney-cidade-ruas/road-sign-street` | 0.2 × 0.2 × 0.47 | — |
| `kenney-cidade-ruas/road-sign-warning` | 0.08 × 0.15 × 0.5 | — |
| `kenney-cidade-ruas/road-slant` | 1 × 1 × 0.27 | — |
| `kenney-cidade-ruas/road-slant-barrier` | 1 × 1 × 0.33 | — |
| `kenney-cidade-ruas/road-slant-curve` | 2 × 1 × 0.52 | — |
| `kenney-cidade-ruas/road-slant-curve-barrier` | 2 × 1 × 0.58 | — |
| `kenney-cidade-ruas/road-slant-flat` | 1 × 1 × 0.27 | — |
| `kenney-cidade-ruas/road-slant-flat-curve` | 2 × 1 × 0.52 | — |
| `kenney-cidade-ruas/road-slant-flat-high` | 1 × 1 × 0.52 | — |
| `kenney-cidade-ruas/road-slant-high` | 1 × 1 × 0.52 | — |
| `kenney-cidade-ruas/road-slant-high-barrier` | 1 × 1 × 0.58 | — |
| `kenney-cidade-ruas/road-split` | 1 × 2 × 0.02 | — |
| `kenney-cidade-ruas/road-split-barrier` | 1 × 2 × 0.08 | — |
| `kenney-cidade-ruas/road-square` | 1 × 1 × 0.02 | — |
| `kenney-cidade-ruas/road-square-barrier` | 1 × 1 × 0.08 | — |
| `kenney-cidade-ruas/road-straight` | 1 × 1 × 0.02 | — |
| `kenney-cidade-ruas/road-straight-barrier` | 1 × 1 × 0.08 | — |
| `kenney-cidade-ruas/road-straight-barrier-end` | 1 × 1 × 0.08 | — |
| `kenney-cidade-ruas/road-straight-barrier-half` | 1 × 0.5 × 0.08 | — |
| `kenney-cidade-ruas/road-straight-half` | 0.5 × 1 × 0.02 | — |
| `kenney-cidade-ruas/sign-highway` | 0.13 × 1 × 0.71 | — |
| `kenney-cidade-ruas/sign-highway-detailed` | 0.13 × 1 × 0.82 | — |
| `kenney-cidade-ruas/sign-highway-wide` | 0.13 × 1 × 0.71 | — |
| `kenney-cidade-ruas/tile-high` | 1 × 1 × 0.25 | — |
| `kenney-cidade-ruas/tile-low` | 1 × 1 × 0.02 | — |
| `kenney-cidade-ruas/tile-slant` | 1 × 1 × 0.27 | — |
| `kenney-cidade-ruas/tile-slantHigh` | 1 × 1 × 0.52 | — |
| `kenney-cidade-ruas/traffic-light` | 0.12 × 0.09 × 0.52 | — |
| `kenney-cidade-ruas/traffic-light-hanging` | 0.12 × 0.29 × 0.51 | — |
| `kenney-cidade-ruas/traffic-light-object-hanging` | 0.1 × 0.06 × 0.14 | — |
| `kenney-cidade-ruas/traffic-light-object-horizontal` | 0.1 × 0.14 × 0.06 | — |
| `kenney-cidade-ruas/traffic-light-object-vertical` | 0.1 × 0.06 × 0.14 | — |

### kenney-comida — Kenney Food Kit (licença CC0, 200 modelos)

| `arquivo` | L × P × A (m) | Animações |
|---|---|---|
| `kenney-comida/advocado-half` | 0.05 × 0.09 × 0.11 | — |
| `kenney-comida/apple` | 0.1 × 0.1 × 0.1 | — |
| `kenney-comida/apple-half` | 0.05 × 0.1 × 0.1 | — |
| `kenney-comida/avocado` | 0.08 × 0.09 × 0.11 | — |
| `kenney-comida/bacon` | 0.07 × 0.26 × 0.01 | — |
| `kenney-comida/bacon-raw` | 0.07 × 0.26 × 0.01 | — |
| `kenney-comida/bag` | 0.11 × 0.21 × 0.3 | — |
| `kenney-comida/bag-flat` | 0.33 × 0.23 × 0.1 | — |
| `kenney-comida/banana` | 0.07 × 0.31 × 0.1 | — |
| `kenney-comida/barrel` | 0.38 × 0.34 × 0.34 | — |
| `kenney-comida/beet` | 0.05 × 0.05 × 0.13 | — |
| `kenney-comida/bottle-ketchup` | 0.07 × 0.08 × 0.2 | — |
| `kenney-comida/bottle-musterd` | 0.07 × 0.08 × 0.2 | — |
| `kenney-comida/bottle-oil` | 0.07 × 0.07 × 0.31 | — |
| `kenney-comida/bowl` | 0.25 × 0.29 × 0.11 | — |
| `kenney-comida/bowl-broth` | 0.26 × 0.29 × 0.15 | — |
| `kenney-comida/bowl-cereal` | 0.25 × 0.32 × 0.21 | — |
| `kenney-comida/bowl-soup` | 0.25 × 0.29 × 0.11 | — |
| `kenney-comida/bread` | 0.22 × 0.18 × 0.02 | — |
| `kenney-comida/broccoli` | 0.19 × 0.19 × 0.21 | — |
| `kenney-comida/burger` | 0.2 × 0.2 × 0.14 | — |
| `kenney-comida/burger-cheese` | 0.19 × 0.19 × 0.11 | — |
| `kenney-comida/burger-cheese-double` | 0.19 × 0.19 × 0.16 | — |
| `kenney-comida/burger-double` | 0.2 × 0.2 × 0.18 | — |
| `kenney-comida/cabbage` | 0.19 × 0.2 × 0.15 | — |
| `kenney-comida/cake` | 0.32 × 0.32 × 0.14 | — |
| `kenney-comida/cake-birthday` | 0.32 × 0.32 × 0.18 | — |
| `kenney-comida/cake-slicer` | 0.36 × 0.1 × 0.03 | — |
| `kenney-comida/can` | 0.15 × 0.15 × 0.16 | — |
| `kenney-comida/can-open` | 0.15 × 0.15 × 0.2 | — |
| `kenney-comida/can-small` | 0.15 × 0.15 × 0.08 | — |
| `kenney-comida/candy-bar` | 0.15 × 0.04 × 0.03 | — |
| `kenney-comida/candy-bar-wrapper` | 0.15 × 0.06 × 0.04 | — |
| `kenney-comida/carrot` | 0.17 × 0.17 × 0.36 | — |
| `kenney-comida/carton` | 0.12 × 0.12 × 0.3 | — |
| `kenney-comida/carton-small` | 0.12 × 0.12 × 0.2 | — |
| `kenney-comida/cauliflower` | 0.19 × 0.2 × 0.15 | — |
| `kenney-comida/celery-stick` | 0.02 × 0.04 × 0.27 | — |
| `kenney-comida/cheese` | 0.34 × 0.34 × 0.11 | — |
| `kenney-comida/cheese-cut` | 0.19 × 0.13 × 0.01 | — |
| `kenney-comida/cheese-slicer` | 0.31 × 0.1 × 0.01 | — |
| `kenney-comida/cherries` | 0.04 × 0.08 × 0.09 | — |
| `kenney-comida/chinese` | 0.23 × 0.28 × 0.28 | — |
| `kenney-comida/chocolate` | 0.15 × 0.07 × 0.02 | — |
| `kenney-comida/chocolate-wrapper` | 0.15 × 0.1 × 0.03 | — |
| `kenney-comida/chopstic-decorative` | 0.01 × 0.23 × 0.01 | — |
| `kenney-comida/chopstick` | 0.01 × 0.23 × 0.01 | — |
| `kenney-comida/cocktail` | 0.13 × 0.18 × 0.25 | — |
| `kenney-comida/coconut` | 0.12 × 0.12 × 0.12 | — |
| `kenney-comida/coconut-half` | 0.12 × 0.12 × 0.06 | — |
| `kenney-comida/cookie` | 0.11 × 0.1 × 0.02 | — |
| `kenney-comida/cookie-chocolate` | 0.06 × 0.07 × 0.03 | — |
| `kenney-comida/cooking-fork` | 0.34 × 0.04 × 0.04 | — |
| `kenney-comida/cooking-knife` | 0.36 × 0.07 × 0.02 | — |
| `kenney-comida/cooking-knife-chopping` | 0.3 × 0.11 × 0.02 | — |
| `kenney-comida/cooking-spatula` | 0.34 × 0.1 × 0.04 | — |
| `kenney-comida/cooking-spoon` | 0.33 × 0.09 × 0.01 | — |
| `kenney-comida/corn` | 0.17 × 0.15 × 0.16 | — |
| `kenney-comida/corn-dog` | 0.3 × 0.05 × 0.05 | — |
| `kenney-comida/croissant` | 0.17 × 0.24 × 0.1 | — |
| `kenney-comida/cup` | 0.12 × 0.15 × 0.1 | — |
| `kenney-comida/cup-coffee` | 0.11 × 0.14 × 0.07 | — |
| `kenney-comida/cup-saucer` | 0.18 × 0.18 × 0.02 | — |
| `kenney-comida/cup-tea` | 0.12 × 0.15 × 0.1 | — |
| `kenney-comida/cupcake` | 0.18 × 0.15 × 0.21 | — |
| `kenney-comida/cutting-board` | 0.29 × 0.41 × 0.03 | — |
| `kenney-comida/cutting-board-japanese` | 0.24 × 0.42 × 0.04 | — |
| `kenney-comida/cutting-board-round` | 0.4 × 0.4 × 0.03 | — |
| `kenney-comida/dim-sum` | 0.08 × 0.09 × 0.06 | — |
| `kenney-comida/donut` | 0.12 × 0.14 × 0.04 | — |
| `kenney-comida/donut-chocolate` | 0.12 × 0.14 × 0.04 | — |
| `kenney-comida/donut-sprinkles` | 0.12 × 0.14 × 0.05 | — |
| `kenney-comida/egg` | 0.06 × 0.07 × 0.08 | — |
| `kenney-comida/egg-cooked` | 0.21 × 0.19 × 0.01 | — |
| `kenney-comida/egg-cup` | 0.08 × 0.09 × 0.07 | — |
| `kenney-comida/egg-half` | 0.06 × 0.07 × 0.05 | — |
| `kenney-comida/eggplant` | 0.1 × 0.11 × 0.2 | — |
| `kenney-comida/fish` | 0.1 × 0.31 × 0.16 | — |
| `kenney-comida/fish-bones` | 0.16 × 0.32 × 0.04 | — |
| `kenney-comida/frappe` | 0.13 × 0.13 × 0.25 | — |
| `kenney-comida/fries` | 0.09 × 0.13 × 0.2 | — |
| `kenney-comida/fries-empty` | 0.08 × 0.13 × 0.12 | — |
| `kenney-comida/frikandel-speciaal` | 0.32 × 0.08 × 0.05 | — |
| `kenney-comida/frying-pan` | 0.33 × 0.51 × 0.06 | — |
| `kenney-comida/frying-pan-lid` | 0.29 × 0.3 × 0.05 | — |
| `kenney-comida/ginger-bread` | 0.13 × 0.12 × 0.01 | — |
| `kenney-comida/ginger-bread-cutter` | 0.15 × 0.13 × 0.02 | — |
| `kenney-comida/glass` | 0.08 × 0.09 × 0.14 | — |
| `kenney-comida/glass-wine` | 0.11 × 0.1 × 0.25 | — |
| `kenney-comida/grapes` | 0.14 × 0.12 × 0.21 | — |
| `kenney-comida/honey` | 0.16 × 0.16 × 0.16 | — |
| `kenney-comida/hot-dog` | 0.29 × 0.1 × 0.08 | — |
| `kenney-comida/hot-dog-raw` | 0.29 × 0.06 × 0.05 | — |
| `kenney-comida/ice-cream` | 0.12 × 0.14 × 0.23 | — |
| `kenney-comida/ice-cream-cne` | 0.09 × 0.11 × 0.15 | — |
| `kenney-comida/ice-cream-cup` | 0.1 × 0.12 × 0.09 | — |
| `kenney-comida/ice-cream-scoop-chocolate` | 0.12 × 0.14 × 0.08 | — |
| `kenney-comida/ice-cream-scoop-mint` | 0.12 × 0.14 × 0.08 | — |
| `kenney-comida/knife-block` | 0.32 × 0.11 × 0.33 | — |
| `kenney-comida/leek` | 0.14 × 0.14 × 0.42 | — |
| `kenney-comida/lemon` | 0.09 × 0.1 × 0.11 | — |
| `kenney-comida/lemon-half` | 0.09 × 0.1 × 0.06 | — |
| `kenney-comida/loaf` | 0.29 × 0.18 × 0.22 | — |
| `kenney-comida/loaf-baguette` | 0.41 × 0.13 × 0.13 | — |
| `kenney-comida/loaf-round` | 0.39 × 0.26 × 0.15 | — |
| `kenney-comida/lollypop` | 0.02 × 0.09 × 0.19 | — |
| `kenney-comida/maki-roe` | 0.06 × 0.05 × 0.04 | — |
| `kenney-comida/maki-salmon` | 0.06 × 0.05 × 0.04 | — |
| `kenney-comida/maki-vegetable` | 0.06 × 0.05 × 0.04 | — |
| `kenney-comida/meat-cooked` | 0.24 × 0.29 × 0.03 | — |
| `kenney-comida/meat-patty` | 0.15 × 0.17 × 0.03 | — |
| `kenney-comida/meat-raw` | 0.24 × 0.29 × 0.03 | — |
| `kenney-comida/meat-ribs` | 0.27 × 0.19 × 0.03 | — |
| `kenney-comida/meat-sausage` | 0.08 × 0.2 × 0.04 | — |
| `kenney-comida/meat-tenderizer` | 0.27 × 0.14 × 0.06 | — |
| `kenney-comida/mincemeat-pie` | 0.27 × 0.31 × 0.08 | — |
| `kenney-comida/mortar` | 0.2 × 0.23 × 0.11 | — |
| `kenney-comida/mortar-pestle` | 0.06 × 0.07 × 0.17 | — |
| `kenney-comida/muffin` | 0.15 × 0.13 × 0.12 | — |
| `kenney-comida/mug` | 0.17 × 0.14 × 0.14 | — |
| `kenney-comida/mushroom` | 0.06 × 0.07 × 0.07 | — |
| `kenney-comida/mushroom-half` | 0.03 × 0.07 × 0.07 | — |
| `kenney-comida/mussel` | 0.05 × 0.08 × 0.02 | — |
| `kenney-comida/mussel-open` | 0.05 × 0.08 × 0.04 | — |
| `kenney-comida/onion` | 0.11 × 0.12 × 0.13 | — |
| `kenney-comida/onion-half` | 0.05 × 0.12 × 0.13 | — |
| `kenney-comida/orange` | 0.08 × 0.08 × 0.08 | — |
| `kenney-comida/pan` | 0.33 × 0.38 × 0.09 | — |
| `kenney-comida/pan-stew` | 0.33 × 0.38 × 0.09 | — |
| `kenney-comida/pancakes` | 0.22 × 0.25 × 0.06 | — |
| `kenney-comida/paprika` | 0.08 × 0.08 × 0.1 | — |
| `kenney-comida/paprika-slice` | 0.08 × 0.08 × 0.01 | — |
| `kenney-comida/peanut-butter` | 0.12 × 0.12 × 0.15 | — |
| `kenney-comida/pear` | 0.1 × 0.1 × 0.14 | — |
| `kenney-comida/pear-half` | 0.05 × 0.1 × 0.14 | — |
| `kenney-comida/pepper` | 0.05 × 0.16 × 0.04 | — |
| `kenney-comida/pepper-mill` | 0.08 × 0.08 × 0.27 | — |
| `kenney-comida/pie` | 0.48 × 0.48 × 0.07 | — |
| `kenney-comida/pineapple` | 0.12 × 0.12 × 0.24 | — |
| `kenney-comida/pizza` | 0.42 × 0.42 × 0.02 | — |
| `kenney-comida/pizza-box` | 0.47 × 0.48 × 0.44 | — |
| `kenney-comida/pizza-cutter` | 0.27 × 0.13 × 0.03 | — |
| `kenney-comida/plate` | 0.45 × 0.45 × 0.04 | — |
| `kenney-comida/plate-broken` | 0.45 × 0.45 × 0.04 | — |
| `kenney-comida/plate-deep` | 0.45 × 0.45 × 0.07 | — |
| `kenney-comida/plate-dinner` | 0.45 × 0.45 × 0.11 | — |
| `kenney-comida/plate-rectangle` | 0.43 × 0.36 × 0.07 | — |
| `kenney-comida/plate-sauerkraut` | 0.45 × 0.45 × 0.09 | — |
| `kenney-comida/popsicle` | 0.04 × 0.09 × 0.24 | — |
| `kenney-comida/popsicle-chocolate` | 0.05 × 0.1 × 0.24 | — |
| `kenney-comida/popsicle-stick` | 0.01 × 0.02 × 0.17 | — |
| `kenney-comida/pot` | 0.33 × 0.41 × 0.18 | — |
| `kenney-comida/pot-lid` | 0.33 × 0.31 × 0.06 | — |
| `kenney-comida/pot-stew` | 0.33 × 0.41 × 0.18 | — |
| `kenney-comida/pot-stew-lid` | 0.33 × 0.31 × 0.06 | — |
| `kenney-comida/pudding` | 0.12 × 0.14 × 0.1 | — |
| `kenney-comida/pumpkin` | 0.21 × 0.21 × 0.11 | — |
| `kenney-comida/pumpkin-basic` | 0.21 × 0.18 × 0.15 | — |
| `kenney-comida/radish` | 0.17 × 0.17 × 0.29 | — |
| `kenney-comida/rice-ball` | 0.04 × 0.06 × 0.07 | — |
| `kenney-comida/rollingPin` | 0.41 × 0.08 × 0.07 | — |
| `kenney-comida/salad` | 0.25 × 0.29 × 0.14 | — |
| `kenney-comida/sandwich` | 0.22 × 0.22 × 0.08 | — |
| `kenney-comida/sausage` | 0.19 × 0.07 × 0.06 | — |
| `kenney-comida/sausage-half` | 0.09 × 0.07 × 0.06 | — |
| `kenney-comida/shaker-pepper` | 0.05 × 0.05 × 0.1 | — |
| `kenney-comida/shaker-salt` | 0.05 × 0.05 × 0.1 | — |
| `kenney-comida/skewer` | 0.3 × 0.05 × 0.05 | — |
| `kenney-comida/skewer-vegetables` | 0.3 × 0.05 × 0.05 | — |
| `kenney-comida/soda` | 0.13 × 0.13 × 0.22 | — |
| `kenney-comida/soda-bottle` | 0.09 × 0.08 × 0.29 | — |
| `kenney-comida/soda-can` | 0.11 × 0.11 × 0.18 | — |
| `kenney-comida/soda-can-crushed` | 0.12 × 0.12 × 0.09 | — |
| `kenney-comida/soda-glass` | 0.13 × 0.15 × 0.21 | — |
| `kenney-comida/soy` | 0.08 × 0.1 × 0.02 | — |
| `kenney-comida/steamer` | 0.32 × 0.32 × 0.3 | — |
| `kenney-comida/strawberry` | 0.06 × 0.06 × 0.09 | — |
| `kenney-comida/styrofoam` | 0.64 × 0.38 × 0.41 | — |
| `kenney-comida/styrofoam-dinner` | 0.64 × 0.38 × 0.41 | — |
| `kenney-comida/sub` | 0.14 × 0.34 × 0.11 | — |
| `kenney-comida/sundae` | 0.11 × 0.13 × 0.33 | — |
| `kenney-comida/sushi-egg` | 0.06 × 0.09 × 0.04 | — |
| `kenney-comida/sushi-salmon` | 0.05 × 0.1 × 0.04 | — |
| `kenney-comida/taco` | 0.21 × 0.06 × 0.13 | — |
| `kenney-comida/tajine` | 0.41 × 0.43 × 0.07 | — |
| `kenney-comida/tajine-lid` | 0.38 × 0.4 × 0.22 | — |
| `kenney-comida/tomato` | 0.08 × 0.08 × 0.07 | — |
| `kenney-comida/tomato-slice` | 0.09 × 0.09 × 0.01 | — |
| `kenney-comida/turkey` | 0.47 × 0.35 × 0.19 | — |
| `kenney-comida/utensil-fork` | 0.25 × 0.04 × 0.01 | — |
| `kenney-comida/utensil-knife` | 0.3 × 0.04 × 0.01 | — |
| `kenney-comida/utensil-spoon` | 0.24 × 0.06 × 0.01 | — |
| `kenney-comida/waffle` | 0.16 × 0.16 × 0.02 | — |
| `kenney-comida/watermelon` | 0.23 × 0.23 × 0.24 | — |
| `kenney-comida/whipped-cream` | 0.07 × 0.08 × 0.05 | — |
| `kenney-comida/whisk` | 0.36 × 0.08 × 0.08 | — |
| `kenney-comida/whole-ham` | 0.19 × 0.32 × 0.22 | — |
| `kenney-comida/wholer-ham` | 0.17 × 0.41 × 0.2 | — |
| `kenney-comida/wine-red` | 0.1 × 0.08 × 0.35 | — |
| `kenney-comida/wine-white` | 0.1 × 0.09 × 0.33 | — |

### kenney-espaco — Kenney Space Kit (licença CC0, 76 modelos)

| `arquivo` | L × P × A (m) | Animações |
|---|---|---|
| `kenney-espaco/alien` | 1.69 × 0.91 × 1.82 | — |
| `kenney-espaco/alienBones` | 3.01 × 2.23 × 1.55 | — |
| `kenney-espaco/astronaut` | 1.69 × 0.91 × 1.82 | — |
| `kenney-espaco/barrel` | 0.42 × 0.36 × 0.52 | — |
| `kenney-espaco/barrelLarge` | 2.75 × 2.38 × 1.65 | — |
| `kenney-espaco/buildingCorner` | 3.5 × 3.5 × 3.63 | — |
| `kenney-espaco/buildingCorridor` | 3.5 × 3.5 × 3.63 | — |
| `kenney-espaco/buildingCorridorOpen` | 3.5 × 3.5 × 3.63 | — |
| `kenney-espaco/buildingCorridorOpenEnd` | 3.5 × 3.5 × 3.63 | — |
| `kenney-espaco/buildingOpen` | 3.5 × 3.5 × 3.63 | — |
| `kenney-espaco/console` | 1.6 × 0.79 × 1.26 | — |
| `kenney-espaco/consoleCorner` | 2.38 × 2.38 × 1.26 | — |
| `kenney-espaco/consoleScreen` | 1.6 × 0.79 × 2.27 | — |
| `kenney-espaco/crater` | 2.5 × 2.89 × 0.41 | — |
| `kenney-espaco/craterLarge` | 3.1 × 3.1 × 0.42 | — |
| `kenney-espaco/frameHigh` | 2.96 × 2.96 × 1.61 | — |
| `kenney-espaco/frameHighTile` | 3.5 × 3.5 × 1.89 | — |
| `kenney-espaco/frameLow` | 2.96 × 2.96 × 0.8 | — |
| `kenney-espaco/frameLowTile` | 3.5 × 3.5 × 1.08 | — |
| `kenney-espaco/groundTile` | 3.5 × 3.5 × 0 | — |
| `kenney-espaco/groundTileRough` | 3.5 × 3.5 × 0.28 | — |
| `kenney-espaco/itemWeapon` | 0.21 × 1.07 × 0.73 | — |
| `kenney-espaco/laserSabel` | 0.24 × 0.28 × 1.65 | — |
| `kenney-espaco/laserSabelOff` | 0.24 × 0.28 × 0.7 | — |
| `kenney-espaco/metalFence` | 3.18 × 0.32 × 0.91 | — |
| `kenney-espaco/metalFenceCorner` | 3.34 × 3.34 × 0.91 | — |
| `kenney-espaco/metalFenceDouble` | 6.68 × 0.32 × 0.91 | — |
| `kenney-espaco/metalStructure` | 3.5 × 3.5 × 3.5 | — |
| `kenney-espaco/metalStructureBottom` | 3.5 × 3.5 × 3.5 | — |
| `kenney-espaco/metalStructureCross` | 3.5 × 3.5 × 3.5 | — |
| `kenney-espaco/metalTile` | 3.5 × 3.5 × 0.28 | — |
| `kenney-espaco/metalTileConnectCenter` | 3.5 × 3.5 × 0 | — |
| `kenney-espaco/metalTileConnectCorner` | 3.5 × 3.5 × 0.28 | — |
| `kenney-espaco/metalTileConnectCornerInner` | 3.5 × 3.5 × 0.28 | — |
| `kenney-espaco/metalTileConnectEnd` | 3.5 × 3.5 × 0.28 | — |
| `kenney-espaco/metalTileConnectSide` | 3.5 × 3.5 × 0.28 | — |
| `kenney-espaco/metalTileConnectStraight` | 3.5 × 3.5 × 0.28 | — |
| `kenney-espaco/metalTileCorner` | 3.5 × 3.5 × 0.28 | — |
| `kenney-espaco/metalTileDouble` | 7 × 3.5 × 0.28 | — |
| `kenney-espaco/metalTileLarge` | 7 × 7 × 0.28 | — |
| `kenney-espaco/metalTileSmall` | 1.75 × 1.75 × 0.14 | — |
| `kenney-espaco/meteorFull` | 4.04 × 3.85 × 3.43 | — |
| `kenney-espaco/meteorFullRound` | 4.04 × 3.5 × 3.43 | — |
| `kenney-espaco/meteorHalf` | 4.04 × 3.5 × 1.72 | — |
| `kenney-espaco/pipeCorner` | 2.61 × 2.61 × 1.71 | — |
| `kenney-espaco/pipeCornerDiagonal` | 1.98 × 1.84 × 1.71 | — |
| `kenney-espaco/pipeOpening` | 1.71 × 3.5 × 1.71 | — |
| `kenney-espaco/pipeRamp` | 1.71 × 3.5 × 3.15 | — |
| `kenney-espaco/pipeSplit` | 2.61 × 3.5 × 1.71 | — |
| `kenney-espaco/pipeStand` | 1.94 × 0.35 × 3.27 | — |
| `kenney-espaco/pipeStandStraightLiner` | 1.94 × 3.5 × 3.27 | — |
| `kenney-espaco/pipeStandStraightLinerEnd` | 1.94 × 2.2 × 3.27 | — |
| `kenney-espaco/pipeStraight` | 1.71 × 3.5 × 1.71 | — |
| `kenney-espaco/pipeStraightLiner` | 1.94 × 3.5 × 1.94 | — |
| `kenney-espaco/portal` | 5.32 × 2.31 × 4.78 | — |
| `kenney-espaco/robot` | 0.71 × 0.91 × 0.52 | — |
| `kenney-espaco/rocks` | 3.13 × 2.81 × 1.19 | — |
| `kenney-espaco/rocksOre` | 3.13 × 2.81 × 1.29 | — |
| `kenney-espaco/rocksSmall` | 2.34 × 2.56 × 1.49 | — |
| `kenney-espaco/rocksSmallOre` | 2.4 × 2.63 × 1.6 | — |
| `kenney-espaco/rocksTall` | 2.35 × 2.87 × 2.02 | — |
| `kenney-espaco/rocksTallOre` | 2.4 × 2.87 × 2.13 | — |
| `kenney-espaco/satelliteDish` | 3 × 2.19 × 2.41 | — |
| `kenney-espaco/satelliteDishAntenna` | 3 × 2.13 × 2.35 | — |
| `kenney-espaco/satelliteDishLarge` | 3.82 × 3.09 × 3.07 | — |
| `kenney-espaco/spaceCraft1` | 6.91 × 5.77 × 1.66 | — |
| `kenney-espaco/spaceCraft2` | 4.34 × 6.91 × 1.64 | — |
| `kenney-espaco/spaceCraft3` | 4.15 × 5.15 × 1.8 | — |
| `kenney-espaco/spaceCraft4` | 6.91 × 6.91 × 2.28 | — |
| `kenney-espaco/spaceCraft5` | 4.84 × 6.02 × 1.62 | — |
| `kenney-espaco/spaceCraft6` | 8.17 × 6.47 × 1.91 | — |
| `kenney-espaco/spaceCraftStand` | 0.8 × 1.54 × 1.68 | — |
| `kenney-espaco/stairs` | 1.69 × 1.8 × 1.08 | — |
| `kenney-espaco/stairsLong` | 1.69 × 3.24 × 1.95 | — |
| `kenney-espaco/station` | 1.65 × 1.72 × 3.43 | — |
| `kenney-espaco/stationLarge` | 1.92 × 2.31 × 2.85 | — |

### kenney-estacao-espacial — Kenney Space Station Kit (licença CC0, 97 modelos)

| `arquivo` | L × P × A (m) | Animações |
|---|---|---|
| `kenney-estacao-espacial/balcony-floor` | 2.8 × 1.96 × 0.42 | — |
| `kenney-estacao-espacial/balcony-floor-center` | 2.8 × 1.96 × 0.42 | — |
| `kenney-estacao-espacial/balcony-floor-corner` | 1.96 × 1.96 × 0.42 | — |
| `kenney-estacao-espacial/balcony-rail` | 2.8 × 1.96 × 1.12 | — |
| `kenney-estacao-espacial/balcony-rail-center` | 2.8 × 0.56 × 1.12 | — |
| `kenney-estacao-espacial/balcony-rail-corner` | 1.96 × 1.96 × 1.12 | — |
| `kenney-estacao-espacial/bed-double` | 2.8 × 2.8 × 0.98 | — |
| `kenney-estacao-espacial/bed-double-cover` | 3.08 × 1.4 × 0.42 | — |
| `kenney-estacao-espacial/bed-single` | 1.4 × 2.8 × 0.98 | — |
| `kenney-estacao-espacial/bed-single-cover` | 1.68 × 1.4 × 0.42 | — |
| `kenney-estacao-espacial/chair` | 0.84 × 0.98 × 1.54 | — |
| `kenney-estacao-espacial/chair-armrest` | 1.4 × 0.98 × 1.54 | — |
| `kenney-estacao-espacial/chair-armrest-headrest` | 1.4 × 0.98 × 1.96 | — |
| `kenney-estacao-espacial/chair-cushion` | 0.84 × 0.98 × 1.54 | — |
| `kenney-estacao-espacial/chair-cushion-headrest` | 0.84 × 0.98 × 1.96 | — |
| `kenney-estacao-espacial/chair-headrest` | 0.84 × 0.98 × 1.96 | — |
| `kenney-estacao-espacial/computer` | 1.12 × 1.23 × 1.85 | — |
| `kenney-estacao-espacial/computer-screen` | 2.24 × 1.23 × 1.85 | — |
| `kenney-estacao-espacial/computer-system` | 2.52 × 1.95 × 1.68 | — |
| `kenney-estacao-espacial/computer-wide` | 2.24 × 1.49 × 1.39 | — |
| `kenney-estacao-espacial/container` | 1.61 × 1.61 × 1.68 | — |
| `kenney-estacao-espacial/container-flat` | 1.85 × 3.05 × 1.68 | — |
| `kenney-estacao-espacial/container-flat-open` | 1.85 × 2.77 × 1.68 | — |
| `kenney-estacao-espacial/container-tall` | 1.68 × 1.68 × 2.52 | — |
| `kenney-estacao-espacial/container-wide` | 1.68 × 1.68 × 1.96 | — |
| `kenney-estacao-espacial/display-wall` | 1.12 × 1.08 × 1.29 | — |
| `kenney-estacao-espacial/display-wall-wide` | 1.68 × 1.08 × 1.29 | — |
| `kenney-estacao-espacial/door-double` | 1.68 × 0.28 × 1.96 | — |
| `kenney-estacao-espacial/door-double-closed` | 1.68 × 0.28 × 1.96 | — |
| `kenney-estacao-espacial/door-double-half` | 1.68 × 0.28 × 1.96 | — |
| `kenney-estacao-espacial/door-single` | 1.12 × 0.28 × 1.96 | — |
| `kenney-estacao-espacial/door-single-closed` | 1.12 × 0.28 × 1.96 | — |
| `kenney-estacao-espacial/door-single-half` | 1.12 × 0.28 × 1.96 | — |
| `kenney-estacao-espacial/floor` | 2.8 × 2.8 × 0.84 | — |
| `kenney-estacao-espacial/floor-corner` | 2.8 × 2.8 × 0.84 | — |
| `kenney-estacao-espacial/floor-detail` | 2.8 × 2.8 × 0.91 | — |
| `kenney-estacao-espacial/floor-panel` | 2.8 × 2.8 × 0.84 | — |
| `kenney-estacao-espacial/floor-panel-corner` | 2.8 × 2.8 × 0.84 | — |
| `kenney-estacao-espacial/floor-panel-end` | 2.8 × 2.8 × 0.84 | — |
| `kenney-estacao-espacial/floor-panel-straight` | 2.8 × 2.8 × 0.84 | — |
| `kenney-estacao-espacial/pipe` | 0.69 × 0.8 × 1.4 | — |
| `kenney-estacao-espacial/pipe-bend` | 1.4 × 0.8 × 1.4 | — |
| `kenney-estacao-espacial/pipe-bend-diagonal` | 1.19 × 0.8 × 1.7 | — |
| `kenney-estacao-espacial/pipe-end` | 0.97 × 1.12 × 1.4 | — |
| `kenney-estacao-espacial/pipe-end-colored` | 0.97 × 1.12 × 1.4 | — |
| `kenney-estacao-espacial/pipe-ring` | 0.97 × 1.12 × 1.4 | — |
| `kenney-estacao-espacial/pipe-ring-colored` | 0.97 × 1.12 × 1.4 | — |
| `kenney-estacao-espacial/rail` | 2.8 × 0.28 × 1.12 | — |
| `kenney-estacao-espacial/rail-narrow` | 1.4 × 0.28 × 1.12 | — |
| `kenney-estacao-espacial/rocks` | 3.11 × 2.85 × 0.99 | — |
| `kenney-estacao-espacial/skip` | 1.96 × 3.36 × 1.4 | — |
| `kenney-estacao-espacial/skip-rocks` | 1.96 × 3.36 × 1.96 | — |
| `kenney-estacao-espacial/stairs` | 2.8 × 2.8 × 0.84 | — |
| `kenney-estacao-espacial/stairs-corner` | 2.8 × 2.8 × 0.84 | — |
| `kenney-estacao-espacial/stairs-corner-inner` | 2.8 × 2.8 × 0.84 | — |
| `kenney-estacao-espacial/stairs-handrail` | 2.8 × 2.8 × 1.57 | — |
| `kenney-estacao-espacial/stairs-handrail-single` | 0.28 × 2.8 × 1.57 | — |
| `kenney-estacao-espacial/stairs-ramp` | 2.8 × 2.8 × 0.84 | — |
| `kenney-estacao-espacial/stairs-small-center` | 2.8 × 0.84 × 0.84 | — |
| `kenney-estacao-espacial/stairs-small-corner` | 0.84 × 0.84 × 0.84 | — |
| `kenney-estacao-espacial/stairs-small-corner-inner` | 0.84 × 0.84 × 0.84 | — |
| `kenney-estacao-espacial/stairs-small-edge` | 2.8 × 1.12 × 1.12 | — |
| `kenney-estacao-espacial/stairs-small-edge-handrail` | 2.8 × 1.12 × 1.96 | — |
| `kenney-estacao-espacial/stairs-small-edges` | 2.8 × 1.12 × 1.12 | — |
| `kenney-estacao-espacial/stairs-small-edges-handrail` | 2.8 × 1.12 × 1.96 | — |
| `kenney-estacao-espacial/structure` | 2.8 × 2.8 × 2.8 | — |
| `kenney-estacao-espacial/structure-barrier` | 3.08 × 3.08 × 2.8 | — |
| `kenney-estacao-espacial/structure-barrier-high` | 3.08 × 3.08 × 2.8 | — |
| `kenney-estacao-espacial/structure-panel` | 2.38 × 2.38 × 0.35 | — |
| `kenney-estacao-espacial/table` | 3.08 × 1.68 × 1.12 | — |
| `kenney-estacao-espacial/table-display` | 3.48 × 2.28 × 1.68 | — |
| `kenney-estacao-espacial/table-display-planet` | 1.4 × 1.4 × 1.12 | — |
| `kenney-estacao-espacial/table-display-small` | 2.36 × 2.28 × 1.68 | — |
| `kenney-estacao-espacial/table-inset` | 3.48 × 2.08 × 1.12 | — |
| `kenney-estacao-espacial/table-inset-small` | 2.36 × 2.08 × 1.12 | — |
| `kenney-estacao-espacial/table-large` | 3.92 × 2.52 × 1.12 | — |
| `kenney-estacao-espacial/wall` | 2.8 × 0.84 × 2.8 | — |
| `kenney-estacao-espacial/wall-banner` | 2.8 × 0.84 × 2.8 | — |
| `kenney-estacao-espacial/wall-corner` | 2.24 × 2.24 × 2.8 | — |
| `kenney-estacao-espacial/wall-corner-banner` | 2.24 × 2.24 × 2.8 | — |
| `kenney-estacao-espacial/wall-corner-round` | 2.24 × 2.24 × 2.8 | — |
| `kenney-estacao-espacial/wall-corner-round-banner` | 2.24 × 2.24 × 2.8 | — |
| `kenney-estacao-espacial/wall-detail` | 1.12 × 0.48 × 1.96 | — |
| `kenney-estacao-espacial/wall-door` | 2.8 × 0.84 × 2.8 | — |
| `kenney-estacao-espacial/wall-door-banner` | 2.8 × 0.84 × 2.8 | — |
| `kenney-estacao-espacial/wall-door-center` | 2.8 × 0.84 × 0.84 | — |
| `kenney-estacao-espacial/wall-door-edge` | 2.8 × 0.84 × 2.8 | — |
| `kenney-estacao-espacial/wall-door-edge-banner` | 2.8 × 0.84 × 2.8 | — |
| `kenney-estacao-espacial/wall-door-wide` | 2.8 × 0.84 × 2.8 | — |
| `kenney-estacao-espacial/wall-door-wide-banner` | 2.8 × 0.84 × 2.8 | — |
| `kenney-estacao-espacial/wall-pillar` | 2.8 × 1.4 × 2.8 | — |
| `kenney-estacao-espacial/wall-pillar-banner` | 2.8 × 1.4 × 2.8 | — |
| `kenney-estacao-espacial/wall-switch` | 0.28 × 0.07 × 0.56 | — |
| `kenney-estacao-espacial/wall-window` | 2.8 × 0.84 × 2.8 | — |
| `kenney-estacao-espacial/wall-window-banner` | 2.8 × 0.84 × 2.8 | — |
| `kenney-estacao-espacial/wall-window-frame` | 1.68 × 0.28 × 1.12 | — |
| `kenney-estacao-espacial/wall-window-shutters` | 1.68 × 0.28 × 1.12 | — |

### kenney-mercado — Kenney Mini Market (licença CC0, 30 modelos)

| `arquivo` | L × P × A (m) | Animações |
|---|---|---|
| `kenney-mercado/bottle-return` | 0.99 × 1.06 × 2.4 | — |
| `kenney-mercado/cash-register` | 1.98 × 1.87 × 1.3 | — |
| `kenney-mercado/cash-register-self` | 1.98 × 1.21 × 1.52 | — |
| `kenney-mercado/character-employee` | 1.69 × 0.92 × 1.59 | static, idle, walk, sprint, jump, fall, crouch, sit, drive, die, pick-up, emote-yes, emote-no, holding-right, holding-left, holding-both, holding-right-shoot, holding-left-shoot, holding-both-shoot, attack-melee-right, attack-melee-left, attack-kick-right, attack-kick-left, interact-right, interact-left, wheelchair-sit, wheelchair-look-left, wheelchair-look-right, wheelchair-move-forward, wheelchair-move-back, wheelchair-move-left, wheelchair-move-right |
| `kenney-mercado/clothing-rack` | 1.76 × 1.1 × 1.82 | — |
| `kenney-mercado/clothing-table` | 1.94 × 1.28 × 1.31 | — |
| `kenney-mercado/column` | 1.6 × 1.6 × 2.2 | — |
| `kenney-mercado/display-bread` | 1.54 × 1.32 × 1.1 | — |
| `kenney-mercado/display-cans` | 1.76 × 1.76 × 1.98 | — |
| `kenney-mercado/display-flowers` | 1.76 × 1.76 × 1.39 | — |
| `kenney-mercado/display-fruit` | 1.32 × 1.32 × 1.14 | — |
| `kenney-mercado/display-small` | 0.86 × 0.62 × 1.83 | — |
| `kenney-mercado/fence` | 1.31 × 0.41 × 0.76 | — |
| `kenney-mercado/fence-door-rotate` | 2.2 × 0.41 × 0.83 | open, close, open-and-close |
| `kenney-mercado/floor` | 2.2 × 2.2 × 0 | — |
| `kenney-mercado/floor-wood` | 2.2 × 2.2 × 0 | — |
| `kenney-mercado/freezer` | 1.76 × 1.32 × 0.74 | — |
| `kenney-mercado/freezers-standing` | 2.2 × 1.06 × 1.98 | — |
| `kenney-mercado/gacha-machine` | 0.95 × 0.98 × 2.15 | — |
| `kenney-mercado/hand-truck` | 0.82 × 0.81 × 1.2 | — |
| `kenney-mercado/mannequin` | 1.27 × 0.78 × 1.58 | — |
| `kenney-mercado/shelf-bags` | 1.76 × 1.54 × 1.96 | — |
| `kenney-mercado/shelf-boxes` | 1.76 × 1.54 × 1.87 | — |
| `kenney-mercado/shelf-end` | 1.76 × 0.88 × 2.31 | — |
| `kenney-mercado/shopping-basket` | 0.77 × 0.77 × 0.55 | — |
| `kenney-mercado/shopping-cart` | 0.77 × 1.17 × 0.85 | — |
| `kenney-mercado/wall` | 2.2 × 1.32 × 2.2 | — |
| `kenney-mercado/wall-corner` | 1.76 × 1.76 × 2.2 | — |
| `kenney-mercado/wall-door-rotate` | 2.2 × 1.32 × 2.2 | open, close, open-and-close |
| `kenney-mercado/wall-window` | 2.2 × 1.32 × 2.2 | — |

### kenney-moveis — Kenney Furniture Kit (licença CC0, 120 modelos)

| `arquivo` | L × P × A (m) | Animações |
|---|---|---|
| `kenney-moveis/bathroomCabinet` | 0.46 × 0.26 × 0.78 | — |
| `kenney-moveis/bathroomMirror` | 0.6 × 0.29 × 0.87 | — |
| `kenney-moveis/bathroomSink` | 0.68 × 0.58 × 1.12 | — |
| `kenney-moveis/bathtub` | 2.38 × 1.12 × 0.84 | — |
| `kenney-moveis/bear` | 0.78 × 0.5 × 0.9 | — |
| `kenney-moveis/bedBunk` | 1.14 × 2.19 × 1.7 | — |
| `kenney-moveis/bedDouble` | 1.91 × 2.25 × 0.75 | — |
| `kenney-moveis/bedSingle` | 1.14 × 2.25 × 0.75 | — |
| `kenney-moveis/bench` | 0.8 × 0.4 × 0.94 | — |
| `kenney-moveis/benchCushion` | 0.8 × 0.4 × 0.92 | — |
| `kenney-moveis/benchCushionLow` | 0.84 × 0.44 × 0.4 | — |
| `kenney-moveis/bookcaseClosed` | 0.8 × 0.5 × 1.7 | — |
| `kenney-moveis/bookcaseClosedDoors` | 0.8 × 0.5 × 1.7 | — |
| `kenney-moveis/bookcaseClosedWide` | 1.6 × 0.5 × 1.58 | — |
| `kenney-moveis/bookcaseOpen` | 0.8 × 0.5 × 1.76 | — |
| `kenney-moveis/bookcaseOpenLow` | 0.8 × 0.5 × 0.8 | — |
| `kenney-moveis/books` | 0.3 × 0.19 × 0.21 | — |
| `kenney-moveis/cabinetBed` | 0.53 × 0.43 × 0.47 | — |
| `kenney-moveis/cabinetBedDrawer` | 0.53 × 0.43 × 0.53 | — |
| `kenney-moveis/cabinetBedDrawerTable` | 0.53 × 0.43 × 0.53 | — |
| `kenney-moveis/cabinetTelevision` | 1.6 × 0.5 × 0.62 | — |
| `kenney-moveis/cabinetTelevisionDoors` | 1.6 × 0.52 × 0.62 | — |
| `kenney-moveis/cardboardBoxClosed` | 0.43 × 0.43 × 0.56 | — |
| `kenney-moveis/cardboardBoxOpen` | 0.74 × 0.43 × 0.56 | — |
| `kenney-moveis/ceilingFan` | 0.91 × 1.05 × 0.27 | — |
| `kenney-moveis/chair` | 0.4 × 0.4 × 0.94 | — |
| `kenney-moveis/chairCushion` | 0.4 × 0.4 × 0.92 | — |
| `kenney-moveis/chairDesk` | 0.67 × 0.63 × 1.22 | — |
| `kenney-moveis/chairRounded` | 0.4 × 0.4 × 0.91 | — |
| `kenney-moveis/coatRack` | 0.9 × 0.27 × 0.56 | — |
| `kenney-moveis/coatRackStanding` | 0.55 × 0.55 × 1.54 | — |
| `kenney-moveis/computerKeyboard` | 0.56 × 0.24 × 0.06 | — |
| `kenney-moveis/computerMouse` | 0.1 × 0.17 × 0.05 | — |
| `kenney-moveis/computerScreen` | 0.79 × 0.21 × 0.59 | — |
| `kenney-moveis/desk` | 1.47 × 0.78 × 0.77 | — |
| `kenney-moveis/deskCorner` | 1.95 × 1.95 × 0.77 | — |
| `kenney-moveis/doorway` | 0.97 × 0.23 × 2.02 | — |
| `kenney-moveis/doorwayFront` | 0.97 × 0.23 × 2.02 | — |
| `kenney-moveis/doorwayOpen` | 0.97 × 0.18 × 2.02 | — |
| `kenney-moveis/dryer` | 0.78 × 0.76 × 0.94 | — |
| `kenney-moveis/floorCorner` | 1.1 × 1.1 × 0.1 | — |
| `kenney-moveis/floorCornerRound` | 1.1 × 1.1 × 0.1 | — |
| `kenney-moveis/floorFull` | 2 × 2 × 0.1 | — |
| `kenney-moveis/floorHalf` | 1 × 2 × 0.1 | — |
| `kenney-moveis/kitchenBar` | 0.86 × 0.42 × 0.84 | — |
| `kenney-moveis/kitchenBarEnd` | 0.2 × 0.42 × 0.84 | — |
| `kenney-moveis/kitchenBlender` | 0.27 × 0.22 × 0.46 | — |
| `kenney-moveis/kitchenCabinet` | 0.86 × 0.9 × 0.9 | — |
| `kenney-moveis/kitchenCabinetCornerInner` | 0.92 × 0.92 × 0.9 | — |
| `kenney-moveis/kitchenCabinetCornerRound` | 0.9 × 0.9 × 0.9 | — |
| `kenney-moveis/kitchenCabinetDrawer` | 0.86 × 0.64 × 0.94 | — |
| `kenney-moveis/kitchenCabinetDrawer 1` | 0.86 × 0.9 × 0.9 | — |
| `kenney-moveis/kitchenCabinetUpper` | 0.86 × 0.44 × 0.78 | — |
| `kenney-moveis/kitchenCabinetUpperCorner` | 0.43 × 0.42 × 0.78 | — |
| `kenney-moveis/kitchenCabinetUpperDouble` | 0.86 × 0.44 × 0.78 | — |
| `kenney-moveis/kitchenCabinetUpperLow` | 0.86 × 0.44 × 0.39 | — |
| `kenney-moveis/kitchenCoffeeMachine` | 0.38 × 0.48 × 0.35 | — |
| `kenney-moveis/kitchenFridge` | 0.86 × 0.58 × 1.84 | — |
| `kenney-moveis/kitchenFridgeBuiltIn` | 0.86 × 0.9 × 1.74 | — |
| `kenney-moveis/kitchenFridgeSmall` | 0.86 × 0.58 × 1.2 | — |
| `kenney-moveis/kitchenMicrowave` | 0.58 × 0.46 × 0.36 | — |
| `kenney-moveis/kitchenSink` | 0.86 × 0.9 × 0.98 | — |
| `kenney-moveis/kitchenStove` | 0.86 × 0.9 × 0.9 | — |
| `kenney-moveis/kitchenStoveElectric` | 0.86 × 0.9 × 0.9 | — |
| `kenney-moveis/lampRoundFloor` | 0.3 × 0.35 × 1.72 | — |
| `kenney-moveis/lampRoundTable` | 0.3 × 0.35 × 0.63 | — |
| `kenney-moveis/lampSquareCeiling` | 0.24 × 0.24 × 0.46 | — |
| `kenney-moveis/lampSquareFloor` | 0.24 × 0.24 × 1.72 | — |
| `kenney-moveis/lampSquareTable` | 0.24 × 0.24 × 0.58 | — |
| `kenney-moveis/laptop` | 0.53 × 0.48 × 0.32 | — |
| `kenney-moveis/loungeChair` | 0.98 × 0.82 × 0.92 | — |
| `kenney-moveis/loungeChairRelax` | 0.98 × 1.35 × 1.26 | — |
| `kenney-moveis/loungeSofa` | 1.96 × 0.82 × 0.92 | — |
| `kenney-moveis/loungeSofaCorner` | 1.96 × 1.96 × 0.92 | — |
| `kenney-moveis/loungeSofaLong` | 1.96 × 1.64 × 0.92 | — |
| `kenney-moveis/loungeSofaOttoman` | 0.88 × 0.9 × 0.46 | — |
| `kenney-moveis/paneling` | 1 × 0.06 × 1.19 | — |
| `kenney-moveis/pillow` | 0.46 × 0.18 × 0.44 | — |
| `kenney-moveis/pillowLong` | 0.77 × 0.18 × 0.44 | — |
| `kenney-moveis/plantSmall1` | 0.19 × 0.19 × 0.28 | — |
| `kenney-moveis/plantSmall2` | 0.19 × 0.19 × 0.28 | — |
| `kenney-moveis/plantSmall3` | 0.2 × 0.17 × 0.29 | — |
| `kenney-moveis/pottedPlant` | 0.42 × 0.48 × 1.31 | — |
| `kenney-moveis/radio` | 0.63 × 0.2 × 0.46 | — |
| `kenney-moveis/rugRectangle` | 3.14 × 1.84 × 0.02 | — |
| `kenney-moveis/rugRound` | 1.84 × 1.84 × 0.02 | — |
| `kenney-moveis/rugRounded` | 3.14 × 1.84 × 0.02 | — |
| `kenney-moveis/rugSquare` | 1.81 × 1.84 × 0.02 | — |
| `kenney-moveis/shower` | 1.12 × 1.16 × 2.19 | — |
| `kenney-moveis/sideTable` | 1.07 × 0.44 × 0.77 | — |
| `kenney-moveis/sideTableDrawers` | 1.07 × 0.44 × 0.77 | — |
| `kenney-moveis/speaker` | 0.3 × 0.3 × 1.27 | — |
| `kenney-moveis/speakerSmall` | 0.3 × 0.27 × 0.6 | — |
| `kenney-moveis/stoolBar` | 0.53 × 0.46 × 0.87 | — |
| `kenney-moveis/stoolBarSquare` | 0.31 × 0.3 × 0.81 | — |
| `kenney-moveis/table` | 1.68 × 0.89 × 0.65 | — |
| `kenney-moveis/tableCloth` | 1.68 × 0.89 × 0.65 | — |
| `kenney-moveis/tableCoffee` | 1.32 × 0.8 × 0.46 | — |
| `kenney-moveis/tableCoffeeGlass` | 1.32 × 0.8 × 0.46 | — |
| `kenney-moveis/tableCoffeeGlassSquare` | 0.8 × 0.8 × 0.46 | — |
| `kenney-moveis/tableCoffeeSquare` | 0.8 × 0.8 × 0.46 | — |
| `kenney-moveis/tableCross` | 1.7 × 0.89 × 0.69 | — |
| `kenney-moveis/tableCrossCloth` | 1.7 × 0.89 × 0.69 | — |
| `kenney-moveis/tableGlass` | 1.68 × 0.89 × 0.65 | — |
| `kenney-moveis/tableRound` | 1.39 × 1.6 × 0.73 | — |
| `kenney-moveis/televisionAntenna` | 0.53 × 0.16 × 0.21 | — |
| `kenney-moveis/televisionModern` | 1.37 × 0.26 × 0.91 | — |
| `kenney-moveis/televisionVintage` | 0.82 × 0.54 × 0.54 | — |
| `kenney-moveis/toilet` | 0.63 × 0.95 × 0.9 | — |
| `kenney-moveis/trashcan` | 0.42 × 0.47 × 0.86 | — |
| `kenney-moveis/wall` | 2 × 0.1 × 2.58 | — |
| `kenney-moveis/wallCorner` | 1.1 × 1.1 × 2.58 | — |
| `kenney-moveis/wallCornerRond` | 1.1 × 1.1 × 2.58 | — |
| `kenney-moveis/wallDoorway` | 2 × 0.18 × 2.58 | — |
| `kenney-moveis/wallDoorwayWide` | 2 × 0.18 × 2.58 | — |
| `kenney-moveis/wallHalf` | 1 × 0.1 × 2.58 | — |
| `kenney-moveis/wallWindow` | 2 × 0.18 × 2.58 | — |
| `kenney-moveis/wallWindowSlide` | 2 × 0.18 × 2.58 | — |
| `kenney-moveis/washer` | 0.78 × 0.78 × 0.94 | — |
| `kenney-moveis/washerDryerStacked` | 0.78 × 0.78 × 1.88 | — |

### kenney-personagens — Kenney Mini Characters (licença CC0, 43 modelos)

| `arquivo` | L × P × A (m) | Animações |
|---|---|---|
| `kenney-personagens/aid_hearing` | 0.11 × 0.34 × 0.27 | — |
| `kenney-personagens/aid-cane` | 0.21 × 0.51 × 0.69 | — |
| `kenney-personagens/aid-cane-blind` | 0.21 × 0.21 × 0.68 | — |
| `kenney-personagens/aid-cane-low-vision` | 0.21 × 0.21 × 0.68 | — |
| `kenney-personagens/aid-crutch` | 0.43 × 0.41 × 0.68 | — |
| `kenney-personagens/aid-defibrillator-green` | 0.5 × 0.31 × 0.64 | — |
| `kenney-personagens/aid-defibrillator-red` | 0.5 × 0.31 × 0.64 | — |
| `kenney-personagens/aid-glasses` | 0.73 × 0.4 × 0.21 | — |
| `kenney-personagens/aid-mask` | 0.74 × 0.46 × 0.45 | — |
| `kenney-personagens/aid-sunglasses` | 0.73 × 0.4 × 0.21 | — |
| `kenney-personagens/character-alien` | 1.69 × 0.75 × 1.53 | static, idle, walk, sprint, jump, fall, crouch, sit, drive, die, pick-up, emote-yes, emote-no, holding-right, holding-left, holding-both, holding-right-shoot, holding-left-shoot, holding-both-shoot, attack-melee-right, attack-melee-left, attack-kick-right, attack-kick-left, interact-right, interact-left, wheelchair-sit, wheelchair-look-left, wheelchair-look-right, wheelchair-move-forward, wheelchair-move-back, wheelchair-move-left, wheelchair-move-right |
| `kenney-personagens/character-female-a` | 2.42 × 1.1 × 1.71 | static, idle, walk, sprint, jump, fall, crouch, sit, drive, die, pick-up, emote-yes, emote-no, holding-right, holding-left, holding-both, holding-right-shoot, holding-left-shoot, holding-both-shoot, attack-melee-right, attack-melee-left, attack-kick-right, attack-kick-left, interact-right, interact-left, wheelchair-sit, wheelchair-look-left, wheelchair-look-right, wheelchair-move-forward, wheelchair-move-back, wheelchair-move-left, wheelchair-move-right |
| `kenney-personagens/character-female-b` | 1.69 × 0.92 × 1.59 | static, idle, walk, sprint, jump, fall, crouch, sit, drive, die, pick-up, emote-yes, emote-no, holding-right, holding-left, holding-both, holding-right-shoot, holding-left-shoot, holding-both-shoot, attack-melee-right, attack-melee-left, attack-kick-right, attack-kick-left, interact-right, interact-left, wheelchair-sit, wheelchair-look-left, wheelchair-look-right, wheelchair-move-forward, wheelchair-move-back, wheelchair-move-left, wheelchair-move-right |
| `kenney-personagens/character-female-c` | 1.69 × 1.1 × 1.71 | static, idle, walk, sprint, jump, fall, crouch, sit, drive, die, pick-up, emote-yes, emote-no, holding-right, holding-left, holding-both, holding-right-shoot, holding-left-shoot, holding-both-shoot, attack-melee-right, attack-melee-left, attack-kick-right, attack-kick-left, interact-right, interact-left, wheelchair-sit, wheelchair-look-left, wheelchair-look-right, wheelchair-move-forward, wheelchair-move-back, wheelchair-move-left, wheelchair-move-right |
| `kenney-personagens/character-female-d` | 1.69 × 1.1 × 1.71 | static, idle, walk, sprint, jump, fall, crouch, sit, drive, die, pick-up, emote-yes, emote-no, holding-right, holding-left, holding-both, holding-right-shoot, holding-left-shoot, holding-both-shoot, attack-melee-right, attack-melee-left, attack-kick-right, attack-kick-left, interact-right, interact-left, wheelchair-sit, wheelchair-look-left, wheelchair-look-right, wheelchair-move-forward, wheelchair-move-back, wheelchair-move-left, wheelchair-move-right |
| `kenney-personagens/character-female-e` | 1.69 × 1.16 × 1.58 | static, idle, walk, sprint, jump, fall, crouch, sit, drive, die, pick-up, emote-yes, emote-no, holding-right, holding-left, holding-both, holding-right-shoot, holding-left-shoot, holding-both-shoot, attack-melee-right, attack-melee-left, attack-kick-right, attack-kick-left, interact-right, interact-left, wheelchair-sit, wheelchair-look-left, wheelchair-look-right, wheelchair-move-forward, wheelchair-move-back, wheelchair-move-left, wheelchair-move-right |
| `kenney-personagens/character-female-f` | 1.69 × 0.97 × 1.48 | static, idle, walk, sprint, jump, fall, crouch, sit, drive, die, pick-up, emote-yes, emote-no, holding-right, holding-left, holding-both, holding-right-shoot, holding-left-shoot, holding-both-shoot, attack-melee-right, attack-melee-left, attack-kick-right, attack-kick-left, interact-right, interact-left, wheelchair-sit, wheelchair-look-left, wheelchair-look-right, wheelchair-move-forward, wheelchair-move-back, wheelchair-move-left, wheelchair-move-right |
| `kenney-personagens/character-knight` | 1.69 × 1.07 × 1.79 | static, idle, walk, sprint, jump, fall, crouch, sit, drive, die, pick-up, emote-yes, emote-no, holding-right, holding-left, holding-both, holding-right-shoot, holding-left-shoot, holding-both-shoot, attack-melee-right, attack-melee-left, attack-kick-right, attack-kick-left, interact-right, interact-left, wheelchair-sit, wheelchair-look-left, wheelchair-look-right, wheelchair-move-forward, wheelchair-move-back, wheelchair-move-left, wheelchair-move-right |
| `kenney-personagens/character-male-a` | 1.69 × 0.75 × 1.48 | static, idle, walk, sprint, jump, fall, crouch, sit, drive, die, pick-up, emote-yes, emote-no, holding-right, holding-left, holding-both, holding-right-shoot, holding-left-shoot, holding-both-shoot, attack-melee-right, attack-melee-left, attack-kick-right, attack-kick-left, interact-right, interact-left, wheelchair-sit, wheelchair-look-left, wheelchair-look-right, wheelchair-move-forward, wheelchair-move-back, wheelchair-move-left, wheelchair-move-right |
| `kenney-personagens/character-male-b` | 1.69 × 0.86 × 1.45 | static, idle, walk, sprint, jump, fall, crouch, sit, drive, die, pick-up, emote-yes, emote-no, holding-right, holding-left, holding-both, holding-right-shoot, holding-left-shoot, holding-both-shoot, attack-melee-right, attack-melee-left, attack-kick-right, attack-kick-left, interact-right, interact-left, wheelchair-sit, wheelchair-look-left, wheelchair-look-right, wheelchair-move-forward, wheelchair-move-back, wheelchair-move-left, wheelchair-move-right |
| `kenney-personagens/character-male-c` | 1.69 × 1.01 × 1.74 | static, idle, walk, sprint, jump, fall, crouch, sit, drive, die, pick-up, emote-yes, emote-no, holding-right, holding-left, holding-both, holding-right-shoot, holding-left-shoot, holding-both-shoot, attack-melee-right, attack-melee-left, attack-kick-right, attack-kick-left, interact-right, interact-left, wheelchair-sit, wheelchair-look-left, wheelchair-look-right, wheelchair-move-forward, wheelchair-move-back, wheelchair-move-left, wheelchair-move-right |
| `kenney-personagens/character-male-d` | 1.69 × 0.75 × 1.59 | static, idle, walk, sprint, jump, fall, crouch, sit, drive, die, pick-up, emote-yes, emote-no, holding-right, holding-left, holding-both, holding-right-shoot, holding-left-shoot, holding-both-shoot, attack-melee-right, attack-melee-left, attack-kick-right, attack-kick-left, interact-right, interact-left, wheelchair-sit, wheelchair-look-left, wheelchair-look-right, wheelchair-move-forward, wheelchair-move-back, wheelchair-move-left, wheelchair-move-right |
| `kenney-personagens/character-male-e` | 1.69 × 0.75 × 1.49 | static, idle, walk, sprint, jump, fall, crouch, sit, drive, die, pick-up, emote-yes, emote-no, holding-right, holding-left, holding-both, holding-right-shoot, holding-left-shoot, holding-both-shoot, attack-melee-right, attack-melee-left, attack-kick-right, attack-kick-left, interact-right, interact-left, wheelchair-sit, wheelchair-look-left, wheelchair-look-right, wheelchair-move-forward, wheelchair-move-back, wheelchair-move-left, wheelchair-move-right |
| `kenney-personagens/character-male-f` | 1.69 × 0.75 × 1.48 | static, idle, walk, sprint, jump, fall, crouch, sit, drive, die, pick-up, emote-yes, emote-no, holding-right, holding-left, holding-both, holding-right-shoot, holding-left-shoot, holding-both-shoot, attack-melee-right, attack-melee-left, attack-kick-right, attack-kick-left, interact-right, interact-left, wheelchair-sit, wheelchair-look-left, wheelchair-look-right, wheelchair-move-forward, wheelchair-move-back, wheelchair-move-left, wheelchair-move-right |
| `kenney-personagens/character-male-g` | 1.69 × 0.88 × 1.48 | static, idle, walk, sprint, jump, fall, crouch, sit, drive, die, pick-up, emote-yes, emote-no, holding-right, holding-left, holding-both, holding-right-shoot, holding-left-shoot, holding-both-shoot, attack-melee-right, attack-melee-left, attack-kick-right, attack-kick-left, interact-right, interact-left, wheelchair-sit, wheelchair-look-left, wheelchair-look-right, wheelchair-move-forward, wheelchair-move-back, wheelchair-move-left, wheelchair-move-right |
| `kenney-personagens/character-raider` | 1.69 × 1.16 × 1.58 | static, idle, walk, sprint, jump, fall, crouch, sit, drive, die, pick-up, emote-yes, emote-no, holding-right, holding-left, holding-both, holding-right-shoot, holding-left-shoot, holding-both-shoot, attack-melee-right, attack-melee-left, attack-kick-right, attack-kick-left, interact-right, interact-left, wheelchair-sit, wheelchair-look-left, wheelchair-look-right, wheelchair-move-forward, wheelchair-move-back, wheelchair-move-left, wheelchair-move-right |
| `kenney-personagens/character-robot` | 1.69 × 0.71 × 1.86 | static, idle, walk, sprint, jump, fall, crouch, sit, drive, die, pick-up, emote-yes, emote-no, holding-right, holding-left, holding-both, holding-right-shoot, holding-left-shoot, holding-both-shoot, attack-melee-right, attack-melee-left, attack-kick-right, attack-kick-left, interact-right, interact-left, wheelchair-sit, wheelchair-look-left, wheelchair-look-right, wheelchair-move-forward, wheelchair-move-back, wheelchair-move-left, wheelchair-move-right |
| `kenney-personagens/character-soldier` | 1.69 × 1.3 × 1.66 | static, idle, walk, sprint, jump, fall, crouch, sit, drive, die, pick-up, emote-yes, emote-no, holding-right, holding-left, holding-both, holding-right-shoot, holding-left-shoot, holding-both-shoot, attack-melee-right, attack-melee-left, attack-kick-right, attack-kick-left, interact-right, interact-left, wheelchair-sit, wheelchair-look-left, wheelchair-look-right, wheelchair-move-forward, wheelchair-move-back, wheelchair-move-left, wheelchair-move-right |
| `kenney-personagens/character-worker` | 1.69 × 1.02 × 1.81 | static, idle, walk, sprint, jump, fall, crouch, sit, drive, die, pick-up, emote-yes, emote-no, holding-right, holding-left, holding-both, holding-right-shoot, holding-left-shoot, holding-both-shoot, attack-melee-right, attack-melee-left, attack-kick-right, attack-kick-left, interact-right, interact-left, wheelchair-sit, wheelchair-look-left, wheelchair-look-right, wheelchair-move-forward, wheelchair-move-back, wheelchair-move-left, wheelchair-move-right |
| `kenney-personagens/character-zombie` | 1.69 × 0.75 × 1.48 | static, idle, walk, sprint, jump, fall, crouch, sit, drive, die, pick-up, emote-yes, emote-no, holding-right, holding-left, holding-both, holding-right-shoot, holding-left-shoot, holding-both-shoot, attack-melee-right, attack-melee-left, attack-kick-right, attack-kick-left, interact-right, interact-left, wheelchair-sit, wheelchair-look-left, wheelchair-look-right, wheelchair-move-forward, wheelchair-move-back, wheelchair-move-left, wheelchair-move-right |
| `kenney-personagens/item-luggage` | 0.23 × 0.59 × 0.48 | — |
| `kenney-personagens/item-luggage-upright` | 0.41 × 0.5 × 0.71 | — |
| `kenney-personagens/shield-rectangle` | 0.61 × 0.29 × 0.65 | — |
| `kenney-personagens/shield-round` | 0.84 × 0.23 × 0.84 | — |
| `kenney-personagens/weapon-arrow` | 0.26 × 1 × 0.26 | — |
| `kenney-personagens/weapon-bow` | 0.26 × 0.46 × 1.05 | — |
| `kenney-personagens/weapon-shooter` | 0.22 × 0.66 × 0.51 | — |
| `kenney-personagens/weapon-spear` | 0.32 × 0.26 × 1.32 | — |
| `kenney-personagens/weapon-sword` | 0.51 × 0.24 × 0.99 | — |
| `kenney-personagens/wheelchair` | 1.1 × 1.28 × 1.09 | — |
| `kenney-personagens/wheelchair-deluxe` | 1.27 × 1.3 × 1.09 | — |
| `kenney-personagens/wheelchair-power` | 1.06 × 1.12 × 1.26 | — |
| `kenney-personagens/wheelchair-power-deluxe` | 1.06 × 1.12 × 1.38 | — |

### kenney-plataforma — Kenney Platformer Kit (licença CC0, 74 modelos)

| `arquivo` | L × P × A (m) | Animações |
|---|---|---|
| `kenney-plataforma/arrow` | 0.1 × 0.46 × 0.6 | — |
| `kenney-plataforma/arrows` | 0.1 × 0.6 × 0.91 | — |
| `kenney-plataforma/barrel` | 0.44 × 0.44 × 0.4 | — |
| `kenney-plataforma/block` | 1.27 × 1.27 × 1 | — |
| `kenney-plataforma/blockCliff` | 1.27 × 1.27 × 1 | — |
| `kenney-plataforma/blockCliffCorner` | 1.2 × 1.2 × 1 | — |
| `kenney-plataforma/blockCornerLarge` | 1.2 × 1.2 × 1 | — |
| `kenney-plataforma/blockCornerSmall` | 1.27 × 1.27 × 1 | — |
| `kenney-plataforma/blockDirt` | 1 × 1 × 1 | — |
| `kenney-plataforma/blockDirtHalf` | 1 × 1 × 0.5 | — |
| `kenney-plataforma/blockEnd` | 1.27 × 1.2 × 0.5 | — |
| `kenney-plataforma/blockHalf` | 1.27 × 1.27 × 0.5 | — |
| `kenney-plataforma/blockHexagon` | 1.27 × 1.31 × 1 | — |
| `kenney-plataforma/blockHexagonLow` | 1.01 × 1.15 × 0.43 | — |
| `kenney-plataforma/blockLarge` | 2.27 × 2.27 × 1 | — |
| `kenney-plataforma/blockLevel` | 1.27 × 1.27 × 1 | — |
| `kenney-plataforma/blockMoving` | 1 × 1 × 0.25 | — |
| `kenney-plataforma/blockQuarter` | 0.77 × 0.77 × 1 | — |
| `kenney-plataforma/blockSlope` | 1.27 × 1.27 × 1.23 | — |
| `kenney-plataforma/blockSlopeHalf` | 1.27 × 1.27 × 0.73 | — |
| `kenney-plataforma/blockSnow` | 1.23 × 1.23 × 1 | — |
| `kenney-plataforma/blockSnowCliff` | 1.23 × 1.23 × 1 | — |
| `kenney-plataforma/blockSnowCliffCorner` | 1.18 × 1.17 × 1 | — |
| `kenney-plataforma/blockSnowCornerLarge` | 1.18 × 1.18 × 1 | — |
| `kenney-plataforma/blockSnowCornerSmall` | 1.23 × 1.23 × 1 | — |
| `kenney-plataforma/blockSnowEnd` | 1.23 × 1.18 × 0.5 | — |
| `kenney-plataforma/blockSnowHalf` | 1.23 × 1.23 × 0.5 | — |
| `kenney-plataforma/blockSnowHexagon` | 1.23 × 1.31 × 1 | — |
| `kenney-plataforma/blockSnowHexagonLow` | 1 × 1.15 × 0.43 | — |
| `kenney-plataforma/blockSnowLarge` | 2.23 × 2.23 × 1 | — |
| `kenney-plataforma/blockSnowLevel` | 1.23 × 1.23 × 1 | — |
| `kenney-plataforma/blockSnowQuarter` | 0.73 × 0.73 × 1 | — |
| `kenney-plataforma/blockSnowSlope` | 1.23 × 1.23 × 1.2 | — |
| `kenney-plataforma/blockSnowSlopeHalf` | 1.23 × 1.23 × 0.7 | — |
| `kenney-plataforma/bridge` | 1 × 1 × 0.39 | — |
| `kenney-plataforma/bridgeHalf` | 1 × 0.46 × 0.39 | — |
| `kenney-plataforma/bridgeRamp` | 1 × 0.88 × 0.47 | — |
| `kenney-plataforma/button` | 0.58 × 0.5 × 0.14 | — |
| `kenney-plataforma/coinBronze` | 0.1 × 0.35 × 0.4 | — |
| `kenney-plataforma/coinGold` | 0.1 × 0.35 × 0.4 | — |
| `kenney-plataforma/coinSilver` | 0.1 × 0.35 × 0.4 | — |
| `kenney-plataforma/crate` | 0.5 × 0.5 × 0.5 | — |
| `kenney-plataforma/crateStrong` | 0.52 × 0.52 × 0.52 | — |
| `kenney-plataforma/cube` | 0.5 × 0.5 × 0.5 | — |
| `kenney-plataforma/door` | 0.2 × 0.6 × 1 | — |
| `kenney-plataforma/fence` | 0.12 × 1 × 0.4 | — |
| `kenney-plataforma/fenceBroken` | 0.12 × 1.03 × 0.4 | — |
| `kenney-plataforma/fenceCorner` | 0.97 × 0.97 × 0.4 | — |
| `kenney-plataforma/fenceCornerCurved` | 0.97 × 0.97 × 0.4 | — |
| `kenney-plataforma/fenceLow` | 0.1 × 0.9 × 0.2 | — |
| `kenney-plataforma/fenceLowBroken` | 0.1 × 0.9 × 0.2 | — |
| `kenney-plataforma/fenceLowCorner` | 0.9 × 0.9 × 0.2 | — |
| `kenney-plataforma/fenceLowCornerCurved` | 0.9 × 0.9 × 0.2 | — |
| `kenney-plataforma/flag` | 0.08 × 0.39 × 0.9 | — |
| `kenney-plataforma/flowers` | 0.5 × 0.42 × 0.46 | — |
| `kenney-plataforma/heart` | 0.12 × 0.41 × 0.38 | — |
| `kenney-plataforma/hedge` | 0.19 × 1 × 0.2 | — |
| `kenney-plataforma/hedgeCorner` | 1 × 1 × 0.2 | — |
| `kenney-plataforma/jewel` | 0.33 × 0.29 × 0.37 | — |
| `kenney-plataforma/key` | 0.07 × 0.41 × 0.22 | — |
| `kenney-plataforma/ladder` | 0.08 × 0.38 × 1 | — |
| `kenney-plataforma/ladderBroken` | 0.08 × 0.38 × 1 | — |
| `kenney-plataforma/ladderLong` | 0.08 × 0.38 × 2 | — |
| `kenney-plataforma/lever` | 0.28 × 0.58 × 0.63 | — |
| `kenney-plataforma/mushrooms` | 0.52 × 0.52 × 0.29 | — |
| `kenney-plataforma/platform` | 1 × 1 × 0.1 | — |
| `kenney-plataforma/rocks` | 0.65 × 0.66 × 0.4 | — |
| `kenney-plataforma/saw` | 0.3 × 0.79 × 0.79 | — |
| `kenney-plataforma/sign` | 0.1 × 0.48 × 0.6 | — |
| `kenney-plataforma/spikes` | 0.81 × 0.8 × 0.25 | — |
| `kenney-plataforma/spikesHidden` | 0.81 × 0.8 × 0.12 | — |
| `kenney-plataforma/spikesLarge` | 0.58 × 0.58 × 0.27 | — |
| `kenney-plataforma/tree` | 1.13 × 1.13 × 1.94 | — |
| `kenney-plataforma/treeSnow` | 1.13 × 1.13 × 1.94 | — |

### kenney-predio — Kenney Building Kit (licença CC0, 79 modelos)

| `arquivo` | L × P × A (m) | Animações |
|---|---|---|
| `kenney-predio/barricade-doorway-a` | 0.07 × 1.26 × 1.46 | — |
| `kenney-predio/barricade-doorway-b` | 0.07 × 1.26 × 1.58 | — |
| `kenney-predio/barricade-doorway-c` | 0.1 × 1.26 × 1.75 | — |
| `kenney-predio/barricade-window-a` | 0.07 × 1.26 × 0.96 | — |
| `kenney-predio/barricade-window-b` | 0.07 × 1.26 × 1.08 | — |
| `kenney-predio/barricade-window-c` | 0.1 × 1.26 × 1.36 | — |
| `kenney-predio/border` | 0.2 × 2 × 0.3 | — |
| `kenney-predio/border-corner` | 2.2 × 2.2 × 0.3 | — |
| `kenney-predio/border-corner-diagonal` | 2.2 × 2.2 × 0.3 | — |
| `kenney-predio/border-corner-round` | 2.2 × 2.2 × 0.3 | — |
| `kenney-predio/border-corner-small` | 1.2 × 1.2 × 0.3 | — |
| `kenney-predio/border-high` | 0.2 × 2 × 0.5 | — |
| `kenney-predio/border-high-corner` | 2.2 × 2.2 × 0.5 | — |
| `kenney-predio/border-high-corner-diagonal` | 2.2 × 2.2 × 0.5 | — |
| `kenney-predio/border-high-corner-round` | 2.2 × 2.2 × 0.5 | — |
| `kenney-predio/border-high-corner-small` | 1.2 × 1.2 × 0.5 | — |
| `kenney-predio/column` | 0.5 × 0.5 × 2.4 | — |
| `kenney-predio/column-thin` | 0.4 × 0.4 × 2.4 | — |
| `kenney-predio/column-wide` | 0.7 × 0.7 × 2.4 | — |
| `kenney-predio/detail-pipe` | 0.43 × 0.43 × 0.43 | — |
| `kenney-predio/door-rotate-round-a` | 0.25 × 0.93 × 2.1 | open, close, open-and-close |
| `kenney-predio/door-rotate-round-b` | 0.25 × 0.93 × 2.1 | open, close, open-and-close |
| `kenney-predio/door-rotate-round-c` | 0.25 × 0.93 × 2.1 | open, close, open-and-close |
| `kenney-predio/door-rotate-round-d` | 0.25 × 0.93 × 2.1 | open, close, open-and-close |
| `kenney-predio/door-rotate-square-a` | 0.25 × 0.93 × 2.1 | open, close, open-and-close |
| `kenney-predio/door-rotate-square-b` | 0.25 × 0.93 × 2.1 | open, close, open-and-close |
| `kenney-predio/door-rotate-square-c` | 0.25 × 0.93 × 2.1 | open, close, open-and-close |
| `kenney-predio/door-rotate-square-d` | 0.25 × 0.93 × 2.1 | open, close, open-and-close |
| `kenney-predio/floor` | 2 × 2 × 0.1 | — |
| `kenney-predio/floor-corner-diagonal` | 2 × 2 × 0.1 | — |
| `kenney-predio/floor-corner-round` | 2 × 2 × 0.1 | — |
| `kenney-predio/floor-half` | 1 × 2 × 0.1 | — |
| `kenney-predio/floor-quarter` | 1 × 1 × 0.1 | — |
| `kenney-predio/gutter-vertical` | 0.31 × 0.31 × 2 | — |
| `kenney-predio/gutter-vertical-bottom` | 0.2 × 0.3 × 0.3 | — |
| `kenney-predio/gutter-vertical-short` | 0.31 × 0.31 × 1 | — |
| `kenney-predio/gutter-vertical-top` | 0.2 × 0.3 × 0.3 | — |
| `kenney-predio/gutter-vertical-wall` | 0.31 × 0.31 × 2.4 | — |
| `kenney-predio/plating` | 0.1 × 1 × 1 | — |
| `kenney-predio/plating-detailed` | 0.13 × 1 × 1 | — |
| `kenney-predio/plating-detailed-wide` | 0.13 × 2 × 1 | — |
| `kenney-predio/plating-wide` | 0.1 × 2 × 1 | — |
| `kenney-predio/roof-flat-center` | 2 × 2 × 0.1 | — |
| `kenney-predio/roof-flat-corner` | 2.2 × 2.2 × 0.4 | — |
| `kenney-predio/roof-flat-corner-inner` | 2.2 × 2.2 × 0.5 | — |
| `kenney-predio/roof-flat-patch` | 1.1 × 1.1 × 0.05 | — |
| `kenney-predio/roof-flat-patch-large` | 1.6 × 1.6 × 0.05 | — |
| `kenney-predio/roof-flat-side` | 2.2 × 2 × 0.4 | — |
| `kenney-predio/roof-flat-square` | 2.39 × 2.39 × 0.4 | — |
| `kenney-predio/stairs-center` | 1.3 × 4 × 2.5 | — |
| `kenney-predio/stairs-center-short` | 1.3 × 2 × 1.3 | — |
| `kenney-predio/stairs-closed` | 1.3 × 4 × 2.5 | — |
| `kenney-predio/stairs-closed-short` | 1.3 × 2 × 1.3 | — |
| `kenney-predio/stairs-open` | 1.3 × 4 × 2.5 | — |
| `kenney-predio/stairs-open-short` | 1.3 × 2 × 1.3 | — |
| `kenney-predio/stairs-sides` | 1.5 × 4 × 2.55 | — |
| `kenney-predio/stairs-sides-short` | 1.5 × 2 × 1.35 | — |
| `kenney-predio/wall` | 0.1 × 2 × 2.4 | — |
| `kenney-predio/wall-corner` | 2 × 2 × 2.4 | — |
| `kenney-predio/wall-corner-column` | 2.08 × 2.08 × 2.4 | — |
| `kenney-predio/wall-corner-column-bottom` | 2.13 × 2.13 × 2.4 | — |
| `kenney-predio/wall-corner-column-small` | 1.07 × 1.08 × 2.4 | — |
| `kenney-predio/wall-corner-column-small-bottom` | 1.13 × 1.13 × 2.4 | — |
| `kenney-predio/wall-corner-diagonal` | 2 × 2 × 2.4 | — |
| `kenney-predio/wall-corner-round` | 2 × 2 × 2.4 | — |
| `kenney-predio/wall-doorway-round` | 0.2 × 2 × 2.4 | — |
| `kenney-predio/wall-doorway-square` | 0.2 × 2 × 2.4 | — |
| `kenney-predio/wall-doorway-wide-round` | 0.2 × 4 × 2.4 | — |
| `kenney-predio/wall-doorway-wide-square` | 0.2 × 4 × 2.4 | — |
| `kenney-predio/wall-half` | 0.1 × 1 × 2.4 | — |
| `kenney-predio/wall-low` | 0.1 × 2 × 1.2 | — |
| `kenney-predio/wall-window-round` | 0.2 × 2 × 2.4 | — |
| `kenney-predio/wall-window-round-detailed` | 0.2 × 2 × 2.4 | — |
| `kenney-predio/wall-window-square` | 0.2 × 2 × 2.4 | — |
| `kenney-predio/wall-window-square-detailed` | 0.2 × 2 × 2.4 | — |
| `kenney-predio/wall-window-wide-round` | 0.2 × 4 × 2.4 | — |
| `kenney-predio/wall-window-wide-round-detailed` | 0.2 × 4 × 2.4 | — |
| `kenney-predio/wall-window-wide-square` | 0.2 × 4 × 2.4 | — |
| `kenney-predio/wall-window-wide-square-detailed` | 0.2 × 4 × 2.4 | — |

### kenney-trens — Kenney Train Kit (licença CC0, 103 modelos)

| `arquivo` | L × P × A (m) | Animações |
|---|---|---|
| `kenney-trens/railroad-corner-large` | 10.77 × 10.77 × 0.24 | — |
| `kenney-trens/railroad-corner-large-ramp` | 10.77 × 10.77 × 2.64 | — |
| `kenney-trens/railroad-corner-small` | 5.98 × 5.98 × 0.24 | — |
| `kenney-trens/railroad-corner-small-ramp` | 5.98 × 5.97 × 2.67 | — |
| `kenney-trens/railroad-curve` | 7.16 × 9.6 × 0.24 | — |
| `kenney-trens/railroad-damaged-corner-large` | 10.77 × 10.75 × 0.24 | — |
| `kenney-trens/railroad-damaged-corner-large-ramp` | 10.75 × 10.78 × 2.65 | — |
| `kenney-trens/railroad-damaged-corner-small` | 5.98 × 6.01 × 0.24 | — |
| `kenney-trens/railroad-damaged-corner-small-ramp` | 5.98 × 5.98 × 2.66 | — |
| `kenney-trens/railroad-damaged-curve` | 7.13 × 9.6 × 0.24 | — |
| `kenney-trens/railroad-damaged-straight` | 2.47 × 9.6 × 0.24 | — |
| `kenney-trens/railroad-damaged-straight-bend` | 2.47 × 4.82 × 4.82 | — |
| `kenney-trens/railroad-damaged-straight-bend-large` | 2.46 × 9.6 × 9.6 | — |
| `kenney-trens/railroad-damaged-straight-bump-down` | 2.47 × 9.6 × 1.45 | — |
| `kenney-trens/railroad-damaged-straight-bump-up` | 2.46 × 9.6 × 1.44 | — |
| `kenney-trens/railroad-damaged-straight-hill-beginning` | 2.46 × 9.6 × 2.57 | — |
| `kenney-trens/railroad-damaged-straight-hill-complete` | 2.46 × 9.6 × 2.64 | — |
| `kenney-trens/railroad-damaged-straight-hill-complete-half` | 2.46 × 9.6 × 1.44 | — |
| `kenney-trens/railroad-damaged-straight-hill-end` | 2.47 × 9.77 × 2.64 | — |
| `kenney-trens/railroad-damaged-straight-skew-left` | 2.46 × 9.6 × 1.74 | — |
| `kenney-trens/railroad-damaged-straight-skew-left-side` | 2.45 × 9.6 × 2.4 | — |
| `kenney-trens/railroad-damaged-straight-skew-right` | 2.47 × 9.6 × 1.74 | — |
| `kenney-trens/railroad-damaged-straight-skew-right-side` | 2.43 × 9.6 × 2.44 | — |
| `kenney-trens/railroad-rail-corner-large` | 10.44 × 10.44 × 0.24 | — |
| `kenney-trens/railroad-rail-corner-large-ramp` | 10.44 × 10.44 × 2.64 | — |
| `kenney-trens/railroad-rail-corner-small` | 5.64 × 5.64 × 0.24 | — |
| `kenney-trens/railroad-rail-corner-small-ramp` | 5.64 × 5.64 × 2.64 | — |
| `kenney-trens/railroad-rail-curve` | 6.48 × 9.6 × 0.24 | — |
| `kenney-trens/railroad-rail-straight` | 1.68 × 9.6 × 0.24 | — |
| `kenney-trens/railroad-rail-straight-bend` | 1.68 × 4.8 × 4.8 | — |
| `kenney-trens/railroad-rail-straight-bend-large` | 1.68 × 9.6 × 9.6 | — |
| `kenney-trens/railroad-rail-straight-bump-down` | 1.68 × 9.6 × 1.44 | — |
| `kenney-trens/railroad-rail-straight-bump-up` | 1.68 × 9.6 × 1.44 | — |
| `kenney-trens/railroad-rail-straight-hill-beginning` | 1.68 × 9.6 × 2.57 | — |
| `kenney-trens/railroad-rail-straight-hill-complete` | 1.68 × 9.6 × 2.64 | — |
| `kenney-trens/railroad-rail-straight-hill-complete-half` | 1.68 × 9.6 × 1.44 | — |
| `kenney-trens/railroad-rail-straight-hill-end` | 1.68 × 9.77 × 2.64 | — |
| `kenney-trens/railroad-rail-straight-skew-left` | 1.71 × 9.6 × 1.36 | — |
| `kenney-trens/railroad-rail-straight-skew-left-side` | 1.71 × 9.6 × 1.71 | — |
| `kenney-trens/railroad-rail-straight-skew-right` | 1.71 × 9.6 × 1.36 | — |
| `kenney-trens/railroad-rail-straight-skew-right-side` | 1.71 × 9.6 × 1.71 | — |
| `kenney-trens/railroad-straight` | 2.4 × 9.6 × 0.24 | — |
| `kenney-trens/railroad-straight-bend` | 2.4 × 4.8 × 4.8 | — |
| `kenney-trens/railroad-straight-bend-large` | 2.4 × 9.6 × 9.6 | — |
| `kenney-trens/railroad-straight-bump-down` | 2.4 × 9.6 × 1.44 | — |
| `kenney-trens/railroad-straight-bump-up` | 2.4 × 9.6 × 1.44 | — |
| `kenney-trens/railroad-straight-hill-beginning` | 2.4 × 9.6 × 2.57 | — |
| `kenney-trens/railroad-straight-hill-complete` | 2.4 × 9.6 × 2.64 | — |
| `kenney-trens/railroad-straight-hill-complete-half` | 2.4 × 9.6 × 1.44 | — |
| `kenney-trens/railroad-straight-hill-end` | 2.4 × 9.77 × 2.64 | — |
| `kenney-trens/railroad-straight-skew-left` | 2.4 × 9.6 × 1.71 | — |
| `kenney-trens/railroad-straight-skew-left-side` | 2.39 × 9.6 × 2.39 | — |
| `kenney-trens/railroad-straight-skew-right` | 2.4 × 9.6 × 1.71 | — |
| `kenney-trens/railroad-straight-skew-right-side` | 2.39 × 9.6 × 2.39 | — |
| `kenney-trens/spline-segment` | 2.4 × 0.6 × 0.18 | — |
| `kenney-trens/spline-track` | 1.68 × 2.4 × 0.24 | — |
| `kenney-trens/spline-track-damaged` | 1.68 × 2.4 × 0.24 | — |
| `kenney-trens/track` | 2.4 × 2.4 × 0.36 | — |
| `kenney-trens/track-detailed` | 2.4 × 2.4 × 0.36 | — |
| `kenney-trens/track-single` | 2.4 × 2.4 × 0.36 | — |
| `kenney-trens/track-single-detailed` | 2.4 × 2.4 × 0.36 | — |
| `kenney-trens/train-carriage-box` | 2.88 × 6.48 × 3.11 | — |
| `kenney-trens/train-carriage-coal` | 2.88 × 6.48 × 3.95 | — |
| `kenney-trens/train-carriage-container-blue` | 2.4 × 6.48 × 3.26 | — |
| `kenney-trens/train-carriage-container-green` | 2.4 × 6.48 × 3.26 | — |
| `kenney-trens/train-carriage-container-red` | 2.4 × 6.48 × 3.26 | — |
| `kenney-trens/train-carriage-dirt` | 2.88 × 6.48 × 3.95 | — |
| `kenney-trens/train-carriage-flatbed` | 2.64 × 6.48 × 2.78 | — |
| `kenney-trens/train-carriage-flatbed-wood` | 2.64 × 6.48 × 2.78 | — |
| `kenney-trens/train-carriage-lumber` | 2.64 × 6.48 × 2.78 | — |
| `kenney-trens/train-carriage-tank` | 3.33 × 6.48 × 4.21 | — |
| `kenney-trens/train-carriage-tank-large` | 3.33 × 6.48 × 4.21 | — |
| `kenney-trens/train-carriage-wood` | 2.88 × 6.48 × 3.78 | — |
| `kenney-trens/train-connector` | 2.16 × 0.48 × 2.16 | — |
| `kenney-trens/train-diesel-a` | 2.88 × 5.76 × 3.83 | — |
| `kenney-trens/train-diesel-b` | 2.4 × 5.76 × 3.56 | — |
| `kenney-trens/train-diesel-box-a` | 3.24 × 6.3 × 4.02 | — |
| `kenney-trens/train-diesel-box-b` | 3.12 × 6.24 × 3.96 | — |
| `kenney-trens/train-diesel-box-c` | 3.24 × 6.24 × 3.96 | — |
| `kenney-trens/train-diesel-c` | 2.4 × 5.76 × 3.5 | — |
| `kenney-trens/train-electric-bullet-a` | 3.17 × 6.72 × 3.93 | — |
| `kenney-trens/train-electric-bullet-b` | 3.12 × 6.24 × 3.93 | — |
| `kenney-trens/train-electric-bullet-c` | 3.12 × 6.24 × 3.93 | — |
| `kenney-trens/train-electric-city-a` | 2.64 × 5.76 × 4.04 | — |
| `kenney-trens/train-electric-city-b` | 3.12 × 6.48 × 5.33 | — |
| `kenney-trens/train-electric-city-c` | 2.64 × 6.48 × 4.04 | — |
| `kenney-trens/train-electric-double-a` | 3.08 × 6 × 4.62 | — |
| `kenney-trens/train-electric-double-b` | 3.08 × 6.33 × 4.62 | — |
| `kenney-trens/train-electric-double-c` | 3.08 × 6.33 × 4.62 | — |
| `kenney-trens/train-electric-square-a` | 2.71 × 6.24 × 5.57 | — |
| `kenney-trens/train-electric-square-b` | 3.12 × 6.24 × 4.28 | — |
| `kenney-trens/train-electric-square-c` | 2.64 × 6.24 × 4.28 | — |
| `kenney-trens/train-electric-subway-a` | 3.24 × 6.24 × 3.77 | — |
| `kenney-trens/train-electric-subway-b` | 2.64 × 6.24 × 3.77 | — |
| `kenney-trens/train-electric-subway-c` | 3.24 × 6.24 × 3.77 | — |
| `kenney-trens/train-locomotive-a` | 3.43 × 6.24 × 3.98 | — |
| `kenney-trens/train-locomotive-b` | 3.16 × 6.24 × 3.98 | — |
| `kenney-trens/train-locomotive-c` | 3.43 × 6.72 × 3.98 | — |
| `kenney-trens/train-locomotive-passenger-a` | 2.86 × 6.24 × 3.96 | — |
| `kenney-trens/train-locomotive-passenger-b` | 2.99 × 6.24 × 3.96 | — |
| `kenney-trens/train-tram-classic` | 3 × 6.27 × 6.05 | — |
| `kenney-trens/train-tram-modern` | 2.71 × 6.45 × 5.52 | — |
| `kenney-trens/train-tram-round` | 3.01 × 6.24 × 5.99 | — |

### nasa — NASA 3D Resources (licença NASA (sem copyright; cite a NASA, sem sugerir endosso), 4 modelos) — crédito obrigatório na postagem: Modelos 3D: NASA 3D Resources (github.com/nasa/NASA-3D-Resources)

| `arquivo` | L × P × A (m) | Animações |
|---|---|---|
| `nasa/ace` | 10.14 × 14.8 × 3.06 | — |
| `nasa/hubble` | 5.22 × 5.71 × 5.99 | — |
| `nasa/landsat-8` | 1.74 × 4.29 × 3.51 | — |
| `nasa/terra` | 5.45 × 10.42 × 4.11 | — |

### quaternius-animacoes — Quaternius Universal Animation Library (Standard) (licença CC0, 1 modelos)

| `arquivo` | L × P × A (m) | Animações |
|---|---|---|
| `quaternius-animacoes/AnimationLibrary_Godot_Standard` | 1.94 × 0.37 × 1.83 | A_TPose, Crouch_Fwd_Loop, Crouch_Idle_Loop, Dance_Loop, Death01, Driving_Loop, Fixing_Kneeling, Hit_Chest, Hit_Head, Idle_Loop, Idle_Talking_Loop, Idle_Torch_Loop, Interact, Jog_Fwd_Loop, Jump_Land, Jump_Loop, Jump_Start, PickUp_Table, Pistol_Aim_Down, Pistol_Aim_Neutral, Pistol_Aim_Up, Pistol_Idle_Loop, Pistol_Reload, Pistol_Shoot, Punch_Cross, Punch_Enter, Punch_Jab, Push_Loop, Roll, Roll_RM, Sitting_Enter, Sitting_Exit, Sitting_Idle_Loop, Sitting_Talking_Loop, Spell_Simple_Enter, Spell_Simple_Exit, Spell_Simple_Idle_Loop, Spell_Simple_Shoot, Sprint_Loop, Swim_Fwd_Loop, Swim_Idle_Loop, Sword_Attack, Sword_Attack_RM, Sword_Idle, Walk_Formal_Loop, Walk_Loop |

### quaternius-animacoes-2 — Quaternius Universal Animation Library 2 (Standard) (licença CC0, 2 modelos)

| `arquivo` | L × P × A (m) | Animações |
|---|---|---|
| `quaternius-animacoes-2/Mannequin_F` | 1.76 × 0.31 × 1.81 | — |
| `quaternius-animacoes-2/UAL2_Standard` | 1.94 × 0.37 × 1.83 | A_TPose, Chest_Open, ClimbUp_1m_RM, Consume, Farm_Harvest, Farm_PlantSeed, Farm_Watering, Hit_Knockback, Hit_Knockback_RM, Idle_FoldArms_Loop, Idle_Lantern_Loop, Idle_No_Loop, Idle_Rail_Call, Idle_Rail_Loop, Idle_Shield_Break, Idle_Shield_Loop, Idle_TalkingPhone_Loop, LayToIdle, Melee_Hook, Melee_Hook_Rec, NinjaJump_Idle_Loop, NinjaJump_Land, NinjaJump_Start, OverhandThrow, Shield_Dash_RM, Shield_OneShot, Slide_Exit, Slide_Loop, Slide_Start, Sword_Block, Sword_Dash_RM, Sword_Regular_A, Sword_Regular_A_Rec, Sword_Regular_B, Sword_Regular_B_Rec, Sword_Regular_C, Sword_Regular_Combo, TreeChopping_Loop, Walk_Carry_Loop, Yes, Zombie_Idle_Loop, Zombie_Scratch, Zombie_Walk_Fwd_Loop |
