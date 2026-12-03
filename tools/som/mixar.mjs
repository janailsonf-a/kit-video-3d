// Trilha sonora final do vídeo: narração + música de fundo (que abaixa sozinha quando a voz fala)
// + efeitos sonoros CC0 colocados nos momentos do storyboard (cortes, coisas aparecendo, destaques).
// O resultado sai masterizado em -14 LUFS com pico em -1,5 dBTP, o nível comum de Shorts.
//
// Biblioteca (baixe com `npm run baixar -- sons`):
//   assets/sons/efeitos/sounds.json   efeitos do wyzowl/sfx-kit (CC0), cada um com ponto de sincronia e nível
//   assets/sons/musica/musicas.json   trilhas (id, arquivo, clima, lufs, licença, crédito)
//
// No storyboard: "som": { "trilha": "tecnologia", "efeitos": "auto", "volumeTrilha": 0, "volumeEfeitos": 0,
//                         "extras": [{ "em": 12.3, "efeito": "notification-message-in-soft" }] }
// Em objetos, elementos e textos: "som": "<id do efeito>" troca o som automático; "som": false tira.

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawnSync } from 'node:child_process';

const num = (x) => typeof x === 'number' && Number.isFinite(x);

// ---------- biblioteca ----------
export function lerBiblioteca(raiz) {
  const dirEf = path.join(raiz, 'assets', 'sons', 'efeitos');
  const dirMu = path.join(raiz, 'assets', 'sons', 'musica');
  const efeitos = new Map();
  const categorias = new Map();
  const arqEf = path.join(dirEf, 'sounds.json');
  if (fs.existsSync(arqEf)) {
    for (const s of JSON.parse(fs.readFileSync(arqEf, 'utf8')).sounds || []) {
      efeitos.set(s.id, { ...s, caminho: path.join(dirEf, s.file) });
      if (!categorias.has(s.category)) categorias.set(s.category, []);
      categorias.get(s.category).push(s.id);
    }
  }
  const arqMu = path.join(dirMu, 'musicas.json');
  const musicas = fs.existsSync(arqMu) ? JSON.parse(fs.readFileSync(arqMu, 'utf8')).musicas || [] : [];
  return { dirEf, dirMu, efeitos, categorias, musicas, temEfeitos: efeitos.size > 0 };
}

// "whoosh-medium-soft" (id) ou "whooshes" (categoria: escolhe a variação mais suave/média)
export function resolverEfeito(bib, nome) {
  if (!nome) return null;
  if (bib.efeitos.has(nome)) return bib.efeitos.get(nome);
  const ids = bib.categorias.get(nome);
  if (!ids) return null;
  const pref = ids.find((i) => /medium-soft|soft/.test(i)) || ids.find((i) => /medium/.test(i)) || ids[0];
  return bib.efeitos.get(pref);
}

export function resolverTrilha(bib, nome) {
  if (!nome || nome === 'nenhuma') return null;
  const m = bib.musicas.find((x) => x.id === nome);
  if (m) return { ...m, caminho: path.join(bib.dirMu, m.arquivo) };
  // arquivo solto em assets/sons/musica (ex.: baixado da Biblioteca de Áudio do YouTube)
  for (const ext of ['', '.mp3', '.wav', '.ogg', '.m4a', '.flac']) {
    const c = path.join(bib.dirMu, nome + ext);
    if (fs.existsSync(c) && fs.statSync(c).isFile()) return { id: nome, arquivo: path.basename(c), caminho: c, licenca: '?', credito: '' };
  }
  return null;
}

// ---------- eventos ----------
const ICONES = {
  x: 'notification-error-soft', proibido: 'notification-error-soft', v: 'notification-success-soft', alerta: 'notification-alert-soft',
  exclamacao: 'notification-attention-soft', interrogacao: 'notification-attention-soft', dinheiro: 'money', relogio: 'time',
  estrela: 'shimmer-short-soft', coracao: 'pop-medium-bubble', lampada: 'shimmer-short-bright', raio: 'impact-light-firm', fogo: 'impact-light-soft',
};
const TEXTOS = { destaque: 'impact-light-firm', pergunta: 'notification-attention-soft' };

// Regras (tiradas de kits de motion design): corte de cena = whoosh suave que termina 2 quadros antes do corte;
// clarão = impacto leve no corte; algo aparecendo = pop no quadro; destaque = impacto; pergunta final = sininho.
export function eventosDoStoryboard(sb) {
  const fps = sb.formato?.fps || 30;
  const ev = [];
  const cenas = sb.cenas || [];
  cenas.forEach((c, i) => {
    if (i > 0) {
      const curta = c.inicio - cenas[i - 1].inicio < 2.2;
      ev.push({ t: c.inicio - 2 / fps, efeito: curta ? 'whoosh-fast-soft' : 'whoosh-medium-soft', motivo: 'corte de cena', prio: 3 });
      if (c.transicao === 'flash') ev.push({ t: c.inicio, efeito: 'impact-light-soft', motivo: 'clarão', prio: 3 });
    }
    for (const o of c.objetos || []) {
      if (o.som === false) continue;
      if (o.som) ev.push({ t: num(o.aparece) ? o.aparece : c.inicio, efeito: o.som, motivo: `objeto ${o.id}`, prio: 4 });
      else if (num(o.aparece) && o.aparece > c.inicio + 0.15) ev.push({ t: o.aparece, efeito: 'pop-medium-in', motivo: `${o.id} aparece`, prio: 1 });
    }
    for (const e of c.elementos || []) {
      if (e.som === false) continue;
      const t = num(e.de) ? e.de : c.inicio;
      if (e.som) { ev.push({ t, efeito: e.som, motivo: `${e.tipo} ${e.texto || e.icone || ''}`.trim(), prio: 4 }); continue; }
      if (t <= c.inicio + 0.12) continue; // já está na tela no corte: o whoosh do corte basta
      const efeito = e.tipo === 'icone' ? ICONES[e.icone] || 'pop-small-in' : e.tipo === 'seta' ? 'swish-soft' : 'pop-small-in';
      ev.push({ t, efeito, motivo: `${e.tipo} ${e.texto || e.icone || ''}`.trim(), prio: 1 });
    }
    for (const x of c.textos || []) {
      if (x.som === false) continue;
      const efeito = x.som || TEXTOS[x.estilo];
      if (!efeito) continue;
      ev.push({ t: num(x.de) ? x.de : c.inicio, efeito, motivo: `texto ${x.estilo}`, prio: x.som ? 4 : 2 });
    }
  });
  for (const x of sb.som?.extras || []) ev.push({ t: x.em, efeito: x.efeito, volume: x.volume || 0, motivo: 'extra', prio: 5 });
  return ev.filter((e) => num(e.t) && e.t >= 0 && e.t < (sb.duracao || Infinity)).sort((a, b) => a.t - b.t);
}

// sons colados demais viram ruído: mantém o mais importante quando dois caem a menos de 0,25 s
function espacar(ev) {
  const fica = [];
  for (const e of [...ev].sort((a, b) => b.prio - a.prio || a.t - b.t)) {
    if (e.prio >= 4 || !fica.some((f) => Math.abs(f.t - e.t) < 0.25)) fica.push(e);
  }
  return fica.sort((a, b) => a.t - b.t);
}

// ---------- medições ----------
function lufs(arquivo) {
  const r = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', arquivo, '-map', '0:a', '-af', 'ebur128=framelog=quiet', '-f', 'null', '-'], { encoding: 'utf8' });
  const m = /I:\s+(-?[\d.]+) LUFS/.exec(r.stderr || '');
  return m ? Number(m[1]) : null;
}

function rodar(args, oque) {
  const r = spawnSync('ffmpeg', args, { encoding: 'utf8', maxBuffer: 1 << 26 });
  if (r.status !== 0) throw new Error(`ffmpeg falhou ao ${oque}: ${(r.stderr || '').split('\n').slice(-8).join('\n')}`);
  return r.stderr || '';
}

// ---------- mix ----------
export function mixarSom({ raiz, pasta, sb, saida, log = () => {} }) {
  const cfg = sb.som || {};
  const bib = lerBiblioteca(raiz);
  const D = Number(sb.duracao);
  const voz = sb.audio ? path.join(pasta, sb.audio) : null;
  const temVoz = voz && fs.existsSync(voz);
  const vozI = (temVoz && lufs(voz)) || -20;

  const palavras = sb.palavras && fs.existsSync(path.join(pasta, sb.palavras)) ? JSON.parse(fs.readFileSync(path.join(pasta, sb.palavras), 'utf8')) : [];
  const sobreVoz = (t, dur) => palavras.some((w) => w.fim > t && w.inicio < t + dur * 0.5);

  const trilha = resolverTrilha(bib, cfg.trilha);
  if (cfg.trilha && cfg.trilha !== 'nenhuma' && !trilha) throw new Error(`Trilha "${cfg.trilha}" não encontrada em assets/sons/musica (rode npm run baixar -- sons ou confira o nome).`);

  let eventos = [];
  if (cfg.efeitos !== 'nenhum' && cfg.efeitos !== false) {
    if (!bib.temEfeitos) log('Aviso: biblioteca de efeitos não instalada (npm run baixar -- sons); o vídeo sai só com voz e trilha.');
    else eventos = espacar(eventosDoStoryboard(sb));
  } else {
    eventos = espacar(eventosDoStoryboard({ ...sb, cenas: [] })); // só os extras
  }
  const usados = [];
  for (const e of eventos) {
    const s = resolverEfeito(bib, e.efeito);
    if (!s) { log(`Aviso: efeito "${e.efeito}" não existe (${e.motivo}); ignorado.`); continue; }
    const inicio = Math.max(0, e.t - (s.sync?.at || 0));
    let ganho = vozI + 2 + (cfg.volumeEfeitos || 0) + (e.volume || 0) - (s.level?.lufs ?? -18);
    if (sobreVoz(inicio, s.duration || 0.5)) ganho += s.under_voiceover_db || -3;
    usados.push({ ...e, som: s, inicio, ganho });
  }

  // entradas: 0 = voz (ou silêncio), 1 = trilha (opcional), depois um arquivo por efeito
  const args = ['-y', '-hide_banner', '-loglevel', 'error'];
  if (temVoz) args.push('-i', voz);
  else args.push('-f', 'lavfi', '-t', String(D), '-i', 'anullsrc=r=48000:cl=stereo');
  if (trilha) args.push('-stream_loop', '-1', '-i', trilha.caminho);
  const base = trilha ? 2 : 1;
  for (const u of usados) args.push('-i', u.som.caminho);

  const fmt = 'aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo';
  const partes = [];
  const mix = ['[voz]'];
  if (trilha) {
    const musI = trilha.lufs ?? lufs(trilha.caminho) ?? -16;
    const g = vozI - 7 + (cfg.volumeTrilha || 0) - musI;
    partes.push(`[0:a]${fmt},apad=whole_dur=${D},atrim=0:${D},asplit=2[voz][chave]`);
    partes.push(`[1:a]${fmt},volume=${g.toFixed(2)}dB,atrim=0:${D},afade=t=in:st=0:d=0.3,afade=t=out:st=${Math.max(0, D - 1.2).toFixed(2)}:d=1.2[mus]`);
    partes.push('[mus][chave]sidechaincompress=threshold=0.015:ratio=6:attack=20:release=450[musd]');
    mix.push('[musd]');
  } else {
    partes.push(`[0:a]${fmt},apad=whole_dur=${D},atrim=0:${D}[voz]`);
  }
  usados.forEach((u, i) => {
    const ms = Math.round(u.inicio * 1000);
    partes.push(`[${base + i}:a]${fmt},volume=${u.ganho.toFixed(2)}dB,adelay=${ms}:all=1[s${i}]`);
    mix.push(`[s${i}]`);
  });
  partes.push(`${mix.join('')}amix=inputs=${mix.length}:normalize=0:duration=first:dropout_transition=0,atrim=0:${D}[pre]`);

  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'kit-som-'));
  const pre = path.join(tmp, 'pre.wav');
  rodar([...args, '-filter_complex', partes.join(';'), '-map', '[pre]', '-c:a', 'pcm_f32le', pre], 'misturar voz, trilha e efeitos');

  // masterização: mede e ajusta (duas passadas do loudnorm)
  const alvo = 'I=-14:TP=-1.5:LRA=11';
  const med = rodar(['-hide_banner', '-nostats', '-i', pre, '-af', `loudnorm=${alvo}:print_format=json`, '-f', 'null', '-'], 'medir o volume');
  const m = JSON.parse(med.slice(med.lastIndexOf('{'), med.lastIndexOf('}') + 1));
  const destino = saida || path.join(pasta, 'render', 'audio-mix.wav');
  fs.mkdirSync(path.dirname(destino), { recursive: true });
  rodar(['-y', '-hide_banner', '-loglevel', 'error', '-i', pre, '-af',
    `loudnorm=${alvo}:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true`,
    '-ar', '48000', '-c:a', 'pcm_s16le', destino], 'masterizar');
  fs.rmSync(tmp, { recursive: true, force: true });

  const creditos = [];
  if (trilha && trilha.credito && !/^cc0$/i.test(trilha.licenca || '')) creditos.push(trilha.credito);
  if (trilha && (!trilha.licenca || trilha.licenca === '?')) log(`Aviso: confira a licença da trilha "${trilha.arquivo}" antes de postar.`);
  return { arquivo: destino, eventos: usados.map(({ t, efeito, motivo, som }) => ({ t: +t.toFixed(2), efeito: som.id, motivo })), trilha: trilha?.id || null, creditos };
}

// volume (LUFS) e duração de um áudio
export function medirAudio(arquivo) {
  const d = spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', arquivo], { encoding: 'utf8' });
  return { lufs: lufs(arquivo), duracao: Number(Number(d.stdout).toFixed(1)) || null };
}

// créditos dos pacotes de modelos 3D usados no storyboard cuja licença pede crédito (CC BY, NASA...)
export function creditosDosModelos(raiz, sb) {
  const arq = path.join(raiz, 'assets', 'modelos', 'modelos.json');
  if (!fs.existsSync(arq)) return [];
  const m = JSON.parse(fs.readFileSync(arq, 'utf8'));
  const usados = new Set();
  for (const c of sb.cenas || []) for (const o of c.objetos || []) if (o.asset === 'modelo' && o.params?.arquivo) usados.add(String(o.params.arquivo).replace(/^\.?\/?(assets\/modelos\/)?/, '').split('/')[0]);
  return [...usados].map((p) => m.pacotes?.[p]).filter((cfg) => cfg && cfg.credito && !/^cc0$/i.test(cfg.licenca || '')).map((cfg) => cfg.credito);
}

// põe os créditos que a licença pede (ex.: música CC BY) no fim da postagem.md, uma vez só
export function registrarCreditos(pasta, creditos) {
  const arq = path.join(pasta, 'postagem.md');
  if (!creditos.length || !fs.existsSync(arq)) return false;
  let txt = fs.readFileSync(arq, 'utf8');
  const faltam = creditos.filter((c) => !txt.includes(c));
  if (!faltam.length) return false;
  if (!/^## Créditos/m.test(txt)) txt = `${txt.replace(/\s*$/, '')}\n\n## Créditos\n`;
  txt = `${txt.replace(/\s*$/, '')}\n${faltam.map((c) => `- ${c}`).join('\n')}\n`;
  fs.writeFileSync(arq, txt);
  return true;
}
