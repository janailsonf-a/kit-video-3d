// Telas com texto: celular, TV, monitor, placar. O texto é desenhado num canvas com a fonte do kit e pode mudar
// ao longo do vídeo ("estados"), para mostrar números, contadores, mensagens e avisos legíveis DENTRO da cena
// (ex.: "ping 20 ms" virando "ping 180 ms" em vermelho). A tela brilha sozinha (não depende da luz da cena).

import * as THREE from 'three';
import { register, rbox, mesh } from './kit.js';

const FONTE = '"Montserrat ExtraBold", "Arial Black", Arial, sans-serif';
const temDOM = () => typeof document !== 'undefined';
const fontePronta = () => {
  try { return !temDOM() || document.fonts.check('800 40px "Montserrat ExtraBold"'); } catch { return true; }
};

// desenha fundo + linhas centralizadas; cada linha encolhe sozinha até caber na largura
function desenhar(ctx, W, H, estado, visivel, p) {
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = estado.fundo || p.fundo;
  ctx.fillRect(0, 0, W, H);
  const linhas = (estado.linhas || []).map((l) => (typeof l === 'string' ? { texto: l } : l));
  if (!visivel || !linhas.length) return;
  const margem = W * 0.07;
  const padrao = Math.min(H / (linhas.length * 1.28 + 0.3), H * 0.42);
  const tams = linhas.map((l) => {
    let t = l.tamanho ? l.tamanho * H : padrao;
    ctx.font = `800 ${t}px ${FONTE}`;
    const w = ctx.measureText(String(l.texto)).width;
    if (w > W - 2 * margem) t *= (W - 2 * margem) / w;
    return t;
  });
  const total = tams.reduce((a, t) => a + t * 1.22, 0);
  let y = (H - total) / 2;
  ctx.textBaseline = 'middle';
  ctx.textAlign = p.alinhar === 'esquerda' ? 'left' : 'center';
  const x = p.alinhar === 'esquerda' ? margem : W / 2;
  linhas.forEach((l, i) => {
    const t = tams[i];
    ctx.font = `${l.negrito === false ? 600 : 800} ${t}px ${FONTE}`;
    ctx.fillStyle = l.cor || '#ffffff';
    ctx.fillText(String(l.texto), x, y + t * 0.61);
    y += t * 1.22;
  });
}

register('tela', {
  category: 'formas',
  label: 'Tela com texto',
  description: 'Tela de celular, TV, monitor ou placar com texto LEGÍVEL dentro da cena (número, contador, preço, mensagem, aviso). Use "estados" para trocar o conteúdo no tempo (ex.: ping 20 ms → 180 ms em vermelho) e "piscar" para alerta. Brilha sozinha; a frente fica em +Z. Prefira isto a etiquetas quando o texto faz parte do objeto.',
  params: {
    largura: [0.6, 'largura da área da tela (m)'],
    altura: [0.34, 'altura da área da tela (m)'],
    fundo: ['#101820', 'cor de fundo da tela'],
    moldura: ['#1c1d21', "cor do corpo do aparelho em volta da tela ('' = sem moldura)"],
    borda: [0.025, 'espessura da moldura em volta da tela (m)'],
    profundidade: [0.02, 'espessura do aparelho (m)'],
    linhas: [[{ texto: 'PING 20 ms', cor: '#3ddc84' }], 'texto: lista de { texto, cor, tamanho (fração 0..1 da altura), negrito } (ou só strings)'],
    estados: [[], 'conteúdo que muda no tempo: [{ de: segundos, linhas: [...], fundo }]; cada um vale até o próximo "de"'],
    piscar: [0, 'piscadas por segundo do texto (0 = fixo)'],
    alinhar: ['centro', "'centro' | 'esquerda'"],
    apoiada: [false, 'true: a base fica no chão (y=0); false: centrada em y=0'],
  },
  variants: {
    celular: { largura: 0.3, altura: 0.56, borda: 0.022, fundo: '#101820' },
    celular_deitado: { largura: 0.56, altura: 0.3, borda: 0.022, fundo: '#101820' },
    tv: { largura: 1.2, altura: 0.68, borda: 0.04, moldura: '#111214', apoiada: true, linhas: [{ texto: 'AO VIVO', cor: '#ffffff' }] },
    placar: { largura: 1.6, altura: 0.6, borda: 0.06, moldura: '#2b2d31', fundo: '#0b0f14', apoiada: true, linhas: [{ texto: '2 x 1', cor: '#ffd23f' }] },
  },
  make(g, p) {
    const W0 = p.largura;
    const H0 = p.altura;
    const y0 = p.apoiada ? H0 / 2 + p.borda : 0;
    if (p.moldura) mesh(rbox(W0 + 2 * p.borda, H0 + 2 * p.borda, p.profundidade, Math.min(0.04, p.borda * 1.2)), p.moldura, { pos: [0, y0, 0], parent: g });
    const geo = new THREE.PlaneGeometry(W0, H0);
    if (!temDOM()) {
      // fora do navegador (catálogo, testes): só a superfície da tela
      const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: p.fundo }));
      m.position.set(0, y0, p.profundidade / 2 + 0.002);
      g.add(m);
      return;
    }
    const L = 1024;
    const asp = W0 / H0;
    const W = Math.round(asp >= 1 ? L : L * asp);
    const H = Math.round(asp >= 1 ? L / asp : L);
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    const tela = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
    tela.position.set(0, y0, p.profundidade / 2 + 0.002);
    g.add(tela);
    const estados = p.estados && p.estados.length ? [...p.estados].sort((a, b) => a.de - b.de) : [{ de: 0 }];
    let chave = null;
    const atualizar = (t) => {
      let i = 0;
      for (let k = 0; k < estados.length; k++) if (t >= estados[k].de) i = k;
      const visivel = !p.piscar || Math.floor(t * p.piscar * 2) % 2 === 0;
      const nova = `${i}|${visivel}|${fontePronta()}`;
      if (nova === chave) return;
      chave = nova;
      desenhar(ctx, W, H, { linhas: p.linhas, fundo: p.fundo, ...estados[i] }, visivel, p);
      tex.needsUpdate = true;
    };
    atualizar(0);
    g.userData.update = atualizar;
  },
});
