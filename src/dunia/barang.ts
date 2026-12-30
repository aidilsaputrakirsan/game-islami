import * as T from 'three'

export type Butir = {
  o: T.Object3D
  jenis: string
  rumah: T.Vector3
  dari: T.Vector3
  tuju: T.Vector3
  keadaan: 'diam' | 'bawa' | 'terbang' | 'pulang' | 'jadi'
  t: number
  jari: number
  skala: number
  /** Tidak bisa digeser, hanya diketuk di tempat. */
  tetap?: boolean
}
/** Barang yang bisa diketuk atau digeser. Salah taruh tidak menghilangkan barang, hanya mengembalikannya. */
export class Barang {
  readonly grup = new T.Group()
  readonly semua: Butir[] = []
  private pegang: Butir | null = null
  private bidang = new T.Plane(new T.Vector3(0, 1, 0))
  private bola = new T.Sphere()
  private akhir = new T.Ray()
  private v = new T.Vector3()
  constructor(private aturan: {
    /** Tujuan yang benar, atau null kalau barang ini ditolak. */
    terima: (b: Butir) => T.Vector3 | null
    sampai: (b: Butir) => void
    sasaran: (b: Butir) => T.Vector3
    angkat: () => void
    /** Diisi kalau barang yang sudah ditaruh boleh diambil lagi dengan satu ketukan. */
    ambil?: (b: Butir) => void
  }) {}

  tambah(o: T.Object3D, jenis: string, rumah: T.Vector3, jari = 0.75, tetap = false) {
    if (!tetap) { o.position.copy(rumah); this.grup.add(o) }
    const b: Butir = { o, jenis, rumah: rumah.clone(), dari: rumah.clone(), tuju: rumah.clone(), keadaan: 'diam', t: 0, jari, skala: o.scale.x, tetap }
    this.semua.push(b)
    return b
  }
  /** Mengembalikan true kalau ada barang yang tersentuh. */
  tekan(sinar: T.Ray) {
    let dekat: Butir | null = null, min = Infinity
    for (const b of this.semua) {
      if (b.keadaan !== 'diam' && !(b.keadaan === 'jadi' && this.aturan.ambil)) continue
      const pusat = this.v.copy(b.tetap ? b.rumah : b.o.position).setY((b.tetap ? b.rumah.y : b.o.position.y) + 0.4)
      if (!sinar.intersectsSphere(this.bola.set(pusat, b.jari))) continue
      const d = sinar.distanceSqToPoint(pusat)
      if (d < min) { min = d; dekat = b }
    }
    this.pegang = dekat
    if (!dekat) return false
    this.aturan.angkat()
    if (dekat.keadaan === 'jadi') { this.pegang = null; this.kembalikan(dekat); return true }
    if (!dekat.tetap) dekat.keadaan = 'bawa'
    this.bidang.constant = -(dekat.rumah.y + 0.7)
    return true
  }
  geser(sinar: T.Ray) {
    const b = this.pegang
    this.akhir.copy(sinar)
    if (b && !b.tetap && sinar.intersectPlane(this.bidang, this.v)) b.tuju.copy(this.v).setY(b.rumah.y + 0.5)
  }
  lepas(ketuk: boolean) {
    const b = this.pegang
    this.pegang = null
    if (!b) return
    const s = this.aturan.sasaran(b)
    // Yang dinilai adalah tempat yang ditunjuk jari, karena barang dari punggung unta masih melayang tinggi.
    const kena = this.akhir.distanceToPoint(this.v.copy(s).setY(s.y + 0.3)) < 1.7
    if (ketuk || b.tetap || kena) this.coba(b)
    else this.pulang(b)
  }
  coba(b: Butir) {
    if (b.keadaan !== 'diam' && b.keadaan !== 'bawa') return
    const tuju = this.aturan.terima(b)
    if (b.tetap) return
    if (!tuju) return this.pulang(b)
    b.dari.copy(b.o.position)
    b.tuju.copy(tuju)
    b.t = 0
    b.keadaan = 'terbang'
  }
  /** Mengambil lagi barang yang sudah ditaruh. */
  kembalikan(b: Butir) { this.aturan.ambil?.(b); this.pulang(b) }
  private pulang(b: Butir) { b.dari.copy(b.o.position); b.t = 0; b.keadaan = 'pulang' }
  perbarui(dt: number, jam: number, sorot: (b: Butir) => boolean) {
    for (const b of this.semua) {
      if (b.tetap) continue
      const p = b.o.position
      if (b.keadaan === 'bawa') p.lerp(b.tuju, 1 - Math.exp(-dt * 18))
      else if (b.keadaan === 'terbang' || b.keadaan === 'pulang') {
        b.t = Math.min(1, b.t + dt * (b.keadaan === 'pulang' ? 2.8 : 2))
        const akhir = b.keadaan === 'pulang' ? b.rumah : b.tuju
        p.lerpVectors(b.dari, akhir, b.t)
        p.y += Math.sin(b.t * Math.PI) * (b.keadaan === 'pulang' ? 0.5 : 1.3)
        if (b.t === 1) {
          const jadi = b.keadaan === 'terbang'
          b.keadaan = jadi ? 'jadi' : 'diam'
          if (jadi) this.aturan.sampai(b)
          else b.tuju.copy(b.rumah)
        }
      } else if (b.keadaan === 'diam') p.y = b.rumah.y + (sorot(b) ? Math.abs(Math.sin(jam * 3.4)) * 0.16 : 0)
    }
  }
}

/** Air yang jatuh lurus dari mulut kendi atau kantong. */
export function pancuran() {
  const o = new T.Mesh(new T.CylinderGeometry(0.035, 0.05, 1, 7).translate(0, -0.5, 0), new T.MeshStandardMaterial({ color: '#7cc3d3', roughness: 0.2, transparent: true, opacity: 0.85 }))
  o.visible = false
  o.name = 'pancuran'
  return {
    o,
    alir(mulut: T.Vector3, bawah: number) { o.visible = true; o.position.copy(mulut); o.scale.set(1, Math.max(0.05, mulut.y - bawah), 1) },
  }
}

/** Riak yang melebar di permukaan air. Terlihat hanya selama `kuat` lebih dari nol. */
export function riak(jari: number, banyak = 3) {
  const grup = new T.Group(), cincin = Array.from({ length: banyak }, (_, i) => {
    const o = new T.Mesh(new T.RingGeometry(0.92, 1, 32).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#eaf8fb', transparent: true, opacity: 0, depthWrite: false }))
    grup.add(o)
    return { o, t: i / banyak }
  })
  let kini = 0
  grup.visible = false
  return {
    grup,
    /** kuat = 0 diam, 1 airnya sedang dituang. */
    gerak(dt: number, kuat: number, laju = 1.1) {
      kini += (kuat - kini) * (1 - Math.exp(-dt * (kuat > kini ? 14 : 2.4)))
      grup.visible = kini > 0.02
      if (!grup.visible) return
      for (const c of cincin) { c.t = (c.t + dt * laju) % 1; c.o.scale.setScalar(jari * (0.12 + 0.88 * c.t)); c.o.material.opacity = 0.75 * kini * Math.sin(Math.PI * Math.min(1, c.t + 0.12)) }
    },
  }
}

/** Kepulan debu kecil ketika sesuatu yang berat mendarat. Hanya digambar selama masih mengepul. */
export function kepulan(warna = '#e2c69c') {
  const N = 26, S = 32, data = new Uint8Array(S * S * 4), letak = new Float32Array(N * 3), arah = Array.from({ length: N }, (_, i) => { const a = i * 2.4, r = 0.35 + ((i * 7) % 10) / 14; return new T.Vector3(Math.cos(a) * r, 0.16 + ((i * 3) % 7) / 12, Math.sin(a) * r * 0.75) })
  for (let i = 0; i < S * S; i++) { const r = Math.hypot(((i % S) + 0.5) / S - 0.5, (Math.floor(i / S) + 0.5) / S - 0.5) * 2; data.set([255, 255, 255, Math.round(255 * Math.max(0, 1 - r) ** 1.6)], i * 4) }
  const bulat = Object.assign(new T.DataTexture(data, S, S), { magFilter: T.LinearFilter, minFilter: T.LinearFilter, needsUpdate: true }), geo = new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(letak, 3))
  const bahan = new T.PointsMaterial({ color: warna, map: bulat, size: 0.5, transparent: true, depthWrite: false, opacity: 0 }), o = new T.Points(geo, bahan)
  let t = 1, lebar = 1
  o.visible = false
  o.frustumCulled = false
  o.renderOrder = -0.5
  return {
    o,
    /** p = tengah alas benda yang mendarat, l = lebarnya. */
    tiup(p: T.Vector3, l = 1) { o.position.copy(p); lebar = l; t = 0; o.visible = true },
    gerak(dt: number) {
      if (!o.visible) return
      t += dt / 0.75
      if (t >= 1) { o.visible = false; return }
      const k = 1 - (1 - t) ** 2.4
      arah.forEach((a, i) => { letak[i * 3] = a.x * (lebar * 0.5 + k * 0.55); letak[i * 3 + 1] = 0.05 + a.y * k; letak[i * 3 + 2] = a.z * (0.45 + k * 0.6) })
      geo.attributes.position.needsUpdate = true
      bahan.size = 0.22 + k * 0.5
      bahan.opacity = 0.5 * (1 - t) ** 1.5
    },
  }
}

/** Lingkaran di tanah yang menunjukkan tempat tujuan. */
export function lingkaran(r: number) {
  const o = new T.Mesh(new T.RingGeometry(r * 0.88, r, 40).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#ffc27d', transparent: true, opacity: 0.9, depthWrite: false }))
  o.renderOrder = 2
  return o
}

/** Sesuatu yang ditarik dari satu titik ke titik lain, misalnya ujung kain. Mengetuknya sama dengan menariknya sampai habis. */
export class Tarikan {
  /** Sejauh mana tiap ujung sudah tertarik, dari 0 sampai 1. */
  readonly kini: number[]
  private mau: number[]
  private beres: boolean[]
  private pegang = -1
  private v = new T.Vector3()
  private bidang = new T.Plane(new T.Vector3(0, 1, 0))
  constructor(private ujung: { dari: T.Vector3; ke: T.Vector3 }[], private aturan: { angkat: () => void; sampai: (i: number) => void }, private jari = 0.85) {
    this.kini = ujung.map(() => 0)
    this.mau = ujung.map(() => 0)
    this.beres = ujung.map(() => false)
  }
  letak(i: number, v = new T.Vector3()) { return v.lerpVectors(this.ujung[i].dari, this.ujung[i].ke, this.kini[i]) }
  tekan(sinar: T.Ray) {
    let min = this.jari ** 2
    this.pegang = -1
    this.ujung.forEach((_, i) => {
      const d = this.mau[i] === 1 ? Infinity : sinar.distanceSqToPoint(this.letak(i, this.v))
      if (d < min) { min = d; this.pegang = i }
    })
    if (this.pegang >= 0) this.aturan.angkat()
  }
  geser(sinar: T.Ray) {
    const i = this.pegang
    if (i < 0) return
    const { dari, ke } = this.ujung[i]
    this.bidang.constant = -(dari.y + ke.y) / 2
    if (!sinar.intersectPlane(this.bidang, this.v)) return
    const x = ke.x - dari.x, z = ke.z - dari.z
    this.mau[i] = Math.min(0.95, Math.max(0, ((this.v.x - dari.x) * x + (this.v.z - dari.z) * z) / (x * x + z * z)))
  }
  lepas(ketuk: boolean) {
    const i = this.pegang
    this.pegang = -1
    if (i >= 0) this.mau[i] = ketuk || this.mau[i] > 0.3 ? 1 : 0
  }
  tarik(i: number) { this.mau[i] = 1 }
  /** Benar kalau ujung ini sudah pasti tertarik sampai habis, walaupun masih bergerak. */
  pasti(i: number) { return this.mau[i] === 1 }
  /** Ujung yang belum ditarik. -1 = sudah semua, atau masih ada yang bergerak. */
  berikut() { return this.mau.some((m, i) => m === 1 && !this.beres[i]) ? -1 : this.mau.findIndex((m) => m < 1) }
  /** Mengembalikan true selama masih ada yang bergerak. */
  perbarui(dt: number) {
    let gerak = false
    this.kini.forEach((k, i) => {
      if (this.beres[i] || k === this.mau[i]) return
      gerak = true
      this.kini[i] = Math.abs(this.mau[i] - k) < 0.012 ? this.mau[i] : k + (this.mau[i] - k) * (1 - Math.exp(-dt * (i === this.pegang ? 16 : 5.5)))
      if (this.kini[i] === 1) { this.beres[i] = true; this.aturan.sampai(i) }
    })
    return gerak
  }
}
