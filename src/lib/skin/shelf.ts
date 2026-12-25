/**
 * Ten cloth-bound books, modelled in three.js. The cloth is woven and the titles
 * are foil: metal laid on thread, so they only light up when the light finds them.
 * On a wide screen they stand on a shelf; on a tall one they lie in a pile.
 */
import * as THREE from 'three';
import type { Volume } from './volumes';

const H = 10;
const DEEP = 7;

function canvas(w: number, h: number) {
	const el = document.createElement('canvas');
	el.width = w;
	el.height = h;
	return [el, el.getContext('2d')!] as const;
}

/** Linen, close up: threads over and under, none quite the same. */
function weave() {
	const S = 512;
	const N = 64;
	const [el, c] = canvas(S, S);
	const img = c.createImageData(S, S);
	const rnd = (a: number, b: number) => {
		const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
		return v - Math.floor(v);
	};
	const cell = S / N;
	for (let y = 0; y < S; y++)
		for (let x = 0; x < S; x++) {
			const [i, j] = [Math.floor(x / cell), Math.floor(y / cell)];
			const [u, v] = [(x / cell) % 1, (y / cell) % 1];
			const over = (i + j) % 2 === 0;
			const across = Math.sin(Math.PI * (over ? v : u));
			const along = Math.sin(Math.PI * (over ? u : v));
			const slub = over ? rnd(j, 3) : rnd(i, 9);
			const h = Math.pow(across, 0.7) * (0.55 + 0.45 * along) * (0.93 + 0.07 * slub);
			const k = (h * 0.9 + rnd(x, y) * 0.1) * 255;
			img.data.set([k, k, k, 255], (y * S + x) * 4);
		}
	c.putImageData(img, 0, 0);
	return el;
}

interface Print {
	cloth: string;
	/** Draws the foil in white on nothing; the canvas is `w` × `h` units. */
	foil: (c: CanvasRenderingContext2D) => void;
	w: number;
	h: number;
}

/** Colour, relief, metal and polish for one face, from its cloth and its foil. */
function finish(linen: HTMLCanvasElement, { cloth, foil, w, h }: Print, dpu: number) {
	const [W, HH] = [Math.round(w * dpu), Math.round(h * dpu)];
	const [mask, m] = canvas(W, HH);
	m.scale(dpu, dpu);
	m.fillStyle = m.strokeStyle = '#fff';
	foil(m);
	const tile = 0.98 * dpu;
	const lay = (c: CanvasRenderingContext2D, alpha: number, mode: GlobalCompositeOperation) => {
		c.save();
		c.globalAlpha = alpha;
		c.globalCompositeOperation = mode;
		for (let y = 0; y < HH; y += tile)
			for (let x = 0; x < W; x += tile) c.drawImage(linen, x, y, tile + 0.5, tile + 0.5);
		c.restore();
	};
	const tint = (color: string) => {
		const [t, c] = canvas(W, HH);
		c.drawImage(mask, 0, 0);
		c.globalCompositeOperation = 'source-in';
		c.fillStyle = color;
		c.fillRect(0, 0, W, HH);
		return t;
	};
	const [col, c] = canvas(W, HH);
	c.fillStyle = cloth;
	c.fillRect(0, 0, W, HH);
	lay(c, 0.3, 'overlay');
	c.drawImage(tint('#f0d9a8'), 0, 0);
	// Relief: the weave, pressed flat where the foil went on.
	const [rel, r] = canvas(W, HH);
	lay(r, 1, 'source-over');
	r.globalAlpha = 0.95;
	r.drawImage(tint('#2c2c2c'), 0, 0);
	// Metal in blue, roughness in green.
	const [orm, o] = canvas(W, HH);
	o.fillStyle = 'rgb(255,226,0)';
	o.fillRect(0, 0, W, HH);
	o.drawImage(tint('rgb(255,74,255)'), 0, 0);
	const tex = (el: HTMLCanvasElement, srgb = false) => {
		const t = new THREE.CanvasTexture(el);
		if (srgb) t.colorSpace = THREE.SRGBColorSpace;
		t.anisotropy = 8;
		return t;
	};
	const ormT = tex(orm);
	return new THREE.MeshPhysicalMaterial({
		map: tex(col, true),
		bumpMap: tex(rel),
		bumpScale: 1.2,
		metalnessMap: ormT,
		roughnessMap: ormT,
		metalness: 1,
		roughness: 1,
		sheen: 0.35,
		sheenRoughness: 0.6,
		sheenColor: new THREE.Color(cloth)
	});
}

function room(r: THREE.WebGLRenderer) {
	const s = new THREE.Scene();
	s.background = new THREE.Color(0x2b2a29);
	const box = (w: number, h: number, at: [number, number, number], c: [number, number, number]) => {
		const m = new THREE.Mesh(
			new THREE.PlaneGeometry(w, h),
			new THREE.MeshBasicMaterial({ color: new THREE.Color(...c), side: 2 })
		);
		m.position.set(...at);
		m.lookAt(0, 0, 0);
		s.add(m);
	};
	box(5, 9, [-8, 5, 6], [7, 6.5, 5.8]);
	box(3, 10, [9, 0, 5], [2, 2.1, 2.4]);
	box(1.6, 12, [-1.5, 1, 11], [3.4, 3.1, 2.7]);
	const p = new THREE.PMREMGenerator(r);
	const t = p.fromScene(s, 0.03).texture;
	p.dispose();
	return t;
}

const SERIF = "'Noto Serif TC', 'Songti TC', serif";

export interface Spot {
	x: number;
	y: number;
	w: number;
	h: number;
}

export class Shelf {
	#r: THREE.WebGLRenderer;
	#scene = new THREE.Scene();
	#cam = new THREE.PerspectiveCamera(20, 1, 1, 300);
	#key: THREE.DirectionalLight;
	#books: { g: THREE.Group; mats: THREE.Material[]; out: number; aim: number; v: number }[] = [];
	#linen = weave();
	#floor: THREE.Mesh;
	#pile = false;
	#raf = 0;
	#look = [0, 0];
	#lookAim = [0, 0];
	#night: number;
	#nightAim: number;
	#calm: boolean;
	#gone = false;
	#born = 0;
	#spots: Spot[] = [];

	constructor(
		canvasEl: HTMLCanvasElement,
		private vols: Volume[],
		private counts: string[],
		{ night, calm }: { night: boolean; calm: boolean }
	) {
		const r = new THREE.WebGLRenderer({ canvas: canvasEl, antialias: true, alpha: true });
		this.#r = r;
		r.toneMapping = THREE.ACESFilmicToneMapping;
		r.shadowMap.enabled = true;
		r.shadowMap.type = THREE.PCFShadowMap;
		this.#calm = calm;
		this.#night = this.#nightAim = night ? 1 : 0;
		this.#scene.environment = room(r);
		const k = new THREE.DirectionalLight(0xfff1dd, 1);
		k.castShadow = true;
		k.shadow.mapSize.set(2048, 2048);
		k.shadow.radius = 9;
		k.shadow.bias = -0.0004;
		k.shadow.normalBias = 0.03;
		k.shadow.camera.near = 1;
		k.shadow.camera.far = 90;
		this.#key = k;
		this.#scene.add(k, k.target);
		this.#floor = new THREE.Mesh(
			new THREE.PlaneGeometry(300, 60).rotateX(-Math.PI / 2),
			new THREE.ShadowMaterial({ opacity: 0.3 })
		);
		this.#floor.receiveShadow = true;
		this.#scene.add(this.#floor);
	}

	/** Bind the ten volumes, once the title face has arrived. */
	bind(pile: boolean) {
		this.#pile = pile;
		for (const b of this.#books) {
			this.#scene.remove(b.g);
			for (const m of b.mats) this.#drop(m);
			b.g.traverse((o) => o instanceof THREE.Mesh && o.geometry.dispose());
		}
		this.#books = this.vols.map((v, i) => this.#book(v, i));
		this.#born = performance.now();
	}

	#drop(m: THREE.Material) {
		const p = m as THREE.MeshPhysicalMaterial;
		for (const t of [p.map, p.bumpMap, p.metalnessMap]) t?.dispose();
		m.dispose();
	}

	#book(v: Volume, i: number) {
		const T = v.thick * 1.55;
		const h = H * v.tall;
		const g = new THREE.Group();
		this.#scene.add(g);
		const n = String(i + 1);
		const pile = this.#pile;
		const spine = finish(
			this.#linen,
			{
				cloth: v.cloth,
				w: T * 1.18,
				h,
				foil: (c) => {
					const w = T * 1.18;
					const rule = (y: number, t: number) => c.fillRect(0, y, w, t);
					for (const y of [0.55, h - 0.82]) {
						rule(y, 0.05);
						rule(y + 0.13, 0.14);
						rule(y + 0.35, 0.05);
					}
					c.textAlign = 'center';
					c.textBaseline = 'middle';
					const size = Math.min(1.02, T * 0.62);
					if (pile) {
						// Lying down, the title runs along the spine.
						c.save();
						c.translate(w / 2, h / 2);
						c.rotate(Math.PI / 2);
						c.font = `600 ${T * 0.56}px ${SERIF}`;
						c.textAlign = 'left';
						[...v.label].forEach((ch, k) => c.fillText(ch, -h * 0.36 + k * T * 0.74, 0));
						c.textAlign = 'right';
						c.font = `500 ${T * 0.27}px ${SERIF}`;
						if (this.counts[i]) c.fillText(this.counts[i], h * 0.36, 0);
						c.restore();
						return;
					}
					c.font = `600 ${size}px ${SERIF}`;
					[...v.label].forEach((ch, k) => c.fillText(ch, w / 2, h * 0.235 + k * size * 1.26));
					c.font = `500 ${size * 0.42}px ${SERIF}`;
					c.fillText(n, w / 2, h - 1.35);
				}
			},
			pile ? 96 : 104
		);
		const W = DEEP;
		const front = finish(
			this.#linen,
			{
				cloth: v.cloth,
				w: W,
				h,
				foil: (c) => {
					c.lineWidth = 0.05;
					c.strokeRect(0.45, 0.45, W - 0.9, h - 0.9);
					c.lineWidth = 0.02;
					c.strokeRect(0.58, 0.58, W - 1.16, h - 1.16);
					c.textAlign = 'center';
					c.font = `600 1.1px ${SERIF}`;
					c.fillText(v.label, W / 2, h * 0.36);
				}
			},
			56
		);
		const plain = new THREE.MeshStandardMaterial({ color: v.cloth, roughness: 0.9 });
		const paper = new THREE.MeshStandardMaterial({ color: 0xe9e4d8, roughness: 0.95 });
		const add = (geo: THREE.BufferGeometry, m: THREE.Material | THREE.Material[], z = 0, x = 0) => {
			const mesh = new THREE.Mesh(geo, m);
			mesh.position.set(x, 0, z);
			mesh.castShadow = mesh.receiveShadow = true;
			g.add(mesh);
			return mesh;
		};
		// Boards either side, pages between them, and a spine with a slight round.
		for (const s of [-1, 1])
			add(
				new THREE.BoxGeometry(0.16, h, W),
				[front, front, plain, plain, plain, plain],
				-W / 2,
				s * (T / 2 - 0.08)
			);
		add(new THREE.BoxGeometry(T - 0.32, h - 0.45, W - 0.35), paper, -W / 2 - 0.05);
		const R = T * 1.05;
		const half = Math.asin(T / 2 / R);
		const back = new THREE.CylinderGeometry(R, R, h, 40, 1, true, -half, half * 2);
		const face = add(back, spine, -Math.cos(half) * R + 0.02);
		face.castShadow = true;
		return { g, mats: [spine, front, plain, paper], out: 0, aim: 0, v: 0 };
	}

	place(w: number, h: number, bottom: number) {
		const r = this.#r;
		r.setPixelRatio(
			Math.min(
				devicePixelRatio || 1,
				document.documentElement.dataset.lite ? 1 : 2,
				Math.sqrt(2.8e6 / (w * h))
			)
		);
		r.setSize(w, h, false);
		const c = this.#cam;
		const thick = this.vols.map((v) => v.thick * 1.55 + 0.06);
		const sum = thick.reduce((a, b) => a + b, 0);
		const pile = this.#pile;
		// The run of books fills this much of the canvas.
		const [across, up] = pile ? [H, sum] : [sum, H];
		const free = h - bottom - (pile ? 74 : 96);
		const px = Math.min((w * (pile ? 0.9 : 0.86)) / across, free / up);
		let at = -sum / 2;
		this.#books.forEach((b, i) => {
			const t = thick[i];
			if (pile) {
				// First on top. Each a little off square, as a pile is.
				b.g.rotation.set(0, Math.sin(i * 2.4) * 0.05, Math.PI / 2);
				b.g.position.set(Math.sin(i * 1.7) * 0.18, sum - (at + sum / 2) - t / 2, 0);
			} else {
				b.g.rotation.set(0, 0, 0);
				b.g.position.set(at + t / 2, (H * this.vols[i].tall) / 2, 0);
			}
			b.g.userData.home = b.g.position.clone();
			at += t;
		});
		c.aspect = w / h;
		const tall = h / px;
		c.position.set(0, up / 2 + (pile ? 3 : 2.2), tall / 2 / Math.tan((c.fov * Math.PI) / 360));
		c.lookAt(0, up / 2, 0);
		const mid = h - bottom - (up * px) / 2;
		c.setViewOffset(w, h, 0, h / 2 - mid, w, h);
		c.updateProjectionMatrix();
		c.updateMatrixWorld();
		const span = Math.max(across, up) * 0.5;
		this.#key.position.set(-span * 1.1, up + span * 1.5, 30);
		this.#key.target.position.set(0, up / 2, 0);
		const reach = span * 1.9 + 4;
		const sc = this.#key.shadow.camera;
		[sc.left, sc.right, sc.top, sc.bottom] = [-reach, reach, reach, -reach];
		this.#key.shadow.camera.updateProjectionMatrix();
		// Where each spine lands on the page, for the links over them.
		this.#spots = this.#books.map((b, i) => {
			const p = b.g.userData.home as THREE.Vector3;
			const hw = pile ? H * this.vols[i].tall * 0.5 : thick[i] / 2;
			const hh = pile ? thick[i] / 2 : H * this.vols[i].tall * 0.5;
			const q = (x: number, y: number) => new THREE.Vector3(p.x + x, p.y + y, 0).project(c);
			const [a, z] = [q(-hw, hh), q(hw, -hh)];
			return {
				x: ((a.x + 1) / 2) * w,
				y: ((1 - a.y) / 2) * h,
				w: ((z.x - a.x) / 2) * w,
				h: ((a.y - z.y) / 2) * h
			};
		});
		this.start();
		return this.#spots;
	}

	point(i: number | null) {
		this.#books.forEach((b, k) => (b.aim = k === i ? 1 : 0));
		if (this.#calm) this.start();
	}
	look(x: number, y: number) {
		this.#lookAim = [x, y];
	}
	light(night: boolean) {
		this.#nightAim = night ? 1 : 0;
		if (this.#calm) this.start();
	}

	start() {
		if (!this.#raf && !this.#gone) this.#raf = requestAnimationFrame(this.#tick);
	}
	stop() {
		cancelAnimationFrame(this.#raf);
		this.#raf = 0;
	}

	#tick = (now: number) => {
		this.#raf = 0;
		const calm = this.#calm;
		for (const i of [0, 1]) this.#look[i] += (this.#lookAim[i] - this.#look[i]) * (calm ? 1 : 0.06);
		this.#night = calm
			? this.#nightAim
			: this.#night + Math.max(-0.025, Math.min(0.025, this.#nightAim - this.#night));
		let still = Math.abs(this.#nightAim - this.#night) < 0.001;
		if (Math.hypot(this.#lookAim[0] - this.#look[0], this.#lookAim[1] - this.#look[1]) > 0.001)
			still = false;
		this.#books.forEach((b, i) => {
			b.v = calm ? 0 : (b.v + (b.aim - b.out) * 0.05) * 0.78;
			b.out = calm ? b.aim : b.out + b.v;
			if (Math.abs(b.v) > 0.0004 || Math.abs(b.aim - b.out) > 0.001) still = false;
			// They come in from the side one after another.
			const t = calm ? 1 : Math.min(1, Math.max(0, (now - this.#born - 150 - i * 70) / 900));
			if (t < 1) still = false;
			const come = 1 - (1 - t) ** 4;
			const p = b.g.userData.home as THREE.Vector3 | undefined;
			if (!p) return;
			if (this.#pile) {
				b.g.position.set(p.x + b.out * 0.7, p.y, p.z + b.out * 1.6 + (1 - come) * 0);
				b.g.position.y += (1 - come) * 9;
			} else {
				b.g.position.set(p.x, p.y + b.out * 0.12, p.z + b.out * 3.4 - (1 - come) * 16);
				b.g.rotation.y = b.out * (i < this.#books.length / 2 ? 0.2 : -0.2);
			}
			b.g.visible = t > 0;
		});
		const n = this.#night;
		const [x, y] = this.#look;
		this.#scene.environmentRotation.set(y * 0.3, -x * 1.1, 0);
		this.#scene.environmentIntensity = 0.95 - n * 0.55;
		this.#key.intensity = 3.1 - n * 2.2;
		(this.#floor.material as THREE.ShadowMaterial).opacity = 0.3 + n * 0.35;
		this.#r.render(this.#scene, this.#cam);
		if (!still) this.start();
	};

	/** Something changed that the loop wouldn't notice by itself. */
	nudge() {
		this.start();
	}

	destroy() {
		this.#gone = true;
		this.stop();
		for (const b of this.#books) {
			for (const m of b.mats) this.#drop(m);
			b.g.traverse((o) => o instanceof THREE.Mesh && o.geometry.dispose());
		}
		this.#scene.environment?.dispose();
		this.#r.dispose();
		this.#r.forceContextLoss();
	}
}
