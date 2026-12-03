// Baixa pacotes grátis do GitHub para dentro do kit. Nada é instalado fora da pasta do kit.
//
// Uso:  node tools/baixar.mjs sons      efeitos sonoros e trilhas (~70 MB)
//       node tools/baixar.mjs modelos   pacotes 3D da KayKit (~5 MB)
//       node tools/baixar.mjs extras    pacotes extras: Kenney, Quaternius (animações) e NASA (veja --listar)
//       node tools/baixar.mjs tudo      sons + modelos + extras
//       node tools/baixar.mjs url <link> <pasta> [--licenca CC0] [--credito "..."] [--escala 1]
//            qualquer pacote: link direto de .zip/.glb/.gltf, página do kenney.nl / opengameart.org,
//            ou um .zip/.glb já baixado pelo navegador (caminho do arquivo no lugar do link)
//       node tools/baixar.mjs pasta ~/Downloads   instala todos os kenney_*.zip baixados pelo navegador
//       (acrescente --forcar para baixar de novo o que já existe; --listar mostra os extras sem baixar)
//
// sons:    wyzowl/sfx-kit — 320 efeitos sonoros CC0 com ponto de sincronia → assets/sons/efeitos/
//          tannerhelland/free-music — 3 trilhas originais em CC BY 4.0 → assets/sons/musica/
//          (a licença pede crédito: o kit põe o crédito na postagem.md sozinho)
// modelos: KayKit (CC0) — cidade, móveis, restaurante/cozinha e base espacial → assets/modelos/<pacote>/,
//          com escala e frente já calibradas no pacote.json; depois roda o `npm run modelos`.

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const forcar = args.includes('--forcar');
const valor = (n) => { const i = args.indexOf(`--${n}`); return i >= 0 ? args[i + 1] : undefined; };
const posicionais = args.filter((a, i) => !a.startsWith('--') && !(i > 0 && args[i - 1].startsWith('--') && !['--forcar', '--listar'].includes(args[i - 1])));
const alvo = posicionais[0] || '';
if (!['sons', 'modelos', 'extras', 'tudo', 'url', 'pasta'].includes(alvo)) {
  console.log('Uso: node tools/baixar.mjs sons | modelos | extras | tudo | url <link> <pasta> | pasta <pasta-dos-downloads>  [--forcar] [--listar]');
  process.exit(1);
}

const TRILHAS = [
  { id: 'animada', arquivo: 'daybreak.mp3', titulo: 'Daybreak', clima: 'animada e brilhante, ~117 bpm (padrão para curiosidades)', origem: 'Daybreak.mp3' },
  { id: 'tecnologia', arquivo: 'syntheticity.mp3', titulo: 'Syntheticity', clima: 'sintetizador, ritmo médio ~92 bpm (tecnologia, ciência)', origem: 'Syntheticity.mp3' },
  { id: 'aventura', arquivo: 'now-or-never.mp3', titulo: 'Now or Never', clima: 'energia constante, ~117 bpm (obras, máquinas, desafios)', origem: 'Now or Never.mp3' },
];
const PACOTES = [
  { pasta: 'kaykit-cidade', repo: 'KayKit-City-Builder-Bits-1.0', nome: 'KayKit City Builder Bits', escala: 5 },
  { pasta: 'kaykit-moveis', repo: 'KayKit-Furniture-Bits-1.0', nome: 'KayKit Furniture Bits', escala: 0.72 },
  { pasta: 'kaykit-restaurante', repo: 'KayKit-Restaurant-Bits-1.0', nome: 'KayKit Restaurant Bits', escala: 0.72 },
  { pasta: 'kaykit-espaco', repo: 'KayKit-Space-Base-Bits-1.0', nome: 'KayKit Space Base Bits', escala: 4 },
];

// Pacotes extras recomendados (todos com licença clara). Escala 1 = ainda não calibrada: o npm run modelos mostra a
// altura típica de cada um; ajuste "escala" no pacote.json se precisar.
const NASA = 'https://raw.githubusercontent.com/nasa/NASA-3D-Resources/master/3D%20Models/';
const OGA = 'https://opengameart.org/';
const EXTRAS = [
  // Kenney: o kenney.nl só libera o download por JavaScript, então os pacotes vêm das páginas oficiais dele no OpenGameArt
  { pasta: 'kenney-moveis', nome: 'Kenney Furniture Kit', pagina: OGA + 'content/furniture-kit', licenca: 'CC0' },
  { pasta: 'kenney-comida', nome: 'Kenney Food Kit', paginas: [OGA + 'content/food-kit', OGA + 'content/food-kit-0'], licenca: 'CC0' },
  { pasta: 'kenney-carros', nome: 'Kenney Car Kit', pagina: OGA + 'node/110001', licenca: 'CC0' },
  { pasta: 'kenney-trens', nome: 'Kenney Train Kit', pagina: OGA + 'content/train-kit', licenca: 'CC0' },
  { pasta: 'kenney-personagens', nome: 'Kenney Mini Characters', paginas: [OGA + 'content/mini-character-1', OGA + 'content/mini-characters-1', OGA + 'content/mini-characters'], licenca: 'CC0' },
  { pasta: 'kenney-estacao-espacial', nome: 'Kenney Space Station Kit', pagina: OGA + 'content/space-station-kit', licenca: 'CC0' },
  { pasta: 'kenney-espaco', nome: 'Kenney Space Kit', pagina: OGA + 'content/space-kit', licenca: 'CC0' },
  { pasta: 'kenney-mercado', nome: 'Kenney Mini Market', pagina: OGA + 'content/mini-market', licenca: 'CC0' },
  { pasta: 'quaternius-animacoes', nome: 'Quaternius Universal Animation Library (Standard)', pagina: 'https://opengameart.org/content/universal-animation-library', licenca: 'CC0' },
  { pasta: 'quaternius-animacoes-2', nome: 'Quaternius Universal Animation Library 2 (Standard)', pagina: 'https://opengameart.org/content/universal-animation-library-2', licenca: 'CC0' },
  // dez/2026: mundo de blocos, natureza, cidade completa, prédio por dentro e peças eletrônicas
  { pasta: 'kenney-plataforma', nome: 'Kenney Platformer Kit', paginas: [OGA + 'content/platformer-kit', OGA + 'content/platformer-kit-0'], filtro: /kenney_platformer[-_]?kit/i, licenca: 'CC0' },
  { pasta: 'kenney-natureza', nome: 'Kenney Nature Kit', pagina: OGA + 'content/nature-kit', filtro: /kenney_nature[-_]?kit/i, licenca: 'CC0' },
  { pasta: 'kenney-cidade-comercio', nome: 'Kenney City Kit (Commercial)', pagina: OGA + 'content/city-kit-commercial', filtro: /kenney_city[-_]?kit[-_]?commercial/i, licenca: 'CC0' },
  { pasta: 'kenney-cidade-bairro', nome: 'Kenney City Kit (Suburban)', pagina: OGA + 'content/city-kit-suburban', filtro: /kenney_city[-_]?kit[-_]?suburban/i, licenca: 'CC0' },
  { pasta: 'kenney-cidade-ruas', nome: 'Kenney City Kit (Roads)', pagina: OGA + 'content/city-kit-roads', filtro: /kenney_city[-_]?kit[-_]?roads/i, licenca: 'CC0' },
  { pasta: 'kenney-cidade-industria', nome: 'Kenney City Kit (Industrial)', pagina: OGA + 'content/city-kit-industrial', filtro: /kenney_city[-_]?kit[-_]?industrial/i, licenca: 'CC0' },
  { pasta: 'kenney-predio', nome: 'Kenney Building Kit', pagina: OGA + 'content/building-kit', filtro: /kenney_building[-_]?kit/i, licenca: 'CC0' },
  { pasta: 'eletronicos', nome: 'Lowpoly Electronic Components (iPoly3D)', pagina: OGA + 'content/lowpoly-electronic-components', licenca: 'CC0' },
  { pasta: 'nasa', nome: 'NASA 3D Resources', fonte: 'https://github.com/nasa/NASA-3D-Resources',
    licenca: 'NASA (sem copyright; cite a NASA, sem sugerir endosso)', credito: 'Modelos 3D: NASA 3D Resources (github.com/nasa/NASA-3D-Resources)',
    arquivos: { 'landsat-8': 'Landsat%208/Landsat%208.glb', terra: 'Terra/Terra.glb', ace: 'Advanced%20Composition%20Explorer/Advanced%20Composition%20Explorer.glb', hubble: 'Hubble%20Space%20Telescope%20(A)/Hubble%20Space%20Telescope%20(A).glb' },
    escalas: { 'landsat-8': 0.35, terra: 0.0004, ace: 0.011, hubble: 0.0114 } },
];
const UA = { 'User-Agent': 'Mozilla/5.0 (kit-video-3d; download de pacotes CC0)' };

async function baixar(url, destino) {
  const r = await fetch(url, { redirect: 'follow', headers: UA });
  if (!r.ok) throw new Error(`não consegui baixar ${url} (HTTP ${r.status})`);
  const buf = Buffer.from(await r.arrayBuffer());
  fs.mkdirSync(path.dirname(destino), { recursive: true });
  fs.writeFileSync(destino, buf);
  return buf.length;
}

// baixa o .tar.gz de um repositório do GitHub e extrai numa pasta temporária
async function repositorio(repo, ramo = 'main') {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'kit-baixar-'));
  const tgz = path.join(tmp, 'repo.tar.gz');
  const mb = (await baixar(`https://codeload.github.com/${repo}/tar.gz/refs/heads/${ramo}`, tgz)) / 1e6;
  const r = spawnSync('tar', ['-xzf', tgz, '-C', tmp], { encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`não consegui extrair ${repo}: ${r.stderr}`);
  fs.rmSync(tgz);
  const dir = fs.readdirSync(tmp).map((n) => path.join(tmp, n)).find((p) => fs.statSync(p).isDirectory());
  return { tmp, dir, mb };
}

function acharPasta(dir, nome) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!e.isDirectory()) continue;
    const p = path.join(dir, e.name);
    if (e.name.toLowerCase() === nome) return p;
    const r = acharPasta(p, nome);
    if (r) return r;
  }
  return null;
}

// página do kenney.nl ou do opengameart.org → link do .zip
export function acharZipNaPagina(html, base, filtro = null) {
  const brutos = [...html.matchAll(/(?:href|data-[a-z-]+)=["']([^"']+\.zip)(?:\?[^"']*)?["']/gi)].map((m) => m[1]);
  for (const m of html.replace(/\\\//g, '/').matchAll(/(https?:\/\/[^"'\s<>]+?\.zip)/gi)) brutos.push(m[1]);
  const links = brutos.map((l) => new URL(l.replace(/&amp;/g, '&'), base).href);
  if (filtro) return links.find((l) => filtro.test(l)) || null;
  return links.find((l) => /kenney_/.test(l)) || links.find((l) => /\/sites\/default\/files\//.test(l)) || links[0] || null;
}

function extrairZip(zip, destino) {
  fs.mkdirSync(destino, { recursive: true });
  for (const [cmd, a] of [['unzip', ['-q', '-o', zip, '-d', destino]], [process.platform === 'win32' ? 'python' : 'python3', ['-m', 'zipfile', '-e', zip, destino]], ['tar', ['-xf', zip, '-C', destino]]]) {
    const r = spawnSync(cmd, a, { encoding: 'utf8' });
    if (r.status === 0) return;
  }
  throw new Error('não consegui extrair o .zip (instale o unzip)');
}

function arquivosEm(dir, rel = '') {
  const out = [];
  for (const e of fs.readdirSync(path.join(dir, rel), { withFileTypes: true })) {
    if (e.name.startsWith('.') || e.name === '__MACOSX') continue;
    const r = rel ? `${rel}/${e.name}` : e.name;
    if (e.isDirectory()) out.push(...arquivosEm(dir, r)); else out.push(r);
  }
  return out;
}

// imagens que um .glb referencia por arquivo (em vez de trazer embutidas)
function texturasExternas(arqGlb) {
  try {
    const b = fs.readFileSync(arqGlb);
    const json = JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12)).toString('utf8'));
    return (json.images || []).map((i) => i.uri).filter((u) => u && !u.startsWith('data:')).map((u) => decodeURIComponent(u));
  } catch { return []; }
}

// copia os modelos de uma pasta extraída: GLB se houver (um arquivo só cada); senão as pastas dos .gltf, com .bin e texturas
function coletarModelos(dir, destino) {
  const todos = arquivosEm(dir);
  const glbs = todos.filter((f) => /\.glb$/i.test(f));
  fs.mkdirSync(destino, { recursive: true });
  if (glbs.length) {
    for (const f of glbs) {
      let alvo = path.join(destino, path.basename(f));
      if (fs.existsSync(alvo)) alvo = path.join(destino, f.replace(/[\\/ ]+/g, '-'));
      fs.copyFileSync(path.join(dir, f), alvo);
      // texturas que o GLB usa por fora (Kenney: Textures/colormap.png), no mesmo caminho relativo
      for (const uri of texturasExternas(path.join(dir, f))) {
        const orig = path.join(dir, path.dirname(f), uri);
        const dest = path.join(destino, uri);
        if (fs.existsSync(orig) && !fs.existsSync(dest)) { fs.mkdirSync(path.dirname(dest), { recursive: true }); fs.copyFileSync(orig, dest); }
      }
    }
    return glbs.length;
  }
  const gltfs = todos.filter((f) => /\.gltf$/i.test(f));
  for (const p of [...new Set(gltfs.map((f) => path.dirname(f)))]) {
    fs.cpSync(path.join(dir, p), p === '.' ? destino : path.join(destino, path.basename(p)), { recursive: true });
  }
  if (gltfs.length) return gltfs.length;
  // pacotes antigos só com OBJ (+ .mtl e texturas): converte para GLB com o tools/obj2glb.py (precisa do trimesh)
  if (todos.some((f) => /\.obj$/i.test(f))) {
    console.log('  só tem OBJ: convertendo para GLB…');
    const py = process.platform === 'win32' ? 'python' : 'python3';
    const r = spawnSync(py, [path.join(raiz, 'tools', 'obj2glb.py'), dir, destino], { encoding: 'utf8' });
    if (r.status === 3 || /FALTA_TRIMESH/.test(r.stderr || '')) {
      throw new Error('o pacote só tem OBJ e falta o conversor: instale com "sudo apt install python3-trimesh" (ou "pip install --user trimesh") e rode de novo');
    }
    if (r.status !== 0) throw new Error(`a conversão de OBJ falhou: ${(r.stderr || '').trim().split('\n').slice(-3).join(' ')}`);
    return Number((r.stdout || '0').trim().split('\n').pop()) || 0;
  }
  return 0;
}

// baixa um pacote: página (kenney/opengameart), .zip, .glb/.gltf ou lista de arquivos (NASA)
async function pacote(p) {
  const destino = path.join(raiz, 'assets', 'modelos', p.pasta);
  const jaTem = fs.existsSync(destino) && arquivosEm(destino).some((f) => /\.(glb|gltf)$/i.test(f));
  if (jaTem && !forcar) { console.log(`• ${p.pasta}: já instalado`); return; }
  console.log(`• ${p.pasta}: baixando ${p.nome || p.pasta}…`);
  // baixar de novo: limpa a pasta antes (sem isso os modelos ficam duplicados); a calibragem do pacote.json fica
  if (fs.existsSync(destino)) {
    for (const e of fs.readdirSync(destino)) if (e !== 'pacote.json') fs.rmSync(path.join(destino, e), { recursive: true, force: true });
  }
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'kit-extra-'));
  try {
    let n = 0;
    if (p.arquivos) {
      fs.mkdirSync(destino, { recursive: true });
      for (const [nome, rel] of Object.entries(p.arquivos)) { await baixar(NASA + rel, path.join(destino, `${nome}.glb`)); n++; }
    } else {
      let link = p.url || p.pagina;
      for (const cand of p.paginas || []) {
        try {
          const r = await fetch(cand, { headers: UA });
          if (r.ok) { const z = acharZipNaPagina(await r.text(), cand, p.filtro); if (z) { link = z; break; } }
        } catch { /* tenta a próxima */ }
      }
      if (!link) throw new Error(`não achei a página do pacote (baixe pelo navegador e use: node tools/baixar.mjs url <arquivo> ${p.pasta})`);
      const local = link && !/^https?:/i.test(link) && fs.existsSync(path.resolve(link)) ? path.resolve(link) : null;
      if (local) {
        // arquivo baixado pelo navegador (Google Drive, Sketchfab, itch.io...)
        if (/\.zip$/i.test(local)) { extrairZip(local, path.join(tmp, 'x')); n = coletarModelos(path.join(tmp, 'x'), destino); }
        else { fs.mkdirSync(destino, { recursive: true }); fs.copyFileSync(local, path.join(destino, path.basename(local))); n = 1; }
        link = null;
      }
      if (link && !/\.(zip|glb|gltf)(\?|$)/i.test(link)) {
        const r = await fetch(link, { headers: UA });
        if (!r.ok) throw new Error(`a página ${link} respondeu ${r.status}`);
        link = acharZipNaPagina(await r.text(), link, p.filtro);
        if (!link) throw new Error(`não achei o link do .zip em ${p.url || p.pagina} (baixe pelo navegador e use: node tools/baixar.mjs url <arquivo-ou-link> ${p.pasta})`);
      }
      if (!link) { /* já copiado do arquivo local */ } else if (/\.zip(\?|$)/i.test(link)) {
        const zip = path.join(tmp, 'pacote.zip');
        const mb = (await baixar(link, zip)) / 1e6;
        extrairZip(zip, path.join(tmp, 'x'));
        n = coletarModelos(path.join(tmp, 'x'), destino);
        console.log(`  ${mb.toFixed(1)} MB baixados`);
      } else {
        fs.mkdirSync(destino, { recursive: true });
        await baixar(link, path.join(destino, decodeURIComponent(path.basename(new URL(link).pathname))));
        n = 1;
      }
    }
    if (!n) throw new Error('o pacote não tem .glb, .gltf nem .obj (talvez só FBX: abra no Blender e exporte como glTF)');
    const arqPac = path.join(destino, 'pacote.json');
    if (!fs.existsSync(arqPac)) { // calibragem já feita fica preservada, mesmo com --forcar
      fs.writeFileSync(arqPac, JSON.stringify({ nome: p.nome || p.pasta, fonte: p.fonte || p.pagina || p.url, licenca: p.licenca || '?', credito: p.credito || '', escala: Number(p.escala) || 1, girar: Number(p.girar) || 0, ...(p.escalas ? { escalas: p.escalas } : {}) }, null, 2) + '\n');
    }
    console.log(`  ${n} modelos em assets/modelos/${p.pasta}`);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

async function extras() {
  if (args.includes('--listar')) {
    for (const p of EXTRAS) console.log(`• ${p.pasta.padEnd(24)} ${p.nome} (${p.licenca})`);
    return false;
  }
  const falhas = [];
  for (const p of EXTRAS) {
    try { await pacote(p); } catch (e) { falhas.push(`${p.pasta}: ${e.message}`); console.log(`  ✗ ${e.message}`); }
  }
  if (falhas.length) console.log(`\n${falhas.length} pacote(s) não baixaram; os outros seguem normalmente.`);
  return true;
}

function indexar() {
  console.log('• indexando os modelos (npm run modelos)…');
  const r = spawnSync(process.execPath, [path.join(raiz, 'tools', 'modelos.mjs')], { cwd: raiz, stdio: 'inherit' });
  if (r.status !== 0) process.exit(r.status || 1);
}

function medir(arq) {
  const r = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', arq, '-af', 'ebur128=framelog=quiet', '-f', 'null', '-'], { encoding: 'utf8' });
  const I = /I:\s+(-?[\d.]+) LUFS/.exec(r.stderr || '');
  const d = spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', arq], { encoding: 'utf8' });
  return { lufs: I ? Number(I[1]) : null, duracao: Number(Number(d.stdout).toFixed(1)) || null };
}

async function sons() {
  const dirEf = path.join(raiz, 'assets', 'sons', 'efeitos');
  if (fs.existsSync(path.join(dirEf, 'sounds.json')) && !forcar) console.log('• efeitos: já instalados (use --forcar para baixar de novo)');
  else {
    console.log('• efeitos: baixando wyzowl/sfx-kit (CC0, ~55 MB)…');
    const { tmp, dir, mb } = await repositorio('wyzowl/sfx-kit');
    fs.rmSync(dirEf, { recursive: true, force: true });
    fs.mkdirSync(dirEf, { recursive: true });
    for (const n of ['sounds', 'sounds.json', 'LICENSE', 'GUIDE.md', 'catalogue.md', 'README.md']) {
      if (fs.existsSync(path.join(dir, n))) fs.cpSync(path.join(dir, n), path.join(dirEf, n), { recursive: true });
    }
    fs.rmSync(tmp, { recursive: true, force: true });
    const n = JSON.parse(fs.readFileSync(path.join(dirEf, 'sounds.json'), 'utf8')).sounds.length;
    console.log(`  ${n} efeitos em assets/sons/efeitos (${mb.toFixed(0)} MB baixados)`);
  }

  const dirMu = path.join(raiz, 'assets', 'sons', 'musica');
  const arqLista = path.join(dirMu, 'musicas.json');
  const lista = fs.existsSync(arqLista) ? JSON.parse(fs.readFileSync(arqLista, 'utf8')) : { aviso: '', musicas: [] };
  lista.aviso = 'Trilhas para o "som" do storyboard. Para usar outra música, ponha o arquivo nesta pasta e acrescente uma entrada (id, arquivo, clima, licenca, credito); o lufs é medido sozinho se faltar.';
  for (const t of TRILHAS) {
    const destino = path.join(dirMu, t.arquivo);
    if (!fs.existsSync(destino) || forcar) {
      console.log(`• trilha "${t.id}": baixando "${t.titulo}" (Tanner Helland, CC BY 4.0)…`);
      await baixar(`https://raw.githubusercontent.com/tannerhelland/free-music/master/mp3/${encodeURIComponent(t.origem)}`, destino);
    } else console.log(`• trilha "${t.id}": já baixada`);
    const { lufs, duracao } = medir(destino);
    const entrada = {
      id: t.id, arquivo: t.arquivo, titulo: t.titulo, clima: t.clima, duracao, lufs,
      licenca: 'CC BY 4.0', credito: `Música: "${t.titulo}", de Tanner Helland (CC BY 4.0) — https://github.com/tannerhelland/free-music`,
    };
    const i = lista.musicas.findIndex((m) => m.id === t.id);
    if (i >= 0) lista.musicas[i] = entrada; else lista.musicas.push(entrada);
  }
  fs.writeFileSync(arqLista, JSON.stringify(lista, null, 2) + '\n');
  console.log(`  ${lista.musicas.length} trilhas em assets/sons/musica (musicas.json)`);
}

async function modelos() {
  for (const p of PACOTES) {
    const destino = path.join(raiz, 'assets', 'modelos', p.pasta);
    const jaTem = fs.existsSync(destino) && fs.readdirSync(destino).some((n) => n.endsWith('.gltf'));
    if (jaTem && !forcar) { console.log(`• ${p.pasta}: já instalado`); continue; }
    console.log(`• ${p.pasta}: baixando ${p.nome} (CC0)…`);
    const { tmp, dir } = await repositorio(`KayKit-Game-Assets/${p.repo}`);
    const gltf = acharPasta(dir, 'gltf');
    if (!gltf) throw new Error(`não achei a pasta gltf em ${p.repo}`);
    fs.mkdirSync(destino, { recursive: true });
    let n = 0;
    for (const f of fs.readdirSync(gltf)) {
      if (!/\.(gltf|bin|png|jpe?g)$/i.test(f)) continue;
      fs.copyFileSync(path.join(gltf, f), path.join(destino, f));
      if (f.endsWith('.gltf')) n++;
    }
    fs.rmSync(tmp, { recursive: true, force: true });
    const arqPac = path.join(destino, 'pacote.json');
    if (!fs.existsSync(arqPac) || forcar) {
      fs.writeFileSync(arqPac, JSON.stringify({ nome: p.nome, fonte: `https://github.com/KayKit-Game-Assets/${p.repo}`, licenca: 'CC0', credito: '', escala: p.escala, girar: 0 }, null, 2) + '\n');
    }
    console.log(`  ${n} modelos em assets/modelos/${p.pasta}`);
  }
}

try {
  let indexa = false;
  if (alvo === 'sons' || alvo === 'tudo') await sons();
  if (alvo === 'modelos' || alvo === 'tudo') { await modelos(); indexa = true; }
  if (alvo === 'extras' || alvo === 'tudo') indexa = (await extras()) || indexa;
  if (alvo === 'url') {
    const [, link, pasta] = posicionais;
    if (!link || !pasta) { console.log('Uso: node tools/baixar.mjs url <link> <pasta> [--licenca CC0] [--credito "..."] [--escala 1]'); process.exit(1); }
    await pacote({ pasta, url: link, licenca: valor('licenca'), credito: valor('credito'), escala: valor('escala'), fonte: link });
    indexa = true;
  }
  if (alvo === 'pasta') {
    const dir = posicionais[1] && path.resolve(posicionais[1].replace(/^~(?=$|\/)/, os.homedir()));
    if (!dir || !fs.existsSync(dir)) { console.log('Uso: node tools/baixar.mjs pasta ~/Downloads'); process.exit(1); }
    const nomes = { 'furniture-kit': 'kenney-moveis', 'food-kit': 'kenney-comida', 'car-kit': 'kenney-carros', 'train-kit': 'kenney-trens',
      'mini-characters': 'kenney-personagens', 'mini-characters-1': 'kenney-personagens', 'space-station-kit': 'kenney-estacao-espacial',
      'space-kit': 'kenney-espaco', 'mini-market': 'kenney-mercado',
      'platformer-kit': 'kenney-plataforma', 'platformerkit': 'kenney-plataforma', 'nature-kit': 'kenney-natureza', 'naturekit': 'kenney-natureza',
      'city-kit-commercial': 'kenney-cidade-comercio', 'citykitcommercial': 'kenney-cidade-comercio', 'city-kit-suburban': 'kenney-cidade-bairro',
      'citykitsuburban': 'kenney-cidade-bairro', 'city-kit-roads': 'kenney-cidade-ruas', 'citykitroads': 'kenney-cidade-ruas',
      'city-kit-industrial': 'kenney-cidade-industria', 'citykitindustrial': 'kenney-cidade-industria', 'building-kit': 'kenney-predio', 'buildingkit': 'kenney-predio' };
    const zips = fs.readdirSync(dir).filter((n) => /^kenney_.+\.zip$/i.test(n));
    if (!zips.length) console.log(`Nenhum kenney_*.zip em ${dir}.`);
    for (const z of zips) {
      const slug = z.replace(/^kenney_/i, '').replace(/(_[\d.]+)?\.zip$/i, '').toLowerCase();
      const entrada = EXTRAS.find((e) => e.pasta === nomes[slug]);
      try { await pacote({ pasta: nomes[slug] || `kenney-${slug}`, nome: entrada?.nome || `Kenney ${slug}`, url: path.join(dir, z), licenca: 'CC0', fonte: `https://kenney.nl/assets/${slug}` }); indexa = true; }
      catch (e) { console.log(`  ✗ ${z}: ${e.message}`); }
    }
  }
  if (indexa) indexar();
  else spawnSync(process.execPath, [path.join(raiz, 'tools', 'build-catalog.mjs')], { cwd: raiz, stdio: 'inherit' });
  console.log('\nPronto.');
} catch (e) {
  console.error(`\nErro: ${e.message}`);
  process.exit(1);
}
