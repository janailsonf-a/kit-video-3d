// Posta o vídeo de um projeto no YouTube pelo terminal, usando o youtubeuploader (github.com/porjo/youtubeuploader,
// licença Apache-2.0). Título, descrição, fontes, créditos e hashtags saem da postagem.md do projeto.
//
// Uso:  node tools/postar.mjs projects/<nome> --simular          mostra o que vai ser enviado, sem enviar
//       node tools/postar.mjs projects/<nome>                    envia como PRIVADO (padrão)
//       node tools/postar.mjs projects/<nome> --publico          envia já público
//       node tools/postar.mjs projects/<nome> --agendar 2026-11-25T18:00:00-03:00
//   opções: --titulo 2 (qual das opções da postagem.md; padrão 1)  --video arquivo.mp4  --capa (envia render/capa.png)
//           --sem-ia (marca que o vídeo NÃO tem conteúdo sintético; o padrão é declarar que tem)
//
// Antes da primeira vez, siga docs/postar.md (projeto no Google Cloud, .youtube/client_secrets.json e o programa).
// Atenção: projetos novos da API do YouTube enviam vídeos travados como privados até passarem pela auditoria do Google.

import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const flag = (n) => args.includes(`--${n}`);
const valor = (n) => { const i = args.indexOf(`--${n}`); return i >= 0 ? args[i + 1] : undefined; };
const projeto = args.find((a) => !a.startsWith('--') && ![valor('titulo'), valor('video'), valor('agendar')].includes(a));
if (!projeto) { console.log('Uso: node tools/postar.mjs projects/<nome> [--simular] [--publico | --agendar DATA] [--titulo N] [--capa] [--sem-ia]'); process.exit(1); }
const pasta = path.resolve(raiz, projeto);
const dirYT = path.join(raiz, '.youtube');

// ---------- vídeo ----------
const video = [valor('video'), 'render/video-com-som.mp4', 'render/video-final.mp4', 'render/video.mp4']
  .filter(Boolean).map((v) => path.resolve(pasta, v)).find((v) => fs.existsSync(v));
if (!video) { console.error('Não achei o vídeo renderizado (render/video-com-som.mp4, video-final.mp4 ou video.mp4).'); process.exit(1); }

// ---------- postagem.md ----------
const arqPost = path.join(pasta, 'postagem.md');
if (!fs.existsSync(arqPost)) { console.error(`Falta ${path.relative(raiz, arqPost)} (veja docs/postagem.md).`); process.exit(1); }
const secoes = {};
let atual = null;
for (const linha of fs.readFileSync(arqPost, 'utf8').split('\n')) {
  const h = /^##\s+(.+?)\s*$/.exec(linha);
  if (h) { atual = h[1].toLowerCase().replace(/\s*\(.*\)$/, ''); secoes[atual] = []; continue; }
  if (atual) secoes[atual].push(linha);
}
const sec = (nome) => (secoes[Object.keys(secoes).find((k) => k.startsWith(nome))] || []).join('\n').trim();
const titulos = sec('título').split('\n').map((l) => /^\s*\d+[.)]\s+(.+)$/.exec(l)?.[1]).filter(Boolean);
const titulo = (titulos[Number(valor('titulo') || 1) - 1] || titulos[0] || '').slice(0, 100);
if (!titulo) { console.error('A postagem.md não tem opções de título ("## Título" com "1. ...").'); process.exit(1); }
const hashtags = sec('hashtags').split(/\s+/).filter((h) => h.startsWith('#'));
const partes = [sec('descrição')];
const itens = (t) => t.split('\n').filter((l) => /^\s*-\s+\S/.test(l)).map((l) => l.trim()).join('\n');
if (itens(sec('fontes'))) partes.push(`Fontes:\n${itens(sec('fontes'))}`);
if (itens(sec('créditos'))) partes.push(`Créditos:\n${itens(sec('créditos'))}`);
if (hashtags.length) partes.push(hashtags.join(' '));
const descricao = partes.filter(Boolean).join('\n\n').replace(/\n*Antes de postar:.*$/m, '').slice(0, 4900);
const comentario = sec('comentário fixado');

const agendar = valor('agendar');
const meta = {
  title: titulo,
  description: descricao,
  tags: hashtags.map((h) => h.slice(1)).filter((h) => h.toLowerCase() !== 'shorts'),
  privacyStatus: flag('publico') && !agendar ? 'public' : 'private',
  ...(agendar ? { publishAt: agendar } : {}),
  madeForKids: false,
  embeddable: true,
  publicStatsViewable: true,
  categoryId: '28', // Ciência e tecnologia
  language: 'pt-BR',
  containsSyntheticMedia: !flag('sem-ia'),
};
fs.mkdirSync(dirYT, { recursive: true });
const arqMeta = path.join(dirYT, 'ultimo-envio.meta.json');
fs.writeFileSync(arqMeta, JSON.stringify(meta, null, 2) + '\n');

// ---------- programa e credenciais ----------
const exe = process.platform === 'win32' ? 'youtubeuploader.exe' : 'youtubeuploader';
const local = path.join(dirYT, exe);
const noPath = spawnSync(process.platform === 'win32' ? 'where' : 'which', ['youtubeuploader'], { encoding: 'utf8' }).status === 0;
const programa = fs.existsSync(local) ? local : noPath ? 'youtubeuploader' : null;
const segredos = path.join(dirYT, 'client_secrets.json');
const capa = path.join(pasta, 'render', 'capa.png');
const cmd = [programa || 'youtubeuploader', '-filename', video, '-metaJSON', arqMeta, '-secrets', segredos,
  '-cache', path.join(dirYT, 'request.token'), '-metaJSONout', path.join(dirYT, 'ultimo-envio.resultado.json'),
  ...(flag('capa') && fs.existsSync(capa) ? ['-thumbnail', capa] : [])];

console.log(`Vídeo:       ${path.relative(raiz, video)}`);
console.log(`Título:      ${meta.title}`);
console.log(`Visibilidade: ${agendar ? `privado, publica em ${agendar}` : meta.privacyStatus === 'public' ? 'público' : 'privado'}`);
console.log(`Conteúdo sintético (IA): ${meta.containsSyntheticMedia ? 'sim' : 'não'} | Para crianças: não | Categoria: Ciência e tecnologia`);
console.log(`Descrição:\n${descricao.split('\n').map((l) => `  ${l}`).join('\n')}`);

if (flag('simular')) { console.log(`\nSimulação: nada foi enviado. Comando:\n  ${cmd.join(' ')}`); process.exit(0); }
if (!programa) { console.error('\nFalta o programa youtubeuploader: baixe em https://github.com/porjo/youtubeuploader/releases e ponha em .youtube/ (veja docs/postar.md).'); process.exit(1); }
if (!fs.existsSync(segredos)) { console.error('\nFalta .youtube/client_secrets.json (veja docs/postar.md).'); process.exit(1); }

console.log('\nEnviando… (na primeira vez o navegador abre para você autorizar o canal)');
const r = spawnSync(cmd[0], cmd.slice(1), { stdio: 'inherit' });
if (r.status !== 0) process.exit(r.status || 1);
console.log('\nEnviado. Lembre: projetos da API sem auditoria ficam com o vídeo travado como privado (docs/postar.md).');
if (comentario) console.log(`Comentário para fixar:\n  ${comentario.split('\n')[0]}`);
