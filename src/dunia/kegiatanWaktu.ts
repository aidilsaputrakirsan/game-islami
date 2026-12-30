import * as T from 'three'
import { sedangBicara } from '../narator'
import { campur, halus, jepit } from './acak'
import { JAM } from './jamMatahari'
import type { Ctx, Kegiatan } from './kegiatan'
import { AWAL, bayangan, RAD, terangLangit, WAKTU } from './waktuShalat'

/** Kecepatan matahari yang paling cepat, dalam derajat per detik, supaya langit dan bayangannya sempat dilihat. */
const LAJU = 46

/** Pemain menggeser matahari dari sebelum fajar sampai malam, dan berhenti di lima waktu shalat. */
export function waktu({ tegak, makkah: ada, lapor }: Ctx): Kegiatan {
  const { tempat: { titik, putar }, pusat } = ada!.jam!, grup = new T.Group(), R = JAM.busur
  const kanan = titik(1, 0).sub(titik(0, 0)).setY(0).normalize(), depan = titik(0, 1).sub(titik(0, 0)).setY(0).normalize()
  /** Letak di garis lintasannya. */
  const di = (sudut: number, v = new T.Vector3()) => v.copy(pusat).addScaledVector(kanan, -Math.cos(sudut * RAD) * R).setY(pusat.y + Math.sin(sudut * RAD) * R)
  let kini = AWAL, mau = AWAL, ke = 0, diam = 0, usai = false, pegang = false
  const batas = () => WAKTU[Math.min(ke, WAKTU.length - 1)].sudut
  const lapori = () => lapor.maju({ isi: ke, total: WAKTU.length, rincian: WAKTU.map(({ nama }, i) => ({ nama, isi: i < ke ? 1 : 0, butuh: 1 })) })

  const garis = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(Array.from({ length: 40 }, (_, i) => di(campur(AWAL - 2, 203, i / 39)))), 90, 0.014, 6), new T.MeshBasicMaterial({ color: '#ffe2ad', transparent: true, opacity: 0.55, depthWrite: false }))
  const manik = WAKTU.map(({ sudut }) => { const o = new T.Mesh(new T.SphereGeometry(0.068, 16, 12), new T.MeshStandardMaterial({ color: '#b7a58e', emissive: '#ffb547', emissiveIntensity: 0, roughness: 0.7 })); o.position.copy(di(sudut)); return o })
  // Pendar di sekeliling matahari, dan matahari yang akan diseret.
  const k = document.createElement('canvas'), c = k.getContext('2d')!
  k.width = k.height = 64
  const g = c.createRadialGradient(32, 32, 0, 32, 32, 32)
  for (const [t, a] of [[0, 1], [0.3, 0.55], [0.62, 0.16], [1, 0]]) g.addColorStop(t, `rgba(255,255,255,${a})`)
  c.fillStyle = g
  c.fillRect(0, 0, 64, 64)
  const pendar = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(k), transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false })), surya = new T.Mesh(new T.SphereGeometry(0.17, 24, 16), new T.MeshBasicMaterial({ transparent: true, fog: false, toneMapped: false }))
  // Bayangan tongkatnya sendiri: sebuah pita yang panjangnya dihitung dari letak mataharinya.
  const teduh = new T.Mesh(new T.PlaneGeometry(1, 0.085).rotateX(-Math.PI / 2).translate(0.5, 0, 0), new T.MeshBasicMaterial({ color: '#33231c', transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }))
  teduh.name = 'bayangan'
  teduh.position.copy(pusat).y += 0.012
  grup.add(garis, ...manik, surya, pendar, teduh)
  const siang = new T.Color('#fff0b8'), rendah = new T.Color('#ff9a48'), bawah = new T.Color('#c9566a'), arah = new T.Vector3()
  const perlihatkan = () => {
    const tinggi = Math.sin(kini * RAD), naik = halus(-0.32, 0.02, tinggi)
    di(kini, surya.position)
    surya.material.color.copy(rendah).lerp(siang, halus(0.05, 0.6, tinggi)).lerp(bawah, 1 - naik)
    // Di bawah ufuk mataharinya tinggal samar, tetapi masih terlihat supaya bisa digeser.
    // Setelah waktu Isya cahaya merahnya sudah hilang.
    const malam = halus(187, 198, kini)
    surya.material.opacity = campur(0.62, 1, naik) * (1 - malam * 0.72)
    pendar.position.copy(surya.position)
    pendar.material.color.copy(surya.material.color)
    pendar.material.opacity = campur(0.35, 0.8, naik) * (1 - malam)
    const panjang = bayangan(kini) * JAM.tongkat, muat = JAM.jari - 0.03, p = Math.min(Math.abs(panjang), muat)
    teduh.visible = p > 0.02
    teduh.rotation.y = putar + (panjang < 0 ? Math.PI : 0)
    teduh.userData.kiri = panjang < 0
    teduh.scale.x = p
    teduh.material.opacity = 0.62 * halus(0, 0.12, tinggi)
    // Cahayanya datang sedikit dari depan, supaya sisi yang dilihat pemain tidak gelap.
    lapor.mentari(terangLangit(kini), arah.set(0, tinggi, 0).addScaledVector(kanan, -Math.cos(kini * RAD)).addScaledVector(depan, 0.4).normalize())
  }
  const tambah = (n: number) => { if (diam <= 0 && !usai) mau = jepit(mau + n, kini, batas()) }
  const bidang = new T.Plane().setFromNormalAndCoplanarPoint(depan, pusat), v = new T.Vector3()
  lapori()
  perlihatkan()
  const tunggu = titik(-5.4, 5)
  return {
    grup,
    // Setelah kegiatannya selesai, kelima tandanya tetap menyala selama kisahnya diceritakan.
    menetap: true,
    parkir: { x: tunggu.x, z: tunggu.z, arah: putar + 2 },
    // Kameranya rendah, supaya mataharinya terlihat di langit dan bukan di atas pasir. Bayangannya tetap terlihat, karena jatuhnya ke kiri dan ke kanan.
    bingkai: () => ({ pusat: pusat.clone().setY(pusat.y + (tegak ? 1 : 0.95)), dari: depan.clone().setY(0.15), lebar: 5.1, tinggi: tegak ? 5.6 : 5.1 }),
    bantu: 'b4-82-waktu-bantu',
    perbarui(dt, jam) {
      if (diam > 0) {
        // Berhenti di tiap waktu shalat sampai kalimatnya selesai.
        diam += dt
        if ((diam > 2.6 && !sedangBicara()) || diam > 12) { diam = 0; if (ke === WAKTU.length && !usai) { usai = true; lapor.bunyi('selesai'); lapor.selesai() } }
      } else if (!usai) {
        kini = Math.min(mau, kini + Math.min(LAJU * dt, Math.max(0.25, (mau - kini) * 5 * dt)))
        if (kini >= batas() - 0.3) {
          kini = mau = batas()
          manik[ke].material.emissiveIntensity = 1.5
          manik[ke].material.color.set('#ffd27a')
          lapor.bunyi('taruh')
          lapor.ucap(WAKTU[ke].id)
          ke++
          diam = 0.001
          lapori()
        }
      }
      manik.forEach((o, i) => o.scale.setScalar(i === ke && !usai ? 1.15 + Math.sin(jam * 4) * 0.22 : i < ke ? 1.25 : 1))
      pendar.scale.setScalar((0.95 + Math.sin(jam * 2.2) * 0.05) * (pegang ? 1.25 : 1))
      perlihatkan()
    },
    tekan(s) { pegang = s.distanceSqToPoint(surya.position) < 0.8 ** 2; if (pegang) lapor.bunyi('angkat') },
    geser(s) {
      if (!pegang || diam > 0 || !s.intersectPlane(bidang, v)) return
      v.sub(pusat)
      const a = Math.atan2(v.y, -v.dot(kanan)) / RAD
      // Di bawah ufuk, sisi kiri berarti sebelum fajar dan sisi kanan sesudah magrib. Jadi jari yang melompat jauh ke kanan tetap memajukan mataharinya.
      mau = jepit(a < -90 ? a + 360 : a, kini, batas())
    },
    lepas(ketuk) { pegang = false; if (ketuk) tambah(16) },
    langkah: () => tambah(200),
    isyarat: () => (diam > 0 || usai ? null : { dari: surya.position.clone(), ke: di(Math.min(batas(), kini + 38)) }),
  }
}
