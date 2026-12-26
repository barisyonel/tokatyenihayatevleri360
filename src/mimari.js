import * as THREE from 'three'
import { rnd, tex } from './textures.js'

const std = (o) => new THREE.MeshStandardMaterial(o)
const H = (c) => new THREE.Color(c)
const ton = (a, b, t) => '#' + H(a).lerp(H(b), t).getHexString()

/* Kutunun UV'sini metre cinsinden verir; dokular her yüzeyde gerçek ölçüsünde durur. */
export function kutu(w, h, d, x, y, z) {
  const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y + h / 2, z)
  return metreUV(g)
}
export function metreUV(g) {
  const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv || new THREE.BufferAttribute(new Float32Array(p.count * 2), 2)
  for (let i = 0; i < p.count; i++) {
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i))
    if (ay > ax && ay > az) u.setXY(i, p.getX(i), p.getZ(i)); else if (ax > az) u.setXY(i, p.getZ(i), p.getY(i)); else u.setXY(i, p.getX(i), p.getY(i))
  }
  g.setAttribute('uv', u); return g
}
const leke = (g, W, H2, n, a, C) => { for (let i = 0; i < n; i++) { const x = rnd(0, W), y = rnd(0, H2), r = rnd(W * 0.03, W * 0.2); for (const dx of [0, W, -W]) for (const dy of [0, H2, -H2]) { const q = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r); const c = C[i % C.length]; q.addColorStop(0, c + Math.round(a * 255).toString(16).padStart(2, '0')); q.addColorStop(1, c + '00'); g.fillStyle = q; g.fillRect(x + dx - r, y + dy - r, r * 2, r * 2) } } }
const kum = (g, W, H2, n, a) => { for (let i = 0; i < n; i++) { g.globalAlpha = rnd(0, a); g.fillStyle = i % 2 ? '#fff' : '#000'; g.fillRect(rnd(0, W), rnd(0, H2), 1.4, 1.4) } g.globalAlpha = 1 }
const T = (w, h, m, draw, srgb = true) => { const t = tex(w, h, draw, { srgb }); t.repeat.set(1 / m[0], 1 / m[1]); return t }

export function malzeme() {
  const siva = (c) => T(512, 512, [5, 5], (g, W, h) => { g.fillStyle = c; g.fillRect(0, 0, W, h); leke(g, W, h, 26, 0.1, [ton(c, '#5b5347', 0.6), '#ffffff']); kum(g, W, h, 9000, 0.08) })
  const sivaB = T(256, 256, [1.6, 1.6], (g, W, h) => { g.fillStyle = '#808080'; g.fillRect(0, 0, W, h); kum(g, W, h, 14000, 0.4) }, false)
  const tasCiz = (renkli) => (g, W, h) => { // traverten: 1.2 × 0.6 m plaka
    const r = 4, c = 2; g.fillStyle = renkli ? '#8f8371' : '#202020'; g.fillRect(0, 0, W, h)
    for (let i = 0; i < r; i++) for (let j = -1; j < c + 1; j++) { const w = W / c, k = h / r, x = j * w + (i % 2 ? w / 2 : 0), y = i * k; g.save(); g.beginPath(); g.rect(x + 1.5, y + 1.5, w - 3, k - 3); g.clip(); g.fillStyle = renkli ? ton('#cbbba0', '#b3a184', rnd()) : '#909090'; g.fillRect(x, y, w, k); for (let q = 0; q < 16; q++) { g.globalAlpha = rnd(0.06, 0.24); g.strokeStyle = renkli ? (q % 2 ? '#8d7a5e' : '#e8dcc6') : '#555'; g.lineWidth = rnd(0.6, 4); const yy = y + rnd(0, k); g.beginPath(); g.moveTo(x, yy); g.bezierCurveTo(x + w * 0.3, yy + rnd(-6, 6), x + w * 0.7, yy + rnd(-6, 6), x + w, yy + rnd(-3, 3)); g.stroke() } g.restore(); g.globalAlpha = 1 }
  }
  const ahsapCiz = (renkli) => (g, W, h) => { const n = 9; for (let i = 0; i < n; i++) { const x = (i * W) / n, w = W / n; g.fillStyle = renkli ? ton('#a3754c', '#7c5333', rnd()) : '#a0a0a0'; g.fillRect(x, 0, w, h); for (let q = 0; q < 14; q++) { g.globalAlpha = rnd(0.05, 0.2); g.fillStyle = renkli ? '#4a2d19' : '#666'; g.fillRect(x + rnd(0, w), 0, rnd(0.6, 2), h) } g.globalAlpha = 1; g.fillStyle = renkli ? '#2b1a10' : '#000'; g.fillRect(x, 0, 3.5, h) } }
  const m = {
    siva: std({ map: siva('#ddd5c8'), bumpMap: sivaB, bumpScale: 0.6, roughness: 0.94 }),
    griSiva: std({ map: siva('#9d968c'), bumpMap: sivaB, bumpScale: 0.6, roughness: 0.94 }),
    bant: std({ map: siva('#ece7de'), roughness: 0.88 }),
    tas: std({ map: T(1024, 1024, [2.4, 2.4], tasCiz(true)), bumpMap: T(1024, 1024, [2.4, 2.4], tasCiz(false), false), bumpScale: 1.6, roughness: 0.78 }),
    ahsap: std({ map: T(512, 512, [1.3, 3], ahsapCiz(true)), bumpMap: T(512, 512, [1.3, 3], ahsapCiz(false), false), bumpScale: 1.6, roughness: 0.62 }),
    metal: std({ color: '#2c2b2b', roughness: 0.42, metalness: 0.6 }),
    koyu: std({ color: '#3a3634', roughness: 0.8 }),
    cati: std({ map: siva('#8c8880'), roughness: 1 }),
    panel: std({ color: '#141b2b', roughness: 0.14, metalness: 0.5 }),
    visne: std({ color: '#5f1029', roughness: 0.5 }),
    klima: std({ color: '#d9d8d4', roughness: 0.55 }),
    cam: std({ color: '#b9cdd0', roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.22, depthWrite: false, envMapIntensity: 1.6 }),
  }
  return m
}

/* Pencere: tek dörtgen, ama gölgelendirici camın arkasında gerçek derinlikte bir oda çizer.
   instanceColor = içerideki ışığın rengi × şiddeti (gece sayacı ve seçici bunu kullanır). */
export function pencereMalzemesi() {
  const m = std({ color: '#0b0e10', roughness: 0.06, metalness: 0, envMapIntensity: 1.7 }); m.userData.gun = { value: 1 }
  m.onBeforeCompile = (s) => {
    s.uniforms.uGun = m.userData.gun
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      attribute float aTohum; varying float vT; varying vec2 vP; varying vec2 vB; varying vec3 vR;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
      { mat4 q = modelMatrix * instanceMatrix; vB = vec2(length(q[0].xyz), length(q[1].xyz)); vP = position.xy * vB; vT = aTohum;
        mat3 k = mat3(normalize(q[0].xyz), normalize(q[1].xyz), normalize(q[2].xyz)); vR = transpose(k) * ((q * vec4(position, 1.)).xyz - cameraPosition); }`)
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying float vT; varying vec2 vP; varying vec2 vB; varying vec3 vR; uniform float uGun; float cerceve;
      float hs(float n){ return fract(sin(n * 91.7 + vT * 311.3) * 43758.5); }
      float kn(float a, float b, float x){ float w = fwidth(x) + .001; return smoothstep(a - w, a + w, x) * (1. - smoothstep(b - w, b + w, x)); }`)
      .replace('#include <color_fragment>', `
      vec2 yr = vB * .5; float n = max(1., floor(vB.x / 1.05 + .3)); float ux = (vP.x + yr.x) / vB.x * n; float kay = abs(fract(ux) - .5) * vB.x / n;
      float w1 = fwidth(vP.x) + fwidth(vP.y) + .002;
      cerceve = max(smoothstep(vB.x / n * .5 - .05 - w1, vB.x / n * .5 - .05 + w1, kay), smoothstep(yr.y - .07 - w1, yr.y - .07 + w1, abs(vP.y)));`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(roughness, .45, cerceve);')
      .replace('#include <emissivemap_fragment>', `
      { vec3 d = normalize(vR); d.z = min(d.z, -.02); vec3 o = vec3(vP, 0.); float RW = yr.x + .5, RY = 1.42, RD = 3.2 + hs(1.) * 1.8;
        float yo = vP.y - (yr.y - .32) ; float tav = .32; // tavan pencerenin biraz üstünde
        float tx = ((d.x > 0. ? RW : -RW) - o.x) / d.x, ty = ((d.y > 0. ? yr.y + tav : yr.y - 2.4) - o.y) / d.y, tz = -RD / d.z; float t = min(min(tx, ty), tz); vec3 h = o + d * t;
        vec3 duvar = mix(vec3(.80,.76,.70), vec3(.66,.68,.66), hs(2.)); duvar = hs(3.) > .8 ? vec3(.55,.40,.34) : duvar; vec3 c;
        if (t == tz) { c = duvar; float f = h.x / RW; float dl = hs(4.); if (abs(f - (dl - .5)) < .3 && h.y < yr.y - 1.35) c = mix(vec3(.20,.13,.09), vec3(.42,.36,.30), hs(5.)); if (abs(f - (hs(6.) - .5) * .9) < .16 && h.y > yr.y - 1.05 && h.y < yr.y - .5) c = mix(vec3(.2,.17,.15), vec3(.6,.5,.4), hs(7.)); c *= .8; }
        else if (t == ty) c = d.y > 0. ? vec3(.88) : vec3(.42,.29,.19); else c = duvar * .84;
        float de = exp(h.z * .34); vec3 gunduz = c * (.05 + .30 * de) * uGun;
        float isik = .55 + .75 / (1. + .5 * dot(h - vec3(0., yr.y - .1, -RD * .5), h - vec3(0., yr.y - .1, -RD * .5)));
        vec3 ic = gunduz + c * vColor.rgb * isik * 1.35;
        // perde: yanlarda kumaş, bazı pencerelerde boydan tül
        vec3 pz = o + d * (.14 / -d.z); float ac = .28 + hs(8.) * .5; float ka = smoothstep(ac - .02, ac + .02, abs(pz.x) / yr.x) * step(.25, hs(9.)); float pl = .72 + .28 * sin(pz.x * 58. + sin(pz.x * 9.) * 2.);
        float tul = step(.62, hs(10.)); vec3 pr = mix(vec3(.86,.83,.77), mix(vec3(.55,.50,.45), vec3(.70,.62,.52), hs(12.)), step(.6, hs(11.))) * pl; vec3 pi = pr * (.20 * uGun + vColor.rgb * .85);
        ic = mix(ic, pi, max(ka * .96, tul * .62));
        if (hs(13.) > .82) { float st = step(yr.y - vB.y * (.25 + hs(14.) * .5), vP.y); ic = mix(ic, vec3(.74,.71,.66) * (.24 * uGun + vColor.rgb * .5) * (.9 + .1 * sin(vP.y * 90.)), st); }
        totalEmissiveRadiance += mix(ic, vec3(0.), cerceve); }`)
      .replace('vec4 diffuseColor = vec4( diffuse, opacity );', 'vec4 diffuseColor = vec4( diffuse, opacity );\n')
      .replace('#include <lights_physical_fragment>', 'diffuseColor.rgb = mix(vec3(.004), vec3(.05), cerceve);\n#include <lights_physical_fragment>')
  }
  return m
}
