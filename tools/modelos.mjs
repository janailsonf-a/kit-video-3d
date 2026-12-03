// Indexa os modelos 3D importados (GLB/glTF) de assets/modelos/ em assets/modelos/modelos.json e atualiza o catálogo.
// Uso: npm run modelos
//
// Cada pacote fica numa pasta própria: assets/modelos/<pacote>/ (ex.: assets/modelos/kaykit-cidade/).
// Na primeira vez é criado um pacote.json em cada pasta: ajuste "escala" (para metros), "girar" (frente
// para +Z), "licenca" e "credito" e rode de novo. Instruções completas: assets/modelos/LEIA-ME.md.
//
// Cada arquivo é aberto com o mesmo GLTFLoader do player (sem as texturas, que o Node não decodifica),
// então tamanhos e nomes de animação batem com o que aparece no vídeo.

import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pasta = path.join(raiz, 'assets', 'modelos');
const saida = path.join(pasta, 'modelos.json');
const PACOTE_PADRAO = { nome: '', fonte: '', licenca: '?', credito: '', escala: 1, girar: 0 };
const AVULSOS = 'avulsos';

fs.mkdirSync(pasta, { recursive: true });

// ---------- arquivos ----------
function listar(dir, rel = '') {
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name.startsWith('.') || e.name === 'node_modules') continue;
    const r = rel ? `${rel}/${e.name}` : e.name;
    if (e.isDirectory()) out.push(...listar(path.join(dir, e.name), r));
    else if (/\.(glb|gltf)$/i.test(e.name)) out.push(r);
  }
  return out;
}

// ---------- leitura no Node: GLB em memória, sem texturas ----------
const MAGICO = 0x46546c67; // "glTF"
const JSON_CHUNK = 0x4e4f534a;
const BIN_CHUNK = 0x004e4942;

function lerGLB(buf) {
  const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  let off = 12;
  let json = null;
  let bin = null;
  while (off + 8 <= buf.byteLength) {
    const len = dv.getUint32(off, true);
    const tipo = dv.getUint32(off + 4, true);
    const dados = buf.subarray(off + 8, off + 8 + len);
    if (tipo === JSON_CHUNK) json = JSON.parse(new TextDecoder().decode(dados));
    else if (tipo === BIN_CHUNK) bin = dados;
    off += 8 + len;
  }
  if (!json) throw new Error('GLB sem bloco JSON');
  return { json, bin };
}

function montarGLB(json, bin) {
  const txt = new TextEncoder().encode(JSON.stringify(json));
  const jl = Math.ceil(txt.length / 4) * 4;
  const bl = bin ? Math.ceil(bin.length / 4) * 4 : 0;
  const total = 20 + jl + (bin ? 8 + bl : 0);
  const out = new Uint8Array(total);
  const dv = new DataView(out.buffer);
  dv.setUint32(0, MAGICO, true);
  dv.setUint32(4, 2, true);
  dv.setUint32(8, total, true);
  dv.setUint32(12, jl, true);
  dv.setUint32(16, JSON_CHUNK, true);
  out.set(txt, 20);
  out.fill(0x20, 20 + txt.length, 20 + jl);
  if (bin) {
    dv.setUint32(20 + jl, bl, true);
    dv.setUint32(24 + jl, BIN_CHUNK, true);
    out.set(bin, 28 + jl);
  }
  return out.buffer;
}

// O Node não decodifica imagens: tira as texturas (não mudam tamanho nem animações).
function semTexturas(json) {
  const limpa = (o) => {
    if (!o || typeof o !== 'object') return;
    for (const k of Object.keys(o)) {
      const v = o[k];
      if (/texture$/i.test(k) && v && typeof v === 'object' && 'index' in v) delete o[k];
      else limpa(v);
    }
  };
  for (const m of json.materials || []) limpa(m);
  delete json.textures;
  delete json.images;
  delete json.samplers;
  return json;
}

function abrir(arq) {
  const buf = fs.readFileSync(arq);
  const ehGLB = buf.length >= 12 && new DataView(buf.buffer, buf.byteOffset, 12).getUint32(0, true) === MAGICO;
  if (ehGLB) {
    const { json, bin } = lerGLB(buf);
    return { json, dados: () => montarGLB(semTexturas(json), bin) };
  }
  const json = JSON.parse(buf.toString('utf8'));
  return {
    json,
    // junta os buffers (.bin ao lado ou data:) num só, como num GLB
    dados: () => {
      semTexturas(json);
      const partes = [];
      const inicio = [];
      let total = 0;
      for (const b of json.buffers || []) {
        if (!b.uri) throw new Error('buffer sem "uri" num .gltf');
        const d = b.uri.startsWith('data:')
          ? Buffer.from(b.uri.slice(b.uri.indexOf(',') + 1), 'base64')
          : fs.readFileSync(path.join(path.dirname(arq), decodeURIComponent(b.uri)));
        inicio.push(total);
        partes.push(d);
        total += Math.ceil(d.length / 4) * 4;
      }
      const bin = new Uint8Array(total);
      partes.forEach((d, i) => bin.set(d, inicio[i]));
      for (const bv of json.bufferViews || []) {
        bv.byteOffset = (bv.byteOffset || 0) + inicio[bv.buffer];
        bv.buffer = 0;
      }
      json.buffers = total ? [{ byteLength: total }] : [];
      return montarGLB(json, total ? bin : null);
    },
  };
}

const COMPRESSAO = ['KHR_draco_mesh_compression', 'EXT_meshopt_compression', 'KHR_meshopt_compression'];

// Modelos comprimidos (Draco/Meshopt): o player decodifica no navegador; aqui basta a caixa, que o glTF já
// traz pronta no min/max de cada POSITION, combinada com as transformações dos nós.
function medirPeloJSON(json) {
  const box = new THREE.Box3();
  const v = new THREE.Vector3();
  let triangulos = 0;
  const visitar = (i, pai) => {
    const n = json.nodes[i];
    const m = new THREE.Matrix4();
    if (n.matrix) m.fromArray(n.matrix);
    else m.compose(new THREE.Vector3(...(n.translation || [0, 0, 0])), new THREE.Quaternion(...(n.rotation || [0, 0, 0, 1])), new THREE.Vector3(...(n.scale || [1, 1, 1])));
    const mundo = pai.clone().multiply(m);
    if (n.mesh !== undefined) {
      for (const p of json.meshes[n.mesh].primitives || []) {
        const a = json.accessors?.[p.attributes?.POSITION];
        if (!a?.min || !a?.max) continue;
        for (const x of [a.min[0], a.max[0]]) for (const y of [a.min[1], a.max[1]]) for (const z of [a.min[2], a.max[2]]) box.expandByPoint(v.set(x, y, z).applyMatrix4(mundo));
        triangulos += (p.indices !== undefined ? json.accessors[p.indices].count : a.count) / 3;
      }
    }
    for (const c of n.children || []) visitar(c, mundo);
  };
  for (const r of json.scenes?.[json.scene ?? 0]?.nodes || []) visitar(r, new THREE.Matrix4());
  if (box.isEmpty()) throw new Error('modelo sem malhas visíveis');
  const s = box.getSize(new THREE.Vector3());
  return {
    tamanho: [s.x, s.y, s.z].map((x) => +x.toFixed(4)),
    animacoes: (json.animations || []).map((a, i) => ({ nome: a.name || `animacao_${i}`, duracao: null })),
    esqueleto: (json.skins || []).length > 0,
    triangulos: Math.round(triangulos),
    compressao: true,
  };
}

// texturas que o modelo referencia por arquivo e que não estão na pasta
function texturasFaltando(arq) {
  try {
    const { json } = abrir(arq);
    return (json.images || []).map((i) => i.uri).filter((u) => u && !u.startsWith('data:'))
      .map((u) => decodeURIComponent(u)).filter((u) => !fs.existsSync(path.join(path.dirname(arq), u)));
  } catch { return []; }
}

const loader = new GLTFLoader();
async function medir(arq) {
  const { json, dados } = abrir(arq);
  if ((json.extensionsUsed || []).some((e) => COMPRESSAO.includes(e))) return medirPeloJSON(json);
  const gltf = await loader.parseAsync(dados(), '');
  gltf.scene.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(gltf.scene);
  if (box.isEmpty()) throw new Error('modelo sem malhas visíveis');
  const s = box.getSize(new THREE.Vector3());
  let esqueleto = false;
  let triangulos = 0;
  gltf.scene.traverse((o) => {
    if (o.isSkinnedMesh) esqueleto = true;
    if (o.isMesh && o.geometry) triangulos += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3;
  });
  return {
    tamanho: [s.x, s.y, s.z].map((v) => +v.toFixed(4)),
    animacoes: (gltf.animations || []).map((a) => ({ nome: a.name, duracao: +a.duration.toFixed(2) })),
    esqueleto,
    triangulos: Math.round(triangulos),
  };
}

// tamanho final em metros (giro e escala do pacote), igual ao que o asset "modelo" monta
function tamanhoFinal([x, y, z], pac, nome) {
  const a = ((pac.girar || 0) * Math.PI) / 180;
  const c = Math.abs(Math.cos(a));
  const s = Math.abs(Math.sin(a));
  const k = (pac.escalas && pac.escalas[nome]) || pac.escala || 1;
  return [(x * c + z * s) * k, y * k, (x * s + z * c) * k].map((v) => +v.toFixed(2));
}

// ---------- pacotes ----------
const arquivos = listar(pasta);
const porPacote = new Map();
for (const rel of arquivos) {
  const partes = rel.split('/');
  const pac = partes.length > 1 ? partes[0] : AVULSOS;
  if (!porPacote.has(pac)) porPacote.set(pac, []);
  porPacote.get(pac).push(rel);
}

const pacotes = {};
const modelos = [];
const erros = [];
const avisos = []; // texturas externas que faltam (o modelo aparece sem cor)
for (const [pac, lista] of [...porPacote].sort(([a], [b]) => a.localeCompare(b))) {
  // pacote.json: criado com valores padrão na primeira vez
  const dirPac = pac === AVULSOS ? pasta : path.join(pasta, pac);
  const arqPac = path.join(dirPac, pac === AVULSOS ? 'avulsos.json' : 'pacote.json');
  let cfg = { ...PACOTE_PADRAO, nome: pac };
  if (fs.existsSync(arqPac)) {
    try { cfg = { ...cfg, ...JSON.parse(fs.readFileSync(arqPac, 'utf8')) }; } catch (e) { erros.push({ arquivo: path.relative(pasta, arqPac), erro: `JSON inválido: ${e.message}` }); }
  } else {
    fs.writeFileSync(arqPac, JSON.stringify(cfg, null, 2) + '\n');
    console.log(`Criei ${path.relative(raiz, arqPac)}: ajuste escala, girar, licenca e credito.`);
  }

  // um id por nome de arquivo ("pacote/nome"); o mesmo modelo em GLB e glTF fica só com o GLB
  const porNome = new Map();
  for (const rel of lista) {
    const nome = path.basename(rel).replace(/\.(glb|gltf)$/i, '');
    if (!porNome.has(nome)) porNome.set(nome, []);
    porNome.get(nome).push(rel);
  }
  const escolhidos = [];
  for (const [nome, rels] of porNome) {
    const glbs = rels.filter((r) => /\.glb$/i.test(r));
    const unicos = glbs.length === 1 ? glbs : rels;
    if (unicos.length === 1) escolhidos.push({ id: `${pac}/${nome}`, rel: unicos[0] });
    else {
      for (const r of unicos) {
        const sub = r.split('/').slice(pac === AVULSOS ? 0 : 1, -1).join('-');
        escolhidos.push({ id: `${pac}/${sub ? `${sub}-` : ''}${nome}${/\.gltf$/i.test(r) && glbs.length ? '-gltf' : ''}`, rel: r });
      }
    }
  }

  let n = 0;
  for (const { id, rel } of escolhidos.sort((a, b) => a.id.localeCompare(b.id))) {
    try {
      const m = await medir(path.join(pasta, rel));
      const faltam = texturasFaltando(path.join(pasta, rel));
      for (const t of faltam) avisos.push({ pacote: pac, textura: t });
      modelos.push({ arquivo: id, caminho: rel, pacote: pac, ...m, tamanhoM: tamanhoFinal(m.tamanho, cfg, id.slice(pac.length + 1)) });
      n++;
    } catch (e) {
      erros.push({ arquivo: rel, erro: e.message });
    }
  }
  pacotes[pac] = { ...cfg, modelos: n };
}

fs.writeFileSync(saida, JSON.stringify({
  aviso: 'Gerado por npm run modelos. Não edite: ajuste o pacote.json de cada pasta e rode de novo.',
  pacotes, modelos, erros,
}, null, 2) + '\n');

// ---------- resumo ----------
const mediana = (xs) => { const s = [...xs].sort((a, b) => a - b); return s.length ? s[Math.floor(s.length / 2)] : 0; };
if (!arquivos.length) {
  console.log('Nenhum .glb/.gltf em assets/modelos. Veja assets/modelos/LEIA-ME.md para adicionar um pacote.');
} else {
  for (const [pac, cfg] of Object.entries(pacotes)) {
    const doPac = modelos.filter((m) => m.pacote === pac);
    const alt = mediana(doPac.map((m) => m.tamanhoM[1]));
    const anim = doPac.filter((m) => m.animacoes.length).length;
    console.log(`• ${pac}: ${doPac.length} modelos, licença ${cfg.licenca}, escala ${cfg.escala}, girar ${cfg.girar}°, altura típica ${alt} m${anim ? `, ${anim} com animação` : ''}`);
    if (doPac.length && (alt < 0.25 || alt > 60)) console.log(`  atenção: altura típica de ${alt} m parece fora de escala; ajuste "escala" em assets/modelos/${pac}/pacote.json`);
    if (!cfg.licenca || cfg.licenca === '?') console.log(`  atenção: preencha "licenca" (e "credito", se não for CC0) em assets/modelos/${pac}/pacote.json`);
  }
}
for (const e of erros) console.log(`  ✗ ${e.arquivo}: ${e.erro}`);
{
  const grupos = {};
  for (const a of avisos) { const k = `${a.pacote}|${a.textura}`; grupos[k] = (grupos[k] || 0) + 1; }
  for (const [k, n] of Object.entries(grupos)) {
    const [pac, tex] = k.split('|');
    const fora = /^\.\.|^[\\/]|^[a-z]:/i.test(tex) || tex.includes('\\');
    console.log(fora
      ? `  ! ${pac}: ${n} modelo(s) apontam para a textura ${tex}, fora do pacote (vem assim do original); aparecem com as cores base`
      : `  ! ${pac}: ${n} modelo(s) sem a textura ${tex}; vão aparecer sem cor (baixe de novo: npm run baixar -- extras --forcar)`);
  }
}
console.log(`Índice salvo em assets/modelos/modelos.json (${modelos.length} modelos, ${Object.keys(pacotes).length} pacotes${erros.length ? `, ${erros.length} com erro` : ''}).`);

// catálogo (o agente lê o RESUMO.md)
const r = spawnSync(process.execPath, [path.join(raiz, 'tools', 'build-catalog.mjs')], { cwd: raiz, encoding: 'utf8' });
if (r.status !== 0) {
  console.error(r.stderr || r.stdout);
  process.exit(1);
}
process.stdout.write(r.stdout);
process.exit(0);
