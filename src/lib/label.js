import * as THREE from 'three';

const FONT = '"IBM Plex Sans", system-ui, sans-serif';

/** Desenha texto num canvas e devolve a textura (com proporção). */
export function textTexture(text, o = {}) {
  const {
    size = 64,
    color = '#f4efe4',
    bg = null,
    weight = 600,
    padding = 0.35,
    radius = 0.45,
    font = FONT,
    stroke = null,
  } = o;
  const lines = String(text).split('\n');
  const canvas = document.createElement('canvas');
  const g = canvas.getContext('2d');
  g.font = `${weight} ${size}px ${font}`;
  const textW = Math.max(...lines.map((l) => g.measureText(l).width));
  const lineH = size * 1.12;
  const pad = size * padding;
  const w = Math.ceil(textW + pad * 2);
  const h = Math.ceil(lineH * lines.length + pad * 2 - (lineH - size));
  canvas.width = w;
  canvas.height = h;
  g.font = `${weight} ${size}px ${font}`;
  if (bg) {
    g.fillStyle = bg;
    const r = Math.min(h / 2, size * radius);
    g.beginPath();
    g.roundRect(0, 0, w, h, r);
    g.fill();
  }
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  lines.forEach((l, i) => {
    const y = pad + size / 2 + i * lineH;
    if (stroke) {
      g.lineWidth = size * 0.12;
      g.strokeStyle = stroke;
      g.strokeText(l, w / 2, y);
    }
    g.fillStyle = color;
    g.fillText(l, w / 2, y);
  });
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return { tex, aspect: w / h };
}

/** Rótulo que sempre olha para a câmera. `height` em unidades do mundo. */
export function makeSprite(text, height = 0.5, o = {}) {
  const { tex, aspect } = textTexture(text, o);
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, depthTest: o.depthTest ?? true });
  const s = new THREE.Sprite(mat);
  s.scale.set(height * aspect, height, 1);
  s.userData.setText = (t, o2 = {}) => {
    const next = textTexture(t, { ...o, ...o2 });
    mat.map.dispose();
    mat.map = next.tex;
    s.scale.set(height * next.aspect, height, 1);
  };
  return s;
}

/** Rótulo plano (deitado em superfícies, ex.: teclas). */
export function makePlaneLabel(text, height = 0.4, o = {}) {
  const { tex, aspect } = textTexture(text, o);
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(height * aspect, height), mat);
  return m;
}
