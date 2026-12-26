import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { rnd, tex } from './textures.js'
import { metreUV } from './mimari.js'

const std = (o) => new THREE.MeshStandardMaterial(o), H = (c) => new THREE.Color(c)
const ton = (a, b, t) => '#' + H(a).lerp(H(b), t).getHexString()

const yaprakDoku = (igne) => { const t = tex(512, 512, (g, W) => {
  g.clearRect(0, 0, W, W); const n = igne ? 420 : 300
  for (let i = 0; i < n; i++) { const a = rnd(0, 6.283), r = Math.sqrt(rnd()) * W * 0.42; g.save(); g.translate(W / 2 + Math.cos(a) * r, W / 2 + Math.sin(a) * r); g.rotate(igne ? a + rnd(-0.7, 0.7) : rnd(0, 6.283)); const v = rnd(0.5, 1); g.fillStyle = `rgb(${Math.round(200 * v + (igne ? 0 : 12))},${Math.round(212 * v)},${Math.round(172 * v)})`
    if (igne) { g.fillRect(-3, -30, 4.5, 60); g.fillRect(4, -24, 3.5, 44) } else { const s = rnd(17, 31); g.beginPath(); g.moveTo(0, -s); g.quadraticCurveTo(s * 0.72, -s * 0.1, 0, s); g.quadraticCurveTo(-s * 0.72, -s * 0.1, 0, -s); g.fill(); g.strokeStyle = 'rgba(40,60,20,.35)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, -s); g.lineTo(0, s); g.stroke() } g.restore() }

  const d = g.getImageData(0, 0, W, W), q = d.data; for (let i = 0; i < q.length; i += 4) if (q[i + 3] < 250) { const a = q[i + 3] / 255; q[i] = q[i] * a + 130 * (1 - a); q[i + 1] = q[i + 1] * a + 140 * (1 - a); q[i + 2] = q[i + 2] * a + 110 * (1 - a); if (q[i + 3] < 2) q[i + 3] = 1 } g.putImageData(d, 0, 0)
}); return t }

/* Taç: yaprak kümeleri dal uçlarına oturur; normaller dışarı bakar, böylece ışık hacim gibi düşer. */
function tac(n, tur, s0) {
  const P = [], N = [], U = [], C = [], v = new THREE.Vector3(), q = new THREE.Quaternion(), e = new THREE.Euler(), m = new THREE.Vector3()
  const kume = Array.from({ length: tur === 'kavak' ? 16 : 13 }, (_, i) => { const a = i * 2.4 + rnd(-0.3, 0.3), y = 1 - (i + 0.5) / 7.5, r = Math.sqrt(Math.max(0.05, 1 - Math.min(1, y * y))); return tur === 'kavak' ? [Math.cos(a) * 0.17, rnd(-1.9, 2.1), Math.sin(a) * 0.17, rnd(0.26, 0.4)] : tur === 'cam' ? [Math.cos(a) * r * rnd(0.3, 0.7), y * 0.5 + rnd(-0.1, 0.12), Math.sin(a) * r * rnd(0.3, 0.7), rnd(0.32, 0.46)] : [Math.cos(a) * r * rnd(0.35, 0.66), y * 0.62, Math.sin(a) * r * rnd(0.35, 0.66), rnd(0.36, 0.54)] })
  for (let i = 0; i < n; i++) {
    const k = kume[i % kume.length]; v.set(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)); if (v.lengthSq() > 1) v.normalize(); const ic = v.length(); v.normalize().multiplyScalar(k[3] * (0.45 + 0.6 * ic)); m.set(k[0] + v.x, k[1] + v.y * 0.8, k[2] + v.z)
    e.set(rnd(-1.2, 1.2), rnd(0, 6.283), rnd(-1.2, 1.2)); q.setFromEuler(e); const s = s0 * rnd(0.75, 1.25), kar = 0.42 + 0.58 * Math.min(1, ic * 0.6 + (m.y + 1) * 0.3)
    const nn = m.clone().multiplyScalar(0.55).add(v.clone().normalize()).add(new THREE.Vector3(0, 0.35, 0)).normalize()
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { const p = new THREE.Vector3(a * s, b * s, 0).applyQuaternion(q).add(m); P.push(p.x, p.y, p.z); N.push(nn.x, nn.y, nn.z); U.push((a + 1) / 2, (b + 1) / 2); C.push(kar, kar, kar) }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); return g
}
const govde = (tur) => { const l = [new THREE.CylinderGeometry(0.045, 0.085, 1.7, 8).translate(0, -1, 0)]; for (let i = 0; i < 5; i++) { const g = new THREE.CylinderGeometry(0.018, 0.04, 0.95, 5); g.translate(0, 0.45, 0); g.rotateZ(0.65 + (i % 2) * 0.2); g.rotateY(i * 1.26); g.translate(0, -0.55 + i * 0.1, 0); l.push(g) } if (tur === 'kavak') l.length = 1; return mergeGeometries(l) }

export function agacDik(sahne, L, { mobil }) { // L: [x, z, boy, tur, uzak]
  const M = { yaprak: yaprakDoku(false), igne: yaprakDoku(true) }, mat = (map) => { const m = std({ map, alphaTest: 0.42, side: THREE.DoubleSide, roughness: 1, metalness: 0, envMapIntensity: 0.35, vertexColors: true }); m.alphaToCoverage = !mobil; m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n normal = normalize(vNormal);').replace('#include <alphatest_fragment>', 'vec2 tb = vMapUv * 512.; float mp = max(0., .5 * log2(max(dot(dFdx(tb), dFdx(tb)), dot(dFdy(tb), dFdy(tb))))); diffuseColor.a = min(1., diffuseColor.a * (1. + mp * .32));\n#include <alphatest_fragment>'); }; return m }
  const my = mat(M.yaprak), mi = mat(M.igne), kab = std({ color: '#5d4a3a', roughness: 1 }), kav = std({ color: '#a59b88', roughness: 1 })
  const RN = { yaprak: ['#7c8753', '#6a7a48', '#8a8d58', '#5f6e45', '#7f8050'], cam: ['#53624c', '#485944', '#5c674d'], kavak: ['#868c5a', '#767f50'], cali: ['#667346', '#737a4d'] }
  const o = new THREE.Object3D(), c = new THREE.Color()
  for (const tur of ['yaprak', 'cam', 'kavak', 'cali']) for (const uzak of [0, 1]) for (const v of [0, 1]) {
    const l = L.filter((a, i) => a[3] === tur && !!a[4] === !!uzak && i % 2 === v); if (!l.length) continue
    const n = (tur === 'cali' ? 90 : uzak ? 90 : 420) * (mobil ? 0.55 : 1), s0 = (tur === 'kavak' ? 0.18 : 0.2) * (uzak ? 1.9 : mobil ? 1.35 : 1)
    const t = new THREE.InstancedMesh(tac(Math.round(n), tur === 'cali' ? 'yaprak' : tur, s0), tur === 'cam' ? mi : my, l.length), g = tur === 'cali' ? null : new THREE.InstancedMesh(govde(tur), tur === 'kavak' ? kav : kab, l.length)
    l.forEach(([x, z, k], i) => { const y = tur === 'cali' ? k * 0.55 : tur === 'kavak' ? k * 2.5 : k * 1.72; o.position.set(x, y, z); o.rotation.set(rnd(-0.05, 0.05), rnd(0, 6.283), rnd(-0.05, 0.05)); o.scale.set(k * rnd(0.88, 1.12), k * rnd(0.9, 1.15), k * rnd(0.88, 1.12)); o.updateMatrix(); t.setMatrixAt(i, o.matrix); t.setColorAt(i, c.set(RN[tur][Math.floor(rnd(0, RN[tur].length))]).multiplyScalar(rnd(0.82, 1.1))); if (g) { if (tur === 'kavak') { o.position.y -= k * 0.8; o.scale.multiplyScalar(1); o.updateMatrix() } g.setMatrixAt(i, o.matrix) } })
    if (!uzak && !mobil && tur !== 'cali') { const pr = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(tur === 'kavak' ? 0.5 : 0.86, 1), std({ color: '#000' }), l.length); for (let i = 0; i < l.length; i++) { t.getMatrixAt(i, o.matrix); pr.setMatrixAt(i, o.matrix) } pr.visible = false; pr.frustumCulled = false; pr.userData.vekil = true; sahne.add(pr) } // yalnızca ortam gölgesi geçişinde görünür
    t.castShadow = !uzak || tur !== 'cali'; t.receiveShadow = !uzak; t.frustumCulled = false; t.userData.ao = false; sahne.add(t); if (g) { g.castShadow = !uzak; g.frustumCulled = false; sahne.add(g) }
  }
}

export function arabaDiz(sahne, L) { // L: [x, z, açı]
  const s = new THREE.Shape(); s.moveTo(-2.15, 0.28); s.lineTo(-2.2, 0.62); s.quadraticCurveTo(-2.15, 0.86, -1.7, 0.9); s.lineTo(1.05, 0.93); s.quadraticCurveTo(1.95, 0.84, 2.12, 0.66); s.lineTo(2.16, 0.3); s.lineTo(-2.15, 0.28)
  const k = new THREE.Shape(); k.moveTo(-1.75, 0.88); k.quadraticCurveTo(-1.3, 1.4, -0.95, 1.43); k.lineTo(0.15, 1.44); k.quadraticCurveTo(0.6, 1.36, 1.12, 0.9); k.lineTo(-1.75, 0.88)
  const ext = (sh, w, b) => new THREE.ExtrudeGeometry(sh, { depth: w - b * 2, bevelEnabled: true, bevelSize: b * 0.6, bevelThickness: b, bevelSegments: 2, curveSegments: 6 }).translate(0, 0, -(w - b * 2) / 2)
  const cat = (() => { const q = new THREE.Shape(); q.moveTo(-1.02, 1.42); q.lineTo(-0.95, 1.47); q.lineTo(0.12, 1.475); q.lineTo(0.22, 1.42); return ext(q, 1.42, 0.08) })()
  const gov = mergeGeometries([ext(s, 1.78, 0.12), cat]), cam = ext(k, 1.5, 0.12), tk = mergeGeometries([[-1.35, 0.8], [1.35, 0.8], [-1.35, -0.8], [1.35, -0.8]].map(([x, z]) => new THREE.CylinderGeometry(0.33, 0.33, 0.22, 20).rotateX(Math.PI / 2).translate(x, 0.33, z)))
  const far = mergeGeometries([[2.13, 0.62], [2.13, -0.62]].map(([x, z]) => new THREE.BoxGeometry(0.06, 0.13, 0.34).translate(x, 0.66, z)))
  const RN = ['#e8e8e6', '#dcdcda', '#1b1c1e', '#8d9094', '#b6b9bc', '#3b4148', '#e8e8e6', '#5b1a22', '#27364a'], o = new THREE.Object3D(), c = new THREE.Color(), n = L.length
  const I = [[gov, std({ color: '#fff', roughness: 0.25, metalness: 0.35, envMapIntensity: 1.2 })], [cam, std({ color: '#0e1214', roughness: 0.06, metalness: 0.2, envMapIntensity: 1.5 })], [tk, std({ color: '#151515', roughness: 0.8 })], [far, std({ color: '#f4f4ee', roughness: 0.15 })]].map(([g, m]) => { const i = new THREE.InstancedMesh(g, m, n); i.castShadow = true; i.receiveShadow = true; i.frustumCulled = false; sahne.add(i); return i })
  L.forEach(([x, z, a], i) => { o.position.set(x, 0.05, z); o.rotation.y = a + (rnd() > 0.5 ? Math.PI : 0) + rnd(-0.03, 0.03); o.updateMatrix(); I.forEach((q) => q.setMatrixAt(i, o.matrix)); I[0].setColorAt(i, c.set(RN[Math.floor(rnd(0, RN.length))])) })
}

/* Şehir: kiremit çatılı 3–6 katlı apartmanlar. Doku: 4 aks × 4 kat (12,8 × 12 m). */
function cephe(renk, gece, tohum) {
  return tex(1024, 960, (g, W, h) => {
    let s = tohum; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647 }
    g.fillStyle = gece ? '#000' : renk; g.fillRect(0, 0, W, h); if (!gece) for (let i = 0; i < 5000; i++) { g.globalAlpha = 0.05; g.fillStyle = i % 2 ? '#000' : '#fff'; g.fillRect(rnd(0, W), rnd(0, h), 2, 6) } g.globalAlpha = 1
    for (let k = 0; k < 4; k++) for (let a = 0; a < 4; a++) { const x = a * 256, y = k * 240, bal = a % 2 === tohum % 2, w = bal ? 170 : 104, hh = bal ? 160 : 112, x0 = x + 128 - w / 2, y0 = y + 52, yan = r() > 0.6, L = r()
      if (gece) { if (yan) { const q = g.createLinearGradient(0, y0, 0, y0 + hh); q.addColorStop(0, L > 0.5 ? '#ffcf8a' : '#f6b566'); q.addColorStop(1, '#a8662c'); g.fillStyle = q; g.fillRect(x0 + 5, y0 + 5, w - 10, hh - 10) } }
      else { g.fillStyle = '#ede8de'; g.fillRect(x0 - 7, y0 - 7, w + 14, hh + 14); g.fillStyle = L > 0.5 ? '#39454c' : '#4b565b'; g.fillRect(x0, y0, w, hh); g.fillStyle = 'rgba(225,220,208,.75)'; if (L > 0.3) g.fillRect(x0 + 4, y0 + 4, w * 0.3, hh - 8); if (L > 0.65) g.fillRect(x0 + w * 0.66, y0 + 4, w * 0.3, hh - 8); g.fillStyle = '#f1eee7'; for (let q = 0; q <= (bal ? 3 : 2); q++) g.fillRect(x0 + (q * (w - 7)) / (bal ? 3 : 2), y0, 7, hh); g.fillRect(x0, y0, w, 6)
        if (bal) { g.fillStyle = 'rgba(30,25,20,.35)'; g.fillRect(x + 22, y + 24, 212, 24); g.fillStyle = '#d6d0c5'; g.fillRect(x + 18, y + 212, 220, 16); g.fillStyle = '#5c5a57'; g.fillRect(x + 18, y + 150, 220, 6); for (let q = 0; q < 20; q++) g.fillRect(x + 20 + q * 11.3, y + 152, 3, 62) } } }
  }, { rx: 1 / 12.8, ry: 1 / 12 })
}
export function sehirKur(sahne, L) { // L: [x, z, w, d, kat, açı]
  const R = ['#d9cbb4', '#e3dccf', '#c9ab8c', '#cfc9bd'], grup = R.map(() => []), cati = [], sac = []
  L.forEach(([x, z, w, d, k, a], i) => { const h = k * 3 + 0.8, g = new THREE.BoxGeometry(w, h, d); g.translate(0, h / 2, 0); metreUV(g); g.rotateY(a); g.translate(x, 0, z); grup[i % 4].push(g)
    const c = new THREE.ConeGeometry(Math.SQRT1_2, 1, 4, 1).rotateY(Math.PI / 4).toNonIndexed(); c.scale(w + 1.6, w * 0.2, d + 1.6); c.computeVertexNormals(); c.translate(0, h + w * 0.1 + 0.15, 0); c.rotateY(a); c.translate(x, 0, z); metreUV(c); cati.push(c); const e = new THREE.BoxGeometry(w + 1.6, 0.3, d + 1.6); e.translate(0, h + 0.05, 0); e.rotateY(a); e.translate(x, 0, z); sac.push(e) })
  { const l = L.map(([x, z, w, d]) => new THREE.PlaneGeometry(w + 6, d + 6).rotateX(-Math.PI / 2).translate(x, -0.08, z)), o = new THREE.Mesh(mergeGeometries(l), std({ color: '#8f8a80', roughness: 1, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 })); o.receiveShadow = true; sahne.add(o) }
  const isik = []; grup.forEach((g, i) => { if (!g.length) return; const m = std({ map: cephe(R[i], false, i + 3), emissiveMap: cephe('', true, i + 3), emissive: '#fff', emissiveIntensity: 0, roughness: 0.92 }); isik.push(m); const o = new THREE.Mesh(mergeGeometries(g), m); o.castShadow = o.receiveShadow = true; sahne.add(o) })
  const ki = tex(512, 512, (g, W) => { g.fillStyle = '#7d4430'; g.fillRect(0, 0, W, W); for (let y = 0; y < 16; y++) for (let x = 0; x < 20; x++) { g.fillStyle = ton('#a65f42', '#7e4530', rnd()); g.beginPath(); g.roundRect(x * 25.6 + 1, y * 32 + 2, 23, 32, 9); g.fill() } }, { rx: 0.22, ry: 0.22 })
  const k = new THREE.Mesh(mergeGeometries(cati), std({ map: ki, roughness: 0.95 })), s = new THREE.Mesh(mergeGeometries(sac), std({ color: '#cfc7ba', roughness: 0.9 })); k.castShadow = s.castShadow = true; k.receiveShadow = true; sahne.add(k, s); return isik
}

/* Arazi gölgelendiricisi: çayır, kuru ot ve orman, mesafeye göre tekrar etmeden karışır. */
export function araziMalzemesi(tur) {
  const m = std({ color: '#fff', roughness: 1, side: tur === 'tepe' ? THREE.DoubleSide : THREE.FrontSide })
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vW; float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);} float nn(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);} float fb(vec2 p){float a=0.,w=.5;for(int i=0;i<5;i++){a+=w*nn(p);p=p*2.03+7.1;w*=.5;}return a;}`)
      .replace('#include <color_fragment>', tur === 'tepe' ? `
      float a = fb(vW.xz * .011 + vW.y * .01), b = fb(vW.xz * .05), c = fb(vW.xz * .22 + vW.y * .1);
      vec3 ot = mix(vec3(.30,.31,.15), vec3(.42,.37,.21), b), or = mix(vec3(.055,.095,.045), vec3(.12,.17,.075), c); float ko = smoothstep(.44, .56, a + (c - .5) * .22);
      diffuseColor.rgb = mix(ot * (.8 + .4 * c), or * (.55 + .9 * c), ko);` : tur === 'cim' ? `
      float a = fb(vW.xz * .18), b = nn(vW.xz * 9.), c = nn(vW.xz * 31.); diffuseColor.rgb = mix(vec3(.075,.125,.035), vec3(.15,.20,.065), a) * (.72 + .36 * b + .22 * c); float bic = step(.5, fract(length(vW.xz) / 3.2)); diffuseColor.rgb *= .95 + .08 * bic;` : `
      float a = fb(vW.xz * .02), b = fb(vW.xz * .25), c = nn(vW.xz * 7.); diffuseColor.rgb = mix(vec3(.17,.20,.075), vec3(.33,.29,.16), smoothstep(.35, .68, a)) * (.65 + .45 * b + .22 * c);`)
  }
  return m
}
