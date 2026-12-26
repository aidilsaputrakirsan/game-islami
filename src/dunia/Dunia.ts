import * as T from 'three'
import { buatBatu, buatCakrawala, buatGua, buatPenanda, buatTanah, buatTepiJalur, buatTumbuhan } from './bentang'
import { campur, jepit } from './acak'
import { Kendali } from './kendali'
import { buatLangit } from './langit'
import { batasi, diJalur, letakPos, PANJANG, tinggi } from './medan'
import { Angin } from './suara'

export type Pandu = { sudut: number; jarak: number; pos: number }
type Opsi = {
  onDekat: (dekat: boolean) => void
  onPandu: (p: Pandu) => void
  onTuas: ConstructorParameters<typeof Kendali>[1]
}
const MATA = 1.68

export class Dunia {
  readonly angin = new Angin()
  private render: T.WebGLRenderer
  private adegan = new T.Scene()
  private kamera = new T.PerspectiveCamera(62, 1, 0.1, 1000)
  private langit: ReturnType<typeof buatLangit>
  private penanda: ReturnType<typeof buatPenanda>[]
  private kendali: Kendali
  private pos = new T.Vector3()
  private laju = new T.Vector2()
  private u = 0
  private waktu = 0
  private target = 0
  private selesai = 0
  private main = false
  private dekat = false
  private jam = 0
  private lalu = 0
  private langkah = 0
  private lambat = 0
  private hitung = 0
  private rasio: number
  /** Pengali kecepatan jalan. Hanya diubah oleh uji otomatis. */
  cepat = 1
  private tenang = matchMedia('(prefers-reduced-motion: reduce)')
  private amati: ResizeObserver

  constructor(private kanvas: HTMLCanvasElement, private opsi: Opsi) {
    const kecil = matchMedia('(pointer: coarse)').matches || innerWidth < 700
    this.render = new T.WebGLRenderer({ canvas: kanvas, antialias: true, powerPreference: 'high-performance' })
    this.render.shadowMap.enabled = true
    this.render.toneMapping = T.ACESFilmicToneMapping
    this.render.toneMappingExposure = 1.12
    this.rasio = Math.min(devicePixelRatio, kecil ? 1.5 : 2)
    this.langit = buatLangit(this.adegan, kecil ? 1024 : 2048)
    this.adegan.add(buatTanah(kecil ? 150 : 210), buatCakrawala(), buatBatu(kecil ? 120 : 230), buatTumbuhan(), buatTepiJalur(), buatGua())
    this.penanda = letakPos.map((p) => {
      const j = diJalur(p.u)
      return buatPenanda(p.x, p.z, p.u === 1 ? Math.atan2(p.x, p.z) : Math.atan2(j.x - p.x, j.z - p.z))
    })
    this.penanda.forEach((p) => this.adegan.add(p.grup))
    this.kendali = new Kendali(kanvas, opsi.onTuas)
    this.pindahKe(0)
    this.amati = new ResizeObserver(() => this.ukur())
    this.amati.observe(kanvas)
    this.ukur()
    this.render.setAnimationLoop((t) => this.gambar(t))
  }

  /** selesai = jumlah pos yang sudah tuntas. main = pemain boleh bergerak. */
  atur(selesai: number, main: boolean) {
    const jumlah = this.penanda.length
    this.selesai = selesai
    this.target = selesai / jumlah
    if (this.main !== main) this.kendali.lepas()
    this.main = this.kendali.aktif = main
    this.penanda.forEach((p, i) => { p.grup.visible = i <= selesai; p.cincin.visible = i === selesai })
    if (!main) this.aturDekat(false)
  }

  /** Meletakkan pemain di jalur, menghadap arah pos berikutnya. */
  pindahKe(u: number) {
    const p = diJalur(u), tuju = letakPos[this.selesai]?.u ?? 0, arah = tuju < u ? -1 : 1
    this.pos.set(p.x, p.y, p.z)
    this.u = u
    this.laju.set(0, 0)
    const t = letakPos[this.selesai], dekat = t && Math.hypot(t.x - p.x, t.z - p.z) < 32
    this.kendali.yaw = dekat ? Math.atan2(p.x - t.x, p.z - t.z) : Math.atan2(-p.ax * arah, -p.az * arah)
    this.kendali.pitch = 0.04
  }
  /** Mulai dari pos terakhir yang tuntas, atau dari lembah. */
  mulaiDari(selesai: number) {
    this.atur(selesai, true)
    this.waktu = this.target
    this.pindahKe(selesai ? letakPos[selesai - 1].u : 0)
  }

  private aturDekat(d: boolean) { if (d !== this.dekat) this.opsi.onDekat((this.dekat = d)) }

  private ukur() {
    const l = this.kanvas.clientWidth || 1, t = this.kanvas.clientHeight || 1
    this.render.setPixelRatio(this.rasio)
    this.render.setSize(l, t, false)
    this.kamera.aspect = l / t
    this.kamera.fov = l < t ? 74 : 62
    this.kamera.updateProjectionMatrix()
  }

  private jalan(dt: number) {
    const g = this.kendali.baca(dt), cepat = (g.lari ? 9.5 : 5.2) * this.cepat, { yaw } = this.kendali
    const s = Math.sin(yaw), c = Math.cos(yaw), k = 1 - Math.exp(-dt * 9)
    this.laju.x += ((c * g.x - s * g.maju) * cepat - this.laju.x) * k
    this.laju.y += ((-s * g.x - c * g.maju) * cepat - this.laju.y) * k
    const b = batasi(this.pos.x + this.laju.x * dt, this.pos.z + this.laju.y * dt)
    // Rehal tidak bisa ditembus.
    for (let i = 0; i <= this.selesai && i < letakPos.length; i++) {
      const p = letakPos[i], dx = b.x - p.x, dz = b.z - p.z, d = Math.hypot(dx, dz)
      if (d < 1.15) { b.x = p.x + (dx / (d || 1)) * 1.15; b.z = p.z + (dz / (d || 1)) * 1.15 }
    }
    this.langkah += Math.hypot(b.x - this.pos.x, b.z - this.pos.z)
    this.pos.x = b.x
    this.pos.z = b.z
    this.u = b.u
    this.pos.y = campur(this.pos.y, tinggi(b.x, b.z), 1 - Math.exp(-dt * 14))
  }

  private pandu() {
    const t = letakPos[this.selesai]
    if (!t) return this.aturDekat(false)
    const lurus = Math.hypot(t.x - this.pos.x, t.z - this.pos.z)
    this.aturDekat(this.main && lurus < 3.1)
    const jarak = Math.abs(t.u - this.u) * PANJANG
    const arah = jarak < 10 ? t : diJalur(this.u + (Math.sign(t.u - this.u) * 8) / PANJANG)
    const sudut = Math.atan2(-(arah.x - this.pos.x), -(arah.z - this.pos.z)) - this.kendali.yaw
    this.opsi.onPandu({ sudut: Math.atan2(Math.sin(sudut), Math.cos(sudut)), jarak: Math.max(jarak, lurus), pos: this.selesai })
  }

  private gambar(ms: number) {
    const dt = Math.min((ms - this.lalu) / 1000, 0.1)
    this.sesuaikan(ms - this.lalu)
    this.lalu = ms
    this.jam += dt
    this.waktu += (this.target - this.waktu) * (1 - Math.exp(-dt * 0.7))
    if (this.main) {
      this.jalan(dt)
      const ayun = this.tenang.matches ? 0 : Math.sin(this.langkah * 2.1) * 0.035
      this.kamera.position.set(this.pos.x, this.pos.y + MATA + ayun, this.pos.z)
      this.kamera.rotation.set(this.kendali.pitch, this.kendali.yaw, 0, 'YXZ')
      if (this.hitung % 5 === 0) this.pandu()
    } else if (this.selesai === 0 && this.u === 0) {
      // Layar judul: kamera bergeser pelan di lembah, memandang gunung.
      const a = this.tenang.matches ? 0 : Math.sin(this.jam * 0.07) * 0.09
      this.kamera.position.set(Math.sin(a) * 150 + 16, 15, Math.cos(a) * 150)
      this.kamera.lookAt(0, 25, 0)
    }
    this.langit.atur(jepit(this.waktu, 0, 1), this.kamera.position)
    const cincin = this.penanda[this.selesai]?.cincin
    if (cincin) {
      const d = this.tenang.matches ? 0.5 : 0.5 + 0.5 * Math.sin(this.jam * 2.4)
      cincin.scale.setScalar(1 + d * 0.12)
      ;(cincin.material as T.MeshBasicMaterial).opacity = 0.95 - d * 0.35
    }
    this.render.render(this.adegan, this.kamera)
  }

  /** Menurunkan ketajaman, lalu mematikan bayangan, kalau perangkat kewalahan. */
  private sesuaikan(ms: number) {
    if (++this.hitung < 60 || ms > 400) return
    this.lambat = this.lambat * 0.96 + ms * 0.04
    if (this.hitung % 90 || this.lambat < 30) return
    if (this.rasio > 0.8) { this.rasio = Math.max(0.75, this.rasio * 0.8); this.ukur() } else this.langit.surya.castShadow = false
    this.lambat = 16
  }

  buang() {
    this.render.setAnimationLoop(null)
    this.amati.disconnect()
    this.kendali.buang()
    this.angin.buang()
    this.adegan.traverse((o) => {
      if (!(o instanceof T.Mesh || o instanceof T.Points)) return
      o.geometry.dispose()
      ;[o.material].flat().forEach((m: T.Material) => m.dispose())
    })
    this.render.dispose()
  }
}
