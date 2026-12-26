import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js'
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js'
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js'
import { rnd, reseed, tex } from './textures.js'
import { kutu, metreUV, malzeme, pencereMalzemesi } from './mimari.js'
import { agacDik, arabaDiz, sehirKur, araziMalzemesi } from './doga.js'
import { TIPLER, TIP_SIRASI, TOPLAM, YERLESIM, daire } from './data.js'

const { blok: NB, kat: NK } = YERLESIM
const R0 = 58, KH = 3.05, Y0 = 4.1, DER = 13, EN = [4.6, 6, 7.4, 8.6], TOPW = EN.reduce((a, b) => a + b)
const lerp = THREE.MathUtils.lerp, cl = THREE.MathUtils.clamp, ss = THREE.MathUtils.smoothstep
const std = (o) => new THREE.MeshStandardMaterial(o)
/* Gün akışı: [t, gökTepe, gökUfuk, güneş rengi, güneş şiddeti, dolgu, güneş yüksekliği°, güneş yönü°] */
const GUN = [
  [0.0, '#4a8acb', '#e9dccb', '#ffd6a6', 4.4, 0.9, 25, 52],
  [0.22, '#3f82c4', '#d3e3ea', '#fff0d8', 4.3, 0.9, 42, 38],
  [0.5, '#3579be', '#cfe2ea', '#fff6e6', 4.5, 0.95, 55, -8],
  [0.72, '#5b86ba', '#f2d0a6', '#ffbf85', 3.8, 0.78, 17, -58],
  [0.85, '#25406f', '#d3a083', '#f0a47c', 0.8, 0.55, 4, -72],
  [0.915, '#152a52', '#48587c', '#8f9ed0', 0.5, 0.42, 26, -20],
  [1.0, '#070d22', '#1d2747', '#8fa4e6', 0.34, 0.26, 40, 30],
].map(([t, a, b, c, ...r]) => [t, new THREE.Color(a), new THREE.Color(b), new THREE.Color(c), ...r])

export class Yerleske {
  constructor(canvas, { mobil }) {
    this.mobil = mobil; reseed(42)
    const R = (this.R = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })); R.setPixelRatio(Math.min(devicePixelRatio, mobil ? 1.4 : 1.6)); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.shadowMap.autoUpdate = false; R.toneMapping = THREE.ACESFilmicToneMapping
    this.cv = canvas; const S = (this.S = new THREE.Scene()); this.C = new THREE.PerspectiveCamera(36, 1, 0.5, 1600); S.fog = new THREE.Fog('#fff', 130, 720)
    this.hemi = new THREE.HemisphereLight('#fff', '#8fa27a', 1); this.gun = new THREE.DirectionalLight('#fff', 3); this.gun.castShadow = true; const sh = this.gun.shadow; sh.mapSize.setScalar(mobil ? 2048 : 4096); Object.assign(sh.camera, { left: -98, right: 98, top: 98, bottom: -98, near: 10, far: 420 }); sh.bias = -0.0005; sh.normalBias = 0.25; sh.radius = 3; S.add(this.hemi, this.gun)
    this.gokM = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: new THREE.Color() }, b: { value: new THREE.Color() }, g: { value: new THREE.Vector3() }, gc: { value: new THREE.Color() }, y: { value: 0 } },
      vertexShader: 'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec3 v;uniform vec3 a,b,g,gc;uniform float y;
        float h(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
        float n(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
        void main(){vec3 d=normalize(v);float t=pow(clamp(d.y,0.,1.),.52);vec3 c=mix(b,a,t);float s=max(dot(d,normalize(g)),0.);c+=gc*(pow(s,9.)*.16+pow(s,420.)*1.3)*(1.-y);
        vec3 q=vec3(d.x/(d.y+.16),d.z/(d.y+.16),0.)*1.7;q+=vec3(n(q*1.3)*.6,n(q*1.7+4.)*.6,0.);float k=n(q)*.5+n(q*2.1)*.25+n(q*4.3)*.13+n(q*9.)*.07+n(q*19.)*.05;float yg=smoothstep(.5,.78,k)*smoothstep(.0,.22,d.y);float gl=smoothstep(.5,.95,n(q+normalize(g).xzy*.35)*.6+k*.4);c=mix(c,mix(mix(b,vec3(1.),.75)*1.05,mix(a,b,.6)*.82,gl)*(1.-y*.93),yg*.8*(1.-y*.6));
        vec3 sh=d*420.,sf=fract(sh)-.5;float sr=h(floor(sh));float st=step(.9965,sr)*smoothstep(.45,.1,length(sf))*y*smoothstep(.06,.3,d.y);c+=st*(.25+.6*fract(sr*917.));gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        }` })
    const gok = new THREE.Mesh(new THREE.SphereGeometry(1100, 48, 32), this.gokM); gok.frustumCulled = false; S.add(gok); this.gok = gok
    this.halka = new THREE.Group(); S.add(this.halka)
    this.#zemin(); this.#bloklar(); this.#sehir(); this.#agac(); this.#tikler()
    this.#cevre()
    if (!mobil) { const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 }); this.comp = new EffectComposer(R, rt); this.comp.addPass(new RenderPass(S, this.C)); this.bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0, 0.5, 0.92); this.#aoEkle(); this.comp.addPass(this.bloom); this.comp.addPass(new OutputPass()) }
    this.p = 0; this.ph = 0; this.kip = 'hikaye'; this.don = 0; this.donH = 0; this.k = 0; this.yanan = -1; this.secili = 0; this.gorunur = true; this.fare = new THREE.Vector2(); this.fs = new THREE.Vector2()
    this.poz = new THREE.CatmullRomCurve3([[-70, 78, 214], [30, 74, 170], [84, 112, 92], [44, 58, 58], [13, 5, 25], [-4, 6, 8], [6, 15, -20], [14, 30, 20], [20, 74, 130], [-16, 84, 205]].map((v) => new THREE.Vector3(...v)), false, 'centripetal')
    this.bk = new THREE.CatmullRomCurve3([[-30, 40, 0], [-4, 14, 0], [-26, 0, 0], [-6, 4, -4], [-14, 9, -36], [-22, 13, -46], [-15, 18.5, -57], [-4, 14, -50], [0, 18, 0], [-10, 38, 0]].map((v) => new THREE.Vector3(...v)), false, 'centripetal')
    this.kp = [0, 0.13, 0.27, 0.38, 0.47, 0.56, 0.67, 0.76, 0.86, 1]
    this.#odakKur(); this.saat = new THREE.Timer(); this.boyut(); addEventListener('resize', () => this.boyut()); R.setAnimationLoop(() => this.#kare())
    if (!mobil) addEventListener('pointermove', (e) => this.fare.set((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1), { passive: true })
  }
  boyut() { const w = this.cv.clientWidth, h = this.cv.clientHeight; if (!w) return; this.R.setSize(w, h, false); if (this.comp) { this.comp.setPixelRatio(this.R.getPixelRatio()); this.comp.setSize(w, h) } this.C.aspect = w / h; this.C.updateProjectionMatrix() }

  #aoEkle() { // balkon altları, saçaklar ve ağaç dipleri için ortam gölgesi
    const ao = (this.ao = new GTAOPass(this.S, this.C, 4, 4)); ao.updateGtaoMaterial({ radius: 2.2, distanceExponent: 1.5, thickness: 2, scale: 1.15, samples: 10, screenSpaceRadius: false }); ao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 4, rings: 2, samples: 10 })
    const bo = ao.setSize.bind(ao); ao.setSize = (w, h) => bo(Math.ceil(w / 2), Math.ceil(h / 2)) // yarı çözünürlük: gölge yumuşak, fark görünmez
    const r = ao.render.bind(ao); ao.render = (...a) => { const g = this.gizle ||= this.#aoDisi(); g.forEach((o) => { o.userData.gv = o.visible; o.visible = false }); const v = this.vekil ||= (() => { const l = []; this.S.traverse((o) => o.userData.vekil && l.push(o)); return l })(); v.forEach((o) => (o.visible = true)); r(...a); v.forEach((o) => (o.visible = false)); g.forEach((o) => (o.visible = o.userData.gv)) }; this.comp.addPass(ao)
  }
  /* Kare süresi uzarsa önce çözünürlük, sonra ortam gölgesi düşer. */
  #kalite(dt) {
    if (document.hidden) return; this.kd = lerp(this.kd ?? 0.012, dt, 0.04); this.kn = (this.kn || 0) + 1; if (this.kn < 60 || this.kd < 0.0215) return
    this.kn = 0; this.kd = 0.016; const r = this.R.getPixelRatio(); if (r > 1) { this.R.setPixelRatio(Math.max(1, r - 0.3)); this.boyut() } else if (this.ao?.enabled) this.ao.enabled = false; else if (this.bloom?.enabled) this.bloom.enabled = false
  }
  #aoDisi() { const l = [this.gok]; this.S.traverse((o) => { if (o.userData.ao === false) l.push(o) }); return l }
  #cevre() { // yansımalar için gökyüzünden ortam haritası
    const s = new THREE.Scene(), m = new THREE.Mesh(new THREE.SphereGeometry(50, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: 'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 v;void main(){float y=normalize(v).y;vec3 c=y>0.?mix(vec3(.95,.97,1.),vec3(.25,.5,.85),pow(y,.6)):mix(vec3(.55,.56,.5),vec3(.25,.28,.2),-y);gl_FragColor=vec4(c,1.);}' }))
    s.add(m); const p = new THREE.PMREMGenerator(this.R); this.S.environment = p.fromScene(s).texture; p.dispose()
  }
  #zemin() {
    const S = this.S, std2 = std, duz = (g, m, y, golge = true) => { const o = new THREE.Mesh(g, m); o.rotation.x = -Math.PI / 2; o.position.y = y; o.receiveShadow = golge; S.add(o); return o }
    const dun = (g) => { const p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i), p.getY(i)); return g }
    duz(new THREE.CircleGeometry(900, 96), araziMalzemesi('ova'), -0.14); duz(new THREE.CircleGeometry(74, 128), araziMalzemesi('cim'), 0)
    const pt = (w, h, m, d, srgb = true) => { const t = tex(w, h, d, { srgb }); t.repeat.set(1 / m, 1 / m); return t }
    const asfalt = std2({ map: pt(512, 512, 7, (g, W) => { g.fillStyle = '#4b4a49'; g.fillRect(0, 0, W, W); for (let i = 0; i < 16000; i++) { g.globalAlpha = rnd(0, 0.22); g.fillStyle = i % 2 ? '#8d8b88' : '#1c1b1b'; g.fillRect(rnd(0, W), rnd(0, W), 1.6, 1.6) } for (let i = 0; i < 5; i++) { g.globalAlpha = 0.18; g.strokeStyle = '#161616'; g.lineWidth = 1.5; g.beginPath(); let x = rnd(0, W), y = rnd(0, W); g.moveTo(x, y); for (let k = 0; k < 8; k++) g.lineTo((x += rnd(-40, 40)), (y += rnd(10, 40))); g.stroke() } }), roughness: 0.93 })
    const parke = (c1, c2, n = 8) => (g, W) => { g.fillStyle = '#8b8478'; g.fillRect(0, 0, W, W); const k = W / n; for (let i = 0; i < n; i++) for (let j = -1; j < n / 2 + 1; j++) { g.fillStyle = '#' + new THREE.Color(c1).lerp(new THREE.Color(c2), rnd()).getHexString(); g.fillRect(j * 2 * k + (i % 2 ? k : 0) + 1.5, i * k + 1.5, 2 * k - 3, k - 3) } for (let i = 0; i < 5000; i++) { g.globalAlpha = rnd(0, 0.14); g.fillStyle = i % 2 ? '#fff' : '#000'; g.fillRect(rnd(0, W), rnd(0, W), 2, 2) } g.globalAlpha = 1 }
    const tas = std2({ map: pt(512, 512, 3.2, parke('#c4bcae', '#a89f90')), roughness: 0.9 }), koyuTas = std2({ map: pt(512, 512, 3.2, parke('#a2988a', '#8a8175')), roughness: 0.9 }), beton = std2({ color: '#b9b4aa', roughness: 0.9 })
    const hal = (r1, r2, m, y) => duz(dun(new THREE.RingGeometry(r1, r2, 160)), m, y); hal(74, 84, asfalt, 0.0); hal(84.3, 87, tas, 0.12); hal(69.5, 73.7, tas, 0.1); hal(41, 45, tas, 0.05); hal(16, 19.5, koyuTas, 0.05); hal(27, 28.8, tas, 0.045)
    const bord = (r, h = 0.16) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r + 0.13, r + 0.13, h, 200, 1, true), beton), u = new THREE.Mesh(new THREE.RingGeometry(r - 0.13, r + 0.13, 200), beton), ic = new THREE.Mesh(new THREE.CylinderGeometry(r - 0.13, r - 0.13, h, 200, 1, true), std2({ color: '#b9b4aa', side: THREE.BackSide })); o.position.y = ic.position.y = h / 2; u.rotation.x = -Math.PI / 2; u.position.y = h; for (const q of [o, u, ic]) { q.receiveShadow = true; S.add(q) } }; bord(73.8); bord(84.1); bord(45.1, 0.1); bord(40.9, 0.1); bord(19.6, 0.1)
    // yol çizgileri: orta kesik şerit + park cepleri
    { const g = []; for (let i = 0; i < 90; i++) { const a = (i / 90) * 6.283, q = new THREE.PlaneGeometry(0.14, 2).rotateX(-Math.PI / 2).rotateZ(0).rotateY(Math.PI / 2); q.translate(0, 0.02, 77.4); q.rotateY(a); g.push(q) } for (let i = 0; i < 108; i++) { const q = new THREE.PlaneGeometry(0.1, 2.3).rotateX(-Math.PI / 2); q.translate(0, 0.02, 82.8); q.rotateY((i / 108) * 6.283); g.push(q) } const o = new THREE.Mesh(mergeGeometries(g), std2({ color: '#d9d7d0', roughness: 0.85 })); o.receiveShadow = true; S.add(o) }
    const g = []; for (let i = 0; i < NB; i++) { const p = new THREE.PlaneGeometry(2.6, 57); { const u = p.attributes.uv, q = p.attributes.position; for (let j = 0; j < u.count; j++) u.setXY(j, q.getX(j), q.getY(j)) } p.rotateX(-Math.PI / 2); p.translate(0, 0.055, 45); p.rotateY(((i + 0.5) / NB) * Math.PI * 2); g.push(p); const e = new THREE.PlaneGeometry(8, 7); { const u = e.attributes.uv, q = e.attributes.position; for (let j = 0; j < u.count; j++) u.setXY(j, q.getX(j), q.getY(j)) } e.rotateX(-Math.PI / 2); e.translate(0, 0.05, 68.2); e.rotateY((i / NB) * Math.PI * 2); g.push(e); const e2 = e.clone(); e2.rotateY((-i / NB) * Math.PI * 2); e2.translate(0, 0, -20.6); e2.rotateY((i / NB) * Math.PI * 2); g.push(e2) } const ym = new THREE.Mesh(mergeGeometries(g), tas); ym.receiveShadow = true; S.add(ym)
    // meydan: Tokat yazmasından alınan motif, doğal taş kakma olarak
    const m = tex(1536, 1536, (c, W) => { parke('#cfc6b6', '#b8ae9c', 48)(c, W); c.save(); c.translate(W / 2, W / 2); const P = [['#6b3036', 650, 24, 66], ['#a88752', 495, 18, 58], ['#4d5b50', 355, 12, 62], ['#6b3036', 215, 10, 48]]; for (const [f, r, n, s] of P) for (let i = 0; i < n; i++) { c.save(); c.rotate((i / n) * Math.PI * 2); c.translate(0, r); c.fillStyle = f; c.beginPath(); c.moveTo(0, -s); c.bezierCurveTo(s * 0.8, -s * 0.2, s * 0.5, s * 0.8, 0, s); c.bezierCurveTo(-s * 0.5, s * 0.8, -s * 0.8, -s * 0.2, 0, -s); c.fill(); c.strokeStyle = 'rgba(60,50,40,.5)'; c.lineWidth = 2; c.stroke(); c.restore() } c.restore(); for (let i = 0; i < 30000; i++) { c.globalAlpha = rnd(0, 0.16); c.fillStyle = i % 2 ? '#fff' : '#201812'; c.fillRect(rnd(0, W), rnd(0, W), 2, 2) } c.globalAlpha = 1 })
    duz(new THREE.CircleGeometry(16, 96), std2({ map: m, roughness: 0.82 }), 0.07)
    const su = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.2, 0.5, 64), std2({ color: '#2f5a60', roughness: 0.03, metalness: 0.15, envMapIntensity: 1.6 })); su.position.y = 0.22; const kn = new THREE.Mesh(new THREE.LatheGeometry([[4.15, 0], [4.15, 0.55], [4.75, 0.55], [4.75, 0]].map(([x, y]) => new THREE.Vector2(x, y)), 96), std2({ color: '#a79d8d', roughness: 0.75, side: THREE.DoubleSide })); kn.castShadow = kn.receiveShadow = true; S.add(su, kn)
    // banklar: ahşap oturma, metal ayak
    { const W = [], Y = []; for (let i = 0; i < 44; i++) { const r = i < 14 ? 21.4 : 39.6, a = ((i < 14 ? i : i - 14) / (i < 14 ? 14 : 30)) * 6.283 + 0.1; const ko = (x, y, z, w, h, d, l) => { const q = new THREE.BoxGeometry(w, h, d); q.translate(x, y, z + r); q.rotateY(a); l.push(q) }; for (let k = 0; k < 4; k++) ko(0, 0.46, -0.2 + k * 0.13, 1.8, 0.04, 0.1, W); for (let k = 0; k < 3; k++) ko(0, 0.6 + k * 0.13, 0.3 + k * 0.03, 1.8, 0.1, 0.035, W); for (const x of [-0.7, 0.7]) { ko(x, 0.22, 0, 0.06, 0.44, 0.45, Y); ko(x, 0.62, 0.32, 0.05, 0.6, 0.04, Y) } } for (const [l, mt] of [[W, std2({ color: '#8d6340', roughness: 0.7 })], [Y, std2({ color: '#2a2929', roughness: 0.5, metalness: 0.5 })]]) { const o = new THREE.Mesh(mergeGeometries(l), mt); o.castShadow = o.receiveShadow = true; S.add(o) } }
    // oyun alanı: kauçuk zemin, ahşap kule, kaydırak, salıncak
    { duz(new THREE.CircleGeometry(6.4, 48), std2({ color: '#a9693f', roughness: 1 }), 0.06).position.set(-24, 0.06, -20); const A = [], K = [], ko = (l, w, h, d, x, y, z, rx = 0, rz = 0) => { const q = new THREE.BoxGeometry(w, h, d); q.rotateX(rx); q.rotateZ(rz); q.translate(x - 24, y, z - 20); l.push(q) }; for (const [x, z] of [[-3, -2], [-1.4, -2], [-3, -0.4], [-1.4, -0.4]]) ko(A, 0.14, 3.2, 0.14, x, 1.6, z); ko(A, 1.8, 0.1, 1.8, -2.2, 1.4, -1.2); ko(A, 2.2, 0.08, 1.2, -2.2, 3.35, -1.7, 0.5); ko(A, 2.2, 0.08, 1.2, -2.2, 3.35, -0.7, -0.5); ko(K, 0.7, 0.05, 3.2, -2.2, 0.75, 1.1, 0.46); for (const s of [-1, 1]) ko(K, 0.05, 0.22, 3.2, -2.2 + s * 0.35, 0.82, 1.1, 0.46); for (const x of [0.8, 4]) for (const s of [-1, 1]) ko(A, 0.12, 2.7, 0.12, x, 1.3, s * 0.6, s * -0.42); ko(A, 3.4, 0.12, 0.12, 2.4, 2.5, 0); for (const x of [1.6, 3.1]) { ko(K, 0.5, 0.05, 0.2, x, 0.5, 0); for (const s of [-1, 1]) ko(K, 0.02, 2, 0.02, x + s * 0.22, 1.5, 0) } for (const [l, c] of [[A, '#9a6f47'], [K, '#8f979b']]) { const o = new THREE.Mesh(mergeGeometries(l), std2({ color: c, roughness: 0.6, metalness: c === '#8f979b' ? 0.6 : 0 })); o.castShadow = true; S.add(o) } }
    // arabalar
    { const L = []; for (let i = 0; i < 108; i++) if (rnd() > 0.42) { const a = ((i + 0.5) / 108) * 6.283; L.push([Math.sin(a) * 82.6, Math.cos(a) * 82.6, a]) } arabaDiz(S, L) }
    // aydınlatma direkleri
    const n = 40, lg = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.2, 0.16, 0.1, 16), (this.lamM = new THREE.MeshBasicMaterial({ color: '#fff' })), n), dg = new THREE.InstancedMesh(mergeGeometries([new THREE.CylinderGeometry(0.045, 0.06, 3.7, 10), new THREE.CylinderGeometry(0.27, 0.2, 0.12, 16).translate(0, 1.92, 0)]), std2({ color: '#2b2a2a', roughness: 0.5, metalness: 0.5 }), n), M = new THREE.Object3D(); dg.castShadow = true
    for (let i = 0; i < n; i++) { const r = i < 12 ? 20 : 46.2, a = i < 12 ? (i / 12) * 6.283 : ((i - 11.5) / 28) * 6.283; M.position.set(Math.sin(a) * r, 3.68, Math.cos(a) * r); M.updateMatrix(); lg.setMatrixAt(i, M.matrix); M.position.y = 1.85; M.updateMatrix(); dg.setMatrixAt(i, M.matrix) } S.add(lg, dg)
    { const g = []; for (let i = 0; i < n; i++) { const r = i < 12 ? 20 : 46.2, a = i < 12 ? (i / 12) * 6.283 : ((i - 11.5) / 28) * 6.283; g.push(new THREE.PlaneGeometry(11, 11).rotateX(-Math.PI / 2).translate(Math.sin(a) * r, 0.16, Math.cos(a) * r)) } this.haleM = new THREE.MeshBasicMaterial({ map: tex(128, 128, (c) => { const q = c.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, 'rgba(255,196,120,.85)'); q.addColorStop(0.35, 'rgba(255,180,100,.28)'); q.addColorStop(1, 'rgba(255,170,90,0)'); c.fillStyle = q; c.fillRect(0, 0, 128, 128) }), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0, fog: false }); const o = new THREE.Mesh(mergeGeometries(g), this.haleM); o.userData.ao = false; S.add(o) }
    this.bahceI = new THREE.PointLight('#ffc27d', 0, 90, 1.3); this.bahceI.position.set(0, 12, 0); S.add(this.bahceI)
  }
  #bloklar() {
    const P = {}, ek = (m, w, h, d, x, y, z) => { if (w > 0.01 && h > 0.01) (P[m] ||= []).push(kutu(w, h, d, x, y, z)) }
    const TH = Y0 + NK * KH, cam = [], kol = [0]; EN.forEach((e) => kol.push(kol.at(-1) + e)); const Z = DER / 2, KAL = 0.34 // duvar kalınlığı: pencereler gerçekten içeride kalır
    // gövde ve zemin kat
    ek('koyu', TOPW - 0.7, NK * KH, DER - 0.7, 0, Y0, 0); ek('koyu', TOPW - 3.4, Y0, DER - 3.4, 0, 0, 0); ek('bant', TOPW + 0.3, 0.42, DER + 0.3, 0, Y0 - 0.42, 0)
    for (const s of [-1, 1]) { for (let i = 0; i < 6; i++) ek('tas', 0.62, Y0 - 0.42, 0.62, -TOPW / 2 + 0.6 + i * ((TOPW - 1.2) / 5), 0, s * (Z - 0.4)); for (let i = 0; i < 5; i++) { const x = -TOPW / 2 + 0.6 + (i + 0.5) * ((TOPW - 1.2) / 5); if (i === 2) continue; ek('tas', 4.3, 0.7, 0.3, x, 0, s * (Z - 1.62)); ek('metal', 4.3, 0.1, 0.12, x, 3.35, s * (Z - 1.6)) } }
    // giriş holü: cam, taş portal, saçak
    for (const s of [-1, 1]) { const z = s * (Z - 1.55); ek('tas', 0.5, 3.4, 0.8, -2.3, 0, z); ek('tas', 0.5, 3.4, 0.8, 2.3, 0, z); ek('metal', 4.1, 0.1, 0.12, 0, 2.55, s * (Z - 1.4)); for (const x of [-1, 0, 1]) ek('metal', 0.07, 3.3, 0.1, x, 0, s * (Z - 1.4)); ek('metal', 5.6, 0.16, 2.9, 0, 3.24, s * (Z + 0.55)); ek('ahsap', 5.4, 0.05, 2.7, 0, 3.18, s * (Z + 0.55)); for (const x of [-2.6, 2.6]) ek('metal', 0.1, 3.2, 0.1, x, 0, s * (Z + 1.8)); for (const x of [-4.4, 4.4]) { ek('koyu', 2.4, 0.5, 0.8, x, 0, s * (Z + 0.9)) } }
    // çatı
    ek('siva', TOPW, 0.95, 0.3, 0, TH, Z - 0.15); ek('siva', TOPW, 0.95, 0.3, 0, TH, -Z + 0.15); ek('siva', 0.3, 0.95, DER, TOPW / 2 - 0.15, TH, 0); ek('siva', 0.3, 0.95, DER, -TOPW / 2 + 0.15, TH, 0); ek('metal', TOPW + 0.12, 0.06, 0.42, 0, TH + 0.95, Z - 0.15); ek('metal', TOPW + 0.12, 0.06, 0.42, 0, TH + 0.95, -Z + 0.15); ek('metal', 0.42, 0.06, DER + 0.12, TOPW / 2 - 0.15, TH + 0.95, 0); ek('metal', 0.42, 0.06, DER + 0.12, -TOPW / 2 + 0.15, TH + 0.95, 0)
    ek('cati', TOPW - 0.5, 0.12, DER - 0.5, 0, TH + 0.02, 0); ek('griSiva', 6.4, 2.9, 5, -3.4, TH, 0.2); ek('metal', 6.7, 0.12, 5.3, -3.4, TH + 2.9, 0.2); ek('ahsap', 6.46, 1.1, 0.1, -3.4, TH + 1.5, 2.72)
    for (const [x, z] of [[-9, -3], [-9.8, 3], [9.8, 4.2], [1.6, -4.6]]) { ek('klima', 1.1, 0.9, 0.8, x, TH + 0.14, z); ek('metal', 0.35, 1.3, 0.35, x + 1.3, TH + 0.14, z) } for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { const g = new THREE.BoxGeometry(1.7, 0.05, 2.1); g.rotateX(0.5); g.translate(3.2 + i * 1.8, TH + 0.75, -2.4 + j * 3.4); (P.panel ||= []).push(metreUV(g)) }
    // yan cepheler: taş kaplama sırt + dar pencere sütunları
    for (const s of [-1, 1]) { const X = s * (TOPW / 2 - KAL / 2), wz = [-3.4, 3.4], w2 = 0.95; let z0 = -Z; for (const z of [...wz, null]) { const z1 = z === null ? Z : z - w2 / 2; const orta = z0 > -Z && z !== null; ek(orta ? 'tas' : 'siva', KAL + (orta ? 0.1 : 0), NK * KH, z1 - z0, X + (orta ? s * 0.05 : 0), Y0, (z0 + z1) / 2); z0 = z === null ? 0 : z + w2 / 2 } for (let k = 0; k < NK; k++) for (const z of wz) { const y = Y0 + k * KH; ek('griSiva', KAL - 0.06, 0.95, w2, X - s * 0.03, y, z); ek('griSiva', KAL - 0.06, KH - 2.45, w2, X - s * 0.03, y + 2.45, z); ek('bant', KAL + 0.06, 0.05, w2, X + s * 0.05, y + 0.95, z); cam.push({ d: k * 4 + (s < 0 ? 0 : 3), x: s * (TOPW / 2 - 0.26), y: y + 1.72, z, w: w2, h: 1.46, a: (s * Math.PI) / 2 }) } }
    const agir = ['siva', 'ahsap', 'siva', 'griSiva']
    for (let k = 0; k < NK; k++) {
      const y = Y0 + k * KH
      ek('bant', TOPW + 0.08, 0.2, DER + 0.08, 0, y - 0.2, 0)
      for (let f = 0; f < 4; f++) {
        const x0 = -TOPW / 2 + kol[f], w = EN[f], x1 = x0 + w, mt = agir[f], bw = w * 0.6, px = (x) => (f < 2 ? x : x0 + x1 - x) // çiftler birbirine ayna
        const A0 = px(x0 + 0.45), A1 = px(x0 + 0.45 + bw - 0.5), B1 = px(x1 - 0.5), B0 = px(x1 - 0.5 - (w - bw - 0.95)), a0 = Math.min(A0, A1), a1 = Math.max(A0, A1), b0 = Math.min(B0, B1), b1 = Math.max(B0, B1), lx = [[a0, a1, 0.06, 2.55], [b0, b1, 0.9, 2.55]].sort((p, q) => p[0] - q[0])
        for (const s of [1, -1]) {
          const zd = s * (Z - KAL / 2), koy = (u, v, h0, h1, m = mt) => ek(m, v - u, h1 - h0, KAL, (u + v) / 2, y + h0, zd); let x = x0
          for (const [u, v, h0, h1] of lx) { koy(x, u, 0, KH - 0.2); koy(u, v, 0, h0, h0 > 0.5 && f === 1 ? 'griSiva' : mt); koy(u, v, h1, KH - 0.2); if (h0 > 0.5) ek('bant', v - u + 0.12, 0.05, KAL + 0.1, (u + v) / 2, y + h0, zd + s * 0.05); cam.push({ d: k * 4 + f, x: (u + v) / 2, y: y + (h0 + h1) / 2, z: s * (Z - 0.25), w: v - u, h: h1 - h0, a: s > 0 ? 0 : Math.PI }); x = v }
          koy(x, x1, 0, KH - 0.2)
          // balkon: döşeme, damlalık, cam korkuluk, alüminyum küpeşte, ayırıcı perde
          const bx = (a0 + a1) / 2, bW = a1 - a0 + 0.7, bz = s * (Z + 0.78), on = s * (Z + 1.52)
          ek('bant', bW, 0.18, 1.6, bx, y - 0.16, bz); ek('metal', bW + 0.02, 0.05, 0.04, bx, y - 0.02, on); ek('cam', bW - 0.06, 0.94, 0.025, bx, y + 0.08, on); ek('metal', bW, 0.045, 0.07, bx, y + 1.04, on)
          for (const q of [-1, 1]) { ek('cam', 0.025, 0.94, 1.45, bx + q * (bW / 2 - 0.05), y + 0.08, bz); ek('metal', 0.05, 0.045, 1.5, bx + q * (bW / 2 - 0.05), y + 1.04, bz); ek('metal', 0.045, 1.06, 0.045, bx + q * (bW / 2 - 0.05), y, on) } const np = Math.floor(bW / 1.3); for (let i = 1; i < np; i++) ek('metal', 0.035, 0.98, 0.035, bx - bW / 2 + (i * bW) / np, y + 0.04, on)
          const dy = f % 2 ? -1 : 1; ek('ahsap', 0.07, KH - 0.24, 1.5, bx + dy * (bW / 2 + 0.02), y + 0.02, bz)
          // kullanım izleri: klima, masa, saksı
          const t = (k * 7 + f * 3 + (s > 0 ? 1 : 0)) % 6; if (t === 0 || t === 3) { ek('klima', 0.8, 0.56, 0.3, bx - dy * (bW / 2 - 0.6), y + 0.08, s * (Z + 0.22)) } if (t === 1 || t === 4) { ek('ahsap', 0.6, 0.04, 0.6, bx, y + 0.7, bz); ek('metal', 0.05, 0.7, 0.05, bx, y, bz); for (const q of [-0.62, 0.62]) { ek('koyu', 0.42, 0.06, 0.42, bx + q, y + 0.42, bz); ek('koyu', 0.05, 0.45, 0.42, bx + q * 1.32, y + 0.45, bz); ek('koyu', 0.36, 0.4, 0.05, bx + q, y, bz) } }
          if (t === 2 || t === 4 || t === 5) { ek('koyu', bW * 0.45, 0.3, 0.26, bx + dy * -0.3, y + 0.02, on - s * 0.24); for (let i = 0; i < 7; i++) { const g = new THREE.IcosahedronGeometry(rnd(0.13, 0.22), 1); const q = g.attributes.position; for (let j = 0; j < q.count; j++) q.setXYZ(j, q.getX(j) * rnd(0.7, 1.3), q.getY(j) * rnd(0.8, 1.6), q.getZ(j) * rnd(0.7, 1.3)); g.translate(bx + dy * -0.3 + (i / 6 - 0.5) * bW * 0.4, y + 0.46, on - s * 0.24); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(q.count * 2), 2)); (P.yesil ||= []).push(g) } }
        }
      }
    }
    const Mt = { ...malzeme(), yesil: std({ color: '#55703a', roughness: 1, flatShading: true }) }; this.yapiM = Mt
    const yer = Array.from({ length: NB }, (_, b) => { const a = (b / NB) * Math.PI * 2, o = new THREE.Object3D(); o.position.set(Math.sin(a) * R0, 0, Math.cos(a) * R0); o.rotation.y = a; o.updateMatrix(); return o.matrix.clone() })
    for (const [m, l] of Object.entries(P)) { const g = mergeGeometries(l.map((q) => (q.index ? q.toNonIndexed() : q))), o = new THREE.InstancedMesh(g, Mt[m], NB); yer.forEach((x, i) => o.setMatrixAt(i, x)); o.castShadow = m !== 'cam'; o.receiveShadow = m !== 'cam'; o.frustumCulled = false; if (m === 'cam') { o.renderOrder = 4; o.userData.ao = false } this.halka.add(o) }
    // zemin kat vitrinleri: 360 sayımına girmez, akşam hep açıktır
    const lob = []; for (const s of [-1, 1]) for (let i = 0; i < 5; i++) lob.push({ d: -1, x: -TOPW / 2 + 0.6 + (i + 0.5) * ((TOPW - 1.2) / 5), y: i === 2 ? 1.65 : 2, z: s * (Z - 1.66), w: 4.3, h: i === 2 ? 3.3 : 2.6, a: s > 0 ? 0 : Math.PI }); const hep = [...cam, ...lob]
    const N = hep.length * NB, pg = new THREE.PlaneGeometry(1, 1), w2 = (this.isik = new THREE.InstancedMesh(pg, (this.camM = pencereMalzemesi()), N)), toh = new Float32Array(N); this.pencere = Array.from({ length: TOPLAM }, () => []); this.lobi = []
    const o = new THREE.Object3D(), m = new THREE.Matrix4(), sy = new THREE.Color(0, 0, 0); let i = 0
    for (let b = 0; b < NB; b++) for (const c of hep) { o.position.set(c.x, c.y, c.z); o.rotation.y = c.a; o.scale.set(c.w, c.h, 1); o.updateMatrix(); w2.setMatrixAt(i, m.multiplyMatrices(yer[b], o.matrix)); w2.setColorAt(i, sy); toh[i] = rnd(); if (c.d >= 0) this.pencere[b * NK * 4 + c.d].push(i); else this.lobi.push(i); i++ }
    pg.setAttribute('aTohum', new THREE.InstancedBufferAttribute(toh, 1)); w2.frustumCulled = false; w2.receiveShadow = true; this.halka.add(w2)
    this.sira = Array.from({ length: TOPLAM }, (_, j) => j); for (let j = TOPLAM - 1; j > 0; j--) { const q = Math.floor(rnd(0, j + 1)); [this.sira[j], this.sira[q]] = [this.sira[q], this.sira[j]] } this.derece = new Float32Array(TOPLAM); this.sicak = Array.from({ length: TOPLAM }, () => new THREE.Color().setHSL(rnd(0.075, 0.115), rnd(0.55, 0.95), rnd(0.5, 0.72)).multiplyScalar(rnd(0.6, 1.25)))
    this.hedefI = new Float32Array(TOPLAM); this.renk = this.sicak.map((c) => c.clone())
  }
  #agac() {
    const L = [], ek = (r, a, s, t = 'yaprak', u = 0) => L.push([Math.sin(a) * r, Math.cos(a) * r, s, t, u])
    for (let i = 0; i < 22; i++) ek(rnd(23, 25.6), (i / 22) * 6.283 + rnd(-0.08, 0.08), rnd(1.5, 2.3), i % 4 === 0 ? 'cam' : 'yaprak')
    for (let i = 0; i < 58; i++) { const a = rnd(0, 6.283), r = rnd(30, 38.5); if (Math.hypot(Math.sin(a) * r + 24, Math.cos(a) * r + 20) < 9) continue; const e = ((a / 6.283) * NB) % 1; if (Math.abs(e - 0.5) < 0.05) continue; ek(r, a, rnd(1.5, 2.8), rnd() > 0.62 ? 'cam' : 'yaprak') }
    for (let i = 0; i < NB; i++) for (const [q, r] of [[0.44, 53], [0.56, 53], [0.43, 63], [0.57, 63]]) ek(r, ((i + q) / NB) * 6.283, rnd(1.4, 2.1), i % 3 ? 'yaprak' : 'cam')
    for (let i = 0; i < 260; i++) { const a = rnd(0, 6.283), r = [40.2, 46.4, 28.9, 26.7][i % 4] + rnd(-0.3, 0.3); if (Math.abs((((a / 6.283) * NB) % 1) - 0.5) < 0.06) continue; ek(r, a, rnd(0.5, 0.95), 'cali') }
    for (let i = 0; i < 64; i++) ek(88.6, (i / 64) * 6.283, rnd(1.9, 2.7), 'yaprak')
    const irmak = (x, z) => Math.abs(z - (-0.0009 * x * x * Math.sign(x) * 0.5 - 0.29 * x - 168)); const n = this.mobil ? 300 : 760
    for (let i = 0; i < n; i++) { const a = rnd(0, 6.283), r = 95 + 245 * Math.sqrt(rnd()), x = Math.sin(a) * r, z = Math.cos(a) * r; if (this.sokak(x, z) || this.evler.some((e) => Math.abs(e[0] - x) < e[2] / 2 + 2.5 && Math.abs(e[1] - z) < e[3] / 2 + 2.5)) continue; L.push([x, z, rnd(1.7, 3.6), rnd() > 0.8 ? 'cam' : rnd() > 0.93 ? 'kavak' : 'yaprak', 1]) }
    for (let i = 0; i < 90; i++) { const p = this.irmakE.getPoint(rnd(0.05, 0.95)); L.push([p.x + rnd(-3, 3), p.z + (i % 2 ? 1 : -1) * rnd(14, 20), rnd(1.9, 2.9), 'kavak', 1]) }
    agacDik(this.S, L, { mobil: this.mobil })
  }
  sokak(x, z) { if (z > 90 && Math.abs(x) < 10) return true; const c = (v, a) => Math.abs(((v % a) + a) % a - a / 2) < 5.2; return (Math.hypot(x, z) > 90) && (c(x, 62) || c(z, 54)) }
  #sehir() {
    for (const [r, h, s] of [[345, 74, 1], [500, 135, 2.4], [700, 215, 4]]) { const n = 360, g = new THREE.PlaneGeometry(1, 1, n, 18), a = g.attributes.position; for (let i = 0; i < a.count; i++) { const u = (a.getX(i) + 0.5) * Math.PI * 2, v = a.getY(i) + 0.5, sirt = 0.42 + 0.27 * Math.sin(u * 3 + s) + 0.17 * Math.sin(u * 7 + s * 3) + 0.08 * Math.sin(u * 17 + s) + 0.05 * Math.sin(u * 41 + s * 2), hh = h * Math.max(0.08, sirt) * (0.78 + 0.22 * Math.cos(u - 3)), oy = Math.sin(u * 60 + v * 9 + s) * 0.5 + Math.sin(u * 113 - v * 7) * 0.5, q = r + v * r * 0.34 + Math.sin(u * 31) * 5 + oy * 7; a.setXYZ(i, Math.sin(u) * q, hh * Math.pow(Math.sin((v * Math.PI) / 2), 1.25) + oy * h * 0.03 * v - 1.5, Math.cos(u) * q) } g.computeVertexNormals(); this.S.add(new THREE.Mesh(g, this.tepeM ||= araziMalzemesi('tepe'))) }
    const e = (this.irmakE = new THREE.CatmullRomCurve3([[-420, -40], [-260, -80], [-120, -128], [0, -168], [120, -208], [260, -250], [430, -330]].map(([x, z]) => new THREE.Vector3(x, 0, z)))), IP = e.getPoints(60)
    // sokaklar
    { const g = [], sk = (w, d, x, z) => { const q = new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2).translate(x, -0.06, z); g.push(metreUV(q)) }; for (let i = -6; i <= 6; i++) { const x = i * 62 + 31; for (const [a, b] of [[-340, -90], [90, 340]]) sk(6.4, b - a, x, (a + b) / 2); if (Math.abs(x) > 92) sk(6.4, 180, x, 0); const z = i * 54 + 27; if (Math.abs(z) > 90) sk(680, 6.4, 0, z); else for (const s of [-1, 1]) sk(250, 6.4, s * 215, z) } sk(7, 256, 0, 212); const o = new THREE.Mesh(mergeGeometries(g), std({ color: '#5a5855', roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); o.receiveShadow = true; this.S.add(o) }
    const L = []; for (let i = 0; i < 5000 && L.length < (this.mobil ? 210 : 330); i++) { const a = rnd(0, 6.283), r = 104 + 226 * Math.sqrt(rnd()), x = Math.sin(a) * r, z = Math.cos(a) * r, w = rnd(10, 16), d = rnd(9.5, 13); if (this.sokak(x - w / 2, z) || this.sokak(x + w / 2, z) || this.sokak(x, z - d / 2) || this.sokak(x, z + d / 2) || r - w * 0.7 < 92) continue; if (IP.some((p) => Math.hypot(p.x - x, p.z - z) < 26)) continue; if (z > 80 && Math.abs(x) < 60 && r < 250) continue; if (L.some((q) => Math.abs(q[0] - x) < (q[2] + w) / 2 + 3.5 && Math.abs(q[1] - z) < (q[3] + d) / 2 + 3.5)) continue; L.push([x, z, w, d, Math.floor(rnd(2, z > 0 ? 4.4 : 6.2)), 0]) }
    this.evler = L; this.sehirM = sehirKur(this.S, L)
    const q = e.getPoints(90), v = []; q.forEach((p, i) => { const t = e.getTangent(i / 90), n = new THREE.Vector3(-t.z, 0, t.x).multiplyScalar(10 + Math.sin(i * 0.4) * 2); v.push(p.clone().add(n), p.clone().sub(n)) }); const rg = new THREE.BufferGeometry().setFromPoints(v), id = []; for (let i = 0; i < q.length - 1; i++) id.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3); rg.setIndex(id); rg.computeVertexNormals(); const ir = new THREE.Mesh(rg, std({ color: '#3d5a50', roughness: 0.08, metalness: 0.2, side: THREE.DoubleSide, envMapIntensity: 1.4 })); ir.position.y = 0.06; this.S.add(ir)
  }
  #tikler() { // seçici kadranı: her daire bir derece
    const m = (this.tik = new THREE.InstancedMesh(new THREE.BoxGeometry(0.62, 1, 5).translate(0, 0.5, 0), new THREE.MeshBasicMaterial({ color: '#fff', toneMapped: false }), TOPLAM)); m.frustumCulled = false; this.tikR = TIP_SIRASI.map((t) => new THREE.Color(TIPLER[t].renk)); this.tikH = new Float32Array(TOPLAM).fill(0.2); this.filtre = null; this.halka.add(m); this.tikG = 0; m.visible = false
  }
  /* ── bina odağı: tıklama, uçuş, camdan içeri ── */
  #odakKur() {
    this.odak = null; this.o = 0; this.dz = 0; this.dy = 0; this.bolum = 'genel'; this.zaman = null; this.zk = 0; this.of = [0, 60, 30, 17, 0]; this.isin = new THREE.Raycaster()
    const g = new THREE.BoxGeometry(1, 1, 1), kg = new THREE.EdgesGeometry(g), yap = (c, op) => { const q = new THREE.Group(), y = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: op, depthWrite: false, fog: false, toneMapped: false })), k = new THREE.LineSegments(kg, new THREE.LineBasicMaterial({ color: c, fog: false, toneMapped: false })); y.renderOrder = 6; k.renderOrder = 7; q.userData.ao = false; q.visible = false; q.add(y, k); this.halka.add(q); return q }
    this.vUst = yap('#ffd98a', 0.2); this.vSec = yap('#F0B840', 0.3)
  }
  #kutuKoy(q, i) { if (i == null) { q.visible = false; return } const { b, yon: f, kat } = daire(i), a = (b / NB) * Math.PI * 2; let x = -TOPW / 2; for (let j = 0; j < f; j++) x += EN[j]; x += EN[f] / 2; q.visible = true; q.rotation.y = a; q.position.set(Math.sin(a) * R0 + Math.cos(a) * x, Y0 + (kat - 0.5) * KH, Math.cos(a) * R0 - Math.sin(a) * x); q.scale.set(EN[f] - 0.1, KH - 0.08, DER + 3.5) }
  vurgula(i) { if (i !== this.vi) { this.vi = i; this.#kutuKoy(this.vUst, i) } }
  isaretle(i) { this.#kutuKoy(this.vSec, i) }
  /* Ekran noktasındaki blok ve daire. Balkonlar da daireye sayılır. */
  sec3b(ex, ey) {
    const r = this.cv.getBoundingClientRect(); this.isin.setFromCamera(new THREE.Vector2(((ex - r.left) / r.width) * 2 - 1, 1 - ((ey - r.top) / r.height) * 2), this.C); const { origin: O, direction: D } = this.isin.ray, UST = Y0 + NK * KH
    const kutu = (this.kt ||= new THREE.Box3(new THREE.Vector3(-TOPW / 2, 0, -DER / 2 - 1.5), new THREE.Vector3(TOPW / 2, UST + 3, DER / 2 + 1.5))); let en = null
    for (let b = 0; b < NB; b++) { const a = (b / NB) * Math.PI * 2 + this.halka.rotation.y, m = new THREE.Matrix4().makeRotationY(a).setPosition(Math.sin(a) * R0, 0, Math.cos(a) * R0).invert(), y = new THREE.Ray(O.clone(), D.clone()).applyMatrix4(m), p = y.intersectBox(kutu, new THREE.Vector3()); if (p) { const u = p.distanceTo(y.origin); if (!en || u < en.u) en = { b, u, p, y } } }
    if (!en) return null; const { b, p, y, u } = en, yan = Math.abs(Math.abs(p.x) - TOPW / 2) < 0.01, yon = Math.sign(yan ? y.origin.z : p.z) || 1; let d = null
    if (p.y >= Y0 && p.y < UST) { let f = 0, x = -TOPW / 2; while (f < 3 && p.x > x + EN[f]) x += EN[f++]; d = b * NK * 4 + Math.floor((p.y - Y0) / KH) * 4 + f }
    let cam = false; if (d != null && !yan) { this.camD ||= (() => { const l = new Int32Array(this.isik.count).fill(-1); this.pencere.forEach((q, i) => q.forEach((w) => (l[w] = i))); return l })(); const h = this.isin.intersectObject(this.isik)[0]; if (h && this.camD[h.instanceId] >= 0 && h.distance < u + 4) { cam = true; d = this.camD[h.instanceId] } }
    return { blok: b, daire: d, yon, cam, uzaklik: u, yer: d == null ? (p.y >= UST ? 'cati' : 'giris') : null }
  }
  odakla(b, yon) { const a0 = this.odak ? this.of[0] : null; this.odak = { b, yon }; const h = this.#odakHedef(); if (a0 == null && this.o < 0.02) this.of = h; else { this.of[0] = h[0] + Math.atan2(Math.sin(this.of[0] - h[0]), Math.cos(this.of[0] - h[0])) } }
  birak() { this.odak = null; this.zaman = null; this.vurgula(null); this.isaretle(null) }
  zipla() { this.o = 1; this.zk = 1 } // sayfanın altından açılınca uçuş beklenmez
  #odakHedef() { const { b, yon } = this.odak, dar = this.C.aspect < 0.9, ic = yon < 0, B = this.bolum; const [u, y, l, x] = B === 'giris' ? [dar ? 24 : 19, 3, 2.9, 1.5] : B === 'cati' ? [dar ? 46 : 36, 50, 32, -9] : B === 'cephe' ? [dar ? 30 : 24, 15, 16.5, -7] : [ic ? (dar ? 74 : 56) : dar ? 84 : 62, ic ? 12 : 33, ic ? 17.5 : 16.5, ic ? 3 : -13]; return [(b / NB) * Math.PI * 2, u * yon, y, l, x * yon] }
  dal(i, yon, bitti) { const { b, yon: f, kat } = daire(i); let x = -TOPW / 2; for (let j = 0; j < f; j++) x += EN[j]; const w = EN[f], x1 = x + w, m = x + 0.45 + (w * 0.6 - 0.5) / 2, px = f < 2 ? m : x + x1 - m; this.dn = { b, yon, x: px, y: Y0 + (kat - 1) * KH + 1.45 }; this.dy = 1; this.dBitti = bitti; if (this.azHareket) this.dz = 0.999 }
  geriCik() { this.dBitti = null; this.dy = -1; if (this.azHareket) this.dz = 0.001 }

  /* Geliştirme aracı: verilen kamera ve saatten kare alır. */
  kare(p, b, t, fov, w, h, lit = 0) { this.gorunur = false; const C = new THREE.PerspectiveCamera(fov, w / h, 0.3, 1600); C.position.set(...p); C.lookAt(...b); this.gok.position.set(p[0], 0, p[2]); this.gunAyari(t); const c = new THREE.Color(); for (let j = 0; j < TOPLAM; j++) for (const q of this.pencere[this.sira[j]]) this.isik.setColorAt(q, c.copy(this.sicak[j]).multiplyScalar(j < lit ? 1 : 0)); this.isik.instanceColor.needsUpdate = true; this.R.setPixelRatio(1); this.R.setSize(w, h, false); this.comp.setPixelRatio(1); this.comp.setSize(w, h); const e = this.comp.passes[0].camera; this.comp.passes[0].camera = C; const a = this.ao.camera; this.ao.camera = C; this.comp.render(0); this.comp.render(0); const u = this.R.domElement.toDataURL('image/jpeg', 0.94); this.comp.passes[0].camera = e; this.ao.camera = a; return u }
  aci(i) { const f = Math.floor(i / (NK * 4)); return ((i + 0.5) / TOPLAM) * Math.PI * 2 - Math.PI / NB } // blok ortası = blok açısı
  sec(i, atla) { this.secili = i; const h = -this.aci(i), f = Math.atan2(Math.sin(h - this.donH), Math.cos(h - this.donH)); this.donH += f; if (atla) this.don = this.donH }
  gunAyari(t) {
    let i = 0; while (i < GUN.length - 2 && t > GUN[i + 1][0]) i++; const A = GUN[i], B = GUN[i + 1], k = cl((t - A[0]) / (B[0] - A[0]), 0, 1), U = this.gokM.uniforms
    U.a.value.copy(A[1]).lerp(B[1], k); U.b.value.copy(A[2]).lerp(B[2], k); U.gc.value.copy(A[3]).lerp(B[3], k); this.gun.color.copy(U.gc.value); this.gun.intensity = lerp(A[4], B[4], k); const df = lerp(A[5], B[5], k); this.hemi.intensity = df * 1.0; this.hemi.color.copy(U.a.value).lerp(new THREE.Color('#fff'), 0.45); this.hemi.groundColor.copy(U.b.value).multiplyScalar(0.55); this.S.environmentIntensity = df * 0.42
    const e = (lerp(A[6], B[6], k) * Math.PI) / 180, y = (lerp(A[7], B[7], k) * Math.PI) / 180; const g = new THREE.Vector3(Math.sin(y) * Math.cos(e), Math.sin(e), Math.cos(y) * Math.cos(e)); U.g.value.copy(g); this.gun.position.copy(g).multiplyScalar(210); this.gece = ss(t, 0.76, 0.97); this.camM.envMapIntensity = lerp(1.7, 0.5, this.gece); this.camM.roughness = lerp(0.06, 0.42, ss(t, 0.6, 0.85)); this.yapiM.cam.roughness = this.yapiM.panel.roughness = lerp(0.08, 0.5, ss(t, 0.6, 0.85)); U.y.value = this.gece; this.S.fog.color.copy(U.b.value).lerp(U.a.value, 0.12); this.S.fog.near = lerp(250, 150, this.gece); this.S.fog.far = lerp(1700, 1000, this.gece)
    for (const m of this.sehirM) m.emissiveIntensity = this.gece * 0.95; this.haleM.opacity = this.gece * 0.95; this.camM.userData.gun.value = lerp(1, 0.02, this.gece) * df; this.lamM.color.setRGB(1, 0.86, 0.62).multiplyScalar(lerp(0.9, 3.4, this.gece)); this.bahceI.intensity = 0; if (this.bloom) this.bloom.strength = this.gece * 0.42
    const s = t.toFixed(3); if (s !== this.gs) { this.gs = s; this.R.shadowMap.needsUpdate = true }
  }
  #kare() {
    this.saat.update(); const dt = Math.min(this.saat.getDelta(), 0.05); if (!this.gorunur) return; const s = (a, b, k) => lerp(a, b, 1 - Math.exp(-k * dt)), sabit = this.azHareket
    this.p = sabit ? this.ph : s(this.p, this.ph, 5); this.k = sabit ? (this.kip === 'kadran' ? 1 : 0) : s(this.k, this.kip === 'kadran' ? 1 : 0, 4); if (this.k < 0.001) this.k = 0; this.fs.lerp(this.fare, 1 - Math.exp(-3 * dt))
    const p = this.p; let i = 0; while (i < this.kp.length - 2 && p > this.kp[i + 1]) i++; const u = (i + cl((p - this.kp[i]) / (this.kp[i + 1] - this.kp[i]), 0, 1)) / (this.kp.length - 1), dar = this.C.aspect < 0.9
    const A = this.poz.getPoint(u), B = this.bk.getPoint(u); if (dar) { const e = Math.max(1 - ss(p, 0.3, 0.42), ss(p, 0.8, 0.95)); A.x -= B.x * e; B.x -= B.x * e; const g = 1 - ss(p, 0.36, 0.48) + ss(p, 0.76, 0.9); A.sub(B).multiplyScalar(1 + 0.62 * g).add(B); B.y += g * 7 }
    A.x += this.fs.x * 2.4 * (1 - this.k); A.y -= this.fs.y * 1.1 * (1 - this.k)
    this.don = sabit ? this.donH : s(this.don, this.donH, 5); this.halka.rotation.y = this.don * this.k + (this.k > 0 ? 0 : 0)
    if (this.k > 0) { const K = dar ? new THREE.Vector3(0, 78, 205) : new THREE.Vector3(0, 60, 192), H = dar ? new THREE.Vector3(0, 6, 50) : new THREE.Vector3(0, 29, 50); A.lerp(K, this.k); B.lerp(H, this.k) }
    let fov = lerp(dar ? 46 : 36, dar ? 40 : 34, this.k)
    this.o = sabit ? +!!this.odak : s(this.o, this.odak ? 1 : 0, 2.9); if (this.o < 0.0015 && !this.odak) this.o = 0; if (this.o > 0.9985) this.o = 1
    if (this.o > 0) {
      if (this.odak) { const h = this.#odakHedef(); this.of = this.of.map((v, j) => (sabit ? h[j] : s(v, h[j], 3.4))) }
      const [a0, u, y, l, x] = this.of, a = a0 + this.halka.rotation.y, si = Math.sin(a), co = Math.cos(a), e = this.o * this.o * (3 - 2 * this.o), K = new THREE.Vector3(si * (R0 + u) + co * x, y, co * (R0 + u) - si * x), H = new THREE.Vector3(si * (R0 + Math.sign(u) * 5), l, co * (R0 + Math.sign(u) * 5)); K.x += this.fs.x * 1.2; K.y -= this.fs.y * 0.6; A.lerp(K, e); B.lerp(H, e); fov = lerp(fov, dar ? 46 : 38, e)
    }
    if (this.dy) { this.dz = cl(this.dz + (this.dy * dt) / 1.35, 0, 1) }
    { const e = Math.max(0, 1 - this.dz * 4); this.vSec.children[0].material.opacity = 0.3 * e; this.vSec.children[1].visible = e > 0.5 }
    if (this.dz > 0) {
      const { b, yon, x, y } = this.dn, a = (b / NB) * Math.PI * 2 + this.halka.rotation.y, si = Math.sin(a), co = Math.cos(a), e = this.dz < 0.5 ? 4 * this.dz ** 3 : 1 - (-2 * this.dz + 2) ** 3 / 2, N = (z) => new THREE.Vector3(si * (R0 + yon * z) + co * x, y, co * (R0 + yon * z) - si * x); A.lerp(N(DER / 2 + 0.75), e); B.lerp(N(-4), Math.min(1, e * 1.6)); fov = lerp(fov, 58, e)
    }
    { const e = this.o * (1 - this.dz), W = this.cv.clientWidth, Hh = this.cv.clientHeight; if (e > 0.001) this.C.setViewOffset(W, Hh, dar ? 0 : Math.min(230, W * 0.15) * e, dar ? Hh * 0.24 * e : 0, W, Hh); else if (this.C.view?.enabled) this.C.clearViewOffset() }
    this.C.position.copy(A); this.C.lookAt(B); this.C.fov = fov; this.C.updateProjectionMatrix(); this.gok.position.copy(A).setY(0)
    { const g = lerp(cl(p / 0.86, 0, 1), 0.9, this.k); this.zk = sabit ? +(this.zaman != null) : s(this.zk, this.zaman != null ? 1 : 0, 3.2); if (this.zaman != null) this.zs = this.zs == null ? this.zaman : s(this.zs, this.zaman, 3); else if (this.zk < 0.01) { this.zk = 0; this.zs = null } this.gunAyari(lerp(g, this.zs ?? g, this.zk)) } if (this.k > 0 && Math.abs(this.don - this.donH) > 1e-4) this.R.shadowMap.needsUpdate = true
    // pencereler
    const kd = this.k > 0.4 && !this.odak, n = this.zaman != null ? Math.round(ss(this.zs, 0.72, 0.93) * TOPLAM * 0.86) : Math.round(ss(p, 0.79, 0.945) * TOPLAM); this.yananSayi = kd ? null : n; let d = 0
    if (Math.abs(this.gece - (this.gl ?? -1)) > 0.03 && (this.gl = this.gece, true) || n !== this.yanan || kd !== this.kdO || this.secili !== this.so || this.filtre !== this.fo) { this.yanan = n; this.kdO = kd; this.so = this.secili; this.fo = this.filtre; for (let j = 0; j < TOPLAM; j++) { const q = this.sira[j]; if (kd) { const e = q === this.secili, t = TIP_SIRASI[q % 4]; this.hedefI[q] = e ? 2.2 : this.filtre ? (t === this.filtre ? 0.6 : 0.0) : 0.03; this.renk[q] = e ? new THREE.Color('#ffd27a') : this.filtre ? this.tikR[q % 4] : this.sicak[q] } else { this.hedefI[q] = j < n ? 1 : 0; this.renk[q] = this.sicak[q] } } this.titre = 1.5 }
    if (this.titre > 0) { this.titre -= dt; const c = new THREE.Color(); for (let q = 0; q < TOPLAM; q++) { this.derece[q] = s(this.derece[q], this.hedefI[q], 7); c.copy(this.renk[q]).multiplyScalar(this.derece[q]); for (const w of this.pencere[q]) this.isik.setColorAt(w, c) } for (const w of this.lobi) this.isik.setColorAt(w, c.setRGB(1, 0.78, 0.5).multiplyScalar(this.gece * 0.9)); this.isik.instanceColor.needsUpdate = true }
    // kadran çizgileri
    this.tik.visible = this.k > 0.02 && this.o < 0.5
    if (this.tik.visible) { const o = this.to ||= new THREE.Object3D(), c = new THREE.Color(); for (let q = 0; q < TOPLAM; q++) { const e = q === this.secili, ok = !this.filtre || TIP_SIRASI[q % 4] === this.filtre; const uz = Math.min(Math.abs(q - this.secili), TOPLAM - Math.abs(q - this.secili)), h = e ? 9 : ok ? 0.5 + 2.6 * Math.exp(-uz * uz / 26) : 0.12; this.tikH[q] = s(this.tikH[q], h, 9); const a = this.aci(q); o.position.set(Math.sin(a) * 73.4, 0.1, Math.cos(a) * 73.4); o.rotation.y = a; o.scale.set(e ? 1.25 : 1, this.tikH[q] * this.k, e ? 1.25 : 1); o.updateMatrix(); this.tik.setMatrixAt(q, o.matrix); c.copy(this.tikR[q % 4]).multiplyScalar(e ? 1.5 : ok ? 0.82 : 0.2); this.tik.setColorAt(q, c) } this.tik.instanceMatrix.needsUpdate = true; this.tik.instanceColor.needsUpdate = true }
    if (this.comp) this.comp.render(dt); else this.R.render(this.S, this.C)
    if (this.dy > 0 && this.dz >= 1) { this.dy = 0; const f = this.dBitti; this.dBitti = null; f?.() } else if (this.dy < 0 && this.dz <= 0) this.dy = 0
    this.#kalite(dt)
    this.hazir ||= (this.onHazir?.(), true)
  }
}
