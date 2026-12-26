/* Bina görünümü: sahnedeki bir bloğa tıklayınca açılan panel, kat seçici ve camdan içeri geçiş. */
import { TIPLER, TIP_SIRASI, TOPLAM, YERLESIM, BLOK_ADI, net, daire } from './data.js'
const $ = (s, k = document) => k.querySelector(s), $$ = (s, k = document) => [...k.querySelectorAll(s)]
const PB = YERLESIM.kat * YERLESIM.katDaire
const BOLUM = [
  ['genel', 'Genel', `${YERLESIM.kat} kat, ${PB} daire. Her katta dört tip yan yana: 1+1, 2+1, 3+1 ve 4+1.`],
  ['cephe', 'Cephe', 'Sıva, taş ve ahşap kaplama bir arada. Her dairenin bahçeye de vadiye de bakan balkonu var.'],
  ['giris', 'Giriş', 'Camlı giriş holü ve geniş saçak. Binaya hem bahçeden hem sokaktan girilir.'],
  ['cati', 'Çatı', 'Güneş panelleri, teknik oda ve havalandırma çatıda toplanıyor.'],
]

export function binaKur({ site, mobil, iceri, sor, degisti }) {
  const P = $('#bina'), ip = $('#bina-ipucu'), ince = matchMedia('(hover:hover) and (pointer:fine)').matches
  const turda = () => document.body.classList.contains('turda')
  let acik = false, blok = 0, yon = 1, sec = null, donus = null, mesgul = false
  const izgara = $('.b-katlar', P), sekme = $('.b-sekme', P)
  for (const [id, ad] of BOLUM) { const b = document.createElement('button'); b.textContent = ad; b.dataset.b = id; b.onclick = () => bolum(id); sekme.append(b) }
  const bolum = (id) => { site.bolum = id; $$('button', sekme).forEach((b) => b.setAttribute('aria-pressed', b.dataset.b === id)); $('#b-metin').textContent = BOLUM.find((q) => q[0] === id)[2] }
  /* Kat seçici cepheyle aynı sırada dizilir; arkadan bakınca sütunlar da ters döner. */
  function katlar() {
    const sira = yon > 0 ? [0, 1, 2, 3] : [3, 2, 1, 0]; izgara.replaceChildren()
    for (let k = YERLESIM.kat - 1; k >= 0; k--) {
      const n = document.createElement('span'); n.textContent = k + 1; izgara.append(n)
      for (const f of sira) { const i = blok * PB + k * 4 + f, t = TIP_SIRASI[f], b = document.createElement('button'); b.dataset.i = i; b.style.setProperty('--r', TIPLER[t].renk); b.setAttribute('aria-label', `${k + 1}. kat, ${t}`); b.setAttribute('aria-pressed', i === sec); b.textContent = t; b.onclick = () => daireSec(i); b.onpointerenter = () => site.vurgula(i); b.onpointerleave = () => site.vurgula(null); izgara.append(b) }
    }
    izgara.style.gridTemplateColumns = `1.3em ${sira.map((f) => [4.6, 6, 7.4, 8.6][f] + 'fr').join(' ')}`
  }
  function daireSec(i) {
    sec = i; site.isaretle(i); $$('button', izgara).forEach((b) => b.setAttribute('aria-pressed', +b.dataset.i === i)); const k = $('.b-daire', P); k.classList.toggle('bos', i == null)
    if (i == null) { $('#b-daire').textContent = 'Bir daire seçin'; $('#b-olcu').textContent = 'Binada bir pencereye ya da yukarıdaki kutulara dokunun.'; return }
    const d = daire(i), t = TIPLER[d.tip]; $('#b-daire').textContent = `${d.kat}. kat, ${d.tip}`; $('#b-olcu').textContent = `Net ${net(t)} m², iki balkon cephesi`
  }
  const gun = (gece) => { site.zaman = gece ? 0.97 : 0.36; const b = $('#b-gun'); b.setAttribute('aria-pressed', gece); $('span', b).textContent = gece ? 'Gündüze dön' : 'Akşamı gör' }
  function git(b, { y = yon, d = null } = {}) {
    blok = (b + YERLESIM.blok) % YERLESIM.blok; yon = y; site.odakla(blok, yon); $('#b-ad').textContent = `${BLOK_ADI[blok]} Blok`; P.setAttribute('aria-label', `${BLOK_ADI[blok]} Blok özellikleri`); katlar(); daireSec(d); bolum('genel')
  }
  function ac(b, o = {}) {
    if (!acik) { acik = true; donus = document.activeElement; const uzak = o.uzak; gun(uzak ? false : site.gece > 0.45); if (uzak) site.zipla(); document.body.classList.add('binada'); P.hidden = false; degisti(true) }
    ipucu(null); git(b, o); if (!o.sessiz) $('#b-kapat').focus({ preventScroll: true })
  }
  function kapat() { if (!acik || mesgul) return; acik = false; site.birak(); document.body.classList.remove('binada'); P.hidden = true; donus?.focus?.({ preventScroll: true }); degisti(false) }
  /* Cama yaklaş, içerisi görünür hâle gelince 3B daireye geç. */
  function gir(i) { if (mesgul || i == null || !acik || turda()) return; mesgul = true; P.classList.add('girerken'); daireSec(i); site.vurgula(null); site.dal(i, yon, () => { serbest(); if (!iceri(daire(i), site.gece > 0.45)) site.geriCik() }) }
  function serbest() { mesgul = false; P.classList.remove('girerken') }
  $('#b-kapat').onclick = kapat; $('#b-geri').onclick = () => git(blok - 1); $('#b-ileri').onclick = () => git(blok + 1); $('#b-gir').onclick = () => gir(sec); $('#b-sor').onclick = () => { const i = sec; kapat(); sor(i) }
  $('#b-gun').onclick = (e) => gun(e.currentTarget.getAttribute('aria-pressed') !== 'true')
  $('#b-yuz').onclick = () => { const i = sec; git(blok, { y: -yon, d: i }) }

  /* ── sahneye tıklama ── */
  const sahnede = (h) => acik ? !h.closest('#bina') : h.matches('main,.hikaye,.sahne,#yerleske,.perde') || (h.closest('.kadran') && !h.closest('button,input,.kart,a'))
  function ipucu(d, x, y) { ip.hidden = d == null; if (d == null) return; const q = typeof d === 'number' ? daire(d) : null; ip.innerHTML = q ? `<b>${q.kat}. kat, ${q.tip}</b>${acik ? 'İçeri girmek için tıklayın' : `${q.blok} Blok`}` : `<b>${d.ad}</b>${d.alt}`; ip.style.transform = `translate(${Math.min(x + 18, innerWidth - 230)}px,${Math.min(y + 18, innerHeight - 80)}px)` }
  let bas = null; addEventListener('pointerdown', (e) => { bas = [e.clientX, e.clientY] }, true)
  addEventListener('click', (e) => {
    if (turda() || mesgul || !bas || e.detail === 0 || Math.hypot(e.clientX - bas[0], e.clientY - bas[1]) > 7 || !(e.target instanceof Element) || !sahnede(e.target)) return
    const v = site.sec3b(e.clientX, e.clientY); if (!v) return
    if (!acik) { ac(v.blok, { y: v.yon, d: v.daire }); if (v.cam && v.uzaklik < 78) gir(v.daire); return }
    if (v.blok !== blok) return git(v.blok, { y: v.yon, d: v.daire })
    if (v.daire == null) return bolum(v.yer); mobil && v.daire !== sec ? daireSec(v.daire) : gir(v.daire)
  })
  let kare = 0; if (ince) addEventListener('pointermove', (e) => {
    if (kare) return; kare = requestAnimationFrame(() => {
      kare = 0; const h = e.target instanceof Element && sahnede(e.target) && !turda() && !mesgul && !e.buttons && site.gorunur, v = h ? site.sec3b(e.clientX, e.clientY) : null
      document.documentElement.classList.toggle('tikla', !!v); if (h) site.vurgula(v?.daire ?? null); else if (!acik) site.vurgula(null)
      if (!v) return ipucu(null); const ayni = acik && v.blok === blok
      if (v.daire != null && (ayni || !acik)) { ipucu(v.daire, e.clientX, e.clientY); if (!acik) ip.innerHTML = `<b>${BLOK_ADI[v.blok]} Blok, ${daire(v.daire).kat}. kat</b>${v.cam && v.uzaklik < 78 ? 'Camdan içeri girin' : 'Binayı görmek için tıklayın'}` }
      else ipucu({ ad: `${BLOK_ADI[v.blok]} Blok`, alt: ayni ? (v.yer === 'cati' ? 'Çatıya bakın' : 'Girişe bakın') : 'Binayı görmek için tıklayın' }, e.clientX, e.clientY)
    })
  }, { passive: true })
  addEventListener('keydown', (e) => { if (!acik || turda()) return; if (e.key === 'Escape') kapat(); if (e.key === 'Tab') { const f = $$('button', P).filter((b) => b.offsetParent), i = f.indexOf(document.activeElement); if (e.shiftKey && i <= 0) { e.preventDefault(); f.at(-1).focus() } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus() } } })
  return { ac, kapat, gir, serbest, get acik() { return acik } }
}
