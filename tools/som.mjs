// Trilha sonora do vídeo (narração + música + efeitos), sem renderizar a imagem de novo.
//
// Uso:  node tools/som.mjs projects/<nome>              monta render/audio-mix.wav e troca o áudio do vídeo já
//                                                       renderizado → render/video-com-som.mp4
//       node tools/som.mjs projects/<nome> --video X    usa o vídeo X (padrão: render/video-final.mp4 ou render/video.mp4)
//       node tools/som.mjs projects/<nome> --sem-video  só monta o áudio
//       node tools/som.mjs listar                       mostra as trilhas e as categorias de efeitos
//       node tools/som.mjs adicionar <musica.mp3> --id nome --clima "animada, ~120 bpm" --licenca CC0 [--credito "..."]
//            põe uma música sua (FreePD, Biblioteca de Áudio do YouTube...) entre as trilhas, já com o volume medido
//
// O que tocar vem do campo "som" do storyboard (veja docs/storyboard.md). O render (tools/render.mjs) usa a
// mesma mixagem sozinho quando o storyboard tem "som".

import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { mixarSom, lerBiblioteca, registrarCreditos, creditosDosModelos, medirAudio } from './som/mixar.mjs';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const valor = (n) => { const i = args.indexOf(`--${n}`); return i >= 0 ? args[i + 1] : undefined; };

if (args[0] === 'listar') {
  const bib = lerBiblioteca(raiz);
  if (!bib.musicas.length && !bib.temEfeitos) { console.log('Nada instalado. Rode: npm run baixar -- sons'); process.exit(0); }
  console.log('Trilhas ("trilha" no som do storyboard):');
  for (const m of bib.musicas) console.log(`  ${m.id.padEnd(12)} ${m.titulo} — ${m.clima} (${m.duracao}s, ${m.licenca})`);
  console.log('\nEfeitos por categoria ("efeito" nos extras, ou "som" em objetos/elementos/textos):');
  for (const [cat, ids] of [...bib.categorias].sort()) console.log(`  ${cat.padEnd(20)} ${ids.length}: ${ids.slice(0, 6).join(', ')}${ids.length > 6 ? ', …' : ''}`);
  process.exit(0);
}

if (args[0] === 'adicionar') {
  const origem = args[1] && path.resolve(args[1]);
  if (!origem || !fs.existsSync(origem)) { console.log('Uso: node tools/som.mjs adicionar <musica.mp3> --id nome --clima "..." --licenca CC0 [--credito "..."]'); process.exit(1); }
  const ext = path.extname(origem).toLowerCase();
  const id = (valor('id') || path.basename(origem, ext)).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const dir = path.join(raiz, 'assets', 'sons', 'musica');
  fs.mkdirSync(dir, { recursive: true });
  const destino = path.join(dir, id + ext);
  fs.copyFileSync(origem, destino);
  const { lufs, duracao } = medirAudio(destino);
  const arqLista = path.join(dir, 'musicas.json');
  const lista = fs.existsSync(arqLista) ? JSON.parse(fs.readFileSync(arqLista, 'utf8')) : { musicas: [] };
  const licenca = valor('licenca') || '?';
  const entrada = { id, arquivo: id + ext, titulo: valor('titulo') || path.basename(origem, ext), clima: valor('clima') || '', duracao, lufs, licenca, credito: valor('credito') || '' };
  const i = lista.musicas.findIndex((m) => m.id === id);
  if (i >= 0) lista.musicas[i] = entrada; else lista.musicas.push(entrada);
  fs.writeFileSync(arqLista, JSON.stringify(lista, null, 2) + '\n');
  console.log(`Trilha "${id}" adicionada (${duracao}s, ${lufs} LUFS, licença ${licenca}). No storyboard: "som": { "trilha": "${id}", "efeitos": "auto" }`);
  if (licenca === '?') console.log('Atenção: informe a licença (--licenca) antes de postar um vídeo com ela.');
  spawnSync(process.execPath, [path.join(raiz, 'tools', 'build-catalog.mjs')], { cwd: raiz, stdio: 'ignore' });
  process.exit(0);
}

const projeto = args.find((a) => !a.startsWith('--') && a !== valor('video'));
if (!projeto) { console.log('Uso: node tools/som.mjs projects/<nome> [--video arquivo.mp4] [--sem-video] | listar'); process.exit(1); }
const pasta = path.resolve(raiz, projeto);
const sb = JSON.parse(fs.readFileSync(path.join(pasta, 'storyboard.json'), 'utf8'));
if (!sb.som) {
  console.log('O storyboard não tem "som". Exemplo: "som": { "trilha": "tecnologia", "efeitos": "auto" } (veja docs/storyboard.md).');
  process.exit(1);
}

const r = mixarSom({ raiz, pasta, sb, log: (m) => console.log(m) });
const porMotivo = {};
for (const e of r.eventos) { const k = e.motivo.split(' ')[0]; porMotivo[k] = (porMotivo[k] || 0) + 1; }
console.log(`Trilha: ${r.trilha || 'nenhuma'} | ${r.eventos.length} efeitos (${Object.entries(porMotivo).map(([k, v]) => `${v} ${k}`).join(', ') || 'nenhum'})`);
for (const e of r.eventos) console.log(`  ${e.t.toFixed(2).padStart(6)}s  ${e.efeito.padEnd(30)} ${e.motivo}`);
console.log(`Áudio: ${path.relative(raiz, r.arquivo)} (−14 LUFS)`);
if (registrarCreditos(pasta, [...r.creditos, ...creditosDosModelos(raiz, sb)])) console.log('Créditos da trilha e dos modelos acrescentados na postagem.md.');

if (!args.includes('--sem-video')) {
  const candidatos = [valor('video'), path.join(pasta, 'render', 'video-final.mp4'), path.join(pasta, 'render', 'video.mp4')].filter(Boolean);
  const video = candidatos.map((c) => path.resolve(raiz, c)).find((c) => fs.existsSync(c));
  if (!video) { console.log('Nenhum vídeo renderizado ainda: o render já vai usar este som (node tools/render.mjs ' + projeto + ').'); process.exit(0); }
  const saida = path.join(pasta, 'render', 'video-com-som.mp4');
  const ff = spawnSync('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', '-i', video, '-i', r.arquivo, '-map', '0:v', '-map', '1:a',
    '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', saida], { encoding: 'utf8' });
  if (ff.status !== 0) { console.error(ff.stderr); process.exit(1); }
  console.log(`Vídeo com som: ${path.relative(raiz, saida)} (imagem de ${path.relative(raiz, video)}, sem renderizar de novo)`);
}
