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
    if (!dekat) return
    this.aturan.angkat()
    if (dekat.keadaan === 'jadi') { this.pegang = null; return this.kembalikan(dekat) }
    if (!dekat.tetap) dekat.keadaan = 'bawa'
    this.bidang.constant = -(dekat.rumah.y + 0.7)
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

/** Lingkaran di tanah yang menunjukkan tempat tujuan. */
export function lingkaran(r: number) {
  const o = new T.Mesh(new T.RingGeometry(r * 0.88, r, 40).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#ffc27d', transparent: true, opacity: 0.9, depthWrite: false }))
  o.renderOrder = 2
  return o
}
