import * as T from 'three'
import { campur } from './acak'
import { benda, tenda } from './benda'
import { buatKambing, buatUnta } from './hewan'
import { diSamping, lapang, tinggi } from './medan'

export type Kemah = ReturnType<typeof buatKemah>
/**
 * Perkemahan kecil di lembah. Sumbu setempat: x = searah jalur menurun, z = menuju jalur.
 * Perubahan dari lima kebaikan menetap setelah kegiatannya selesai.
 */
export function buatKemah() {
  const KEMAH = lapang.find((l) => l.nama === 'kemah')!, grup = new T.Group(), dekat = diSamping(KEMAH.u, 0)
  grup.position.set(KEMAH.x, 0, KEMAH.z)
  grup.rotation.y = Math.atan2(dekat.x - KEMAH.x, dekat.z - KEMAH.z)
  grup.updateMatrixWorld()
  /** Dari titik setempat ke titik dunia, menempel di tanah. */
  const titik = (x: number, z: number, y = 0) => {
    const v = grup.localToWorld(new T.Vector3(x, 0, z))
    return v.setY(tinggi(v.x, v.z) + y)
  }
  const taruh = <O extends T.Object3D>(o: O, x: number, z: number, putar = 0, y = 0) => {
    const v = titik(x, z)
    o.position.set(x, v.y + y, z)
    o.rotation.y = putar
    grup.add(o)
    return o
  }
  const rumah = taruh(tenda(4.2, 3, 2.5, '#5a3b2c', '#e3c08a'), -4, -2.6, 0.32)
  const pelita = new T.Mesh(new T.IcosahedronGeometry(0.16, 1), new T.MeshStandardMaterial({ color: '#ffd99a', emissive: '#ffb04d', emissiveIntensity: 0 }))
  pelita.position.set(0, 1.55, 0.3)
  rumah.add(pelita)
  const tikar = taruh(benda.tikar(2.5, 1.7), 0.2, -1.5, 0, 0.05)
  const mangkuk = taruh(benda.mangkuk(), -3.4, 2, 0, 0.02)
  const isiMangkuk = benda.roti()
  isiMangkuk.scale.setScalar(0.72)
  isiMangkuk.position.y = 0.1
  mangkuk.add(isiMangkuk)
  const roboh = taruh(tenda(2.7, 2.2, 1.9, '#8e3b30', '#f0d9a4'), 3.7, 1.9, -0.35)
  const unta = buatUnta({ skala: 0.92, warna: '#b58a5a', pelana: false })
  taruh(unta.grup, 4, -2.7, -1.15)
  const buntalan = [['#7d5a86', 0, 0.42], ['#4f7a68', 0.02, -0.5], ['#a8693a', 0, -0.04]].map(([w, x, z], i) => {
    const b = benda.buntalan(w as string)
    b.userData.rumah = unta.grup.localToWorld(new T.Vector3(x as number, i === 2 ? 2.72 : 2.18, z as number))
    return b
  })
  const kawanan = ([['#e9dfcd', -9.4, -5.2, 0.4], ['#7a5a44', -11.2, -3.6, 2.2], ['#d6c6a8', 7.6, -7.4, -1.2], ['#e9dfcd', 5.8, -6.2, 2.9]] as const).map(([w, x, z, a], i) => {
    const k = buatKambing(w, i * 3 + 20)
    taruh(k.grup, x, z, a)
    return k
  })

  let tegak = 0, tuju = 0
  return {
    grup, titik, unta, buntalan, mangkuk, roboh, tikar,
    /** Tinggi tenda yang roboh: 0 rebah, 1 berdiri. */
    dirikan(n: number) { tuju = n },
    nyalakan(ya: boolean) { (pelita.material as T.MeshStandardMaterial).emissiveIntensity = ya ? 2.4 : 0 },
    isi(n: number) { isiMangkuk.visible = n > 0; isiMangkuk.children.forEach((c, i) => { c.visible = i < n }) },
    /** Keadaan sebelum atau sesudah lima kebaikan dikerjakan. */
    setel(beres: boolean) {
      this.dirikan(beres ? 1 : 0)
      this.nyalakan(beres)
      this.isi(beres ? 3 : 0)
      unta.lelah = beres ? 0 : 1
    },
    gerak(dt: number, jam: number) {
      tegak = campur(tegak, tuju, 1 - Math.exp(-dt * 6))
      roboh.scale.set(1, campur(0.34, 1, tegak), 1)
      roboh.rotation.z = (1 - tegak) * 0.24
      roboh.rotation.x = (1 - tegak) * -0.2
      unta.gerak(dt, 0, jam)
      kawanan.forEach((k) => k.gerak(jam))
    },
  }
}
