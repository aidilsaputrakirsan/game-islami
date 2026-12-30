import * as T from 'three'
import { campur, halus, hash, pengacak } from './acak'
import { butirKurma, gabung } from './benda'
import { diLapang, hijau, lapang, letakPos, luar, terdekat, tinggi } from './medan'

const mat = (warna: string, lain: T.MeshStandardMaterialParameters = {}) => new T.MeshStandardMaterial({ color: warna, flatShading: true, roughness: 1, ...lain })

/** Anak daun yang berjajar di kiri dan kanan tulang pelepahnya. Sela-selanya tembus, jadi pelepahnya cukup beberapa segitiga. */
let gambarPelepah: T.CanvasTexture | undefined
function pelepah() {
  if (gambarPelepah) return gambarPelepah
  const L = 256, T0 = 128, k = document.createElement('canvas'), c = k.getContext('2d')!, r = pengacak(88)
  k.width = L
  k.height = T0
  c.lineCap = 'round'
  // Dasarnya hijau tembus pandang, supaya pinggir daunnya tidak berbingkai hitam.
  c.fillStyle = 'rgba(190, 205, 140, 0.004)'
  c.fillRect(0, 0, L, T0)
  for (let i = 0; i < 58; i++) {
    const x = 8 + (i / 58) * (L - 26), sisi = i % 2 ? 1 : -1, panjang = (T0 / 2 - 3) * (0.86 + r() * 0.14), maju = 24 + r() * 12, t = 0.72 + r() * 0.28
    c.strokeStyle = `rgb(${205 * t}, ${222 * t}, ${150 * t})`
    // Pangkalnya lebih lebar daripada ujungnya.
    for (const [w, sampai] of [[2.6, 1], [4.6, 0.8], [5.8, 0.5]]) { c.lineWidth = w; c.beginPath(); c.moveTo(x, T0 / 2); c.quadraticCurveTo(x + maju * 0.3 * sampai, T0 / 2 + sisi * panjang * 0.55 * sampai, Math.min(L - 3, x + maju * sampai), T0 / 2 + sisi * panjang * sampai); c.stroke() }
  }
  c.strokeStyle = 'rgb(232, 226, 168)'
  c.lineWidth = 5
  c.beginPath()
  c.moveTo(0, T0 / 2)
  c.lineTo(L - 6, T0 / 2)
  c.stroke()
  return (gambarPelepah = Object.assign(new T.CanvasTexture(k), { colorSpace: T.SRGBColorSpace, anisotropy: 4 }))
}
const matDaun = (warna: string) => new T.MeshStandardMaterial({ color: warna, map: pelepah(), alphaTest: 0.36, side: T.DoubleSide, roughness: 0.9 })
/** Ruas sebuah pelepah, dan segitiga yang menghubungkan ruas-ruasnya. Tiap ruas punya tiga titik: tepi kiri, tulang di tengah, dan tepi kanan. */
const RUAS_DAUN = 6, SISI_DAUN = Array.from({ length: RUAS_DAUN }, (_, k) => [0, 1, 3, 1, 4, 3, 1, 2, 4, 2, 5, 4].map((n) => k * 3 + n)).flat()
const UV_DAUN = Array.from({ length: RUAS_DAUN + 1 }, (_, k) => [0, 0.5, 1].flatMap((v) => [k / RUAS_DAUN, v])).flat()

/** Batang kurma: bekas pangkal pelepah yang bersusun, jadi tiap ruasnya melebar ke atas. di = titik tengah batangnya, k dari 0 sampai 1. */
function batangKurma(di: (k: number) => T.Vector3, ruas: number, jari: number, bahan: T.Material) {
  const pos: number[] = [], idx: number[] = [], S = 8
  for (let i = 0; i <= ruas * 2; i++) {
    const u = Math.min(1, Math.ceil(i / 2) / ruas), p = di(u), r = jari * campur(1.12, 0.78, u) * (i % 2 ? 1.07 : 0.93)
    for (let s = 0; s < S; s++) { const a = ((s + (Math.floor(i / 2) % 2) * 0.5) / S) * Math.PI * 2, w = r * (s % 2 ? 1 : 0.93); pos.push(p.x + Math.cos(a) * w, p.y + (i % 2 && s % 2 ? 0.02 : 0), p.z + Math.sin(a) * w) }
    if (i) for (let s = 0; s < S; s++) { const a = (i - 1) * S + s, b = (i - 1) * S + ((s + 1) % S); idx.push(a, a + S, b, b, a + S, b + S) }
  }
  const geo = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setIndex(idx)
  geo.computeVertexNormals()
  return new T.Mesh(geo, bahan)
}

/** Pohon kurma. Alasnya di titik nol, dan tingginya sekitar `t` meter. */
export function pohonKurma(t: number, benih: number, berbuah = true) {
  const g = new T.Group(), r = pengacak(benih), daun = matDaun('#7d9c45'), muda = matDaun('#a3c05c'), tangkai = mat('#e2b04a')
  const condong = (r() - 0.5) * 0.5, di = (k: number) => new T.Vector3(condong * k * k * t * 0.32, k * t, 0)
  g.add(batangKurma(di, Math.round(t * 1.9), 0.15, mat('#93714e')))
  const puncak = di(1), banyak = 14, hinggap: T.Vector3[] = []
  for (let i = 0; i < banyak; i++) {
    // Pelepah: bilah yang melengkung turun, dengan lipatan di tengahnya supaya tampak seperti atap.
    const atas = i % 3 === 0, p = (atas ? 1.5 : 1.95) * (0.9 + r() * 0.25), naik = atas ? 0.95 : 0.46, pos: number[] = []
    for (let k = 0; k <= RUAS_DAUN; k++) {
      const u = k / RUAS_DAUN, x = p * u, y = p * (naik * u - (atas ? 0.85 : 0.98) * u * u), l = 0.36 * Math.sin(Math.PI * Math.min(1, u * 0.86 + 0.13))
      pos.push(x, y - l * 0.42, -l, x, y, 0, x, y - l * 0.42, l)
    }
    const geo = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(pos, 3)).setAttribute('uv', new T.Float32BufferAttribute(UV_DAUN, 2)).setIndex(SISI_DAUN)
    geo.computeVertexNormals()
    const o = new T.Mesh(geo, atas ? muda : daun)
    o.position.copy(puncak)
    o.rotation.y = (i / banyak) * Math.PI * 2 + r() * 0.3
    g.add(o)
    if (atas) hinggap.push(new T.Vector3(p * 0.36, p * (naik * 0.36 - 0.85 * 0.36 * 0.36) + 0.05, 0).applyAxisAngle(new T.Vector3(0, 1, 0), o.rotation.y).add(puncak))
  }
  // Tandannya berupa butir-butir di ujung tangkai kuning, sama dengan kurma di keranjang.
  if (berbuah) for (let i = 0; i < 4; i++) {
    const a = i * 1.6 + r(), luar = new T.Vector3(Math.cos(a), 0, Math.sin(a)), ujung = puncak.clone().addScaledVector(luar, 0.42).setY(puncak.y - 0.42), pangkal = puncak.clone().addScaledVector(luar, 0.08)
    const o = new T.Mesh(new T.CylinderGeometry(0.02, 0.025, pangkal.distanceTo(ujung), 5), tangkai)
    o.position.copy(pangkal).lerp(ujung, 0.5)
    o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), pangkal.sub(ujung).normalize())
    g.add(o)
    for (let k = 0; k < 9; k++) {
      const s = k * 2.4, l = 0.05 * Math.sqrt(k)
      g.add(butirKurma(k + i, ujung.clone().add(new T.Vector3(Math.cos(s) * l, 0.09 - k * 0.032, Math.sin(s) * l)), new T.Vector3(-Math.cos(s) * 0.5, 1, -Math.sin(s) * 0.5), 0.95))
    }
  }
  // Titik di atas pelepahnya, tempat burung bisa hinggap.
  return Object.assign(gabung(g), { userData: { hinggap } })
}

/** Kurma yang baru ditanam. Mula-mula hanya satu tunas yang tegak, lalu pelepahnya terbuka satu per satu dari dalam. */
export function kurmaMuda(benih: number) {
  const r = pengacak(benih), N = 9, grup = new T.Group(), T1 = (RUAS_DAUN + 1) * 3, letak = new T.BufferAttribute(new Float32Array(N * T1 * 3), 3), uv = Array.from({ length: N }, () => UV_DAUN).flat()
  const pelepah = Array.from({ length: N }, (_, i) => ({ arah: i * 2.4 + r() * 0.4, panjang: campur(1.35, 1.1, i / N) * (0.92 + r() * 0.16), buka: campur(0.62, 1.32, i / N), mulai: i * 0.075 }))
  const geo = new T.BufferGeometry().setAttribute('position', letak).setAttribute('uv', new T.Float32BufferAttribute(uv, 2)).setIndex(Array.from({ length: N }, (_, i) => SISI_DAUN.map((n) => n + i * T1)).flat())
  const daun = new T.Mesh(geo, matDaun('#93b252')), batang = batangKurma((k) => new T.Vector3(0, k * 0.34, 0), 3, 0.11, mat('#93714e'))
  daun.castShadow = daun.receiveShadow = batang.castShadow = batang.receiveShadow = true
  daun.frustumCulled = false
  grup.add(daun, batang)
  return {
    grup,
    /** Sudah sejauh mana tumbuhnya. */
    kini: 0,
    /** k = 0 baru muncul dari tanah, 1 = semua pelepahnya terbuka. */
    tumbuh(k: number) {
      this.kini = k
      grup.visible = k > 0
      batang.scale.set(campur(0.35, 1, k), campur(0.12, 1, k), campur(0.35, 1, k))
      const pangkal = 0.34 * campur(0.12, 1, k) - 0.05
      pelepah.forEach(({ arah, panjang, buka, mulai }, i) => {
        const g = halus(mulai, mulai + 0.38, k), rebah = buka * halus(mulai + 0.08, mulai + 0.4, k), cx = Math.cos(arah), cz = Math.sin(arah)
        let x = 0.03, y = pangkal
        for (let n = 0; n <= RUAS_DAUN; n++) {
          // Miringnya bertambah ke arah ujung, jadi pelepahnya melengkung.
          const u = n / RUAS_DAUN, m = rebah * (0.35 + u * 1.05), l = 0.21 * g * Math.sin(Math.PI * Math.min(1, u * 0.86 + 0.13)) * campur(0.35, 1, halus(0, 0.7, rebah))
          if (n) { x += (Math.sin(m) * panjang * g) / RUAS_DAUN; y += (Math.cos(m) * panjang * g) / RUAS_DAUN }
          const turun = l * 0.35 * Math.sin(m), a = (i * T1 + n * 3)
          letak.setXYZ(a, cx * x + cz * l, y - turun, cz * x - cx * l)
          letak.setXYZ(a + 1, cx * x, y, cz * x)
          letak.setXYZ(a + 2, cx * x - cz * l, y - turun, cz * x + cx * l)
        }
      })
      letak.needsUpdate = true
      geo.computeVertexNormals()
    },
  }
}

/** Benar kalau titik ini menutupi pandangan ke pintu sebuah rumah. */
const menutupi = (x: number, z: number) => lapang.filter((l) => l.rumah).some((l) => {
  const q = l.ke ? { x: l.ke[0], z: l.ke[1] } : terdekat(l.x, l.z), dx = q.x - l.x, dz = q.z - l.z, t = Math.max(0, Math.min(1, ((x - l.x) * dx + (z - l.z) * dz) / (dx * dx + dz * dz)))
  return Math.hypot(x - l.x - dx * t, z - l.z - dz * t) < l.jari - 1.5
})
/** Kebun kurma di Madinah dan di kebun Bab 4. Tiga bentuk pohon dipakai berulang-ulang, dan hanya sebagian kecil yang berbuah, supaya ringan. */
export function buatKebun(r: () => number) {
  const grup = new T.Group(), letak: { x: number; z: number }[] = []
  for (let i = 0; i < 4000 && letak.length < 80; i++) {
    const x = campur(-66, 60, r()), z = campur(-140, 146, r())
    // Makin hijau tanahnya, makin rapat pohonnya. Di perkampungan pohonnya jarang, dan di jalan serta pelataran tidak ada.
    if (luar(x, z) < 3 || hijau(x, z) < 0.12 + r() * 0.5 || diLapang(x, z, 1.4) || menutupi(x, z)) continue
    if (letakPos.some((p) => Math.hypot(p.x - x, p.z - z) < 7) || letak.some((l) => Math.hypot(l.x - x, l.z - z) < 5.5)) continue
    letak.push({ x, z })
  }
  // Yang berbuah dipilih yang paling dekat jalan. Butir kurmanya banyak, dan dari jauh tidak kelihatan.
  const BERBUAH = 5, dekat = new Map(letak.map((l) => [l, luar(l.x, l.z)]))
  letak.sort((a, b) => dekat.get(a)! - dekat.get(b)!)
  const o = new T.Object3D()
  // Tiap bentuk dibagi lagi menurut letaknya, supaya kebun yang jauh di belakang pemain tidak ikut digambar.
  for (let v = 0; v < 3; v++) for (const m of pohonKurma([5.2, 4.5, 5.8][v], 31 + v, v === 0).children as T.Mesh[]) {
    for (const [dari, ke] of [[-200, -30], [-30, 62], [62, 200]]) {
      const milik = letak.filter((l, i) => (i < BERBUAH ? 0 : 1 + (i % 2)) === v && l.z >= dari && l.z < ke)
      if (!milik.length) continue
      const banyak = new T.InstancedMesh(m.geometry, m.material, milik.length)
      milik.forEach((l, i) => { o.position.set(l.x, tinggi(l.x, l.z) - 0.1, l.z); o.rotation.y = i * 2.4; o.scale.setScalar(0.88 + hash(i, v) * 0.3); o.updateMatrix(); banyak.setMatrixAt(i, o.matrix) })
      banyak.castShadow = banyak.receiveShadow = true
      banyak.computeBoundingSphere()
      grup.add(banyak)
    }
  }
  return grup
}
