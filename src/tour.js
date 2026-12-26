import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js'
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js'
import { malzemeler } from './furniture.js'
import { daireKur } from './apartment.js'
import { TIPLER } from './data.js'

const GOZ = 1.58, HC = 0.12 // göz yüksekliği, yürüme ızgarası (m)
const lerp = THREE.MathUtils.lerp, sus = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt))
const aciFark = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a))

export class Tur {
  constructor(canvas, on) {
    const { mobil } = on; this.cv = canvas; this.on = on; this.mobil = mobil
    const R = (this.R = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }))
    R.setPixelRatio(Math.min(devicePixelRatio, mobil ? 1.5 : 1.75)); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.shadowMap.autoUpdate = false
    R.toneMapping = THREE.ACESFilmicToneMapping
    const S = (this.S = new THREE.Scene()); this.C = new THREE.PerspectiveCamera(32, 1, 0.05, 400)
    const pm = new THREE.PMREMGenerator(R); S.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; pm.dispose()
    this.hemi = new THREE.HemisphereLight('#eaf4fb', '#e6cdb0', 0.6); this.gun = new THREE.DirectionalLight('#fff0d8', 3)
    const sh = this.gun.shadow; this.gun.castShadow = true; sh.mapSize.setScalar(mobil ? 2048 : 4096); sh.bias = -0.0004; sh.normalBias = 0.025; sh.radius = 3
    Object.assign(sh.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 1, far: 60 }); S.add(this.hemi, this.gun, this.gun.target)
    this.lamba = Array.from({ length: 6 }, () => { const l = new THREE.PointLight('#ffc98a', 0, 7.5, 1.6); S.add(l); return l })
    // dışarısı
    const kg = new THREE.SphereGeometry(150, 48, 24)
    const pano = (ad) => { const t = new THREE.TextureLoader().load(`${import.meta.env.BASE_URL}gorsel/pano-${ad}.webp`, () => (this.kirli = true)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t }
    this.disG = new THREE.Mesh(kg, new THREE.MeshBasicMaterial({ map: pano('gun'), side: THREE.BackSide, toneMapped: false })); this.disA = new THREE.Mesh(kg, new THREE.MeshBasicMaterial({ map: pano('gece'), side: THREE.BackSide, transparent: true, opacity: 0, toneMapped: false }))
    this.disG.scale.x = this.disA.scale.x = -1;
    this.disG.position.y = this.disA.position.y = 16; S.add(this.disG, this.disA)
    this.yer = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.ShadowMaterial({ opacity: 0.22, color: '#3a1020' })); this.yer.rotation.x = -Math.PI / 2; this.yer.position.y = -0.275; this.yer.receiveShadow = true; S.add(this.yer)
    this.M = malzemeler(); this.onbellek = {}
    const o = (this.O = new OrbitControls(this.C, canvas)); o.enableDamping = true; o.enableZoom = false; o.enablePan = false; o.minPolarAngle = 0.25; o.maxPolarAngle = 1.12; o.rotateSpeed = 0.7
    canvas.style.touchAction = 'pan-y'
    this.kip = 'maket'; this.aksam = 0; this.aksamH = 0; this.yaw = 0; this.pitch = 0; this.yol = null; this.tus = {}; this.gorunur = false
    this.halka = new THREE.Mesh(new THREE.RingGeometry(0.15, 0.2, 40), new THREE.MeshBasicMaterial({ color: '#7A1233', transparent: true, opacity: 0.85, depthWrite: false })); this.halka.rotation.x = -Math.PI / 2; this.halka.visible = false; S.add(this.halka)
    if (!mobil) {
      const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 }); this.comp = new EffectComposer(R, rt); this.comp.addPass(new RenderPass(S, this.C))
      const ao = (this.ao = new GTAOPass(S, this.C, 4, 4)); ao.updateGtaoMaterial({ radius: 0.3, distanceExponent: 1.6, thickness: 0.6, scale: 1.0, samples: 16, screenSpaceRadius: false }); ao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 5, rings: 2, samples: 12 }); this.comp.addPass(ao); this.comp.addPass(new OutputPass())
    }
    this.#girdi(); this.saat = new THREE.Timer(); this.boyut(); R.setAnimationLoop(() => this.#kare())
    new ResizeObserver(() => this.boyut()).observe(canvas.parentElement)
  }
  boyut() {
    const p = this.cv.parentElement, w = p.clientWidth, h = p.clientHeight; if (!w || !h) return
    this.w = w; this.h = h; this.R.setSize(w, h, false); if (this.comp) { this.comp.setPixelRatio(this.R.getPixelRatio()); this.comp.setSize(w, h) }
    this.C.aspect = w / h; this.#maketKamera(false); this.C.updateProjectionMatrix(); this.kirli = true
  }
  sec(ad) {
    if (this.D) this.S.remove(this.D.kok)
    this.D = this.onbellek[ad] ||= daireKur(ad, this.M); this.ad = ad; this.S.add(this.D.kok)
    this.#izgara(); this.R.shadowMap.needsUpdate = true; this.buyu = 0
    this.#lambalar(null); if (this.kip === 'maket') this.#maketKamera(true); else this.#gir(); this.kirli = true
  }
  #maketKamera(sifirla) {
    if (!this.D || this.kip !== 'maket') return
    const { t } = this.D, dar = this.C.aspect < 1; this.C.fov = 28
    const gen = t.w + 2, der = t.d + t.balkon[3] + 2, f = Math.tan((14 * Math.PI) / 180)
    const R = Math.max((gen * 0.56) / (f * this.C.aspect * (dar ? 0.95 : 0.54)), (der * 0.5) / (f * 0.74)) 
    this.O.minDistance = this.O.maxDistance = R
    if (sifirla || !this.kurulu) { this.kurulu = true; this.C.position.set(-R * 0.3, R * 0.8, R * 0.55) }
    this.O.target.set(0, 0.6, 0); this.C.setViewOffset(this.w, this.h, dar ? 0 : -this.w * 0.11, dar ? this.h * 0.02 : 0, this.w, this.h); this.O.update()
  }
  kipSec(k) {
    if (k === this.kip) return; this.kip = k; const ic = k === 'ic'
    this.O.enabled = !ic; this.cv.style.touchAction = ic ? 'none' : 'pan-y'; this.R.shadowMap.needsUpdate = true
    if (ic) { this.C.clearViewOffset(); this.#gir() } else { this.yol = null; this.tur = null; this.halka.visible = false; this.#maketKamera(true) }
    this.kirli = true
  }
  #gir() {
    const { t } = this.D, k = t.kapi[0]; this.x = k[2]; this.z = 0.75; const c = this.#yakin(this.x, this.z); this.x = c[0]; this.z = c[1]
    this.yaw = Math.PI; this.pitch = -0.04; this.yol = null; this.bak = null; this.C.fov = this.C.aspect < 1 ? 78 : 64; this.C.updateProjectionMatrix(); this.git('salon')
  }
  /* Sitedeki binanın camından girince: balkonda başla, salona yürü. */
  camdan() { const { t } = this.D, b = t.balkon, c = this.#yakin(b[0] + b[2] * 0.5, b[1] + b[3] * 0.6, b); this.x = c[0]; this.z = c[1]; this.yaw = 0; this.pitch = -0.03; this.yol = null; this.bak = null; this.git('salon'); this.kirli = true }
  /* ── yürüme ızgarası ── */
  #izgara() {
    const { t, engel, zemin } = this.D, nx = Math.ceil((t.w + 1) / HC), nz = Math.ceil((t.d + t.balkon[3] + 1) / HC); const g = new Uint8Array(nx * nz)
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      const x = i * HC, z = j * HC; if (!zemin.some(({ r }) => x >= r[0] && x <= r[0] + r[2] && z >= r[1] && z <= r[1] + r[3])) continue
      let ok = 1; for (const e of engel) { const p = e[4] ? 0.2 : 0.16; if (x > e[0] - p && x < e[2] + p && z > e[1] - p && z < e[3] + p) { ok = 0; break } } g[j * nx + i] = ok
    }
    // yalnızca giriş kapısından ulaşılabilen hücreler
    this.gr = { g, nx, nz }; const b = this.#yakin(t.kapi[0][2], 0.7), q = [this.#hc(b[0], b[1])], u = new Uint8Array(nx * nz); u[q[0]] = 1
    while (q.length) { const c = q.pop(); for (const d of [1, -1, nx, -nx]) { const n = c + d; if (g[n] && !u[n]) { u[n] = 1; q.push(n) } } }
    this.gr.g = u
  }
  #hc(x, z) { return Math.round(z / HC) * this.gr.nx + Math.round(x / HC) }
  bos(x, z) { return x > 0 && z > 0 && this.gr.g[this.#hc(x, z)] === 1 }
  #yakin(x, z, r) {
    const { g, nx, nz } = this.gr; let e = 1e9, s = [x, z]
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) if (g[j * nx + i]) { const a = i * HC, b = j * HC; if (r && (a < r[0] + 0.1 || a > r[0] + r[2] - 0.1 || b < r[1] + 0.1 || b > r[1] + r[3] - 0.1)) continue; const d = (a - x) ** 2 + (b - z) ** 2; if (d < e) { e = d; s = [a, b] } }
    s.uzak = e; return s
  }
  #rota(a, b) {
    const { g, nx } = this.gr, s = this.#hc(...a), h = this.#hc(...b); if (!g[s] || !g[h]) return null
    const G = new Map([[s, 0]]), gel = new Map(), ac = [[0, s]], hx = h % nx, hz = (h / nx) | 0
    while (ac.length) {
      let m = 0; for (let i = 1; i < ac.length; i++) if (ac[i][0] < ac[m][0]) m = i
      const [, c] = ac.splice(m, 1)[0]; if (c === h) break
      for (const [d, w] of [[1, 1], [-1, 1], [nx, 1], [-nx, 1], [nx + 1, 1.41], [nx - 1, 1.41], [-nx + 1, 1.41], [-nx - 1, 1.41]]) {
        const n = c + d; if (!g[n]) continue; const y = G.get(c) + w; if (y < (G.get(n) ?? 1e9)) { G.set(n, y); gel.set(n, c); ac.push([y + Math.hypot((n % nx) - hx, ((n / nx) | 0) - hz), n]) }
      }
    }
    if (!gel.has(h) && s !== h) return null
    let p = [], c = h; while (c !== undefined) { p.unshift([(c % nx) * HC, ((c / nx) | 0) * HC]); c = gel.get(c) }
    // görüş hattı ile sadeleştir
    const gor = (u, v) => { const n = Math.ceil(Math.hypot(v[0] - u[0], v[1] - u[1]) / 0.06); for (let i = 1; i < n; i++) if (!this.bos(lerp(u[0], v[0], i / n), lerp(u[1], v[1], i / n))) return false; return true }
    const o = [p[0]]; let i = 0; while (i < p.length - 1) { let j = p.length - 1; while (j > i + 1 && !gor(p[i], p[j])) j--; o.push(p[j]); i = j } return o
  }
  /* Odaya git: odayı en geniş gören boş noktada dur, pencereye doğru dön. */
  git(id, bitince) {
    const { t } = this.D, o = id === 'balkon' ? { id, r: t.balkon } : t.odalar.find((q) => q.id === id) || t.odalar[0], [x, z, w, d] = o.r
    let odak = [x + w / 2, z + d / 2]
    if (id === 'balkon') odak = [x + w * 0.35, z + d + 9]
    else for (const p of t.pencere) { if (p[4] === 'ust') continue; const px = p[0] === 'h' ? p[2] : p[1], pz = p[0] === 'h' ? p[1] : p[2]; if (px > x - 0.1 && px < x + w + 0.1 && pz > z - 0.1 && pz < z + d + 0.1) { odak = [lerp(odak[0], px, 0.45), lerp(odak[1], pz, 0.45)]; break } }
    if (o.tip === 'mutfak') odak = [x + w * 0.5, z + 0.5]
    if (o.tip === 'banyo') odak = o.yatay ? [x + w - 0.5, z + d * 0.45] : [x + w * 0.6, z + 0.5]
    if (o.tip === 'antre') odak = [x + w * 0.7, z + 0.4]
    if (o.tip === 'giyinme') odak = d > w ? [x + w, z + d * 0.4] : [x + w * 0.5, z]
    const hd = (this.D.durak ||= {})[id] ||= this.#durakBul(o, odak)
    this.#yuru(hd, odak, bitince)
  }
  /* Aday noktaları puanla: önü açık, duvarı ve kapı kanadını görmeyen, odayı en geniş alan yer kazanır. */
  #durakBul(o, odak) {
    const { g, nx, nz } = this.gr, [x, z, w, d] = o.r, duvar = [...this.D.engel.filter((e) => e[4]), ...this.D.kanatlar], esya = this.D.engel.filter((e) => !e[4])
    if (o.id === 'balkon') return this.#yakin(x + w * 0.55, z + d - 0.5, o.r)
    const ic = (l, a, b, p = 0) => l.some((e) => a > e[0] - p && a < e[2] + p && b > e[1] - p && b < e[3] + p); let en = -1e9, s = null
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      if (!g[j * nx + i]) continue; const a = i * HC, b = j * HC; if (a < x + 0.3 || a > x + w - 0.3 || b < z + 0.3 || b > z + d - 0.3) continue
      const yn = Math.atan2(odak[1] - b, odak[0] - a), uz = Math.hypot(odak[0] - a, odak[1] - b); let p = uz * 1.6
      for (let k = -4; k <= 4; k++) { const c = Math.cos(yn + k * 0.13), q = Math.sin(yn + k * 0.13); let u = 0.1, y = 0; for (; u < 5; u += 0.1) { const m = a + c * u, n = b + q * u; if (!y && u < 1.1 && ic(esya, m, n)) { p -= (1.1 - u) * 2.2; y = 1 } if (ic(duvar, m, n)) break } p += u * 0.55; if (u < 1.2) p -= (1.2 - u) * 5 }
      if (p > en) { en = p; s = [a, b] }
    }
    return s || this.#yakin(x + w / 2, z + d / 2, o.r)
  }
  ulasim() { return this.D.t.odalar.concat({ id: 'balkon', r: this.D.t.balkon }).map((o) => { const p = this.#yakin(o.r[0] + o.r[2] / 2, o.r[1] + o.r[3] / 2, o.r); return [o.id, p.uzak < 1e9 && !!this.#rota(this.#yakin(this.D.t.kapi[0][2], 0.7), p)] }).filter((q) => !q[1]).map((q) => q[0]) }
  #yuru(h, odak, bitince) {
    const b = this.#yakin(this.x, this.z), r = this.#rota(b, h); if (!r) { bitince?.(); return }
    r[0] = [this.x, this.z]; this.yol = { p: r, i: 1, odak, bitince }; this.serbest = 0; if (this.azHareket) { [this.x, this.z] = h; this.yol.i = r.length }
  }
  gezdir(durum) {
    if (!durum) { this.tur = null; this.yol = null; return }
    const l = this.D.t.odalar.filter((o) => o.tip !== 'hol').map((o) => o.id); l.splice(1, 0, 'balkon'); this.tur = { l, i: 0, bekle: 0 }; this.#siradaki()
  }
  #siradaki() { const u = this.tur; if (!u) return; if (u.i >= u.l.length) { this.tur = null; this.on.turBitti?.(); return } this.git(u.l[u.i++], () => { u.bekle = 2.6 }) }
  #girdi() {
    const c = this.cv, ray = new THREE.Raycaster(), v = new THREE.Vector2(), pl = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), h = new THREE.Vector3(); let b = null
    const zemin = (e) => { const r = c.getBoundingClientRect(); v.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(v, this.C); if (!ray.ray.intersectPlane(pl, h)) return null; const x = h.x - this.D.ofset.x, z = h.z - this.D.ofset.z; const n = this.#yakin(x, z); return n.uzak < 0.5 && Math.hypot(n[0] - this.x, n[1] - this.z) < 12 ? n : null }
    c.addEventListener('pointerdown', (e) => { if (this.kip !== 'ic') return; b = { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, t: performance.now() }; c.setPointerCapture(e.pointerId) })
    c.addEventListener('pointermove', (e) => {
      if (this.kip !== 'ic') return
      if (b) { const k = this.mobil ? 0.0052 : 0.0036; this.yaw += (e.clientX - b.x) * k; this.pitch = THREE.MathUtils.clamp(this.pitch + (e.clientY - b.y) * k, -0.9, 0.7); b.x = e.clientX; b.y = e.clientY; this.serbest = 3; this.halka.visible = false; if (Math.hypot(e.clientX - b.sx, e.clientY - b.sy) > 8) b.surukle = true }
      else if (e.pointerType === 'mouse') { const n = zemin(e); this.halka.visible = !!n; if (n) this.halka.position.set(n[0] + this.D.ofset.x, 0.03, n[1] + this.D.ofset.z) }
    })
    const birak = (e) => { if (b && !b.surukle && performance.now() - b.t < 450) { const n = zemin(e); if (n) { this.tur = null; this.on.turBitti?.(); this.#yuru(n, null) } } b = null }
    c.addEventListener('pointerup', birak); c.addEventListener('pointercancel', () => (b = null)); c.addEventListener('pointerleave', () => (this.halka.visible = false))
    const K = { KeyW: 'i', ArrowUp: 'i', KeyS: 'g', ArrowDown: 'g', KeyA: 'l', KeyD: 'r', ArrowLeft: 'dl', ArrowRight: 'dr' }
    addEventListener('keydown', (e) => { if (this.kip !== 'ic' || !K[e.code] || e.target.matches?.('input,textarea,select')) return; e.preventDefault(); this.tus[K[e.code]] = 1; if (!K[e.code].startsWith('d')) { this.yol = null; this.tur = null; this.on.turBitti?.() } else this.serbest = 3 })
    addEventListener('keyup', (e) => { if (K[e.code]) this.tus[K[e.code]] = 0 }); addEventListener('blur', () => (this.tus = {}))
  }
  #lambalar(oda) { // en yakın 6 ışık noktası açık
    const l = this.D.isiklar.map((p) => ({ p, u: oda ? Math.hypot(p[0] - this.x, p[2] - this.z) : -p[3] })).sort((a, b) => a.u - b.u)
    this.lamba.forEach((L, i) => { const q = l[i]?.p; L.userData.g = q ? q[3] : 0; if (q) L.position.set(q[0] + this.D.ofset.x, q[1], q[2] + this.D.ofset.z) })
  }
  #kare() {
    this.saat.update(); const dt = Math.min(this.saat.getDelta(), 0.05); if (!this.gorunur || !this.D) return
    const ic = this.kip === 'ic', D = this.D
    this.aksam = Math.abs(this.aksam - this.aksamH) < 0.002 ? this.aksamH : sus(this.aksam, this.aksamH, 2.6, dt); const a = this.aksam
    if (ic) this.#yuruKare(dt); else { this.O.autoRotate = !this.azHareket; this.O.autoRotateSpeed = 0.35; this.O.update(dt) }
    this.disG.visible = this.disA.visible = ic; this.disA.visible &&= a > 0.01; this.disA.material.opacity = a; this.yer.visible = !ic
    if (D.tavan.visible !== ic) { D.tavan.visible = ic; this.R.shadowMap.needsUpdate = true }
    const gy = lerp(ic ? 6.6 : 15, 4.2, a); const gp = `${ic}${gy.toFixed(1)}`
    if (gp !== this.gp) { this.gp = gp; ic ? this.gun.position.set(4.5, gy, 12) : this.gun.position.set(-9, gy, 7); this.R.shadowMap.needsUpdate = true }
    this.gun.intensity = lerp(ic ? 6.5 : 3.1, 0.25, a); this.gun.color.set('#fff0d8').lerp(new THREE.Color('#ff9a62'), a)
    this.hemi.intensity = lerp(ic ? 1.9 : 0.75, 0.16, a); this.hemi.color.set(ic ? '#fff3e2' : '#f2f6f8').lerp(new THREE.Color('#6b78b8'), a); this.S.environmentIntensity = lerp(ic ? 0.5 : 0.48, 0.12, a)
    this.R.toneMappingExposure = lerp(ic ? 1.02 : 0.98, 1.05, a)
    if (ic) { this.lt = (this.lt || 0) + dt; if (this.lt > 0.4) { this.lt = 0; if (a > 0.5 || this.aksamH) this.#lambalar(true) } }
    for (const l of this.lamba) l.intensity = sus(l.intensity, (l.userData.g || 0) * (ic ? 9 : 11) * a + (ic ? 0.0 : 0), 6, dt)
    this.M.ampul.emissiveIntensity = lerp(0.35, 3.2, a)
    if (this.comp) this.comp.render(dt); else this.R.render(this.S, this.C)
  }
  #yuruKare(dt) {
    const T = this.tus; let hiz = 0
    if (T.dl) this.yaw += 1.7 * dt; if (T.dr) this.yaw -= 1.7 * dt
    const f = (T.i || 0) - (T.g || 0), s = (T.r || 0) - (T.l || 0)
    if (f || s) { const v = 2 * dt / Math.hypot(f, s), sn = Math.sin(this.yaw), cs = Math.cos(this.yaw), nx = this.x + (-sn * f + cs * s) * v, nz = this.z + (-cs * f - sn * s) * v; if (this.bos(nx, this.z)) this.x = nx; if (this.bos(this.x, nz)) this.z = nz; hiz = 1 }
    this.serbest = Math.max(0, (this.serbest || 0) - dt)
    const y = this.yol
    if (y) {
      let hy
      if (y.i < y.p.length) { const h = y.p[y.i], dx = h[0] - this.x, dz = h[1] - this.z, u = Math.hypot(dx, dz), kalan = u + (y.i < y.p.length - 1 ? 1 : 0); this.v = sus(this.v || 0, Math.min(2.1, 0.5 + kalan * 1.5), 4, dt); const ad = this.v * dt; if (u <= ad) { this.x = h[0]; this.z = h[1]; y.i++ } else { this.x += (dx / u) * ad; this.z += (dz / u) * ad } hiz = 1; if (u > 0.05) hy = Math.atan2(-dx, -dz); if (y.odak && y.i >= y.p.length - 1 && kalan < 1.1) hy = Math.atan2(-(y.odak[0] - this.x), -(y.odak[1] - this.z)) }
      else { this.v = 0; if (y.odak) hy = Math.atan2(-(y.odak[0] - this.x), -(y.odak[1] - this.z)); if (!y.odak || Math.abs(aciFark(this.yaw, hy)) < 0.03 || this.serbest) { const b = y.bitince; this.yol = null; b?.() } }
      if (hy !== undefined && !this.serbest) { this.yaw += aciFark(this.yaw, hy) * (1 - Math.exp(-(this.azHareket ? 60 : 2.8) * dt)); this.pitch = sus(this.pitch, -0.09, 2, dt) }
    } else if (this.tur) { this.tur.bekle -= dt; this.yaw += 0.1 * dt; if (this.tur.bekle <= 0) this.#siradaki() }
    this.adim = (this.adim || 0) + dt * hiz * 7; const sal = this.azHareket ? 0 : Math.sin(this.adim) * 0.012 * hiz
    this.sal = sus(this.sal || 0, sal, 10, dt); this.C.position.set(this.x + this.D.ofset.x, GOZ + this.sal, this.z + this.D.ofset.z); this.C.rotation.set(this.pitch, this.yaw, 0, 'YXZ')
    const o = this.D.zemin.find(({ r }) => this.x >= r[0] && this.x <= r[0] + r[2] && this.z >= r[1] && this.z <= r[1] + r[3]); if (o && o.id !== this.oda) { this.oda = o.id; this.on.onOda?.(o) }
    this.on.onKonum?.(this.x, this.z, this.yaw)
  }
}
