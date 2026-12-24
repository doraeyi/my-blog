import M, { type Body, type Constraint } from 'matter-js';
import { fit } from './things';

/**
 * The physics of the pocket: things drop in, pile up, and can be grabbed and
 * thrown. The elements stay ordinary links; only their transform is driven from
 * here. Everything sleeps once it settles, and so does the loop.
 */
export interface Heap {
	shake(): void;
	nudge(el: HTMLElement): void;
	stop(): void;
}

/** How much of the pocket the things fill; a phone's is packed tighter. */
const share = (box: HTMLElement) => (box.clientWidth < 700 ? 0.6 : 0.5);
/** The most a thing may lean once it has settled, in radians. */
const TILT = 0.22;
const EVERYTHING = 0xffffffff;
const WALLS = 0x0002;

export function startHeap(box: HTMLElement, els: HTMLElement[]): Heap {
	fit(box, share(box));
	const engine = M.Engine.create({ enableSleeping: true, gravity: { x: 0, y: 1.25 } });
	const world = engine.world;

	let W = box.clientWidth;
	let H = box.clientHeight;

	const items = els.map((el) => {
		const w = el.offsetWidth;
		const h = el.offsetHeight;
		return { el, w, h, body: null as unknown as Body, turn: 0 };
	});

	// Walls follow the seam: straight sides, and a shallow V at the bottom.
	let walls: Body[] = [];
	function build() {
		M.Composite.remove(world, walls);
		const t = 400;
		const drop = box.clientWidth > 700 ? H * 0.07 : H * 0.03;
		const slope = Math.atan2(drop, W / 2);
		const len = W / 2 / Math.cos(slope) + t;
		const o = { isStatic: true, friction: 0.7, collisionFilter: { category: WALLS } };
		walls = [
			M.Bodies.rectangle(-t / 2, H / 2, t, H * 6, o),
			M.Bodies.rectangle(W + t / 2, H / 2, t, H * 6, o),
			M.Bodies.rectangle(W / 4, H - drop / 2 + t / 2, len, t, { ...o, angle: slope }),
			M.Bodies.rectangle((W * 3) / 4, H - drop / 2 + t / 2, len, t, { ...o, angle: -slope })
		];
		M.Composite.add(world, walls);
	}
	build();

	items.forEach((it, i) => {
		const lane = [0.2, 0.52, 0.8, 0.36, 0.66, 0.12, 0.88, 0.5, 0.3][i % 9];
		const x = Math.min(W - it.w / 2, Math.max(it.w / 2, W * lane));
		// A hair inside the drawing, so things touch instead of hovering.
		it.body = M.Bodies.rectangle(x, -it.h - i * H * 0.24, it.w * 0.97, it.h * 0.97, {
			chamfer: { radius: Math.min(it.w, it.h) * 0.1 },
			restitution: 0.18,
			friction: 0.45,
			frictionAir: 0.012,
			density: 0.0012,
			angle: ((i * 37) % 11) / 11 - 0.5
		});
		it.turn = it.body.inverseInertia;
		it.el.style.zIndex = String(i + 1);
	});
	M.Composite.add(
		world,
		items.map((i) => i.body)
	);

	// Things settle roughly the right way up, so they can still be read.
	// After a few seconds that stops, or a wedged one would fidget forever.
	let age = 0;
	let held: Constraint | null = null;
	M.Events.on(engine, 'beforeUpdate', () => {
		if (age > 8000) return;
		for (const { body, turn } of items) {
			if (held?.bodyB === body) continue;
			const a = Math.atan2(Math.sin(body.angle), Math.cos(body.angle));
			const over = Math.abs(a) - TILT;
			// While it's being righted its neighbours can push it, but not turn it.
			body.inverseInertia = over > 0 ? 0 : turn;
			if (over <= 0) continue;
			if (body.isSleeping) M.Sleeping.set(body, false);
			M.Body.setAngularVelocity(body, 0);
			M.Body.rotate(body, -Math.sign(a) * Math.min(0.025, over + 0.01));
		}
	});

	let frame = 0;
	let last = 0;
	function draw() {
		for (const { el, w, h, body } of items)
			el.style.transform = `translate3d(${(body.position.x - w / 2).toFixed(2)}px, ${(body.position.y - h / 2).toFixed(2)}px, 0) rotate(${body.angle.toFixed(4)}rad)`;
	}
	function step(now: number) {
		let dt = Math.min(48, last ? now - last : 16);
		last = now;
		age = held ? 0 : age + dt;
		if (age > 12000) for (const { body } of items) M.Sleeping.set(body, true);
		for (; dt > 0; dt -= 8) M.Engine.update(engine, Math.min(8, dt));
		for (const { body, w, h } of items) {
			// Thrown clean out of the pocket: it comes back in from the top.
			if (body.position.y > H + h * 2 || body.position.x < -w || body.position.x > W + w) {
				M.Body.setPosition(body, { x: W / 2, y: -h });
				M.Body.setVelocity(body, { x: 0, y: 0 });
			}
		}
		draw();
		if (held || items.some((i) => !i.body.isSleeping)) frame = requestAnimationFrame(step);
		else frame = 0;
	}
	function wake() {
		age = 0;
		for (const { body } of items) M.Sleeping.set(body, false);
		if (!frame) {
			last = 0;
			frame = requestAnimationFrame(step);
		}
	}

	// Grab with mouse or finger. A press that hardly moves is still a click.
	let from = { x: 0, y: 0 };
	let dragged = false;
	let top = items.length + 1;
	const at = (e: PointerEvent) => {
		const r = box.getBoundingClientRect();
		return { x: e.clientX - r.left, y: e.clientY - r.top };
	};
	function down(e: PointerEvent) {
		if (e.button !== 0) return;
		const it = items.find((i) => i.el.contains(e.target as Node));
		dragged = false;
		if (!it) return;
		from = at(e);
		it.el.style.zIndex = String(++top);
		held = M.Constraint.create({
			pointA: { ...from },
			bodyB: it.body,
			pointB: M.Vector.sub(from, it.body.position),
			length: 0,
			stiffness: 0.16,
			damping: 0.12
		});
	}
	function move(e: PointerEvent) {
		if (!held) return;
		const p = at(e);
		if (!dragged) {
			if (Math.hypot(p.x - from.x, p.y - from.y) < 7) return;
			dragged = true;
			box.classList.add('grabbing');
			// In the hand it's above the pile, so it can be pulled out from under.
			held.bodyB!.collisionFilter.mask = WALLS;
			M.Composite.add(world, held);
			wake();
		}
		held.pointA = { x: Math.min(W, Math.max(0, p.x)), y: Math.min(H, Math.max(-H * 0.3, p.y)) };
	}
	function up() {
		if (!held) return;
		if (dragged) {
			const b = held.bodyB!;
			b.collisionFilter.mask = EVERYTHING;
			M.Composite.remove(world, held);
			const v = Math.hypot(b.velocity.x, b.velocity.y);
			if (v > 28) M.Body.setVelocity(b, { x: (b.velocity.x / v) * 28, y: (b.velocity.y / v) * 28 });
		}
		box.classList.remove('grabbing');
		held = null;
	}
	function click(e: MouseEvent) {
		if (dragged) {
			e.preventDefault();
			e.stopPropagation();
		}
		dragged = false;
	}
	const noDrag = (e: Event) => e.preventDefault();
	box.addEventListener('pointerdown', down);
	box.addEventListener('click', click, true);
	box.addEventListener('dragstart', noDrag);
	addEventListener('pointermove', move);
	addEventListener('pointerup', up);
	addEventListener('pointercancel', up);

	const ro = new ResizeObserver(() => {
		if (box.clientWidth === W && box.clientHeight === H) return;
		const kx = box.clientWidth / W;
		W = box.clientWidth;
		H = box.clientHeight;
		build();
		fit(box, share(box));
		for (const it of items) {
			const k = it.el.offsetWidth / it.w;
			if (k !== 1) {
				M.Body.scale(it.body, k, k);
				it.turn = 1 / it.body.inertia;
			}
			it.w = it.el.offsetWidth;
			it.h = it.el.offsetHeight;
			M.Body.setPosition(it.body, {
				x: it.body.position.x * kx,
				y: Math.min(it.body.position.y, H - it.h)
			});
		}
		wake();
	});
	ro.observe(box);

	draw();
	wake();

	return {
		shake() {
			wake();
			for (const { body } of items) {
				M.Body.setVelocity(body, {
					x: (Math.random() - 0.5) * 22,
					y: -12 - Math.random() * 12
				});
				M.Body.setAngularVelocity(body, (Math.random() - 0.5) * 0.25);
			}
		},
		nudge(el) {
			el.style.zIndex = String(++top);
		},
		stop() {
			cancelAnimationFrame(frame);
			ro.disconnect();
			box.removeEventListener('pointerdown', down);
			box.removeEventListener('click', click, true);
			box.removeEventListener('dragstart', noDrag);
			removeEventListener('pointermove', move);
			removeEventListener('pointerup', up);
			removeEventListener('pointercancel', up);
			M.Engine.clear(engine);
		}
	};
}
