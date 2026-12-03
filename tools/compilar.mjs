// Vídeo longo (horizontal, 1920×1080) juntando Shorts já renderizados: abertura narrada, uma cartela de capítulo antes de
// cada Short e um encerramento. Serve para o canal somar horas assistidas (as dos Shorts não contam para a monetização).
//
//   node tools/compilar.mjs novo "Título" projeto1 projeto2 ...   → cria projects/longo-<nome>/compilacao.json para preencher
//   node tools/compilar.mjs projects/longo-<nome> --texto         → escreve narracao.txt (as falas, uma por linha)
//   node tools/voz.mjs gerar projects/longo-<nome> --velocidade 1.1   (a voz das falas, como num Short)
//   node tools/compilar.mjs projects/longo-<nome>                 → render/video.mp4, render/capa.png (1280×720),
//                                                                   capitulos.txt e postagem.md (com capítulos e fontes)
//   opções: --sem-voz (cartelas sem narração), --pular-faltando (deixa de fora os Shorts ainda não renderizados)
//
// Cada Short entra inteiro e com o som dele, no centro da tela, sobre um fundo desfocado do próprio vídeo; dos lados vão o
// capítulo e o nome do canal. Usa só o ffmpeg (não abre o navegador), então leva poucos minutos.

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { lerBiblioteca, resolverTrilha, medirAudio } from './som/mixar.mjs';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const flag = (n) => args.includes(`--${n}`);
const W = 1920, H = 1080, FPS = 30;
const FG = 608;                                   // largura do Short no centro (1080 × 1080/1920, arredondada para par)
const LADO = (W - FG) / 2;                        // 656 px de cada lado, para o capítulo e o nome do canal
const AMARELO = '0xffd23f';

const sair = (msg) => { console.error(msg); process.exit(1); };
const lerJson = (arq) => { try { return JSON.parse(fs.readFileSync(arq, 'utf8')); } catch { return null; } };
const nomeDe = (p) => p.replace(/\\/g, '/').replace(/^projects\//, '').replace(/\/$/, '');
const slug = (t) => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
function nomeCanal() {
  const c = lerJson(path.join(raiz, 'config', 'canal.json')) || {};
  return c.nomeCanal || c.nome || c.canal || '';
}
if (spawnSync('ffmpeg', ['-version']).status !== 0) sair('O ffmpeg não está instalado (ou não está no PATH). Instale-o e tente de novo.');

// ---------- novo: cria a pasta com o compilacao.json para preencher ----------
if (args[0] === 'novo') {
  const titulo = args[1];
  const projs = args.slice(2).filter((a) => !a.startsWith('--')).map(nomeDe);
  if (!titulo || !projs.length) sair('Uso: node tools/compilar.mjs novo "Título do vídeo longo" projeto1 projeto2 ...');
  const pasta = path.join(raiz, 'projects', `longo-${slug(titulo)}`.slice(0, 60).replace(/-$/, ''));
  if (fs.existsSync(pasta)) sair(`Já existe: ${path.relative(raiz, pasta)}`);
  const capitulos = projs.map((p) => {
    if (!fs.existsSync(path.join(raiz, 'projects', p))) sair(`Não achei o projeto projects/${p}.`);
    const sb = lerJson(path.join(raiz, 'projects', p, 'storyboard.json'));
    return { projeto: p, titulo: sb?.titulo || p, fala: '' };
  });
  const comp = {
    titulo, canal: nomeCanal(), trilha: 'tecnologia', descricao: '', hashtags: '',
    abertura: { titulo: titulo.toUpperCase(), subtitulo: '', fala: '' },
    capitulos,
    encerramento: { titulo: 'COMENTA AÍ', subtitulo: 'e se inscreve no canal', fala: '' },
    capa: { projeto: projs[0], texto: titulo.toUpperCase(), subtexto: '' },
  };
  fs.mkdirSync(pasta, { recursive: true });
  fs.writeFileSync(path.join(pasta, 'compilacao.json'), JSON.stringify(comp, null, 2) + '\n');
  console.log(`Criado ${path.relative(raiz, pasta)}/compilacao.json com ${capitulos.length} capítulos.`);
  console.log('Preencha as falas (abertura, uma por capítulo e encerramento), depois rode com --texto e gere a voz.');
  process.exit(0);
}

// ---------- o vídeo longo ----------
const projArg = args.find((a) => !a.startsWith('--'));
if (!projArg) sair('Uso: node tools/compilar.mjs projects/longo-<nome> [--texto | --sem-voz | --pular-faltando]  ou  novo "Título" proj1 proj2 ...');
const pasta = path.resolve(raiz, projArg);
const comp = lerJson(path.join(pasta, 'compilacao.json'));
if (!comp || !Array.isArray(comp.capitulos) || !comp.capitulos.length) sair(`Não achei ${path.relative(raiz, path.join(pasta, 'compilacao.json'))} (ou ele não tem capítulos).`);
const canal = comp.canal || nomeCanal();
const pontua = (t) => (/[.!?…]$/.test(t.trim()) ? t.trim() : `${t.trim()}.`);

// as falas na ordem do vídeo: abertura, uma antes de cada capítulo e encerramento
const blocos = [{ papel: 'abertura', ...comp.abertura }];
comp.capitulos.forEach((c, i) => blocos.push({ papel: 'capitulo', num: i + 1, ...c }));
blocos.push({ papel: 'encerramento', ...comp.encerramento });
const falas = blocos.filter((b) => b.fala && b.fala.trim());

if (flag('texto')) {
  if (!falas.length) sair('O compilacao.json ainda não tem falas: preencha "fala" na abertura, nos capítulos e no encerramento.');
  const txt = falas.map((b) => pontua(b.fala)).join('\n') + '\n';
  const arqTxt = path.join(pasta, 'narracao.txt');
  // só reescreve se as falas mudaram: assim a data do arquivo diz se a voz precisa ser gerada de novo
  if (!fs.existsSync(arqTxt) || fs.readFileSync(arqTxt, 'utf8') !== txt) fs.writeFileSync(arqTxt, txt);
  console.log(`narracao.txt com ${falas.length} falas (${txt.replace(/\n/g, ' ').trim().length} caracteres). Agora: node tools/voz.mjs gerar ${path.relative(raiz, pasta).replace(/\\/g, '/')} --velocidade 1.1`);
  process.exit(0);
}

// Shorts renderizados
const videoDe = (p) => ['video-com-som.mp4', 'video-final.mp4', 'video.mp4'].map((n) => path.join(raiz, 'projects', p, 'render', n)).find((a) => fs.existsSync(a));
const faltando = comp.capitulos.filter((c) => !videoDe(c.projeto)).map((c) => c.projeto);
if (faltando.length && !flag('pular-faltando')) {
  sair(`Ainda não estão renderizados: ${faltando.join(', ')}.\nRenderize esses Shorts antes (node tools/render.mjs projects/<nome>) ou rode com --pular-faltando para deixá-los de fora.`);
}
const caps = comp.capitulos.filter((c) => videoDe(c.projeto));
if (!caps.length) sair('Nenhum dos Shorts da compilação está renderizado.');

function sonda(arq, o) {
  const r = spawnSync('ffprobe', ['-v', 'error', ...o, '-of', 'default=nw=1:nk=1', arq], { encoding: 'utf8' });
  return (r.stdout || '').trim();
}
const duracaoDe = (arq) => Number(sonda(arq, ['-show_entries', 'format=duration'])) || 0;
const temAudio = (arq) => sonda(arq, ['-select_streams', 'a', '-show_entries', 'stream=index']) !== '';

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'kit-longo-'));
fs.copyFileSync(path.join(raiz, 'engine', 'fonts', 'Montserrat-ExtraBold.ttf'), path.join(tmp, 'fonte.ttf'));
function ff(argv, oque) {
  const r = spawnSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...argv], { encoding: 'utf8', cwd: tmp, maxBuffer: 1 << 26 });
  if (r.status !== 0) throw new Error(`ffmpeg falhou ao ${oque}:\n${(r.stderr || '').split('\n').slice(-8).join('\n')}`);
}

// textos desenhados pelo ffmpeg (arquivo de texto: acentos e sinais sem problema de escape)
let nTxt = 0;
function texto(t, { tam, cor = 'white', x, y, borda = 4 }) {
  const arq = `t${++nTxt}.txt`;
  fs.writeFileSync(path.join(tmp, arq), t);
  return `drawtext=fontfile=fonte.ttf:textfile=${arq}:expansion=none:fontsize=${tam}:fontcolor=${cor}:borderw=${borda}:bordercolor=black@0.55:x=${x}:y=${y}`;
}
function quebra(t, max) {
  const ps = String(t || '').split(/\s+/).filter(Boolean);
  const txt = ps.join(' ');
  if (txt.length <= max) return txt ? [txt] : [];
  if (Math.ceil(txt.length / max) === 2) {
    // duas linhas equilibradas ("O micro-ondas / e o Wi-Fi", e não "O micro-ondas e o / Wi-Fi")
    let melhor = null;
    for (let i = 1; i < ps.length; i++) {
      const a = ps.slice(0, i).join(' '), b = ps.slice(i).join(' ');
      const pior = Math.max(a.length, b.length);
      if (!melhor || pior < melhor.pior) melhor = { pior, linhas: [a, b] };
    }
    if (melhor && melhor.pior <= max) return melhor.linhas;
  }
  const linhas = [];
  for (const p of ps) {
    const ult = linhas[linhas.length - 1];
    if (ult && (ult + ' ' + p).length <= max) linhas[linhas.length - 1] = ult + ' ' + p; else linhas.push(p);
  }
  return linhas;
}
// várias linhas centradas na faixa [x0, x0+larg], a partir de y0
function linhasCentradas(t, max, { tam, cor, x0 = 0, larg = W, y0, passo }) {
  return quebra(t, max).map((l, i) => texto(l, { tam, cor, x: `${x0}+(${larg}-text_w)/2`, y: Math.round(y0 + i * passo) }));
}

// ---------- voz: corta a narração em uma parte por fala (pelas palavras de cada fala em palavras.json) ----------
function partesDaVoz() {
  if (flag('sem-voz') || !falas.length) return null;
  const voz = lerJson(path.join(pasta, 'voz.json'));
  const pal = lerJson(path.join(pasta, 'palavras.json'));
  const audio = voz && path.join(pasta, voz.audio || 'narracao.mp3');
  if (!voz || !Array.isArray(pal) || !pal.length || !fs.existsSync(audio)) {
    console.warn('Aviso: sem a voz das falas (rode --texto e node tools/voz.mjs gerar ...). As cartelas saem sem narração.');
    return null;
  }
  const norm = (w) => String(w).toLowerCase().normalize('NFC').replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '');
  const ws = pal.map((p) => norm(p.palavra));
  const total = duracaoDe(audio) || pal[pal.length - 1].fim + 0.3;
  const idx = [];
  let pos = 0, conta = 0;
  falas.forEach((b, k) => {
    const alvo = b.fala.split(/\s+/).map(norm).filter(Boolean);
    let j = k === 0 ? 0 : -1;
    for (let i = pos + 1; k > 0 && i <= ws.length - Math.min(3, alvo.length); i++) {
      if (alvo.slice(0, 3).every((a, m) => ws[i + m] === a)) { j = i; break; }
    }
    if (j < 0) j = Math.min(ws.length - 1, Math.max(pos + 1, conta));   // não achou: conta as palavras das falas anteriores
    idx.push(j); pos = j; conta += alvo.length;
  });
  const medida = medirAudio(audio).lufs;
  const ganho = Number.isFinite(medida) && medida > -50 ? Math.max(-20, Math.min(20, -14 - medida)) : 0;
  const partes = new Map();
  idx.forEach((j, k) => {
    const de = k === 0 ? 0 : (pal[j - 1].fim + pal[j].inicio) / 2;
    const ate = k + 1 < idx.length ? (pal[idx[k + 1] - 1].fim + pal[idx[k + 1]].inicio) / 2 : total;
    partes.set(falas[k], { audio, de: Math.max(0, de - 0.02), ate, ganho });
  });
  return partes;
}
const partes = partesDaVoz();

// trilha baixinha por baixo das cartelas (a mesma dos Shorts), se estiver instalada
const bib = lerBiblioteca(raiz);
const trilha = comp.trilha ? resolverTrilha(bib, comp.trilha) : null;
let offTrilha = 0;

const VCOD = ['-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p', '-r', String(FPS), '-video_track_timescale', '15360'];
const ACOD = ['-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-ac', '2'];
const segs = [];

function quadro(p, t, saida) {
  const v = videoDe(p);
  ff(['-ss', String(Math.min(t, Math.max(0, duracaoDe(v) - 0.1))), '-i', v, '-frames:v', '1', saida], `tirar um quadro de ${p}`);
  return saida;
}

function cartela(b, n) {
  const parte = partes && partes.get(b);
  const vozDur = parte ? parte.ate - parte.de : 0;
  const minimo = b.papel === 'capitulo' ? 2.4 : 3.2;
  const dur = Math.max(minimo, vozDur + 0.55);
  const proj = b.papel === 'capitulo' ? b.projeto : (b.fundo || (b.papel === 'abertura' ? caps[0] : caps[caps.length - 1]).projeto);
  const fundo = quadro(videoDe(proj) ? proj : caps[0].projeto, 1.0, `fundo${n}.png`);
  const frames = Math.round(dur * FPS);
  let txt = [];
  if (b.papel === 'capitulo') {
    const ls = quebra(b.titulo, 20);
    const y0 = H / 2 - 70 - (ls.length - 1) * 56;            // o bloco do título fica centrado; o "2 de 6" vai logo acima
    txt.push(texto(`${b.num} de ${comp.capitulos.length}`, { tam: 48, cor: AMARELO, x: '(w-text_w)/2', y: y0 - 84 }));
    txt = txt.concat(linhasCentradas(b.titulo, 20, { tam: 96, cor: 'white', y0, passo: 112 }));
  } else {
    const ls = quebra(b.titulo, 18);
    txt = txt.concat(linhasCentradas(b.titulo, 18, { tam: 104, cor: AMARELO, y0: H / 2 - 120 - (ls.length - 1) * 58, passo: 122 }));
    if (b.subtitulo) txt.push(texto(b.subtitulo, { tam: 54, cor: 'white', x: '(w-text_w)/2', y: H / 2 + 40 + (ls.length - 1) * 64 }));
  }
  if (canal) txt.push(texto(canal, { tam: 34, cor: 'white@0.85', x: '(w-text_w)/2', y: H - 96, borda: 3 }));
  const vf = `[0:v]scale=${W}:${H}:force_original_aspect_ratio=increase,crop=${W}:${H},boxblur=26:2,eq=brightness=-0.2:saturation=1.1,`
    + `zoompan=z='1+0.05*on/${frames}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=${W}x${H}:fps=${FPS},${txt.join(',')},format=yuv420p[v]`;
  const ins = ['-loop', '1', '-framerate', String(FPS), '-t', dur.toFixed(3), '-i', fundo];
  let af;
  if (parte) {
    ins.push('-ss', parte.de.toFixed(3), '-to', parte.ate.toFixed(3), '-i', parte.audio);
    af = `[1:a]aresample=48000,aformat=channel_layouts=stereo,volume=${parte.ganho.toFixed(1)}dB,alimiter=limit=0.95,adelay=150|150,apad[voz]`;
  } else {
    ins.push('-f', 'lavfi', '-t', dur.toFixed(3), '-i', 'anullsrc=r=48000:cl=stereo');
    af = '[1:a]aformat=channel_layouts=stereo,apad[voz]';
  }
  if (trilha) {
    const ganho = (-30 - (trilha.lufs ?? -16)).toFixed(1);
    ins.push('-ss', String(offTrilha.toFixed(2)), '-stream_loop', '-1', '-i', trilha.caminho);
    af += `;[2:a]aresample=48000,aformat=channel_layouts=stereo,volume=${ganho}dB,afade=t=in:d=0.3,afade=t=out:st=${Math.max(0, dur - 0.4).toFixed(2)}:d=0.4[mus];`
      + '[voz][mus]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.95[a]';
    offTrilha += dur;
  } else af += ';[voz]anull[a]';
  const saida = `seg${String(n).padStart(2, '0')}.mp4`;
  ff([...ins, '-filter_complex', `${vf};${af}`, '-map', '[v]', '-map', '[a]', '-t', dur.toFixed(3), ...VCOD, ...ACOD, saida], `montar a cartela "${b.titulo}"`);
  return saida;
}

function short(c, num, n) {
  const v = videoDe(c.projeto);
  const lados = [texto(`${num} de ${comp.capitulos.length}`, { tam: 40, cor: AMARELO, x: `(${LADO}-text_w)/2`, y: H / 2 - 130 })]
    .concat(linhasCentradas(c.titulo, 16, { tam: 56, cor: 'white', x0: 0, larg: LADO, y0: H / 2 - 66, passo: 70 }));
  if (canal) lados.push(...linhasCentradas(canal, 16, { tam: 44, cor: 'white@0.9', x0: W - LADO, larg: LADO, y0: H / 2 - 40, passo: 56 }));
  const vf = `[0:v]fps=${FPS},split=2[a][b];[a]scale=${W}:${H}:force_original_aspect_ratio=increase,crop=${W}:${H},boxblur=30:3,eq=brightness=-0.22:saturation=1.05[bg];`
    + `[b]scale=${FG}:${H}[fg];[bg][fg]overlay=(W-w)/2:0,${lados.join(',')},format=yuv420p[v]`;
  const ins = ['-i', v];
  let af = '[0:a]aresample=48000,aformat=channel_layouts=stereo[a]';
  if (!temAudio(v)) { ins.push('-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo'); af = '[1:a]anull[a]'; }
  const saida = `seg${String(n).padStart(2, '0')}.mp4`;
  ff([...ins, '-filter_complex', `${vf};${af}`, '-map', '[v]', '-map', '[a]', '-shortest', ...VCOD, ...ACOD, saida], `montar o Short ${c.projeto}`);
  return saida;
}

try {
  const lista = [];
  let n = 0;
  console.log(`Montando "${comp.titulo}": ${caps.length} Shorts${partes ? ', com narração' : ', sem narração'}${trilha ? `, trilha ${trilha.id}` : ''}.`);
  lista.push({ arq: cartela(blocos[0], ++n), cap: null });
  comp.capitulos.forEach((c, i) => {
    if (!videoDe(c.projeto)) return;
    const b = blocos[i + 1];
    lista.push({ arq: cartela(b, ++n), cap: c, inicioCap: true });
    lista.push({ arq: short(c, i + 1, ++n), cap: c });
    process.stdout.write(`\r  capítulo ${i + 1}/${comp.capitulos.length} pronto   `);
  });
  lista.push({ arq: cartela(blocos[blocos.length - 1], ++n), cap: null });
  console.log('');

  fs.writeFileSync(path.join(tmp, 'lista.txt'), lista.map((s) => `file '${s.arq}'`).join('\n') + '\n');
  const dirRender = path.join(pasta, 'render');
  fs.mkdirSync(dirRender, { recursive: true });
  const saida = path.join(dirRender, 'video.mp4');
  // vídeo copiado; o áudio é refeito para não ficar estalo nas emendas
  ff(['-f', 'concat', '-safe', '0', '-i', 'lista.txt', '-c:v', 'copy', ...ACOD, '-movflags', '+faststart', saida], 'juntar as partes');

  // capítulos (YouTube: o primeiro em 0:00, pelo menos 3, cada um com 10 s ou mais)
  let t = 0;
  const caps2 = [];
  for (const s of lista) {
    if (s.inicioCap) caps2.push({ t, titulo: s.cap.titulo });
    t += duracaoDe(path.join(tmp, s.arq));
  }
  const totalDur = duracaoDe(saida);
  if (caps2.length && caps2[0].t < 10) caps2[0].t = 0; else caps2.unshift({ t: 0, titulo: 'Abertura' });
  const fim = (k) => (k + 1 < caps2.length ? caps2[k + 1].t : totalDur);
  const validos = caps2.filter((c, k) => fim(k) - c.t >= 10 || k === 0);
  const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  const linhasCap = validos.map((c) => `${mmss(c.t)} ${c.titulo}`);
  fs.writeFileSync(path.join(pasta, 'capitulos.txt'), linhasCap.join('\n') + '\n');

  // capa 1280×720: o quadro da capa de um Short à direita e o texto grande à esquerda
  const pc = comp.capa?.projeto && videoDe(comp.capa.projeto) ? comp.capa.projeto : caps[0].projeto;
  const capaShort = path.join(raiz, 'projects', pc, 'render', 'capa.png');
  const srcCapa = fs.existsSync(capaShort) ? capaShort : path.join(tmp, quadro(pc, 1.0, 'capa_src.png'));
  const ct = comp.capa?.texto || comp.titulo.toUpperCase();
  const lsCapa = quebra(ct, 11);
  const txtCapa = lsCapa.map((l, i) => texto(l, { tam: 100, cor: AMARELO, x: 60, y: Math.round(360 - lsCapa.length * 58 + i * 116), borda: 6 }));
  if (comp.capa?.subtexto) txtCapa.push(texto(comp.capa.subtexto, { tam: 54, cor: 'white', x: 64, y: Math.round(360 + lsCapa.length * 58 + 20), borda: 5 }));
  ff(['-i', srcCapa, '-filter_complex', `[0:v]split=2[a][b];[a]scale=1280:720:force_original_aspect_ratio=increase,crop=1280:720,boxblur=20:2,eq=brightness=-0.3[bg];`
    + `[b]scale=-2:720[fg];[bg][fg]overlay=W-w-40:0,${txtCapa.join(',')}[v]`, '-map', '[v]', '-frames:v', '1', path.join(dirRender, 'capa.png')], 'montar a capa');

  // postagem.md: título, descrição com capítulos, fontes e créditos de cada Short (e da trilha das cartelas)
  const secao = (txt, nome) => {
    const m = txt.match(new RegExp(`^## ${nome}[^\\n]*\\n([\\s\\S]*?)(?=^## |(?![\\s\\S]))`, 'm'));
    return m ? m[1].split('\n').filter((l) => /^\s*-\s+\S/.test(l)).map((l) => l.trim()) : [];
  };
  const fontes = new Set(), creditos = new Set();
  for (const c of caps) {
    const pm = path.join(raiz, 'projects', c.projeto, 'postagem.md');
    if (!fs.existsSync(pm)) continue;
    const txt = fs.readFileSync(pm, 'utf8');
    secao(txt, 'Fontes').forEach((l) => fontes.add(l));
    secao(txt, 'Créditos').forEach((l) => creditos.add(l));
  }
  if (trilha?.credito && !/^cc0$/i.test(trilha.licenca || '')) creditos.add(`- ${trilha.credito}`);
  const post = [`# Postagem — ${comp.titulo}`, '', '## Título', comp.titulo, '', '## Descrição',
    comp.descricao || `${caps.length} explicações em 3D num vídeo só.`, '', 'Capítulos:', ...linhasCap, '',
    ...(fontes.size ? ['Fontes:', ...fontes, ''] : []), ...(creditos.size ? ['## Créditos', ...creditos, ''] : []),
    '## Hashtags', comp.hashtags || '#jogos #games #tecnologia', '',
    '## Observações',
    'Gerado pelo tools/compilar.mjs: rodar de novo reescreve este arquivo.',
    'Depois de publicar: ponha este vídeo como "vídeo relacionado" nos Shorts dos capítulos (Studio > Short > Detalhes).',
    'Antes de postar: confira as regras atuais da plataforma sobre conteúdo feito com IA.', ''];
  fs.writeFileSync(path.join(pasta, 'postagem.md'), post.join('\n'));

  const mb = (fs.statSync(saida).size / 1e6).toFixed(1);
  console.log(`Pronto: ${path.relative(raiz, saida)} (${W}×${H}, ${mmss(totalDur)}, ${mb} MB), capa em render/capa.png.`);
  console.log('Capítulos (já na postagem.md):\n' + linhasCap.map((l) => `  ${l}`).join('\n'));
  if (faltando.length) console.log(`Ficaram de fora (sem render): ${faltando.join(', ')}.`);
} catch (e) {
  console.error(`\nErro: ${e.message}`);
  process.exitCode = 1;
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}
