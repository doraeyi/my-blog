/**
 * The garden: raked gravel and rocks as one height field, lit from the side.
 *
 * Three textures are kept: the resting garden (rings round the rocks, straight
 * rows elsewhere), the visitor's own raking, and the canvas itself, which reads
 * both, finds the slopes and marches towards the light for the shadows.
 * Nothing is drawn while nothing moves.
 */
export interface Stone {
	/** Centre and half size, in CSS pixels. */
	x: number;
	y: number;
	rx: number;
	ry: number;
	turn: number;
	seed: number;
}
/** A patch brushed level so words can be read on it: centre and half size. */
export type Patch = [number, number, number, number];

const MAX = 10;
const ROW = 17;

const VERT = `#version 300 es
in vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`;

const NOISE = `
float hash(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
	return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float a = .5, s = 0.; for(int i=0;i<5;i++){ s += a*noise(p); p = mat2(1.6,1.2,-1.2,1.6)*p; a *= .5; } return s; }
float groove(float d){ return pow(.5 + .5*cos(6.2831853*d/${ROW}.), .75); }`;

/** Resting garden: r sand height, g rock height, b distance to the nearest rock, a moss. */
const REST = `#version 300 es
precision highp float; out vec4 o;
uniform vec2 size; uniform float dpr; uniform int count; uniform float relief;
uniform vec4 st[${MAX}]; uniform vec3 more[${MAX}];
${NOISE}
void main(){
	vec2 p = vec2(gl_FragCoord.x, size.y*dpr - gl_FragCoord.y)/dpr;
	float rock = 0., near = 1e4, ringed = 1e4, moss = 0.;
	for(int i=0;i<count;i++){
		vec2 q = p - st[i].xy; float seed = more[i].y;
		if(length(q) > max(st[i].z, st[i].w)*2.2 + more[i].z + 60.) continue;
		float c = cos(more[i].x), s = sin(more[i].x); q = mat2(c,-s,s,c)*q;
		vec2 r = st[i].zw; float size1 = min(r.x, r.y);
		float a = atan(q.y/r.y, q.x/r.x);
		float wob = 1. + .13*sin(a*2. + seed) + .07*sin(a*3. + seed*2.3) + .035*sin(a*5. + seed*4.1);
		vec2 e = q/(r*wob);
		float k0 = length(e), k1 = length(e/(r*wob));
		float d = k0*(k0-1.)/max(k1, 1e-4);
		near = min(near, d);
		if(d < more[i].z) ringed = min(ringed, d);
		if(d < 1.5){
			// A rounded lump, cut by a few planes the way stone breaks.
			float h = sqrt(max(0., 1. - k0*k0*.98));
			for(int j=0;j<6;j++){
				float ja = seed*1.7 + float(j)*1.13 + sin(seed*float(j+1))*.6;
				float tilt = .35 + .55*fract(sin(seed*7.3 + float(j)*3.1)*43.7);
				float cut = .62 + .3*fract(sin(seed*3.9 + float(j)*5.7)*91.3) - dot(e, vec2(cos(ja), sin(ja)))*tilt;
				float m = clamp(.5 + .5*(cut-h)/.09, 0., 1.);
				h = mix(cut, h, m) - .09*m*(1.-m);
			}
			float rough = fbm(q/size1*3.2 + seed*9.);
			h = max(h + (rough-.5)*.26 + (fbm(q/size1*13. + seed)-.5)*.07, 0.);
			h *= smoothstep(1.5, -4., d);
			rock = max(rock, h*size1*.95);
			moss = max(moss, smoothstep(.42, .05, h + (fbm(q/size1*5. + seed*3.)-.5)*.9) * smoothstep(.3, .62, noise(q/size1*1.6 + seed*5.)+.12));
		}
	}
	float sway = (noise(p*.012)-.5)*5.;
	float rows = groove(p.y + sway*.5)*.62;
	float sand = rows;
	if(ringed < 1e3){ sand = groove(max(ringed, 0.) + ${ROW}.*.5); }
	sand *= smoothstep(-1., 5., near) * relief;
	sand += (fbm(p*.05)-.5)*.35;
	o = vec4(sand*2.7, rock, min(near, 200.), moss);
}`;

/** One pull of the rake, laid over whatever was there. */
const RAKE = `#version 300 es
precision highp float; out vec4 o;
uniform vec2 size; uniform float dpr; uniform vec2 a; uniform vec2 b; uniform float wide;
${NOISE}
void main(){
	vec2 p = vec2(gl_FragCoord.x, size.y*dpr - gl_FragCoord.y)/dpr;
	vec2 dir = b-a; float len = max(length(dir), .001); dir /= len;
	vec2 q = p-a; float t = dot(q, dir), d = dot(q, vec2(-dir.y, dir.x));
	float w = wide*.5, edge = abs(d) + (hash(floor(p*1.5))-.5)*1.5;
	float on = smoothstep(w+3., w, edge) * smoothstep(-9., -5., t) * smoothstep(len+1.5, len, t);
	float bank = exp(-pow((abs(d)-w)/3., 2.))*.5;
	float h = (groove(d)*smoothstep(w+1., w-3., abs(d)) + bank)*2.9;
	o = vec4(h*on, 0., 0., on);
}`;

const LIGHT = `#version 300 es
precision highp float; out vec4 o;
uniform sampler2D rest, raked; uniform vec2 size; uniform float dpr; uniform float keep;
uniform vec3 sun; uniform vec3 warm; uniform vec3 sky; uniform int patches; uniform vec4 pt[${MAX + 2}];
${NOISE}
float level(vec2 p){ float s = 1.; for(int i=0;i<patches;i++){ vec2 q = abs(p-pt[i].xy) - pt[i].zw;
	float d = length(max(q,0.)) + min(max(q.x,q.y),0.) + (noise(p*.12)-.5)*7.; s = min(s, smoothstep(-4., 14., d)); } return s; }
vec4 at(vec2 p){
	vec2 uv = vec2(p.x, size.y-p.y)/size;
	vec4 r = texture(rest, uv); vec4 k = texture(raked, uv);
	float on = keep*smoothstep(3., 11., r.b);
	r.r = r.r*(1.-k.a*on) + k.r*on;
	return r;
}
float top(vec2 p, float l){ vec4 r = at(p); return max(r.r*l, r.g); }
void main(){
	vec2 p = vec2(gl_FragCoord.x, size.y*dpr - gl_FragCoord.y)/dpr;
	float l = mix(.12, 1., level(p)), e = max(1./dpr, .75);
	vec4 c = at(p); float rock = step(.6, c.g);
	float h = max(c.r*l, c.g);
	// Sand takes its slope from sand alone, or it would shine along every rock.
	vec4 x1 = at(p+vec2(e,0)), x0 = at(p-vec2(e,0)), y1 = at(p+vec2(0,e)), y0 = at(p-vec2(0,e));
	vec2 g = mix(vec2(x1.r-x0.r, y1.r-y0.r)*l, vec2(max(x1.g,x1.r)-max(x0.g,x0.r), max(y1.g,y1.r)-max(y0.g,y0.r)), rock)/(2.*e);
	float g1 = hash(gl_FragCoord.xy), g2 = hash(gl_FragCoord.yx+71.3), g3 = noise(gl_FragCoord.xy*.55);
	g += (vec2(g1,g2)-.5)*mix(.26, .42, rock);
	vec3 n = normalize(vec3(-g, 1.));
	vec3 grain = mix(vec3(.80,.785,.755), vec3(.735,.725,.70), smoothstep(.3,.95,g3));
	grain = mix(grain, vec3(.52,.515,.51), step(.978, g2)); grain = mix(grain, vec3(.88,.87,.84), step(.975, g1));
	float vein = fbm(p*.055 + c.g*.03);
	vec3 stone = mix(vec3(.115,.125,.135), vec3(.29,.295,.295), smoothstep(.3,.75,vein)) * (.82+.36*g3);
	stone = mix(stone, vec3(.56,.565,.53), smoothstep(.70,.76, fbm(p*.16+3.))*.55);
	stone = mix(stone, mix(vec3(.10,.125,.05), vec3(.235,.27,.11), g3*.6+g1*.4), clamp(c.a,0.,1.)*.92);
	vec3 base = mix(grain, stone, rock);
	float lit = max(dot(n, sun), 0.);
	float shade = 1.; vec2 dir = normalize(sun.xy); float rise = sun.z/length(sun.xy);
	float t = 1.6 + g1*1.4;
	for(int i=0;i<26;i++){
		float gap = h + .35 + t*rise - top(p+dir*t, l);
		shade = min(shade, 1. + gap/(.7 + t*.09)); if(shade <= 0.) break;
		t = t*1.17 + .7; }
	shade = smoothstep(0., 1., clamp(shade, 0., 1.));
	float tuck = mix(1., .5, exp(-max(c.b,0.)/9.)*(1.-rock));
	tuck *= mix(1., .55 + .45*smoothstep(0., 14., c.g), rock);
	vec3 col = base*(warm*lit*shade + sky*tuck*(.75+.25*n.z));
	// The light falls off away from where it comes in.
	float v = length(p/size - .5 - dir*vec2(.42,.42)); col *= 1.1 - .42*smoothstep(.1, 1.15, v);
	col = pow(col, vec3(1./2.2));
	o = vec4(col, 1.);
}`;

/** Evening sun or moon: where from, how strong, and what the shade is filled with. */
const DAY = { az: 3.72, up: 0.47, warm: [1.42, 1.25, 1.03], sky: [0.15, 0.175, 0.215] };
const NIGHT = { az: 5.5, up: 0.42, warm: [0.135, 0.18, 0.265], sky: [0.008, 0.011, 0.02] };

type Uniforms = Record<string, WebGLUniformLocation | null>;

export class Sand {
	#gl: WebGL2RenderingContext;
	#progs: Record<'rest' | 'rake' | 'light', { id: WebGLProgram; u: Uniforms }>;
	#rest: { tex: WebGLTexture; fbo: WebGLFramebuffer };
	#raked: { tex: WebGLTexture; fbo: WebGLFramebuffer };
	#w = 0;
	#h = 0;
	#dpr = 1;
	#stones: Stone[] = [];
	#patches: Patch[] = [];
	#rings: number[] = [];
	#aim: number[] = [];
	#night: number;
	#nightAim: number;
	#relief = 1;
	#keep = 1;
	#raf = 0;
	#stale = true;
	#rakeAt: [number, number] | null = null;
	#pointer: [number, number] | null = null;
	#lastPull = 0;
	#marked = false;
	#calm: boolean;

	constructor(
		private canvas: HTMLCanvasElement,
		{ night, calm }: { night: boolean; calm: boolean }
	) {
		const gl = canvas.getContext('webgl2', { antialias: false, powerPreference: 'low-power' });
		if (!gl || !gl.getExtension('EXT_color_buffer_float')) throw new Error('no webgl2');
		this.#gl = gl;
		this.#night = this.#nightAim = night ? 1 : 0;
		this.#calm = calm;
		const quad = gl.createBuffer();
		gl.bindBuffer(gl.ARRAY_BUFFER, quad);
		gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
		gl.enableVertexAttribArray(0);
		gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
		this.#progs = { rest: this.#prog(REST), rake: this.#prog(RAKE), light: this.#prog(LIGHT) };
		this.#rest = { tex: gl.createTexture()!, fbo: gl.createFramebuffer()! };
		this.#raked = { tex: gl.createTexture()!, fbo: gl.createFramebuffer()! };
		if (!calm) this.#relief = 0;
	}

	#prog(frag: string) {
		const gl = this.#gl;
		const id = gl.createProgram()!;
		for (const [type, src] of [
			[gl.VERTEX_SHADER, VERT],
			[gl.FRAGMENT_SHADER, frag]
		] as const) {
			const s = gl.createShader(type)!;
			gl.shaderSource(s, src);
			gl.compileShader(s);
			gl.attachShader(id, s);
			if (!gl.getShaderParameter(s, gl.COMPILE_STATUS))
				throw new Error(gl.getShaderInfoLog(s) ?? 'shader');
		}
		gl.bindAttribLocation(id, 0, 'p');
		gl.linkProgram(id);
		const u: Uniforms = {};
		for (let i = 0; i < gl.getProgramParameter(id, gl.ACTIVE_UNIFORMS); i++) {
			const name = gl.getActiveUniform(id, i)!.name.replace('[0]', '');
			u[name] = gl.getUniformLocation(id, name);
		}
		return { id, u };
	}

	/** Lay the garden out again: a new size, new places. */
	lay(w: number, h: number, stones: Stone[], patches: Patch[]) {
		const gl = this.#gl;
		const dpr = Math.min(
			devicePixelRatio || 1,
			document.documentElement.dataset.lite ? 1 : 2,
			Math.sqrt(2.6e6 / (w * h))
		);
		const [cw, ch] = [Math.round(w * dpr), Math.round(h * dpr)];
		if (cw !== this.canvas.width || ch !== this.canvas.height || !this.#w) {
			this.canvas.width = cw;
			this.canvas.height = ch;
			for (const { tex, fbo } of [this.#rest, this.#raked]) {
				gl.bindTexture(gl.TEXTURE_2D, tex);
				gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, cw, ch, 0, gl.RGBA, gl.HALF_FLOAT, null);
				gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
				gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
				gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
				gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
				gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
				gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
			}
			this.#wipe();
		}
		[this.#w, this.#h, this.#dpr] = [w, h, dpr];
		this.#stones = stones;
		this.#patches = patches;
		this.#aim = stones.map((s) => this.#ring(s, 0));
		if (this.#rings.length !== stones.length)
			this.#rings = this.#calm ? [...this.#aim] : stones.map(() => 0);
		else this.#rings = [...this.#aim];
		this.#stale = true;
		this.#wake();
	}

	/** How far the rings reach, in whole furrows: bigger rocks, more rings. */
	#ring(s: Stone, extra: number) {
		return ROW * (2 + Math.round(Math.min(s.rx, s.ry) / 26) + extra);
	}

	/** The rock being pointed at gets a few more rings. */
	point(i: number | null) {
		this.#aim = this.#stones.map((s, k) => this.#ring(s, k === i ? 3 : 0));
		if (this.#calm) this.#rings = [...this.#aim];
		this.#stale = true;
		this.#wake();
	}

	light(night: boolean) {
		this.#nightAim = night ? 1 : 0;
		if (this.#calm) this.#night = this.#nightAim;
		this.#wake();
	}

	/** Pull the rake towards here. */
	rake(x: number, y: number) {
		if (this.#calm) return;
		this.#pointer = [x, y];
		this.#rakeAt ??= [x, y];
		this.#wake();
	}
	lift() {
		this.#pointer = this.#rakeAt = null;
	}

	#wipe() {
		const gl = this.#gl;
		gl.bindFramebuffer(gl.FRAMEBUFFER, this.#raked.fbo);
		gl.clearColor(0, 0, 0, 0);
		gl.clear(gl.COLOR_BUFFER_BIT);
		this.#keep = 1;
		this.#marked = false;
	}

	#wake() {
		if (!this.#raf && this.#w) this.#raf = requestAnimationFrame(this.#frame);
	}

	#frame = (now: number) => {
		this.#raf = 0;
		const gl = this.#gl;
		let busy = false;

		if (this.#relief < 1) {
			this.#relief = Math.min(1, this.#relief + 0.022);
			this.#stale = busy = true;
		}
		this.#rings = this.#rings.map((r, i) => {
			const gap = this.#aim[i] - r;
			if (Math.abs(gap) < 0.4) return this.#aim[i];
			this.#stale = busy = true;
			return r + gap * 0.075;
		});
		if (this.#night !== this.#nightAim) {
			const step = this.#nightAim > this.#night ? 0.014 : -0.014;
			this.#night = Math.min(1, Math.max(0, this.#night + step));
			if (Math.abs(this.#nightAim - this.#night) < 0.01) this.#night = this.#nightAim;
			busy = true;
		}
		if (this.#pointer && this.#rakeAt) {
			const [px, py] = this.#pointer;
			const [x, y] = this.#rakeAt;
			const gap = Math.hypot(px - x, py - y);
			if (gap > 3) {
				// Raking again while it settles: keep what's left and carry on from there.
				if (this.#keep < 1) this.#fade();
				const pull = Math.min(gap * 0.22, 60);
				const steps = Math.max(1, Math.ceil(pull / 8));
				for (let i = 0; i < steps; i++) {
					const from: [number, number] = [...this.#rakeAt];
					const k = pull / steps / gap;
					this.#rakeAt = [from[0] + (px - x) * k, from[1] + (py - y) * k];
					this.#pull(from, this.#rakeAt);
				}
				this.#lastPull = now;
				this.#marked = busy = true;
			}
		}
		if (this.#marked && !busy) {
			const rested = now - this.#lastPull;
			if (rested > 5000) {
				this.#keep = Math.max(0, this.#keep - 0.012);
				if (!this.#keep) this.#wipe();
				else busy = true;
			} else setTimeout(() => this.#wake(), 5050 - rested);
		}
		if (this.#stale) this.#drawRest();
		this.#drawLight();
		gl.flush();
		if (busy) this.#wake();
	};

	#use(name: 'rest' | 'rake' | 'light') {
		const gl = this.#gl;
		const { id, u } = this.#progs[name];
		gl.useProgram(id);
		gl.viewport(0, 0, this.canvas.width, this.canvas.height);
		gl.uniform2f(u.size, this.#w, this.#h);
		gl.uniform1f(u.dpr, this.#dpr);
		return u;
	}

	#drawRest() {
		const gl = this.#gl;
		const u = this.#use('rest');
		gl.bindFramebuffer(gl.FRAMEBUFFER, this.#rest.fbo);
		gl.uniform1i(u.count, this.#stones.length);
		gl.uniform1f(u.relief, this.#relief);
		gl.uniform4fv(
			u.st,
			this.#stones.flatMap((s) => [s.x, s.y, s.rx, s.ry])
		);
		gl.uniform3fv(
			u.more,
			this.#stones.flatMap((s, i) => [s.turn, s.seed, this.#rings[i]])
		);
		gl.drawArrays(gl.TRIANGLES, 0, 3);
		this.#stale = false;
	}

	#pull(a: [number, number], b: [number, number]) {
		const gl = this.#gl;
		const u = this.#use('rake');
		gl.bindFramebuffer(gl.FRAMEBUFFER, this.#raked.fbo);
		gl.uniform2f(u.a, ...a);
		gl.uniform2f(u.b, ...b);
		gl.uniform1f(u.wide, this.#w < 700 ? ROW * 4 : ROW * 6);
		// Only the ground under the rake.
		const m = 60 + (this.#w < 700 ? 0 : 20);
		gl.enable(gl.SCISSOR_TEST);
		gl.scissor(
			(Math.min(a[0], b[0]) - m) * this.#dpr,
			(this.#h - Math.max(a[1], b[1]) - m) * this.#dpr,
			(Math.abs(a[0] - b[0]) + 2 * m) * this.#dpr,
			(Math.abs(a[1] - b[1]) + 2 * m) * this.#dpr
		);
		gl.enable(gl.BLEND);
		gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
		gl.drawArrays(gl.TRIANGLES, 0, 3);
		gl.disable(gl.BLEND);
		gl.disable(gl.SCISSOR_TEST);
	}

	#fade() {
		const gl = this.#gl;
		const u = this.#use('rake');
		gl.bindFramebuffer(gl.FRAMEBUFFER, this.#raked.fbo);
		gl.uniform2f(u.a, -999, -999);
		gl.uniform2f(u.b, -998, -999);
		gl.enable(gl.BLEND);
		gl.blendColor(0, 0, 0, this.#keep);
		gl.blendFunc(gl.ZERO, gl.CONSTANT_ALPHA);
		gl.drawArrays(gl.TRIANGLES, 0, 3);
		gl.disable(gl.BLEND);
		this.#keep = 1;
	}

	#drawLight() {
		const gl = this.#gl;
		const u = this.#use('light');
		gl.bindFramebuffer(gl.FRAMEBUFFER, null);
		gl.activeTexture(gl.TEXTURE0);
		gl.bindTexture(gl.TEXTURE_2D, this.#rest.tex);
		gl.activeTexture(gl.TEXTURE1);
		gl.bindTexture(gl.TEXTURE_2D, this.#raked.tex);
		gl.uniform1i(u.rest, 0);
		gl.uniform1i(u.raked, 1);
		gl.uniform1f(u.keep, this.#keep);
		gl.uniform1i(u.patches, this.#patches.length);
		if (this.#patches.length) gl.uniform4fv(u.pt, this.#patches.flat());
		const k = this.#night * this.#night * (3 - 2 * this.#night);
		const mix = (a: number, b: number) => a + (b - a) * k;
		const az = mix(DAY.az, NIGHT.az);
		// On the way over, the light goes low and the shadows long.
		const up = mix(DAY.up, NIGHT.up) - Math.sin(Math.PI * k) * 0.3;
		gl.uniform3f(u.sun, Math.cos(az) * Math.cos(up), Math.sin(az) * Math.cos(up), Math.sin(up));
		gl.uniform3f(
			u.warm,
			...(DAY.warm.map((v, i) => mix(v, NIGHT.warm[i])) as [number, number, number])
		);
		gl.uniform3f(
			u.sky,
			...(DAY.sky.map((v, i) => mix(v, NIGHT.sky[i])) as [number, number, number])
		);
		gl.drawArrays(gl.TRIANGLES, 0, 3);
	}

	destroy() {
		cancelAnimationFrame(this.#raf);
		this.#w = 0;
		this.#gl.getExtension('WEBGL_lose_context')?.loseContext();
	}
}
