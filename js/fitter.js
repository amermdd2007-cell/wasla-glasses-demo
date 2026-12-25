// Draws one pair of glasses on a head pose, over a transparent canvas.
// The front is the frame's picture bent on a shallow curve; the arms are solid
// strips running back to the ears; the face itself hides what is behind it.
import { faceTriangles } from './face.js';

const FRONT_VS = `#version 300 es
in vec3 p; in vec2 uv; uniform vec3 size; uniform float bias; out vec2 v;
void main(){ v=uv; gl_Position=vec4(p.x/size.x*2.-1., 1.-p.y/size.y*2., clamp((p.z+bias)/size.z,-1.,1.), 1.); }`;
const FRONT_FS = `#version 300 es
precision highp float; in vec2 v; out vec4 o;
uniform sampler2D front, mask; uniform vec3 top, bottom; uniform vec2 dens, span;
uniform float light, glare, alpha;
void main(){
  vec4 f=texture(front,v); f.rgb*=light;
  float m=texture(mask,v).r;
  float t=clamp((v.y-span.x)/(span.y-span.x),0.,1.);
  float d=mix(dens.x,dens.y,t);
  float u=fract(v.x*2.)+v.y*.30+glare;
  float g=smoothstep(.30,.37,u)*(1.-smoothstep(.50,.60,u))*.13+smoothstep(.64,.67,u)*(1.-smoothstep(.70,.75,u))*.09;
  g*=mix(.55,1.,smoothstep(.2,.8,d));
  vec3 c=mix(top,bottom,t)*mix(1.,light,.7);
  vec4 l=vec4(c*d,d); l=l*(1.-g)+vec4(g);
  l*=m*(1.-f.a);
  o=(f+l)*alpha;
}`;
const SHADOW_FS = `#version 300 es
precision highp float; in vec2 v; out vec4 o; uniform sampler2D front; uniform float alpha;
void main(){ float a=texture(front,v).a*alpha; o=vec4(vec3(.13,.05,.03)*a,a); }`;
const SOLID_VS = `#version 300 es
in vec3 p; in vec4 col; uniform vec3 size; uniform float bias; out vec4 c;
void main(){ c=col; gl_Position=vec4(p.x/size.x*2.-1., 1.-p.y/size.y*2., clamp((p.z+bias)/size.z,-1.,1.), 1.); }`;
const SOLID_FS = `#version 300 es
precision highp float; in vec4 c; out vec4 o; uniform float alpha;
void main(){ float a=c.a*alpha; o=vec4(c.rgb*a,a); }`;

const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const NX = 32;
const NY = 3;

export class Fitter {
  constructor() {
    this.canvas = document.createElement('canvas');
    const gl = this.canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true, depth: true, stencil: true, preserveDrawingBuffer: true });
    if (!gl) throw new Error('no-webgl');
    this.gl = gl;
    this.front = this.program(FRONT_VS, FRONT_FS);
    this.shadow = this.program(FRONT_VS, SHADOW_FS);
    this.solid = this.program(SOLID_VS, SOLID_FS);
    this.buf = gl.createBuffer();
    this.idx = gl.createBuffer();
    this.cache = new Map();
    const q = [];
    for (let j = 0; j < NY; j++) {
      for (let i = 0; i < NX; i++) {
        const a = j * (NX + 1) + i;
        q.push(a, a + 1, a + NX + 1, a + 1, a + NX + 2, a + NX + 1);
      }
    }
    this.grid = new Uint16Array(q);
    this.light = 1;
    this.frame = null;
    this.since = 0;
  }

  program(vs, fs) {
    const { gl } = this;
    const p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const h = gl.createShader(t);
      gl.shaderSource(h, s);
      gl.compileShader(h);
      if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h));
      gl.attachShader(p, h);
    }
    gl.linkProgram(p);
    const u = {};
    const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) {
      const { name } = gl.getActiveUniform(p, i);
      u[name] = gl.getUniformLocation(p, name);
    }
    return { p, u, a: { p: gl.getAttribLocation(p, 'p'), uv: gl.getAttribLocation(p, 'uv'), col: gl.getAttribLocation(p, 'col') } };
  }

  texture(src) {
    const { gl } = this;
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  }

  load(frame) {
    const key = `${frame.id}:${frame.rev ?? 0}`;
    if (!this.cache.has(key)) {
      const get = (src) => new Promise((ok, no) => {
        const i = new Image();
        i.onload = () => ok(i);
        i.onerror = () => no(new Error(`picture ${src}`));
        i.src = src;
      });
      const job = Promise.all([get(frame.front), get(frame.mask), get(frame.thumb)]).then(([f, m, t]) => {
        // soft shadow: the whole pair, shrunk until it blurs
        const c = document.createElement('canvas');
        c.width = 96;
        c.height = Math.max(8, Math.round((96 * t.height) / t.width));
        const x = c.getContext('2d');
        x.drawImage(t, 4, 2, c.width - 8, c.height - 4);
        return { front: this.texture(f), mask: this.texture(m), shadow: this.texture(c) };
      });
      job.catch(() => this.cache.delete(key));
      this.cache.set(key, job);
    }
    return this.cache.get(key);
  }

  /** Shows this frame once its pictures are ready; the last call wins. */
  async wear(frame) {
    this.want = frame.id;
    const tex = await this.load(frame);
    if (this.want !== frame.id) return false;
    this.frame = frame;
    this.tex = tex;
    this.since = performance.now();
    return true;
  }

  take() {
    this.want = null;
    this.frame = null;
  }

  place(pose, x, y, z, out, o) {
    const { R, k, D } = pose;
    const X = R[0] * x + R[1] * y + R[2] * z;
    const Y = R[3] * x + R[4] * y + R[5] * z;
    const Z = R[6] * x + R[7] * y + R[8] * z;
    const f = (D / (D - Z)) * k;
    out[o] = pose.ax + X * f;
    out[o + 1] = pose.ay - Y * f;
    out[o + 2] = pose.az - Z * k;
  }

  /** Point of the front, in head millimetres, from millimetres on the picture. */
  bend(m, x, y) {
    const c = -((x / 70) ** 2) * (m.wrap ?? 5);
    return [x, y * .992, c + y * .125];
  }

  render(W, H, pose, now = performance.now()) {
    const { gl, canvas, frame } = this;
    if (canvas.width !== W || canvas.height !== H) {
      canvas.width = W;
      canvas.height = H;
    }
    gl.viewport(0, 0, W, H);
    gl.clearColor(0, 0, 0, 0);
    gl.clearStencil(0);
    gl.depthMask(true);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT);
    if (!frame || !pose) return canvas;
    const m = frame.meta;
    const size = [W, H, W * 1.5];
    const t = this.still ? 1 : Math.min(1, (now - this.since) / 260);
    const e = 1 - (1 - t) ** 3;
    const drop = (1 - e) * 7;
    const oy = pose.eyeY - 2.5 + (m.lift ?? 0) + drop;
    const oz = (pose.front ?? 4.5) + drop;

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.depthFunc(gl.LEQUAL);

    // 1. the face, into depth and stencil only
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.STENCIL_TEST);
    gl.stencilFunc(gl.ALWAYS, 1, 255);
    gl.stencilOp(gl.KEEP, gl.REPLACE, gl.REPLACE);
    gl.colorMask(false, false, false, false);
    this.drawFace(pose, size);
    gl.colorMask(true, true, true, true);
    gl.stencilOp(gl.KEEP, gl.KEEP, gl.KEEP);

    // 2. the shadow the pair drops on the skin
    gl.disable(gl.DEPTH_TEST);
    gl.stencilFunc(gl.EQUAL, 1, 255);
    this.drawFront(this.shadow, pose, m, oy - 4.5, oz - 9, size, () => {
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.tex.shadow);
      gl.uniform1i(this.shadow.u.front, 0);
      gl.uniform1f(this.shadow.u.alpha, .34 * e);
    });
    gl.disable(gl.STENCIL_TEST);

    // 3. the arms
    gl.enable(gl.DEPTH_TEST);
    this.drawArms(pose, m, oy, oz, size, e);

    // 4. the front
    this.drawFront(this.front, pose, m, oy, oz, size, () => {
      const { u } = this.front;
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.tex.front);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, this.tex.mask);
      gl.uniform1i(u.front, 0);
      gl.uniform1i(u.mask, 1);
      gl.uniform3fv(u.top, rgb(m.tint.top));
      gl.uniform3fv(u.bottom, rgb(m.tint.bottom));
      gl.uniform2f(u.dens, m.tint.aTop, m.tint.aBottom);
      gl.uniform2f(u.span, (m.pivotY - m.lensH / 2) / m.imgH, (m.pivotY + m.lensH / 2) / m.imgH);
      gl.uniform1f(u.light, this.light);
      gl.uniform1f(u.glare, pose.R[2] * .8 - pose.R[5] * .3);
      gl.uniform1f(u.alpha, e);
    }, -7 * pose.k);
    return canvas;
  }

  drawFace(pose, size) {
    const { gl } = this;
    const pr = this.solid;
    let v;
    let idx;
    if (pose.points) {
      v = pose.points;
      idx = faceTriangles();
    } else if (pose.outline) {
      const o = pose.outline;
      v = new Float32Array(o.length * 3);
      o.forEach((p, i) => this.place(pose, p[0], p[1], p[2], v, i * 3));
      idx = new Uint16Array((o.length - 2) * 3);
      for (let i = 0; i < o.length - 2; i++) idx.set([0, i + 1, i + 2], i * 3);
    }
    if (!idx) return;
    gl.useProgram(pr.p);
    gl.uniform3fv(pr.u.size, size);
    gl.uniform1f(pr.u.bias, 1.5 * pose.k);
    gl.uniform1f(pr.u.alpha, 1);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buf);
    gl.bufferData(gl.ARRAY_BUFFER, v, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(pr.a.p);
    gl.vertexAttribPointer(pr.a.p, 3, gl.FLOAT, false, 12, 0);
    gl.disableVertexAttribArray(pr.a.col);
    gl.vertexAttrib4f(pr.a.col, 1, 1, 1, 1);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.idx);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.DYNAMIC_DRAW);
    gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0);
  }

  drawFront(pr, pose, m, oy, oz, size, setup, bias = 0) {
    const { gl } = this;
    const n = (NX + 1) * (NY + 1);
    const v = new Float32Array(n * 5);
    let o = 0;
    for (let j = 0; j <= NY; j++) {
      for (let i = 0; i <= NX; i++) {
        const u = i / NX;
        const w = j / NY;
        const b = this.bend(m, (u - .5) * m.imgW, m.pivotY - w * m.imgH);
        this.place(pose, b[0], b[1] + oy, b[2] + oz, v, o);
        v[o + 3] = u;
        v[o + 4] = w;
        o += 5;
      }
    }
    gl.useProgram(pr.p);
    gl.uniform3fv(pr.u.size, size);
    gl.uniform1f(pr.u.bias, bias);
    setup();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buf);
    gl.bufferData(gl.ARRAY_BUFFER, v, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(pr.a.p);
    gl.vertexAttribPointer(pr.a.p, 3, gl.FLOAT, false, 20, 0);
    gl.enableVertexAttribArray(pr.a.uv);
    gl.vertexAttribPointer(pr.a.uv, 2, gl.FLOAT, false, 20, 12);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.idx);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, this.grid, gl.DYNAMIC_DRAW);
    gl.drawElements(gl.TRIANGLES, this.grid.length, gl.UNSIGNED_SHORT, 0);
  }

  drawArms(pose, m, oy, oz, size, alpha) {
    const { gl } = this;
    const pr = this.solid;
    const base = rgb(m.temple);
    const h = m.templeH;
    const th = h > 3 ? 3.2 : 1.3;
    const N = 12;
    const tri = [];
    const pt = [0, 0, 0];
    for (const s of [-1, 1]) {
      const ear = pose.ears[s < 0 ? 0 : 1];
      const hinge = this.bend(m, s * (m.w / 2 - th / 2 - .3), m.hingeY);
      const from = [hinge[0], hinge[1] + oy, hinge[2] + oz - .8];
      const out = Math.max(Math.abs(ear[0]) + 3, m.w / 2 - 4);
      const to = [s * out, from[1] - 3.5, Math.min(ear[2] - 4, -45)];
      const ring = [];
      for (let i = 0; i <= N; i++) {
        const t = i / N;
        // leaves the hinge straight back, then follows the head
        const x = from[0] + (to[0] - from[0]) * (t * t * (3 - 2 * t));
        const y = from[1] + (to[1] - from[1]) * t * t;
        const z = from[2] + (to[2] - from[2]) * t;
        const hh = (h * (1 - .18 * Math.sin(t * Math.PI))) / 2;
        const a = m.templeA * (1 - Math.max(0, (t - .72) / .28) ** 1.5);
        ring.push({ x, y, z, hh, a });
      }
      const L = this.light;
      const shade = (f) => base.map((c) => Math.min(1, (c * f + (f > 1 ? (f - 1) * .22 : 0)) * L));
      const face = (dx, rows) => {
        for (let i = 0; i < N; i++) {
          const A = ring[i];
          const B = ring[i + 1];
          for (let r = 0; r < rows.length - 1; r++) {
            const [v0, f0] = rows[r];
            const [v1, f1] = rows[r + 1];
            const quad = [[A, v0, f0], [B, v0, f0], [A, v1, f1], [B, v0, f0], [B, v1, f1], [A, v1, f1]];
            for (const [q, v, f] of quad) {
              this.place(pose, q.x + dx, q.y + v * q.hh, q.z, pt, 0);
              tri.push(pt[0], pt[1], pt[2], ...shade(f), q.a);
            }
          }
        }
      };
      const cap = (v, f) => {
        for (let i = 0; i < N; i++) {
          const A = ring[i];
          const B = ring[i + 1];
          for (const [q, dx] of [[A, -th / 2], [B, -th / 2], [A, th / 2], [B, -th / 2], [B, th / 2], [A, th / 2]]) {
            this.place(pose, q.x + dx, q.y + v * q.hh, q.z, pt, 0);
            tri.push(pt[0], pt[1], pt[2], ...shade(f), q.a);
          }
        }
      };
      face((-s * th) / 2, [[1, .7], [-1, .5]]);
      cap(-1, .5);
      cap(1, 1.3);
      face((s * th) / 2, [[1, 1.35], [.55, 1.7], [.2, 1], [-1, .62]]);
    }
    const v = new Float32Array(tri);
    gl.useProgram(pr.p);
    gl.uniform3fv(pr.u.size, size);
    gl.uniform1f(pr.u.bias, 0);
    gl.uniform1f(pr.u.alpha, alpha);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buf);
    gl.bufferData(gl.ARRAY_BUFFER, v, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(pr.a.p);
    gl.vertexAttribPointer(pr.a.p, 3, gl.FLOAT, false, 28, 0);
    gl.enableVertexAttribArray(pr.a.col);
    gl.vertexAttribPointer(pr.a.col, 4, gl.FLOAT, false, 28, 12);
    gl.drawArrays(gl.TRIANGLES, 0, v.length / 7);
  }
}
