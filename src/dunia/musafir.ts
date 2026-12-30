import * as T from 'three'
import { benda, tenda } from './benda'
import { buatUnta } from './hewan'
import { setempat } from './kampung'
import { diSamping, letakSinggah } from './medan'
import type { NamaBusana } from './orang'
import type { Lihat } from './tengara'

export type Rehat = ReturnType<typeof buatRehat>
/** Ukuran kantung di tanah, dan setelah tergantung di unta pemain. */
export const BESAR_KANTUNG = { tanah: 0.95, unta: 0.86 }
const MERAH = '#c8261c', BIRU = '#1d5fb4'
/**
 * Ciri ketiga kantung, berurutan seperti yang disebutkan musafir: putih bertali merah, putih bertali biru, lalu bergaris bertali merah.
 * Garisnya sengaja bukan merah atau biru, supaya tidak tertukar dengan warna talinya. Pemiliknya = nomor musafirnya.
 */
const CIRI: [tali: string, garis?: string][] = [[MERAH], [BIRU], [MERAH, '#6d5236']]
/** Tempat ketiga musafir. Yang pertama berdiri dan berbicara mewakili temannya. Mereka warga biasa tanpa nama, bukan jamaah haji, dan bukan orang di dalam kisah. */
const ORANG: { x: number; z: number; busana: NamaBusana; duduk?: true }[] = [{ x: 0, z: -0.75, busana: 'ridaHijau' }, { x: -1.75, z: -0.45, busana: 'gamisCokelat', duduk: true }, { x: 1.75, z: -0.45, busana: 'gamisPutih', duduk: true }]

/**
 * Tempat musafir beristirahat di pinggir jalan, dan tiga kantung mereka yang terjatuh di jalan sebelumnya.
 * Bidangnya sama seperti tempat lain: x sejajar jalan, z menuju tengah jalan, yaitu ke arah kamera.
 */
export function buatRehat(grup: T.Group, diam: T.Group) {
  const bidang = (u: number, sisi: number) => { const s = setempat({ u, ...diSamping(u, sisi) }); return { ...s, dekat: { x: Math.sin(s.putar), z: Math.cos(s.putar) } } }
  const [ambil, antar] = letakSinggah, muat = bidang(ambil.u, -2), turun = bidang(antar.u, -10.8)
  const taruh = (o: T.Object3D, x: number, z: number, putar = 0, naik = 0) => { o.position.copy(turun.titik(x, z, naik)); o.rotation.y = turun.putar + putar; diam.add(o); return o }
  taruh(tenda(4.4, 3, 2.5, '#6b4a36', '#dcc08c'), -1.1, -4.3, 0.1)
  taruh(benda.tikar(4.7, 1.35, '#7a5b45', '#e2cd9e'), 0, -0.45, 0, 0.04)
  taruh(benda.kendi(), 0.95, -1.35, 0.6).scale.setScalar(0.9)
  taruh(benda.buntalan('#7c6a4e'), -2.6, -1.7, 0.4)
  taruh(benda.buntalan('#5f6d56'), -3.1, -1.15, 1.6).scale.setScalar(0.8)

  // Unta mereka berdiri dan terlihat dari samping, supaya telapak kakinya terlihat. Tanpa pelana, karena sedang beristirahat.
  const unta = buatUnta({ skala: 0.88, warna: '#bb8f5e', pelana: false }), di = turun.titik(3.5, -4)
  unta.grup.position.copy(di)
  unta.grup.rotation.y = turun.putar - Math.PI / 2 - 0.12
  grup.add(unta.grup)

  const kantung = CIRI.map(([tali, garis], i) => {
    const o = benda.kantungKain(tali, garis), x = [1.15, -1.15, 0][i]
    o.name = `kantung-${i}`
    o.rotation.order = 'YXZ'
    Object.assign(o.userData, {
      pemilik: i,
      jalan: muat.titik([-1.25, 1.2, 0.02][i], [0.55, 0.45, 1][i], 0.2), arahJalan: muat.putar + [0.35, -0.3, 0.1][i], rebah: [0.95, -0.95, 0.85][i],
      tikar: turun.titik(x, 2.2, 0.02), pulang: turun.titik(ORANG[i].x, ORANG[i].z + 0.95, 0.03), arah: turun.putar + x * 0.12,
    })
    grup.add(o)
    return o
  })
  let beres = false
  /** Dari depan samping, setinggi badannya, jadi telapak kakinya ikut terlihat. Untanya hampir 15 meter dari tengah jalan, jadi jangkauannya lebih jauh. */
  const lihatUnta: Lihat = { tempat: { x: di.x, z: di.z }, jangkau: 18, ada: () => beres, bingkai: { pusat: di.clone().setY(di.y + 0.95), dari: new T.Vector3(turun.dekat.x - turun.dekat.z * 0.1, 0.12, turun.dekat.z + turun.dekat.x * 0.1), lebar: 4.5, tinggi: 5 } }
  return {
    muat, turun, kantung, unta, lihatUnta,
    /** senang = sisa detik melambai setelah kantungnya kembali. */
    musafir: ORANG.map(({ x, z, busana, duduk }) => { const p = turun.titik(x, z), k = turun.titik(x * 0.4, 6); return { x: p.x, z: p.z, arah: Math.atan2(k.x - p.x, k.z - p.z), busana, duduk, senang: 0 } }),
    /** ya = kantungnya sudah kembali ke pemiliknya. */
    setel(ya: boolean) {
      beres = ya
      for (const o of kantung) {
        const d = o.userData
        grup.add(o)
        o.position.copy(ya ? d.pulang : d.jalan)
        o.rotation.set(0, ya ? d.arah : d.arahJalan, ya ? 0 : d.rebah)
        o.scale.setScalar(BESAR_KANTUNG.tanah)
      }
    },
    /** Letak untanya dan arah hadapnya, supaya tulisan nama tidak pernah tampak di atasnya. */
    letakUnta: { x: di.x, z: di.z, hadap: unta.grup.rotation.y },
    gerak(dt: number, jam: number) { if (unta.grup.visible) unta.gerak(dt, 0, jam) },
  }
}
