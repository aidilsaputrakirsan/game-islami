import * as T from 'three'
import { campur, derau, halus } from './acak'
import { benda, kain, tenda } from './benda'
import { matAus, matKayu, matPejal, tumpulkan } from './bentang'
import type { setempat } from './kampung'

type Tempat = ReturnType<typeof setempat>
const mat = (warna: string, lain: T.MeshStandardMaterialParameters = {}) => new T.MeshStandardMaterial({ color: warna, roughness: 0.95, ...lain })
/** Tenda pemain: lebar, panjang, tinggi, dan letak bagian depannya. */
const TENDA = { p: 2.9, l: 2.6, t: 2.1, z: -1.25 }, DEPAN = TENDA.z + TENDA.l / 2 + 0.06

/** Kantung air dari kulit yang digantung. Lehernya bisa dibuka dan diikat. */
function kantungGantung() {
  const Y = [0, 0.01, 0.13, 0.3, 0.48, 0.6, 0.69, 0.75, 0.83, 0.91], garis = (r: number[]) => new T.SplineCurve(Y.map((y, i) => new T.Vector2(r[i], y))).getPoints(26)
  const erat = garis([0.02, 0.2, 0.32, 0.335, 0.25, 0.14, 0.066, 0.06, 0.088, 0.115]), longgar = garis([0.02, 0.2, 0.32, 0.335, 0.28, 0.225, 0.195, 0.19, 0.205, 0.225]), S = 28
  const badan = new T.LatheGeometry(longgar, S), p = badan.attributes.position, baris = longgar.length
  const kulit = mat('#8f5b38', { roughness: 0.78, side: T.DoubleSide }), tali = mat('#ecd8a8'), g = new T.Group(), air = new T.Mesh(new T.CircleGeometry(1, 22).rotateX(-Math.PI / 2), mat('#5fa9bb', { roughness: 0.3 }))
  const ikat = [0, 1].map((i) => { const o = new T.Mesh(new T.TorusGeometry(1, 0.13, 7, 24).rotateX(Math.PI / 2), tali); o.position.y = 0.735 + i * 0.04; return o })
  const ekor = new T.Mesh(new T.CylinderGeometry(0.016, 0.016, 1, 6).translate(0, 0.5, 0), tali), ujung = new T.Mesh(new T.SphereGeometry(0.07, 14, 10), mat('#e8a640', { emissive: '#e8a640', emissiveIntensity: 0.25 }))
  g.add(new T.Mesh(badan, kulit), air, ...ikat, ekor, ujung)
  g.traverse((o) => { if (o instanceof T.Mesh) o.castShadow = o.receiveShadow = true })
  const dari = new T.Vector3(0.3, 0.6, 0.16), ke = new T.Vector3(0.95, 0.56, 0.3), lepas = new T.Vector3(0.3, 0.3, 0.2), atas = new T.Vector3(0, 1, 0), v = new T.Vector3()
  return {
    grup: g, dari, ke,
    /** k = 0 terbuka, 1 terikat. juntai = 1 kalau talinya sudah dilepas dari tangan. */
    ikat(k: number, juntai = 0) {
      for (let s = 0; s <= S; s++) for (let b = 0; b < baris; b++) {
        const a = (s / S) * Math.PI * 2, y = campur(longgar[b].y, erat[b].y, k), leher = Math.exp(-(((y - 0.74) / 0.15) ** 2)), r = Math.max(0, campur(longgar[b].x, erat[b].x, k)) * (1 + (0.05 + 0.13 * k) * leher * Math.sin(a * 8) + 0.03 * Math.sin(a * 2 + y * 4))
        p.setXYZ(s * baris + b, Math.sin(a) * r, y, Math.cos(a) * r * campur(0.8, 1, halus(0.5, 0.75, y)))
      }
      p.needsUpdate = true
      badan.computeVertexNormals()
      const jari = campur(0.2, 0.068, k)
      ikat.forEach((o) => o.scale.set(jari, campur(0.12, 0.16, k), jari))
      air.position.y = 0.62
      air.scale.set(campur(0.2, 0.12, k), 1, campur(0.19, 0.11, k))
      air.visible = k < 0.9
      ujung.position.lerpVectors(dari, ke, k).lerp(lepas, halus(0, 1, juntai))
      ekor.position.set(jari * 0.9, 0.75, 0.06)
      v.subVectors(ujung.position, ekor.position)
      ekor.scale.y = v.length()
      ekor.quaternion.setFromUnitVectors(atas, v.normalize())
    },
    ujung,
  }
}
/** Kain pintu yang digeser dari kiri ke kanan. Terbuka, ia berkumpul di sisi kiri. */
function kainPintu(p: number, t: number, bahan: T.Material) {
  const N = 40, B = 3, geo = new T.PlaneGeometry(p, t, N, B), letak = geo.attributes.position, o = new T.Mesh(geo, bahan)
  o.castShadow = o.receiveShadow = true
  return {
    o,
    /** Letak pinggir kain yang ditarik, dari tengah pintunya. */
    pinggir: (k: number) => -p / 2 + campur(0.44, p, k),
    tutup(k: number) {
      const lebar = campur(0.44, p, k), lipat = campur(0.12, 0.035, k)
      for (let b = 0; b <= B; b++) for (let i = 0; i <= N; i++) { const u = i / N, y = t * (1 - b / B); letak.setXYZ(b * (N + 1) + i, -p / 2 + u * lebar + 0.012 * Math.sin(u * 40 + b), y, Math.sin(u * Math.PI * 14) * lipat * campur(1, 0.7, b / B) + 0.03 * Math.sin(u * 5)) }
      letak.needsUpdate = true
      geo.computeVertexNormals()
    },
  }
}
/** Ranting kering dengan dua cabang pendek. */
function ranting() {
  const g = new T.Group(), kayu = matKayu('#8b6544'), dahan = (titik: [number, number, number][], r: number) => g.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(titik.map((q) => new T.Vector3(...q))), 10, r, 7), kayu))
  dahan([[-0.58, 0.03, 0], [-0.2, 0.045, 0.03], [0.2, 0.03, -0.02], [0.58, 0.05, 0.01]], 0.027)
  dahan([[0.18, 0.035, -0.02], [0.3, 0.07, -0.13], [0.36, 0.08, -0.22]], 0.016)
  dahan([[-0.24, 0.045, 0.03], [-0.34, 0.08, 0.13], [-0.36, 0.1, 0.2]], 0.015)
  g.traverse((o) => { if (o instanceof T.Mesh) o.castShadow = true })
  return g
}

/** Tenda milik pemain, tempat ia beristirahat di malam hari. Tidak ada orang di sini, dan tempatnya bukan Aqabah. */
export function tempatTenda(tempat: Tempat, grup: T.Group, diam: T.Group) {
  const { titik, putar } = tempat, alas = Math.max(...[-1.2, 0, 1.2].flatMap((x) => [-1.5, 0, 1.4].map((z) => titik(x, z).y))) + 0.05
  const pasang = <O extends T.Object3D>(o: O, x: number, z: number, y = 0, arah = 0, ke: T.Object3D = diam) => { o.position.copy(titik(x, z)).setY(alas + y); o.rotation.y = putar + arah; ke.add(o); return o }
  const WARNA = '#33617c', GARIS = '#f0e2c0'
  pasang(tenda(TENDA.p, TENDA.l, TENDA.t, WARNA, GARIS), 0, TENDA.z)
  pasang(benda.tikar(2.5, 2.1, '#8d4a35', '#e8d2a0'), 0, TENDA.z)
  const guling = benda.selimut()
  guling.scale.setScalar(0.85)
  pasang(guling, 0.35, TENDA.z - 0.55, 0.03, 0.12)
  const pintu = kainPintu(TENDA.p * 0.985, TENDA.t * 0.69, kain(WARNA, GARIS, 4))
  pasang(pintu.o, 0, DEPAN, 0.01, 0, grup)

  // Kantungnya tergantung di tiga tongkat yang diikat di puncaknya.
  const X = 2, Z = 0.35, PUNCAK = 1.75, kayu = matKayu('#7a5436'), batang = (a: T.Vector3, b: T.Vector3, r: number, m: T.Material) => { const o = new T.Mesh(new T.CylinderGeometry(r * 0.8, r, a.distanceTo(b), 7), m); o.position.copy(a).lerp(b, 0.5); o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), b.clone().sub(a).normalize()); diam.add(o) }
  for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.52, kaki = titik(X + Math.sin(a) * 0.72, Z + Math.cos(a) * 0.72), puncak = titik(X - Math.sin(a) * 0.09, Z - Math.cos(a) * 0.09).setY(alas + PUNCAK + 0.12); kaki.y -= 0.08; batang(kaki, puncak, 0.036, kayu) }
  const kantung = kantungGantung(), bawah = 0.42, tali = mat('#dcc393')
  pasang(kantung.grup, X, Z, bawah, 0, grup)
  for (const s of [-1, 1]) batang(titik(X + s * 0.23, Z).setY(alas + bawah + 0.5), titik(X, Z).setY(alas + PUNCAK), 0.013, tali)
  const dariKantung = (v: T.Vector3) => titik(X + v.x, Z + v.z).setY(alas + bawah + v.y)

  // Bejana berisi susu di atas tikar kecil.
  const BX = -1.05, BZ = 1.25, bejana = benda.susu(), S = 0.78
  bejana.scale.setScalar(S)
  pasang(benda.tikar(1.5, 1.05, '#7a4a34', '#e8d2a0'), BX, BZ)
  pasang(bejana, BX, BZ, 0.03, 0, grup)
  const dahan = ranting(), atasBejana = titik(BX, BZ).setY(alas + 0.03 + 0.335 * S), rumahDahan = titik(BX - 1.08, BZ - 0.02).setY(alas + 0.02)
  grup.add(dahan)

  // Pelita tanah liat di atas batu pipih. Apinya kecil, dan cahayanya hanya pendar di sekelilingnya.
  const LX = 0.55, LZ = 1.2, batu = 0.27, liat = matPejal('#b8693f')
  pasangGeo(tumpulkan(new T.CylinderGeometry(0.34, 0.43, batu, 22, 3), 0.95), matAus('#bda385'), LX, LZ, batu / 2 - 0.02)
  function pasangGeo(geo: T.BufferGeometry, m: T.Material, x: number, z: number, y: number) { pasang(new T.Mesh(geo, m), x, z, y) }
  pasangGeo(new T.LatheGeometry([[0.001, 0], [0.09, 0], [0.155, 0.05], [0.15, 0.1], [0.07, 0.115], [0.05, 0.1]].map(([x, y]) => new T.Vector2(x, y)), 22), liat, LX, LZ, batu - 0.03)
  pasangGeo(new T.CapsuleGeometry(0.045, 0.12, 4, 10).rotateX(Math.PI / 2).rotateX(-0.25).translate(0, 0.07, 0.17), liat, LX, LZ, batu - 0.03)
  const sumbu = titik(LX, LZ + 0.25).setY(alas + batu + 0.09), api = new T.Mesh(new T.LatheGeometry([[0.001, 0], [0.026, 0.018], [0.034, 0.045], [0.026, 0.085], [0.011, 0.125], [0.001, 0.155]].map(([x, y]) => new T.Vector2(x, y)), 14), new T.MeshBasicMaterial({ color: '#ff9a3d', toneMapped: false }))
  api.position.copy(sumbu)
  const k = document.createElement('canvas'), c = k.getContext('2d')!
  k.width = k.height = 64
  const g = c.createRadialGradient(32, 32, 0, 32, 32, 32)
  for (const [t, a] of [[0, 1], [0.25, 0.5], [0.6, 0.14], [1, 0]]) g.addColorStop(t, `rgba(255,255,255,${a})`)
  c.fillStyle = g
  c.fillRect(0, 0, 64, 64)
  const cahaya = new T.CanvasTexture(k), pendar = new T.Sprite(new T.SpriteMaterial({ map: cahaya, color: '#ffb257', transparent: true, depthWrite: false, blending: T.AdditiveBlending })), tanah = new T.PlaneGeometry(1, 1, 14, 14), pt = tanah.attributes.position, lantai = new T.Mesh(tanah, new T.MeshBasicMaterial({ map: cahaya, color: '#ff9b45', transparent: true, depthWrite: false, blending: T.AdditiveBlending }))
  // Sedikit di depan batunya, supaya batunya tidak memotong pendarnya.
  pendar.position.copy(titik(LX, LZ + 0.62)).setY(sumbu.y + 0.02)
  // Cahaya di tanah mengikuti tinggi rendahnya pasir, supaya tidak terpotong gundukan.
  for (let i = 0; i < pt.count; i++) { const v = titik(LX + pt.getX(i) * 5.4, LZ - pt.getY(i) * 5.4, 0.035); pt.setXYZ(i, v.x, v.y, v.z) }
  tanah.computeBoundingSphere()
  lantai.renderOrder = 1
  grup.add(api, pendar, lantai)
  let nyala = 1

  return {
    tempat, alas, dahan, atasBejana, rumahDahan, sumbu, api,
    kantung: { dari: dariKantung(kantung.dari), ke: dariKantung(kantung.ke), ikat: kantung.ikat, ujung: kantung.ujung },
    pintu: { dari: titik(pintu.pinggir(0), DEPAN + 0.1).setY(alas + 0.85), ke: titik(pintu.pinggir(1), DEPAN + 0.1).setY(alas + 0.85), tutup: pintu.tutup },
    /** k = 1 menyala, 0 padam. */
    nyalakan(k: number) { nyala = k },
    /** beres = semuanya sudah dibereskan: kantungnya terikat, bejananya tertutup ranting, pintunya tertutup, dan pelitanya padam. */
    setel(beres: boolean) {
      const n = +beres
      kantung.ikat(n, n)
      pintu.tutup(n)
      nyala = 1 - n
      grup.add(dahan)
      dahan.position.copy(beres ? atasBejana : rumahDahan)
      dahan.rotation.set(0, putar + (beres ? 0.35 : 1.25), 0)
    },
    gerak(jam: number) {
      const kedip = 1 + 0.1 * derau(jam * 5, 3) + 0.05 * Math.sin(jam * 13)
      api.visible = pendar.visible = lantai.visible = nyala > 0.02
      api.scale.set(nyala, nyala * kedip, nyala)
      pendar.scale.setScalar(1.25 * nyala * kedip)
      pendar.material.opacity = 0.75 * nyala
      lantai.material.opacity = 0.42 * nyala * kedip
    },
  }
}
