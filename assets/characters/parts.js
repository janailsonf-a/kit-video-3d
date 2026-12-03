// Acessórios do personagem: cabelo, chapéus, óculos, barba e itens nas mãos.
// A cabeça é um elipsoide quase esférico (ver DIMS.head em skeleton.js). Cabelo e chapéus são
// "cascas" de esfera um pouco maiores que a cabeça, então acompanham a curva sem atravessá-la.
// Coordenadas da cabeça: a junta "head" fica na base do pescoço; o centro está em y = cy.

import * as THREE from 'three';
import { DIMS, headSurface } from './skeleton.js';
import { rbox, sphere, cylinder, torus, shell, mesh } from './helpers.js';

export const HAIR_STYLES = ['bald', 'short', 'fringe', 'long', 'ponytail', 'bun', 'curly', 'sides'];
export const HAT_TYPES = ['none', 'hardhat', 'cap', 'fone'];
export const HELD_ITEMS = ['none', 'hammer', 'clipboard', 'shovel', 'celular', 'controle', 'celular_jogo'];

const H = DIMS.head;
// encaixe do controle na mão esquerda (ajustado para a pose sit arms 'controle')
const CONTROLE = { x: -0.1, y: -0.1, z: 0.0, rx: -1.3, ry: 0, rz: 0 };
// o celular de jogo usa o mesmo encaixe, inclinado para a tela ficar de frente para o rosto
const CELULAR_JOGO = { inclina: 0.6, rz: -0.15, ry: -0.45 };
const HAT_TILT = -0.3; // chapéu e cabelo inclinados para trás: a borda da frente sobe e libera a testa
const HAIR_TILT = -0.55;

// Casca de cabelo cobrindo a cabeça. Sem chapéu: coroa inteira; com chapéu: só a nuca (o chapéu cobre o topo).
function hairShell(parent, color, covered) {
  const g = new THREE.Group();
  g.position.set(0, H.cy, 0);
  g.rotation.x = covered ? HAT_TILT : HAIR_TILT;
  g.scale.set(H.rx * 1.07, H.ry * 1.07, H.rz * 1.07);
  parent.add(g);
  const geo = covered ? shell(1.25, 0.9, Math.PI, Math.PI) : shell(0, 1.75);
  mesh(geo, color, { parent: g });
}

// `hat`: tipo de chapéu em uso. Com chapéu o topo do cabelo some (senão atravessaria o chapéu).
// O fone de ouvido passa por cima do cabelo, então o cabelo fica inteiro.
export function addHair(parent, style, color, hat = 'none') {
  if (!style || style === 'bald') return;
  const covered = hat && hat !== 'none' && hat !== 'fone';
  const cy = H.cy;

  switch (style) {
    case 'short':
      hairShell(parent, color, covered);
      break;
    case 'fringe':
      hairShell(parent, color, covered);
      if (!covered) {
        const s = headSurface(0, 0.37, 0.012);
        mesh(rbox(0.34, 0.05, 0.05, 0.02), color, { pos: s.pos, rot: [s.pitch, 0, 0], parent });
      }
      break;
    case 'long':
      hairShell(parent, color, covered);
      mesh(rbox(0.4, 0.46, 0.1, 0.04), color, { pos: [0, 0.07, -0.2], parent });
      for (const sx of [1, -1]) mesh(rbox(0.06, 0.4, 0.2, 0.03), color, { pos: [sx * 0.235, 0.14, -0.04], parent });
      break;
    case 'ponytail':
      hairShell(parent, color, covered);
      mesh(sphere(0.045), '#d94f6a', { pos: [0, 0.3, -0.225], parent });
      mesh(rbox(0.09, 0.3, 0.09, 0.03), color, { pos: [0, 0.14, -0.27], rot: [-0.18, 0, 0], parent });
      break;
    case 'bun':
      hairShell(parent, color, covered);
      if (!covered) mesh(sphere(0.1), color, { pos: [0, cy + 0.235, -0.1], parent });
      break;
    case 'curly': {
      if (covered) { hairShell(parent, color, true); break; }
      // bolinhas distribuídas sobre o alto e as costas da cabeça
      const dirs = [[0, 1, 0], [0.5, 0.85, 0.1], [-0.5, 0.85, 0.1], [0.85, 0.5, -0.1], [-0.85, 0.5, -0.1],
        [0, 0.6, -0.8], [0.55, 0.55, -0.65], [-0.55, 0.55, -0.65], [0.6, 0.8, -0.1], [-0.6, 0.8, -0.1], [0, 0.85, 0.45]];
      for (const [x, y, z] of dirs) {
        mesh(sphere(0.095), color, { pos: [x * H.rx * 0.98, cy + y * H.ry * 0.98, z * H.rz * 0.98], parent });
      }
      break;
    }
    case 'sides': { // idoso: só nuca e laterais
      const g = new THREE.Group();
      g.position.set(0, cy, 0);
      g.rotation.x = -0.1;
      g.scale.set(H.rx * 1.06, H.ry * 1.06, H.rz * 1.06);
      parent.add(g);
      mesh(shell(1.35, 0.55, Math.PI, Math.PI), color, { parent: g });
      for (const sx of [1, -1]) mesh(rbox(0.05, 0.14, 0.26, 0.02), color, { pos: [sx * 0.232, 0.25, -0.02], parent });
      break;
    }
    default:
      break;
  }
}

export function addHat(parent, type, color) {
  if (!type || type === 'none') return;
  const g = new THREE.Group();
  g.position.set(0, H.cy, 0);
  g.rotation.x = HAT_TILT;
  parent.add(g);

  if (type === 'hardhat') {
    const th = 1.4; // abertura da calota, em radianos a partir do topo
    const [sx, sy, sz] = [H.rx * 1.1, H.ry * 1.12, H.rz * 1.1];
    mesh(shell(0, th, 0, Math.PI * 2, 12, 6), color, { scale: [sx, sy, sz], parent: g });
    const baseY = sy * Math.cos(th);
    const baseR = Math.sin(th);
    mesh(cylinder(1, 1, 0.03, 12), color, { pos: [0, baseY - 0.004, 0], scale: [sx * baseR * 1.02, 1, sz * baseR * 1.02], parent: g });
    mesh(rbox(0.3, 0.02, 0.14, 0.008), color, { pos: [0, baseY, sz * baseR + 0.07], rot: [0.12, 0, 0], parent: g });
    // faixa central: meio-anel acompanhando a curva da calota
    const ridge = new THREE.Group();
    ridge.rotation.y = Math.PI / 2;
    ridge.scale.set(sz * 1.03, sy * 1.03, 1);
    g.add(ridge);
    const arc = mesh(torus(1, 0.055, Math.PI - 0.5, 4, 14), color);
    arc.rotation.z = 0.25;
    ridge.add(arc);
  } else if (type === 'cap') {
    const th = 1.35;
    const [sx, sy, sz] = [H.rx * 1.08, H.ry * 1.08, H.rz * 1.08];
    mesh(shell(0, th, 0, Math.PI * 2, 12, 6), color, { scale: [sx, sy, sz], parent: g });
    const baseY = sy * Math.cos(th);
    const baseR = Math.sin(th);
    mesh(rbox(0.28, 0.02, 0.16, 0.008), color, { pos: [0, baseY - 0.005, sz * baseR + 0.07], rot: [0.14, 0, 0], parent: g });
    mesh(sphere(0.022), color, { pos: [0, sy * 1.0, 0], parent: g });
  } else if (type === 'fone') {
    // fone de ouvido de gamer: arco por cima do cabelo, conchas nas laterais e microfone até perto da boca
    g.rotation.x = -0.1;
    const escuro = '#2a2c31';
    mesh(torus(1, 0.07, Math.PI, 6, 18), color, { scale: [H.rx * 1.16, H.ry * 1.16, 0.32], parent: g });
    for (const sx of [1, -1]) {
      const x = sx * H.rx * 1.06;
      mesh(cylinder(0.085, 0.085, 0.05, 16), color, { pos: [x + sx * 0.012, -0.03, 0], rot: [0, 0, Math.PI / 2], parent: g });
      mesh(cylinder(0.072, 0.072, 0.03, 16), escuro, { pos: [x - sx * 0.02, -0.03, 0], rot: [0, 0, Math.PI / 2], parent: g });
    }
    const ini = new THREE.Vector3(H.rx * 1.1, -0.06, 0.06);
    const fim = new THREE.Vector3(0.11, -0.1, H.rz * 0.93);
    const dir = new THREE.Vector3().subVectors(fim, ini);
    const haste = mesh(cylinder(0.009, 0.009, dir.length(), 6), escuro, { parent: g });
    haste.position.copy(ini).addScaledVector(dir, 0.5);
    haste.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
    mesh(sphere(0.022), escuro, { pos: fim.toArray(), parent: g });
  }
}

export function addGlasses(parent, color = '#222222') {
  for (const sx of [1, -1]) {
    const s = headSurface(sx * 0.1, 0.24, 0.01);
    const ring = mesh(torus(0.055, 0.008, Math.PI * 2, 4, 10), color, { pos: s.pos, parent });
    ring.rotation.order = 'YXZ';
    ring.rotation.set(s.pitch, s.yaw, 0);
  }
  const b = headSurface(0, 0.245, 0.01);
  mesh(rbox(0.05, 0.01, 0.01, 0.004), color, { pos: b.pos, parent });
}

export function addFacialHair(parent, { beard, mustache }, color) {
  if (beard) {
    // casca no queixo, abaixo da boca (a boca fica em y ≈ 0.09)
    const g = new THREE.Group();
    g.position.set(0, H.cy, 0);
    g.scale.set(H.rx * 1.04, H.ry * 1.04, H.rz * 1.04);
    parent.add(g);
    mesh(shell(2.35, 0.7, 0, Math.PI, 12, 4), color, { parent: g });
  }
  if (mustache) {
    const s = headSurface(0, 0.135, 0.012);
    mesh(rbox(0.12, 0.028, 0.03, 0.01), color, { pos: s.pos, rot: [s.pitch, 0, 0], parent });
  }
}

// Itens ficam presos na junta da mão. O "grip" é o ponto de pegada.
export function addHeld(handJoint, kind) {
  if (!kind || kind === 'none') return;
  const wood = '#9b6a3c';
  const steel = '#6b6f76';
  if (kind === 'hammer') {
    // aponta para frente com o braço pendurado; vira "martelo para cima" com o braço levantado
    const g = new THREE.Object3D();
    g.position.set(0, -0.04, 0);
    g.rotation.x = -Math.PI / 2;
    handJoint.add(g);
    mesh(rbox(0.035, 0.3, 0.035, 0.012), wood, { pos: [0, -0.06, 0], parent: g });
    mesh(rbox(0.15, 0.07, 0.07, 0.02), steel, { pos: [0, -0.22, 0], parent: g });
  } else if (kind === 'clipboard') {
    const g = new THREE.Object3D();
    g.position.set(0, -0.02, 0.0);
    handJoint.add(g);
    mesh(rbox(0.22, 0.3, 0.02, 0.008), '#8a5a2b', { pos: [0, -0.1, 0.07], parent: g });
    mesh(rbox(0.18, 0.25, 0.012, 0.004), '#f5f5f0', { pos: [0, -0.1, 0.085], parent: g });
    mesh(rbox(0.08, 0.03, 0.02, 0.006), '#9aa0a6', { pos: [0, 0.04, 0.085], parent: g });
  } else if (kind === 'celular') {
    // celular: corpo escuro e tela que brilha, do mesmo lado da folha da prancheta (virada para o rosto
    // com o braço levantado, ex.: clip read_clipboard na camada dos braços)
    const g = new THREE.Object3D();
    g.position.set(0, -0.03, 0);
    handJoint.add(g);
    mesh(rbox(0.12, 0.23, 0.022, 0.016), '#20232a', { pos: [0, -0.09, 0.05], parent: g });
    const tela = new THREE.Mesh(rbox(0.1, 0.2, 0.004, 0.01),
      new THREE.MeshStandardMaterial({ color: '#9ad8ff', emissive: '#4fb4ff', emissiveIntensity: 0.9, roughness: 0.35 }));
    tela.position.set(0, -0.09, 0.0625);
    g.add(tela);
  } else if (kind === 'celular_jogo') {
    // celular deitado nas duas mãos, para jogar (pose sit arms 'jogo'): mesmo encaixe do controle, tela virada para o rosto
    const g = new THREE.Object3D();
    g.position.set(CONTROLE.x, CONTROLE.y, CONTROLE.z);
    g.rotation.set(CONTROLE.rx + CELULAR_JOGO.inclina, CONTROLE.ry + CELULAR_JOGO.ry, CONTROLE.rz + CELULAR_JOGO.rz);
    handJoint.add(g);
    mesh(rbox(0.2, 0.014, 0.094, 0.014), '#20232a', { pos: [0, 0, 0], parent: g });
    const tela = new THREE.Mesh(rbox(0.18, 0.004, 0.078, 0.008),
      new THREE.MeshStandardMaterial({ color: '#9ad8ff', emissive: '#4fb4ff', emissiveIntensity: 0.9, roughness: 0.35 }));
    tela.position.set(0, 0.008, 0);
    g.add(tela);
  } else if (kind === 'controle') {
    // controle de videogame segurado com as duas mãos (pose sit arms 'controle'): preso à mão esquerda,
    // atravessado na frente do corpo até a mão direita
    const g = new THREE.Object3D();
    g.position.set(CONTROLE.x, CONTROLE.y, CONTROLE.z);
    g.rotation.set(CONTROLE.rx, CONTROLE.ry, CONTROLE.rz);
    handJoint.add(g);
    const escuro = '#25272d';
    mesh(rbox(0.19, 0.045, 0.085, 0.02), escuro, { pos: [0, 0, 0], parent: g });
    mesh(rbox(0.055, 0.05, 0.1, 0.024), escuro, { pos: [-0.075, -0.012, 0.02], parent: g });
    mesh(rbox(0.055, 0.05, 0.1, 0.024), escuro, { pos: [0.075, -0.012, 0.02], parent: g });
    mesh(rbox(0.028, 0.018, 0.028, 0.012), '#5b606b', { pos: [-0.04, 0.028, -0.012], parent: g });
    mesh(rbox(0.028, 0.018, 0.028, 0.012), '#5b606b', { pos: [0.02, 0.028, 0.012], parent: g });
    [['#3ddc84', 0.055, -0.002], ['#e5383b', 0.073, -0.016], ['#2f86e0', 0.037, -0.016], ['#ffd23f', 0.055, -0.03]].forEach(([c, x, z]) =>
      mesh(rbox(0.014, 0.012, 0.014, 0.006), c, { pos: [x, 0.026, z], parent: g }));
  } else if (kind === 'shovel') {
    const g = new THREE.Object3D();
    g.position.set(0, -0.04, 0);
    handJoint.add(g);
    mesh(rbox(0.035, 0.8, 0.035, 0.012), wood, { pos: [0, -0.2, 0], parent: g });
    mesh(rbox(0.09, 0.04, 0.04, 0.012), wood, { pos: [0, 0.2, 0], parent: g });
    mesh(rbox(0.16, 0.22, 0.025, 0.01), steel, { pos: [0, -0.7, 0], parent: g });
  }
}
