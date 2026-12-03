// Um comando só para produzir um vídeo do começo ao fim, no computador do criador:
//
//   node tools/produzir.mjs                          → pega o projeto-*.zip mais novo da pasta Downloads
//   node tools/produzir.mjs ~/Downloads/projeto-x.zip
//   node tools/produzir.mjs projects/<nome>          → um projeto que já está no kit
//   opções: --sim (não pergunta antes de gastar crédito de voz)  --velocidade 1.1 (padrão)  --sem-render (para depois de validar)
//           --abrir (abre a pasta render no fim)
//
// Em ordem: extrai o zip sempre na pasta do kit (de onde quer que você rode), gera a voz só se ela ainda não existir
// (e pergunta antes, mostrando quantos caracteres vai gastar), guarda uma cópia em ~/Backup-videos, monta as cenas, valida,
// renderiza e faz a capa. Projeto de vídeo longo (com compilacao.json): escreve as falas, gera a voz e monta com o
// compilar.mjs. No fim mostra título, descrição, hashtags e comentário fixado, prontos para colar no YouTube Studio.
// Só um render roda por vez (o render.mjs recusa um segundo enquanto o primeiro não termina).

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import readline from 'node:readline/promises';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const flag = (n) => args.includes(`--${n}`);
const valor = (n) => { const i = args.indexOf(`--${n}`); return i >= 0 ? args[i + 1] : undefined; };
const alvo = args.find((a) => !a.startsWith('--') && a !== valor('velocidade'));
const NODE = process.execPath;
const PY = process.platform === 'win32' ? 'python' : 'python3';
const VELOCIDADE = valor('velocidade') || '1.1';
const lerJson = (arq) => { try { return JSON.parse(fs.readFileSync(arq, 'utf8')); } catch { return null; } };
const casa = (p) => p.replace(/^~(?=$|[\\/])/, os.homedir());

class Parada extends Error {}
const parar = (msg) => { throw new Parada(msg); };

function pastaDownloads() {
  const r = spawnSync('xdg-user-dir', ['DOWNLOAD'], { encoding: 'utf8' });
  const d = (r.stdout || '').trim();
  if (r.status === 0 && d && d !== os.homedir() && fs.existsSync(d)) return d;
  for (const n of ['Downloads', 'Transferências']) { const p = path.join(os.homedir(), n); if (fs.existsSync(p)) return p; }
  return path.join(os.homedir(), 'Downloads');
}
function zipMaisNovo() {
  const dir = pastaDownloads();
  const zs = (fs.existsSync(dir) ? fs.readdirSync(dir) : []).filter((n) => /^projeto-.*\.zip$/i.test(n))
    .map((n) => ({ arq: path.join(dir, n), t: fs.statSync(path.join(dir, n)).mtimeMs })).sort((a, b) => b.t - a.t);
  return zs[0]?.arq || null;
}
function listarZip(zip) {
  const leitores = [['unzip', ['-Z1', zip]], [PY, ['-c', 'import sys,zipfile;print("\\n".join(zipfile.ZipFile(sys.argv[1]).namelist()))', zip]], ['tar', ['-tf', zip]]];
  for (const [cmd, a] of leitores) {
    const r = spawnSync(cmd, a, { encoding: 'utf8' });
    if (r.status === 0 && r.stdout.trim()) return r.stdout.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
  }
  parar('Não consegui ler o .zip. Instale o unzip (ex.: sudo apt install unzip) e tente de novo.');
}
function extrairZip(zip) {
  const extratores = [['unzip', ['-q', '-o', zip, '-d', raiz]], [PY, ['-m', 'zipfile', '-e', zip, raiz]], ['tar', ['-xf', zip, '-C', raiz]]];
  for (const [cmd, a] of extratores) {
    const r = spawnSync(cmd, a, { encoding: 'utf8' });
    if (r.status === 0) return;
  }
  parar('Não consegui extrair o .zip. Instale o unzip e tente de novo.');
}
function rodar(cmd, a, oque, cwd = raiz) {
  console.log(`\n▶ ${oque}`);
  const r = spawnSync(cmd, a, { stdio: 'inherit', cwd });
  if (r.status !== 0) parar(`${oque}: parou com erro (veja a mensagem acima).`);
}
async function confirmar(pergunta, padraoSim = true) {
  if (flag('sim')) return true;
  if (!process.stdin.isTTY) return false;             // sem terminal para perguntar: não gasta crédito
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  const r = (await rl.question(`${pergunta} ${padraoSim ? '[S/n]' : '[s/N]'} `)).trim().toLowerCase();
  rl.close();
  return r === '' ? padraoSim : ['s', 'sim', 'y', 'yes'].includes(r);
}
function audioDe(pasta) {
  const v = lerJson(path.join(pasta, 'voz.json'));
  const a = v?.audio && path.join(pasta, v.audio);
  return a && fs.existsSync(a) ? a : null;
}
function backup(pasta, nome) {
  const dest = path.join(os.homedir(), 'Backup-videos', nome);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.cpSync(pasta, dest, { recursive: true, filter: (src) => !src.split(path.sep).includes('quadros') });
  return dest;
}

// voz: só gera se faltar (ou se a narração mudou depois dela), sempre perguntando antes de gastar crédito pago
async function garantirVoz(nome, pasta) {
  const txt = path.join(pasta, 'narracao.txt');
  if (!fs.existsSync(txt)) parar(`Falta projects/${nome}/narracao.txt.`);
  const chars = fs.readFileSync(txt, 'utf8').replace(/\s+/g, ' ').trim().length;
  const provedor = (lerJson(path.join(raiz, 'config', 'voz.json')) || {}).provedor || 'elevenlabs';
  const pago = provedor !== 'kokoro';
  const audio = audioDe(pasta);
  if (audio) {
    if (fs.statSync(txt).mtimeMs <= fs.statSync(audio).mtimeMs + 1000) { console.log(`\n✓ A voz já existe (${path.basename(audio)}): não gasta crédito de novo.`); return; }
    console.log(`\n! A narracao.txt é mais nova que a voz (${path.basename(audio)}): o texto mudou depois que a voz foi gerada.`);
    if (!(await confirmar(`Gerar a voz de novo${pago ? ` (uns ${chars} caracteres do ElevenLabs)` : ''}?`, false))) { console.log('  Mantendo a voz que já existe.'); return; }
  } else if (pago && !(await confirmar(`\nVou gerar a voz no ElevenLabs: uns ${chars} caracteres. Continuar?`))) {
    parar('Parei antes de gerar a voz (nenhum crédito gasto).');
  }
  rodar(NODE, ['tools/voz.mjs', 'gerar', `projects/${nome}`, '--velocidade', VELOCIDADE], 'Gerando a voz');
}

function resumo(nome, pasta) {
  const post = path.join(pasta, 'postagem.md');
  const linhas = fs.existsSync(post) ? fs.readFileSync(post, 'utf8').split('\n') : [];
  const secoes = {};
  let atual = null;
  for (const l of linhas) {
    const h = /^##\s+(.+?)\s*$/.exec(l);
    if (h) { atual = h[1].toLowerCase(); secoes[atual] = []; continue; }
    if (atual) secoes[atual].push(l);
  }
  const sec = (ini) => (secoes[Object.keys(secoes).find((k) => k.startsWith(ini))] || []).join('\n').trim();
  const titulo = (sec('título').split('\n').map((l) => l.replace(/^\s*\d+[.)]\s+/, '').trim()).find(Boolean)) || nome;
  const descricao = sec('descrição').replace(/\n*Antes de postar:[\s\S]*$/, '').trim();
  const r = (n) => path.join(pasta, 'render', n);
  const video = ['video-com-som.mp4', 'video-final.mp4', 'video.mp4'].map(r).find((a) => fs.existsSync(a));
  const barra = '─'.repeat(64);
  console.log(`\n${barra}\nPRONTO: projects/${nome}`);
  if (video) console.log(`Vídeo:  ${path.relative(raiz, video)}`);
  if (fs.existsSync(r('capa.png'))) console.log(`Capa:   ${path.relative(raiz, r('capa.png'))}`);
  console.log(`Cópia:  ~/Backup-videos/${nome}`);
  console.log(`${barra}\nTÍTULO:\n${titulo}\n\nDESCRIÇÃO:\n${descricao}`);
  const itens = (t) => t.split('\n').filter((l) => /^\s*-\s+\S/.test(l)).map((l) => l.trim()).join('\n');
  const tags = sec('hashtags').split(/\s+/).filter((h) => h.startsWith('#')).join(' ');
  if (itens(sec('fontes'))) console.log(`\nFontes:\n${itens(sec('fontes'))}`);
  if (itens(sec('créditos'))) console.log(`\nCréditos:\n${itens(sec('créditos'))}`);
  if (tags) console.log(`\n${tags}`);
  if (sec('comentário fixado')) console.log(`\nCOMENTÁRIO PARA FIXAR:\n${sec('comentário fixado')}`);
  console.log(`${barra}\nPostar: https://studio.youtube.com (Criar > Enviar vídeos). Dá para agendar a semana toda de uma vez.\n${barra}`);
  if (flag('abrir') && fs.existsSync(path.join(pasta, 'render'))) {
    const abre = process.platform === 'win32' ? 'explorer' : process.platform === 'darwin' ? 'open' : 'xdg-open';
    spawnSync(abre, [path.join(pasta, 'render')], { stdio: 'ignore' });
  }
}

async function produzirShort(nome, pasta) {
  await garantirVoz(nome, pasta);
  backup(pasta, nome);
  if (fs.existsSync(path.join(pasta, 'gerar-storyboard.py'))) rodar(PY, ['gerar-storyboard.py'], 'Montando as cenas', pasta);
  rodar(NODE, ['tools/validar.mjs', `projects/${nome}`], 'Validando');
  if (flag('sem-render')) { console.log('\n(--sem-render: parei depois da validação.)'); return; }
  rodar(NODE, ['tools/render.mjs', `projects/${nome}`], 'Renderizando (leva uns minutos; não rode outro render junto)');
  const capa = Number(lerJson(path.join(pasta, 'storyboard.json'))?.capa ?? 1);
  rodar(NODE, ['tools/render.mjs', `projects/${nome}`, '--capa', String(Number.isFinite(capa) ? capa : 1)], 'Fazendo a capa');
  backup(pasta, nome);
  resumo(nome, pasta);
}

async function produzirLongo(nome, pasta) {
  rodar(NODE, ['tools/compilar.mjs', `projects/${nome}`, '--texto'], 'Escrevendo as falas do vídeo longo');
  await garantirVoz(nome, pasta);
  backup(pasta, nome);
  if (flag('sem-render')) { console.log('\n(--sem-render: parei antes de montar.)'); return; }
  rodar(NODE, ['tools/compilar.mjs', `projects/${nome}`], 'Montando o vídeo longo (só ffmpeg, poucos minutos)');
  backup(pasta, nome);
  resumo(nome, pasta);
}

try {
  let nomes = [];
  let zip = null;
  if (alvo && /\.zip$/i.test(alvo)) zip = path.resolve(casa(alvo));
  else if (alvo) nomes = [alvo.replace(/\\/g, '/').replace(/\/$/, '').replace(/^.*projects\//, '')];
  else {
    zip = zipMaisNovo();
    if (!zip) parar(`Não achei nenhum projeto-*.zip em ${pastaDownloads()}. Baixe o zip do vídeo ou passe o caminho dele.`);
  }

  if (zip) {
    if (!fs.existsSync(zip)) parar(`Não achei ${zip}.`);
    const entradas = listarZip(zip);
    const inseguras = entradas.filter((e) => path.isAbsolute(e) || /^[a-z]:/i.test(e) || e.split(/[\\/]/).includes('..'));
    if (inseguras.length) parar(`O zip tem caminhos estranhos (${inseguras[0]}); não vou extrair.`);
    nomes = [...new Set(entradas.map((e) => /^projects\/([^/]+)\/(narracao\.txt|compilacao\.json)$/.exec(e)?.[1]).filter(Boolean))];
    if (!nomes.length) parar(`O zip ${path.basename(zip)} não traz nenhum projeto com narração (projects/<nome>/narracao.txt).`);
    const quando = new Date(fs.statSync(zip).mtimeMs).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
    console.log(`Zip: ${zip} (baixado em ${quando})`);
    console.log(`Projeto${nomes.length > 1 ? 's' : ''}: ${nomes.join(', ')}`);
    const outros = entradas.filter((e) => !e.endsWith('/') && !nomes.some((n) => e.startsWith(`projects/${n}/`)));
    if (outros.length) console.log(`Também atualiza: ${outros.join(', ')}`);
    extrairZip(zip);
    console.log(`✓ Extraído na pasta do kit (${raiz}).`);
  }

  for (const nome of nomes) {
    const pasta = path.join(raiz, 'projects', nome);
    if (!fs.existsSync(pasta)) parar(`Não achei projects/${nome}.`);
    console.log(`\n═══ ${nome} ═══`);
    if (fs.existsSync(path.join(pasta, 'compilacao.json'))) await produzirLongo(nome, pasta);
    else await produzirShort(nome, pasta);
  }
} catch (e) {
  if (e instanceof Parada) { console.error(`\n✗ ${e.message}`); process.exitCode = 1; }
  else throw e;
}
