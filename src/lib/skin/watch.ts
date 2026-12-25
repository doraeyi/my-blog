/**
 * The watch, built in three.js: a brushed salmon dial, blued hands, and a window
 * at six onto a running balance. Everything is modelled here; there are no files
 * to load. The dial is 10 units in radius and faces the camera squarely, so the
 * page can lay its links on it.
 */
import * as THREE from 'three';
import { hands } from './hours';

const TAU = Math.PI * 2;
/** Where the window in the dial is, and how wide. */
const EYE = { y: -3.55, r: 2.75 };

interface Lit {
	mat: THREE.MeshPhysicalMaterial | THREE.MeshStandardMaterial;
	glow: number;
}

function studio(renderer: THREE.WebGLRenderer) {
	// A dark room with a few soft boxes: what polished steel needs to look like steel.
	const room = new THREE.Scene();
	room.background = new THREE.Color(0x55585c);
	const box = (w: number, h: number, at: [number, number, number], power: number) => {
		const m = new THREE.Mesh(
			new THREE.PlaneGeometry(w, h),
			new THREE.MeshBasicMaterial({ color: new THREE.Color(power, power, power), side: 2 })
		);
		m.position.set(...at);
		m.lookAt(0, 0, 0);
		room.add(m);
	};
	box(9, 5, [-6, 7, 6], 7);
	box(3, 11, [9, 1, 4], 3.2);
	box(12, 1.4, [0, -9, 5], 2.2);
	box(16, 9, [-2, 5, 13], 1.5);
	box(7, 3, [6, -5, 11], 1);
	const pm = new THREE.PMREMGenerator(renderer);
	const tex = pm.fromScene(room, 0.02).texture;
	pm.dispose();
	return tex;
}

function paint(
	size: number,
	draw: (c: CanvasRenderingContext2D, s: number) => void,
	colour = true
) {
	const el = document.createElement('canvas');
	el.width = el.height = size;
	draw(el.getContext('2d')!, size);
	const t = new THREE.CanvasTexture(el);
	if (colour) t.colorSpace = THREE.SRGBColorSpace;
	t.anisotropy = 8;
	return t;
}

/** Brushing that runs round the dial, so light gathers in two blades across it. */
function brushed() {
	return paint(
		512,
		(c, s) => {
			const img = c.createImageData(s, s);
			for (let y = 0; y < s; y++)
				for (let x = 0; x < s; x++) {
					const a = Math.atan2(s / 2 - y, x - s / 2);
					const i = (y * s + x) * 4;
					img.data[i] = (Math.cos(a) * 0.5 + 0.5) * 255;
					img.data[i + 1] = (Math.sin(a) * 0.5 + 0.5) * 255;
					img.data[i + 2] = 255;
					img.data[i + 3] = 255;
				}
			c.putImageData(img, 0, 0);
		},
		false
	);
}

/** The dial's own colour, its fine grain, and what's printed on it. */
function dialPrint() {
	return paint(2048, (c, s) => {
		c.fillStyle = '#c0866b';
		c.fillRect(0, 0, s, s);
		c.translate(s / 2, s / 2);
		for (let i = 0; i < 2600; i++) {
			c.rotate(2.39996);
			c.strokeStyle = i % 2 ? 'rgb(255 225 205 / .07)' : 'rgb(90 40 25 / .06)';
			c.lineWidth = 1 + (i % 3);
			c.beginPath();
			c.moveTo(s * 0.02, 0);
			c.lineTo(s * 0.5, 0);
			c.stroke();
		}
		c.setTransform(1, 0, 0, 1, s / 2, s / 2);
		c.strokeStyle = c.fillStyle = '#1d1a1c';
		const u = s / 20;
		for (let i = 0; i < 240; i++) {
			const five = i % 20 === 0;
			const whole = i % 4 === 0;
			c.save();
			c.rotate((i / 240) * TAU);
			c.lineWidth = whole ? 3.4 : 1.7;
			c.beginPath();
			c.moveTo(0, -u * 9.72);
			c.lineTo(0, -u * (five ? 9.32 : whole ? 9.38 : 9.54));
			c.stroke();
			c.restore();
		}
		c.lineWidth = 2;
		c.beginPath();
		c.arc(0, 0, u * 9.72, 0, TAU);
		c.stroke();
		c.textAlign = 'center';
		c.font = `500 ${u * 1.05}px Jost, Futura, sans-serif`;
		c.fillText('Liam', 0, -u * 3.7);
		c.font = `400 ${u * 0.36}px Jost, Futura, sans-serif`;
		c.letterSpacing = `${u * 0.09}px`;
		c.fillText('TAIPEI', 0, -u * 3.05);
	});
}

/** Straight stripes, the finish on a movement's plates. */
function stripes() {
	return paint(
		512,
		(c, s) => {
			for (let i = 0; i < 9; i++) {
				const w = s / 9;
				const g = c.createLinearGradient(i * w, 0, (i + 1) * w, 0);
				g.addColorStop(0, '#606060');
				g.addColorStop(0.92, '#a8a8a8');
				g.addColorStop(1, '#404040');
				c.fillStyle = g;
				c.fillRect(i * w, 0, w + 1, s);
			}
		},
		false
	);
}

function grainOf(size: number, scale: number) {
	const t = paint(
		size,
		(c, s) => {
			c.fillStyle = '#808080';
			c.fillRect(0, 0, s, s);
			let seed = 7;
			const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
			for (let i = 0; i < 5200; i++) {
				const r = 2 + rnd() * 6;
				const [x, y] = [rnd() * s, rnd() * s];
				const g = c.createRadialGradient(x - r * 0.3, y - r * 0.3, 0, x, y, r);
				g.addColorStop(0, 'rgb(190 190 190 / .55)');
				g.addColorStop(0.75, 'rgb(110 110 110 / .3)');
				g.addColorStop(1, 'rgb(40 40 40 / 0)');
				c.fillStyle = g;
				c.beginPath();
				c.arc(x, y, r, 0, TAU);
				c.fill();
			}
		},
		false
	);
	t.wrapS = t.wrapT = THREE.RepeatWrapping;
	t.repeat.set(scale, scale);
	return t;
}

function solid(shape: THREE.Shape, depth: number, bevel = 0.05, curves = 24) {
	return new THREE.ExtrudeGeometry(shape, {
		depth,
		bevelEnabled: bevel > 0,
		bevelThickness: bevel,
		bevelSize: bevel,
		bevelSegments: 3,
		curveSegments: curves
	});
}

function gear(radius: number, teeth: number, spokes: number) {
	const s = new THREE.Shape();
	const deep = (TAU * radius) / teeth;
	for (let i = 0; i < teeth; i++) {
		const a = (i / teeth) * TAU;
		const p = TAU / teeth;
		for (const [t, r] of [
			[0, radius - deep * 0.55],
			[0.22, radius - deep * 0.5],
			[0.36, radius + deep * 0.12],
			[0.5, radius + deep * 0.3],
			[0.64, radius + deep * 0.12],
			[0.78, radius - deep * 0.5]
		]) {
			const [x, y] = [Math.cos(a + p * t) * r, Math.sin(a + p * t) * r];
			if (i || t) s.lineTo(x, y);
			else s.moveTo(x, y);
		}
	}
	s.closePath();
	const [out, inn] = [radius * 0.8, radius * 0.26];
	for (let i = 0; i < spokes; i++) {
		const h = new THREE.Path();
		const [a0, a1] = [(i / spokes) * TAU, ((i + 1) / spokes) * TAU];
		const [g0, g1] = [0.09, 0.3];
		h.absarc(0, 0, out, a0 + g0, a1 - g0, false);
		h.absarc(0, 0, inn, a1 - g1, a0 + g1, true);
		h.closePath();
		s.holes.push(h);
	}
	return solid(s, 0.12, 0.025, 10);
}

/** A hand: broad near the foot, a fine point, a slot for the lume. */
function hand(length: number, width: number, tail: number) {
	const s = new THREE.Shape();
	s.moveTo(-width * 0.42, -tail);
	s.lineTo(width * 0.42, -tail);
	s.lineTo(width, length * 0.62);
	s.lineTo(0, length);
	s.lineTo(-width, length * 0.62);
	s.closePath();
	const slot = new THREE.Path();
	const at = (t: number) => width * (0.42 + 0.58 * t) * 0.5;
	slot.moveTo(-at(0.35), length * 0.3);
	slot.lineTo(-at(0.92), length * 0.62);
	slot.lineTo(0, length * 0.84);
	slot.lineTo(at(0.92), length * 0.62);
	slot.lineTo(at(0.35), length * 0.3);
	slot.closePath();
	s.holes.push(slot);
	const fill = new THREE.Shape(slot.getPoints());
	return { frame: solid(s, 0.05, 0.05), fill: new THREE.ShapeGeometry(fill) };
}

export class Watch {
	#r: THREE.WebGLRenderer;
	#scene = new THREE.Scene();
	#cam = new THREE.PerspectiveCamera(18, 1, 10, 200);
	#key: THREE.DirectionalLight;
	#lit: Lit[] = [];
	#hands: Record<'hour' | 'minute' | 'second' | 'guide', THREE.Group>;
	#balance = new THREE.Group();
	#spring: THREE.Mesh;
	#wheels: { g: THREE.Object3D; rate: number }[] = [];
	#raf = 0;
	#timer = 0;
	#night: number;
	#nightAim: number;
	#aim = 0;
	#turn = 0;
	#speed = 0;
	#look = [0, 0];
	#lookAim = [0, 0];
	#calm: boolean;
	#gone = false;

	constructor(canvas: HTMLCanvasElement, { night, calm }: { night: boolean; calm: boolean }) {
		const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
		this.#r = r;
		r.toneMapping = THREE.ACESFilmicToneMapping;
		r.shadowMap.enabled = true;
		r.shadowMap.type = THREE.PCFShadowMap;
		this.#calm = calm;
		this.#night = this.#nightAim = night ? 1 : 0;
		const scene = this.#scene;
		scene.environment = studio(r);

		this.#key = new THREE.DirectionalLight(0xfff4e6, 2.4);
		this.#key.position.set(-6, 9, 24);
		this.#key.castShadow = true;
		this.#key.shadow.mapSize.set(2048, 2048);
		this.#key.shadow.radius = 5;
		this.#key.shadow.bias = -0.0006;
		const sc = this.#key.shadow.camera;
		[sc.left, sc.right, sc.top, sc.bottom, sc.near, sc.far] = [-14, 14, 14, -14, 5, 50];
		scene.add(this.#key);

		const metal = (color: number, roughness: number, more = {}) =>
			new THREE.MeshPhysicalMaterial({ color, metalness: 1, roughness, ...more });
		const steel = metal(0xd6d8da, 0.16);
		const satin = metal(0xb9bcc0, 0.38);
		const blued = metal(0x1b3a86, 0.2, { clearcoat: 0.6, clearcoatRoughness: 0.1 });
		const brass = metal(0xd9b36c, 0.26);
		const ruby = new THREE.MeshPhysicalMaterial({
			color: 0xb0123c,
			roughness: 0.08,
			clearcoat: 1,
			emissive: 0x4a0316
		});
		const lume = (tint: number, glow: number) => {
			const mat = new THREE.MeshStandardMaterial({
				color: tint,
				roughness: 0.75,
				emissive: 0x7dffc9,
				emissiveIntensity: 0
			});
			this.#lit.push({ mat, glow });
			return mat;
		};
		const add = (
			geo: THREE.BufferGeometry,
			mat: THREE.Material,
			at: [number, number, number] = [0, 0, 0],
			to: THREE.Object3D = scene
		) => {
			const m = new THREE.Mesh(geo, mat);
			m.position.set(...at);
			m.castShadow = m.receiveShadow = true;
			to.add(m);
			return m;
		};

		// ── The dial, with its window ──
		const face = new THREE.Shape();
		face.absarc(0, 0, 10, 0, TAU, false);
		const eye = new THREE.Path();
		eye.absarc(0, EYE.y, EYE.r, 0, TAU, true);
		face.holes.push(eye);
		const dialGeo = new THREE.ShapeGeometry(face, 128);
		const uv = dialGeo.attributes.uv as THREE.BufferAttribute;
		const pos = dialGeo.attributes.position;
		for (let i = 0; i < uv.count; i++) uv.setXY(i, pos.getX(i) / 20 + 0.5, pos.getY(i) / 20 + 0.5);
		const dialMat = metal(0xffffff, 0.42, {
			map: dialPrint(),
			anisotropy: 0.85,
			anisotropyMap: brushed()
		});
		add(dialGeo, dialMat).castShadow = false;
		const rim = new THREE.Mesh(new THREE.TorusGeometry(EYE.r, 0.1, 20, 128), steel);
		rim.position.set(0, EYE.y, 0.02);
		rim.castShadow = true;
		scene.add(rim);
		add(
			new THREE.CylinderGeometry(EYE.r, EYE.r, 1.6, 96, 1, true).rotateX(Math.PI / 2),
			metal(0x8b8d90, 0.35, { side: THREE.BackSide }),
			[0, EYE.y, -0.8]
		).castShadow = false;

		// ── Under it: plate, wheels, balance ──
		const plate = metal(0x9da0a4, 0.42, { bumpMap: stripes(), bumpScale: 1.6 });
		add(new THREE.PlaneGeometry(7, 7).rotateZ(0.5), plate, [0, EYE.y, -1.6]).castShadow = false;
		const wheel = (
			R: number,
			n: number,
			x: number,
			y: number,
			z: number,
			rate: number,
			m = brass
		) => {
			const g = add(gear(R, n, 5), m, [x, EYE.y + y, z]);
			add(
				new THREE.CylinderGeometry(0.13, 0.13, 0.5, 24).rotateX(Math.PI / 2),
				steel,
				[0, 0, 0.1],
				g
			);
			add(new THREE.SphereGeometry(0.17, 24, 16).scale(1, 1, 0.45), ruby, [0, 0, 0.34], g);
			this.#wheels.push({ g, rate });
		};
		wheel(1.75, 56, -1.55, 1.35, -1.42, 0.03);
		wheel(1.1, 36, 1.75, 1.15, -1.3, -0.12);
		wheel(0.72, 20, 1.9, -1.35, -1.36, 0.6, satin);
		const bal = this.#balance;
		bal.position.set(-0.15, EYE.y - 0.35, -0.75);
		scene.add(bal);
		add(new THREE.TorusGeometry(1.62, 0.1, 16, 120), brass, [0, 0, 0], bal);
		for (let i = 0; i < 2; i++) {
			const bar = add(new THREE.BoxGeometry(3.15, 0.17, 0.09), brass, [0, 0, 0], bal);
			bar.rotation.z = (i * Math.PI) / 2;
		}
		for (let i = 0; i < 12; i++) {
			const a = ((i + 0.5) / 12) * TAU;
			const screw = add(
				new THREE.CylinderGeometry(0.075, 0.075, 0.17, 16),
				brass,
				[Math.cos(a) * 1.77, Math.sin(a) * 1.77, 0],
				bal
			);
			screw.rotation.z = a + Math.PI / 2;
		}
		const coil: THREE.Vector3[] = [];
		for (let i = 0; i <= 260; i++) {
			const a = (i / 260) * TAU * 7;
			const q = 0.2 + (i / 260) * 0.72;
			coil.push(new THREE.Vector3(Math.cos(a) * q, Math.sin(a) * q, 0));
		}
		this.#spring = add(
			new THREE.TubeGeometry(new THREE.CatmullRomCurve3(coil), 700, 0.014, 5),
			blued,
			[-0.15, EYE.y - 0.35, -0.6]
		);
		// The cock that holds the balance, reaching in from the left.
		const cock = new THREE.Shape();
		cock.moveTo(-3.2, -0.75);
		cock.bezierCurveTo(-2.1, -0.6, -1.3, -0.35, -0.42, -0.36);
		cock.absarc(0, 0, 0.5, -Math.PI * 0.75, Math.PI * 0.75, false);
		cock.bezierCurveTo(-1.3, 0.35, -2.1, 0.15, -3.2, 0.1);
		cock.closePath();
		add(solid(cock, 0.12, 0.04), satin, [-0.15, EYE.y - 0.35, -0.44]);
		add(new THREE.TorusGeometry(0.25, 0.05, 12, 40), brass, [-0.15, EYE.y - 0.35, -0.26]);
		add(new THREE.SphereGeometry(0.21, 32, 16).scale(1, 1, 0.5), ruby, [
			-0.15,
			EYE.y - 0.35,
			-0.27
		]);

		// ── Hours, applied ──
		for (let i = 0; i < 12; i++) {
			const g = new THREE.Group();
			g.rotation.z = (-i / 12) * TAU;
			scene.add(g);
			const wide = i % 3 ? 0.13 : 0.2;
			const s = new THREE.Shape();
			s.moveTo(-wide, -0.42);
			s.lineTo(wide, -0.42);
			s.lineTo(wide, 0.42);
			s.lineTo(-wide, 0.42);
			s.closePath();
			add(solid(s, 0.12, 0.05), steel, [0, 8.7, 0.05], g);
			add(
				new THREE.PlaneGeometry(wide * 1.5, 0.7),
				lume(0xf3ead8, 1.5),
				[0, 8.7, 0.235],
				g
			).castShadow = false;
		}

		// ── Hands ──
		const put = (z: number) => {
			const g = new THREE.Group();
			g.position.z = z;
			scene.add(g);
			return g;
		};
		const [hour, minute, second, guide] = [put(0.42), put(0.68), put(1.12), put(0.92)];
		this.#hands = { hour, minute, second, guide };
		for (const [g, l, w] of [
			[hour, 4.1, 0.34],
			[minute, 5.75, 0.27]
		] as const) {
			const { frame, fill } = hand(l, w, 1.15);
			add(frame, blued, [0, 0, 0], g);
			add(fill, lume(0xf3ead8, 1.7), [0, 0, 0.04], g).castShadow = false;
			add(
				new THREE.CylinderGeometry(0.5, 0.5, 0.16, 48).rotateX(Math.PI / 2),
				blued,
				[0, 0, 0.03],
				g
			);
		}
		add(new THREE.BoxGeometry(0.055, 11.2, 0.04), blued, [0, 3.35, 0], second);
		add(
			new THREE.CylinderGeometry(0.3, 0.3, 0.12, 48).rotateX(Math.PI / 2),
			blued,
			[0, 0, 0],
			second
		);
		add(new THREE.TorusGeometry(0.3, 0.06, 12, 48), blued, [0, -1.7, 0], second);
		// The guide points at the page you're on your way to.
		const red = new THREE.MeshPhysicalMaterial({
			color: 0xa81a08,
			roughness: 0.35,
			clearcoat: 0.7
		});
		add(new THREE.BoxGeometry(0.075, 6.6, 0.04), red, [0, 2.1, 0], guide);
		const tip = new THREE.Shape();
		tip.moveTo(-0.27, 0);
		tip.lineTo(0.27, 0);
		tip.lineTo(0, 0.62);
		tip.closePath();
		add(solid(tip, 0.03, 0.02), red, [0, 5.35, -0.02], guide);
		add(new THREE.CylinderGeometry(0.4, 0.4, 0.1, 48).rotateX(Math.PI / 2), red, [0, 0, 0], guide);
		add(new THREE.SphereGeometry(0.17, 32, 16).scale(1, 1, 0.5), steel, [0, 0, 1.22]);

		// ── Case, crown, strap ──
		const ring = (pts: [number, number][], m: THREE.Material) =>
			add(
				new THREE.LatheGeometry(
					pts.toReversed().map(([x, y]) => new THREE.Vector2(x, y)),
					200
				).rotateX(Math.PI / 2),
				m
			);
		ring(
			[
				[10, -0.2],
				[10, 0.75],
				[10.16, 1.25]
			],
			satin
		);
		ring(
			[
				[10.12, 1.2],
				[10.25, 1.5],
				[10.5, 1.62],
				[10.85, 1.52],
				[11.15, 1.15],
				[11.3, 0.6]
			],
			steel
		);
		ring(
			[
				[11.25, 0.62],
				[11.65, 0.5],
				[11.8, 0.2],
				[11.8, -1.8]
			],
			satin
		);
		const lug = new THREE.Shape();
		lug.moveTo(-0.85, 0);
		lug.lineTo(-0.85, 3.6);
		lug.quadraticCurveTo(-0.75, 4.3, 0, 4.3);
		lug.quadraticCurveTo(0.75, 4.3, 0.85, 3.6);
		lug.lineTo(0.85, 0);
		lug.closePath();
		const lugGeo = solid(lug, 0.9, 0.18);
		for (const [x, y] of [
			[-7.1, 1],
			[7.1, 1],
			[-7.1, -1],
			[7.1, -1]
		]) {
			const m = add(lugGeo, steel, [x, y * 8.7, -1.4]);
			m.rotation.z = y < 0 ? Math.PI : 0;
		}
		const crown = add(
			new THREE.CylinderGeometry(1.05, 1.05, 1.1, 60).rotateZ(Math.PI / 2),
			satin,
			[12.45, 0, -0.7]
		);
		for (let i = 0; i < 36; i++) {
			const a = (i / 36) * TAU;
			add(
				new THREE.BoxGeometry(1.02, 0.1, 0.09),
				steel,
				[0, Math.cos(a) * 1.06, Math.sin(a) * 1.06],
				crown
			);
		}
		const leather = new THREE.MeshPhysicalMaterial({
			color: 0x2a2422,
			roughness: 0.62,
			bumpMap: grainOf(1024, 0.09),
			bumpScale: 5,
			sheen: 0.3
		});
		const thread = new THREE.MeshStandardMaterial({ color: 0xb9a48f, roughness: 0.9 });
		for (const y of [1, -1]) {
			const s = new THREE.Shape();
			s.moveTo(-6, 0);
			s.lineTo(6, 0);
			s.lineTo(5.6, 34);
			s.lineTo(-5.6, 34);
			s.closePath();
			const g = new THREE.Group();
			g.position.set(0, y * 10.6, -2.1);
			g.rotation.z = y < 0 ? Math.PI : 0;
			scene.add(g);
			add(solid(s, 0.5, 0.35), leather, [0, 0, 0], g);
			for (const x of [-1, 1])
				for (let i = 0; i < 34; i++) {
					const m = add(
						new THREE.CapsuleGeometry(0.07, 0.5, 4, 8),
						thread,
						[x * (5.25 - i * 0.0115), 1.2 + i * 0.95, 0.84],
						g
					);
					m.castShadow = false;
				}
		}
		if (document.fonts)
			void document.fonts.load('500 40px Jost').then(() => {
				if (this.#gone) return;
				dialMat.map?.dispose();
				dialMat.map = dialPrint();
				if (this.#calm) this.#draw();
			});
	}

	/** Canvas size, and where on it the dial is: centre and radius in pixels. */
	place(w: number, h: number, x: number, y: number, radius: number) {
		this.#r.setPixelRatio(
			Math.min(
				devicePixelRatio || 1,
				document.documentElement.dataset.lite ? 1 : 2,
				Math.sqrt(3e6 / (w * h))
			)
		);
		this.#r.setSize(w, h, false);
		const c = this.#cam;
		c.aspect = w / h;
		c.position.z = ((h / radius) * 10) / 2 / Math.tan((c.fov * Math.PI) / 360);
		c.setViewOffset(w, h, w / 2 - x, h / 2 - y, w, h);
		c.updateProjectionMatrix();
		this.start();
	}

	/** Swing the guide to an hour, the short way round. */
	point(hour: number) {
		const to = hour / 12;
		this.#aim = to + Math.round(this.#turn - to);
		if (this.#calm) {
			this.#turn = this.#aim;
			this.#draw();
		}
	}
	/** Where the light comes from, following the pointer: -1 to 1 each way. */
	look(x: number, y: number) {
		this.#lookAim = [x, y];
	}
	light(night: boolean) {
		this.#nightAim = night ? 1 : 0;
		if (this.#calm) {
			this.#night = this.#nightAim;
			this.#draw();
		}
	}

	start() {
		if (this.#gone || this.#raf || this.#timer) return;
		if (this.#calm) {
			this.#draw();
			this.#timer = window.setInterval(() => this.#draw(), 1000);
		} else this.#raf = requestAnimationFrame(this.#tick);
	}
	stop() {
		cancelAnimationFrame(this.#raf);
		clearInterval(this.#timer);
		this.#raf = this.#timer = 0;
	}

	#tick = () => {
		this.#raf = requestAnimationFrame(this.#tick);
		this.#speed = (this.#speed + (this.#aim - this.#turn) * 0.045) * 0.8;
		this.#turn += this.#speed;
		for (const i of [0, 1]) this.#look[i] += (this.#lookAim[i] - this.#look[i]) * 0.06;
		this.#night += Math.max(-0.02, Math.min(0.02, this.#nightAim - this.#night));
		this.#draw();
	};

	#draw() {
		const t = this.#calm ? 0 : performance.now() / 1000;
		const at = hands();
		this.#hands.hour.rotation.z = -at.hour * TAU;
		this.#hands.minute.rotation.z = -at.minute * TAU;
		this.#hands.second.rotation.z = -at.second * TAU;
		this.#hands.guide.rotation.z = -this.#turn * TAU;
		const swing = Math.sin(t * TAU * 0.9);
		this.#balance.rotation.z = swing * 2.3;
		this.#spring.scale.setScalar(1 + swing * 0.1);
		this.#spring.rotation.z = swing * 0.9;
		for (const { g, rate } of this.#wheels) g.rotation.z = (Math.floor(t * 8) / 8) * rate;
		const n = this.#night;
		const [x, y] = this.#look;
		this.#scene.environmentRotation.set(y * 0.35, x * 0.5, x * 0.35);
		this.#scene.environmentIntensity = 1 - n * 0.88;
		this.#key.position.set(-6 + x * 7, 9 - y * 6, 24);
		this.#key.intensity = 2.4 - n * 2.22;
		for (const { mat, glow } of this.#lit) mat.emissiveIntensity = n * glow;
		this.#r.render(this.#scene, this.#cam);
	}

	destroy() {
		this.#gone = true;
		this.stop();
		this.#scene.traverse((o) => {
			if (!(o instanceof THREE.Mesh)) return;
			o.geometry.dispose();
			const m = o.material as THREE.MeshPhysicalMaterial;
			m.map?.dispose();
			m.bumpMap?.dispose();
			m.anisotropyMap?.dispose();
			m.dispose();
		});
		this.#scene.environment?.dispose();
		this.#r.dispose();
		this.#r.forceContextLoss();
	}
}
