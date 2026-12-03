#!/usr/bin/env python3
"""Converte modelos OBJ (com .mtl e texturas ao lado) em GLB, para pacotes antigos que não trazem glTF
(ex.: Furniture Kit e Space Kit do Kenney no OpenGameArt). O tools/baixar.mjs chama sozinho.

Uso: python3 tools/obj2glb.py <pasta-com-obj> <pasta-destino>
Precisa do trimesh:  sudo apt install python3-trimesh   (ou: pip install --user trimesh)
"""
import os
import sys

try:
    import trimesh
except ImportError:
    print('FALTA_TRIMESH', file=sys.stderr)
    sys.exit(3)

orig, dest = sys.argv[1], sys.argv[2]
os.makedirs(dest, exist_ok=True)
n = 0
for raiz, _, arqs in os.walk(orig):
    for a in sorted(arqs):
        if not a.lower().endswith('.obj'):
            continue
        src = os.path.join(raiz, a)
        try:
            cena = trimesh.load(src, force='scene', process=False)  # lê o .mtl e as texturas da mesma pasta
            # coordenadas de textura inválidas (NaN) quebram o GLB: zera
            import numpy as np
            for g in cena.geometry.values():
                uv = getattr(getattr(g, 'visual', None), 'uv', None)
                if uv is not None and np.isnan(uv).any():
                    g.visual.uv = np.nan_to_num(uv, nan=0.0)
            # glTF trata material sem "metallic" como metal: deixa fosco, como o resto do kit
            for g in cena.geometry.values():
                mat = getattr(getattr(g, 'visual', None), 'material', None)
                if mat is None:
                    continue
                pbr = mat.to_pbr() if hasattr(mat, 'to_pbr') else mat
                pbr.metallicFactor = 0.0
                pbr.roughnessFactor = 0.85
                g.visual.material = pbr
            alvo = os.path.join(dest, os.path.splitext(a)[0] + '.glb')
            if os.path.exists(alvo):
                alvo = os.path.join(dest, os.path.relpath(src, orig).replace(os.sep, '-')[:-4] + '.glb')
            cena.export(alvo)
            n += 1
        except Exception as e:  # um modelo ruim não derruba o pacote
            print(f'  aviso: {a}: {e}', file=sys.stderr)
print(n)
