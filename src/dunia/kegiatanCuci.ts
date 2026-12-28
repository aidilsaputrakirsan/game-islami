import * as T from 'three'
import { jepit } from './acak'
import { Barang, type Butir } from './barang'
import { benda } from './benda'
import { matBatu, pahat } from './bentang'
import type { Ctx, Kegiatan } from './kegiatan'
import { diJalur, diSamping, letakPos, meja } from './medan'

const NODA: [number, number, number][] = [[-0.2, 0.3, 0.13], [0.22, 0.12, 0.15], [-0.14, -0.2, 0.16], [0.2, -0.44, 0.13]]
const TALI = 2.15, ATAS = 0.36, JANGKAU = 0.36

/** Baju sederhana yang terbentang rata. Ini pakaian pemain, bukan pakaian siapa pun di dalam kisah. */
function pakaian(warna: string, tepi: string) {
  const s = new T.Shape()
  s.moveTo(-0.13, 0.62)
  for (const [x, y] of [[-0.36, 0.6], [-0.88, 0.3], [-0.76, 0.04], [-0.4, 0.2], [-0.5, -0.72], [0.5, -0.72], [0.4, 0.2], [0.76, 0.04], [0.88, 0.3], [0.36, 0.6], [0.13, 0.62]]) s.lineTo(x, y)
  s.quadraticCurveTo(0, 0.46, -0.13, 0.62)
  const bahan = (w: string) => new T.MeshStandardMaterial({ color: w, roughness: 1, side: T.DoubleSide })
  const g = new T.Group().add(new T.Mesh(new T.ShapeGeometry(s, 5), bahan(warna)))
  const pita = (l: number, x: number, y: number, r = 0) => { const o = new T.Mesh(new T.BoxGeometry(l, 0.07, 0.012), bahan(tepi)); o.position.set(x, y, 0); o.rotation.z = r; g.add(o) }
  pita(0.98, 0, -0.64)
  pita(0.27, -0.78, 0.18, 1.14)
  pita(0.27, 0.78, 0.18, -1.14)
  g.traverse((o) => { if (o instanceof T.Mesh) o.castShadow = o.receiveShadow = true })
  return g
}

type Baju = { b: Butir; miring: T.Group; noda: { o: T.Mesh<T.CircleGeometry, T.MeshStandardMaterial>; pos: T.Vector3; bersih: number }[]; tegak: number }

/** Pemain menggosok noda di pakaiannya sampai bersih, lalu menjemurnya. */
export function cuci({ tingkat, lapor }: Ctx): Kegiatan {
  const kecil = tingkat === 'kecil', u = letakPos[2].u, p = diJalur(u), m = meja(diSamping(u, 0.6), { x: -p.az, z: p.ax })
  const banyak = kecil ? 1 : 2, gantungan = (kecil ? [0] : [-0.98, 0.98]).map((x) => { const [a, , c] = m.titik(x, -1.5); return new T.Vector3(a, m.titik(0, -1.5)[1] + TALI - 0.62, c) })
  const alas = new T.Vector3(...m.titik(0, 0.75, ATAS))
  let ke = 0, bunyi = 0, usai = false, gosok: T.Vector3 | null = null
  const bersihSemua = (x: Baju) => x.noda.every((n) => n.bersih >= 1)
  const sampai = () => baju.filter((x) => x.b.keadaan === 'jadi').length
  const lapori = () => {
    const dicuci = baju.filter(bersihSemua).length, noda = baju[0].noda.filter((n) => n.bersih >= 1).length
    lapor.maju(kecil ? { isi: noda + sampai(), total: NODA.length + 1 } : { isi: dicuci + sampai(), total: banyak * 2, rincian: [{ nama: 'Cuci', isi: dicuci, butuh: banyak }, { nama: 'Jemur', isi: sampai(), butuh: banyak }] })
  }
  const barang = new Barang({
    angkat: () => lapor.bunyi('angkat'),
    sasaran: () => gantungan[ke],
    terima: () => gantungan[ke],
    sampai: () => {
      lapor.bunyi('taruh')
      ke++
      lapori()
      if (ke < banyak) { baju[ke].b.o.visible = true; return }
      if (!usai) { usai = true; lapor.bunyi('selesai'); lapor.selesai() }
    },
  })
  const baju: Baju[] = Array.from({ length: banyak }, (_, i) => {
    const o = new T.Group(), miring = pakaian(['#5f8f8a', '#b9704a'][i], ['#f0e2c0', '#f0d9a4'][i])
    miring.rotation.x = -Math.PI / 2
    o.rotation.y = m.putar
    o.visible = i === 0
    const b = barang.tambah(o.add(miring), 'baju', alas, 0.95)
    o.updateMatrixWorld(true)
    const noda = NODA.map(([x, y, r], j) => {
      const n = new T.Mesh(pahat(new T.CircleGeometry(r, 9), 0.08, j + i * 7).scale(1, 1, 0), new T.MeshStandardMaterial({ color: '#6b4e33', roughness: 1, transparent: true, opacity: 0.9, polygonOffset: true, polygonOffsetFactor: -4 }))
      n.position.set(i ? -x : x, y, 0.014)
      miring.add(n)
      return { o: n, pos: miring.localToWorld(n.position.clone()), bersih: 0 }
    })
    return { b, miring, noda, tegak: 0 }
  })

  // Batu cuci, baskom, dan tali jemuran.
  const taruh = <O extends T.Object3D>(o: O, x: number, z: number, naik = 0) => { o.position.set(...m.titik(x, z, naik)); o.rotation.y += m.putar; barang.grup.add(o); return o }
  const mesh = (g: T.BufferGeometry, bahan: T.Material) => { const o = new T.Mesh(g, bahan); o.castShadow = o.receiveShadow = true; return o }
  const kayu = new T.MeshStandardMaterial({ color: '#6a482d', flatShading: true, roughness: 1 })
  const batu = pahat(new T.BoxGeometry(2.35, 0.44, 1.8, 5, 1, 4), 0.12, 81), bp = batu.attributes.position
  for (let i = 0; i < bp.count; i++) if (bp.getY(i) > 0) bp.setY(i, 0.2)
  batu.computeVertexNormals()
  taruh(mesh(batu, matBatu('#a8988a')), 0, 0.75, ATAS - 0.22)
  const baskom = taruh(benda.mangkuk(), 1.85, 0.85, 0.02)
  baskom.scale.setScalar(1.25)
  const air = new T.Mesh(new T.CircleGeometry(0.46, 18).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color: '#7fb6cf', roughness: 0.25 }))
  air.position.y = 0.27
  baskom.add(air)
  const dasar = m.titik(0, -1.5)[1]
  for (const x of [-2.1, 2.1]) {
    const t = taruh(mesh(new T.CylinderGeometry(0.05, 0.075, TALI + 0.4, 7), kayu), x, -1.5)
    t.position.y = dasar + TALI / 2 - 0.05
  }
  const tali = taruh(mesh(new T.CylinderGeometry(0.014, 0.014, 4.2, 5).rotateZ(Math.PI / 2), new T.MeshStandardMaterial({ color: '#e3d3b0', roughness: 1 })), 0, -1.5)
  tali.position.y = dasar + TALI
  // Dipakai kamera kisah, supaya talinya tidak melintang di depan kitab.
  barang.grup.userData.tali = Array.from({ length: 15 }, (_, i) => { const [x, , z] = m.titik(i * 0.3 - 2.1, -1.5); return { x, z } })

  // Busa kecil di tempat yang digosok.
  const busa = new T.InstancedMesh(new T.IcosahedronGeometry(1, 1), new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.4 }), 18), butir = Array.from({ length: 18 }, () => ({ p: new T.Vector3(), t: 1 })), alat = new T.Object3D()
  busa.frustumCulled = false
  let giliran = 0
  barang.grup.add(busa)
  const berbusa = (q: T.Vector3) => { for (let i = 0; i < 2; i++) { const b = butir[giliran++ % butir.length]; b.t = 0; b.p.set(q.x + (Math.random() - 0.5) * 0.34, alas.y + 0.03, q.z + (Math.random() - 0.5) * 0.34) } }

  const bidang = new T.Plane(new T.Vector3(0, 1, 0), -alas.y), v = new T.Vector3()
  const kini = () => (ke < banyak ? baju[ke] : undefined)
  const kotor = () => kini()?.noda.find((n) => n.bersih < 1)
  const bersihkan = (n: Baju['noda'][number], kuat: number) => {
    if (n.bersih >= 1) return
    n.bersih = jepit(n.bersih + kuat, 0, 1)
    n.o.material.opacity = 0.9 * (1 - n.bersih)
    n.o.visible = n.bersih < 1
    if (bunyi <= 0) { lapor.bunyi('gosok'); bunyi = 0.16 }
    berbusa(n.pos)
    if (n.bersih < 1) return
    lapori()
    if (!kotor()) { lapor.bunyi('taruh'); lapor.ucap('73-cuci-jemur') }
  }
  /** Titik di permukaan pakaian yang ditunjuk jari. */
  const tunjuk = (s: T.Ray) => s.intersectPlane(bidang, v)
  const datar = (a: T.Vector3, b: T.Vector3) => Math.hypot(a.x - b.x, a.z - b.z)
  lapori()
  const kanan = m.letak(1, 0), pusat = m.letak(0, 0), arah = new T.Vector3(kanan.x - pusat.x, 0, kanan.z - pusat.z)
  return {
    grup: barang.grup,
    barang,
    menetap: true,
    parkir: { ...m.letak(4.3, -0.9), arah: Math.atan2(-arah.x, -arah.z) },
    bingkai: () => (kotor()
      ? { pusat: new T.Vector3(...m.titik(0.35, 0.5, 0.5)), dari: new T.Vector3(m.dekat.x, 1.05, m.dekat.z), lebar: 4.5, tinggi: 3.7 }
      : { pusat: new T.Vector3(...m.titik(0.1, 0.1, 0.75)), dari: new T.Vector3(m.dekat.x, 0.5, m.dekat.z), lebar: 5.2, tinggi: 5.9 }),
    get bantu() { return kotor() ? '72-cuci-bantu' as const : '73-cuci-jemur' as const },
    perbarui(dt, jam) {
      bunyi -= dt
      const x = kini()
      barang.perbarui(dt, jam, (b) => kecil && b === x?.b && !kotor())
      baju.forEach((j, i) => {
        const { keadaan, t } = j.b, mau = keadaan === 'jadi' ? 1 : keadaan === 'terbang' ? t : keadaan === 'bawa' ? 0.4 : 0
        j.tegak += (mau - j.tegak) * (1 - Math.exp(-dt * 12))
        j.miring.rotation.x = (-Math.PI / 2) * (1 - j.tegak) + (keadaan === 'jadi' ? Math.sin(jam * 1.6 + i) * 0.09 : 0)
      })
      butir.forEach((b, i) => {
        b.t = Math.min(1, b.t + dt * 1.3)
        alat.position.copy(b.p).y += b.t * 0.12
        alat.scale.setScalar(b.t < 1 ? 0.075 * Math.sin(b.t * Math.PI) + 0.0001 : 0.0001)
        alat.updateMatrix()
        busa.setMatrixAt(i, alat.matrix)
      })
      busa.instanceMatrix.needsUpdate = true
    },
    tekan(s) {
      if (!kotor()) return barang.tekan(s)
      gosok = tunjuk(s)?.clone() ?? null
    },
    geser(s) {
      if (!gosok) return barang.geser(s)
      const q = tunjuk(s)
      if (!q) return
      const jauh = datar(q, gosok)
      gosok.copy(q)
      for (const n of kini()?.noda ?? []) if (datar(q, n.pos) < JANGKAU) bersihkan(n, jauh * 1.7)
    },
    lepas(ketuk) {
      if (!gosok) return barang.lepas(ketuk)
      const q = gosok
      gosok = null
      if (!ketuk) return
      const n = kini()?.noda.filter((x) => x.bersih < 1).sort((a, b) => datar(a.pos, q) - datar(b.pos, q))[0]
      if (n && datar(n.pos, q) < 0.65) bersihkan(n, 0.5)
    },
    langkah() { const n = kotor(), x = kini(); if (n) bersihkan(n, 0.5); else if (x) barang.coba(x.b) },
    isyarat() {
      const n = kotor(), x = kini()
      if (n) return { dari: n.pos.clone().addScaledVector(arah, -0.27), ke: n.pos.clone().addScaledVector(arah, 0.27) }
      return x?.b.keadaan === 'diam' ? { dari: x.b.o.position.clone().setY(x.b.rumah.y + 0.1), ke: gantungan[ke].clone() } : null
    },
  }
}
