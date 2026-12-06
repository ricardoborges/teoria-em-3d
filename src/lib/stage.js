import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

/**
 * Um "palco" three.js ligado a um elemento da página.
 * - redimensiona sozinho
 * - só anima quando está visível na tela
 * - oferece picking (clique) sem confundir com arrastar a câmera
 */
export class Stage {
  constructor(container, opts = {}) {
    const {
      fov = 40,
      position = [0, 3, 10],
      target = [0, 0, 0],
      controls = true,
      minPolar = 0.15,
      maxPolar = Math.PI / 2.05,
      autoRotate = false,
    } = opts;

    this.container = container;
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(fov, 1, 0.1, 300);
    this.camera.position.set(...position);
    this.target = new THREE.Vector3(...target);
    this.camera.lookAt(this.target);

    if (controls) {
      this.controls = new OrbitControls(this.camera, this.renderer.domElement);
      this.controls.target.copy(this.target);
      this.controls.enableDamping = true;
      this.controls.enableZoom = false; // não sequestrar a rolagem da página
      this.controls.enablePan = false;
      this.controls.minPolarAngle = minPolar;
      this.controls.maxPolarAngle = maxPolar;
      this.controls.autoRotate = autoRotate;
      this.controls.autoRotateSpeed = 0.6;
    }

    this.updaters = [];
    this.clock = new THREE.Clock();
    this.elapsed = 0;
    this.visible = false;

    this._addDefaultLights();
    this._resize();
    new ResizeObserver(() => this._resize()).observe(container);
    new IntersectionObserver(
      ([entry]) => {
        this.visible = entry.isIntersecting;
        if (this.visible) {
          this.clock.getDelta();
          this.renderer.setAnimationLoop(() => this._tick());
        } else {
          this.renderer.setAnimationLoop(null);
          this.onHide?.();
        }
      },
      { threshold: 0.01 },
    ).observe(container);

    this._pointer = new THREE.Vector2();
    this._raycaster = new THREE.Raycaster();
  }

  _addDefaultLights() {
    this.scene.add(new THREE.HemisphereLight(0xdfe8ff, 0x1a1410, 1.1));
    const key = new THREE.DirectionalLight(0xfff1dc, 2.2);
    key.position.set(4, 8, 6);
    this.scene.add(key);
    const rim = new THREE.DirectionalLight(0x7fd8ff, 0.9);
    rim.position.set(-6, 3, -6);
    this.scene.add(rim);
  }

  _resize() {
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    if (!w || !h) return;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.onResize?.(w, h);
  }

  _tick() {
    const dt = Math.min(this.clock.getDelta(), 0.05);
    this.elapsed += dt;
    for (const fn of this.updaters) fn(dt, this.elapsed);
    this.controls?.update();
    this.renderer.render(this.scene, this.camera);
  }

  onUpdate(fn) {
    this.updaters.push(fn);
  }

  /** Raio a partir de um evento de ponteiro. Retorna a primeira interseção. */
  pick(event, objects, recursive = true) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this._pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    this._pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    this._raycaster.setFromCamera(this._pointer, this.camera);
    return this._raycaster.intersectObjects(objects, recursive)[0] ?? null;
  }

  /** Clique "de verdade" (ponteiro quase não se moveu). */
  onClick(objects, cb) {
    const el = this.renderer.domElement;
    let down = null;
    el.addEventListener('pointerdown', (e) => (down = { x: e.clientX, y: e.clientY }));
    el.addEventListener('pointerup', (e) => {
      if (!down) return;
      const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y);
      down = null;
      if (moved > 6) return;
      const list = typeof objects === 'function' ? objects() : objects;
      const hit = this.pick(e, list);
      if (hit) cb(hit, e);
    });
  }

  /** Cursor de "mãozinha" sobre objetos clicáveis. */
  hoverCursor(objects, onHover) {
    const el = this.renderer.domElement;
    let last = null;
    el.addEventListener('pointermove', (e) => {
      const list = typeof objects === 'function' ? objects() : objects;
      const hit = this.pick(e, list);
      el.style.cursor = hit ? 'pointer' : 'grab';
      const obj = hit?.object ?? null;
      if (obj !== last) {
        onHover?.(obj, last);
        last = obj;
      }
    });
    el.addEventListener('pointerleave', () => {
      onHover?.(null, last);
      last = null;
    });
  }
}

export const damp = (current, target, lambda, dt) =>
  THREE.MathUtils.lerp(current, target, 1 - Math.exp(-lambda * dt));
