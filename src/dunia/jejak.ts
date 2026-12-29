import * as T from 'three'
import { campur, halus, jepit } from './acak'
import { batuan, hijau, tinggiDanJalur } from './medan'

/** Banyaknya jejak yang disimpan, kira-kira 100 meter terakhir. Yang paling lama memudar lebih dulu. */
export const BANYAK_JEJAK = 160
const SISI = 0.44

/**
 * Tinggi dan arah permukaan tanah yang benar-benar digambar. Tanahnya tersusun dari segitiga besar, jadi bisa sedikit berbeda dari `tinggi()`,
 * dan jejak yang memakai `tinggi()` akan melayang atau terkubur.
 */
export function mukaTanah({ attributes, index }: T.BufferGeometry, x: number, z: number) {
  const p = attributes.position, segi = index!, n = Math.round(Math.sqrt(segi.count / 6)), petak = 330 / n, i0 = Math.floor((x + 165) / petak), j0 = Math.floor((z + 165) / petak)
  // Titik-titiknya digeser sedikit saat tanahnya dibuat, jadi segitiganya bisa berada di petak sebelah.
  for (const dj of [0, -1, 1]) for (const di of [0, -1, 1]) {
    const i = i0 + di, j = j0 + dj
    if (i < 0 || j < 0 || i >= n || j >= n) continue
    for (let k = (j * n + i) * 6, akhir = k + 6; k < akhir; k += 3) {
      const a = segi.getX(k), b = segi.getX(k + 1), c = segi.getX(k + 2), ax = p.getX(a), az = p.getZ(a), bx = p.getX(b) - ax, bz = p.getZ(b) - az, cx = p.getX(c) - ax, cz = p.getZ(c) - az
      const luas = bx * cz - cx * bz, u = ((x - ax) * cz - cx * (z - az)) / luas, v = (bx * (z - az) - (x - ax) * bz) / luas
      if (u < -1e-6 || v < -1e-6 || u + v > 1 + 1e-6) continue
      const ay = p.getY(a), by = p.getY(b) - ay, cy = p.getY(c) - ay
      return { y: ay + u * by + v * cy, miring: new T.Vector3((bz * cy - by * cz) / luas, 1, (by * cx - bx * cy) / luas).normalize() }
    }
  }
  return null
}

/** Telapak unta: lebar dan bulat, terbelah di depan, dengan dua kuku. Merah dan hijau = kemiringannya, biru = dalamnya. */
function petaTelapak() {
  const N = 64, data = new Uint8Array(N * N * 4), bulat = (v: number) => Math.round(jepit(v, 0, 1) * 255)
  const bentuk = (i: number, j: number) => {
    const x = ((i + 0.5) / N) * 2 - 1, y = ((j + 0.5) / N) * 2 - 1, r = Math.hypot(x / (0.72 + 0.1 * y), (y + 0.03) / 0.76)
    // Belahannya melebar ke depan, jadi kedua jarinya terpisah di ujung.
    const lebar = 0.05 + 0.2 * jepit(y, 0, 1), belah = halus(lebar + 0.07, lebar - 0.03, Math.abs(x)) * halus(-0.12, 0.2, y), kuku = halus(0.12, 0.04, Math.hypot(Math.abs(x) - 0.33, y - 0.72))
    const dalam = halus(1, 0.62, r) * (1 - 0.92 * belah) + 0.45 * kuku
    // Pasir yang terdorong ke pinggir sedikit lebih tinggi.
    return { dalam, tinggi: 0.14 * halus(0.86, 1.02, r) * halus(1.2, 1.04, r) * (1 - belah) - dalam }
  }
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++)
    data.set([bulat(0.5 + (bentuk(i + 1, j).tinggi - bentuk(i - 1, j).tinggi) * 1.4), bulat(0.5 + (bentuk(i, j + 1).tinggi - bentuk(i, j - 1).tinggi) * 1.4), bulat(bentuk(i, j).dalam * 0.8), 255], (j * N + i) * 4)
  const t = new T.DataTexture(data, N, N)
  Object.assign(t, { magFilter: T.LinearFilter, minFilter: T.LinearMipmapLinearFilter, generateMipmaps: true, anisotropy: 4, needsUpdate: true })
  return t
}

/** Jejak kaki unta di pasir. Semuanya satu gambar, dan tidak ada yang dihitung selama untanya diam. */
export function buatJejak(tanah: T.Mesh, langit: { arah: { value: unknown }; siang: { value: unknown } }) {
  const peta = petaTelapak(), urutan = { value: 0 }
  const geo = new T.PlaneGeometry(SISI, SISI), rupa = new T.InstancedBufferAttribute(new Float32Array(BANYAK_JEJAK * 2), 2)
  geo.setAttribute('rupa', rupa)
  const mesh = new T.InstancedMesh(geo, new T.ShaderMaterial({
    uniforms: { arah: langit.arah, siang: langit.siang, peta: { value: peta }, urutan },
    transparent: true, premultipliedAlpha: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3,
    vertexShader: `attribute vec2 rupa; uniform float urutan; uniform vec3 arah; varying vec2 vUv, vSinar; varying float vKuat;
      void main(){
        vUv = uv;
        vSinar = vec2(dot(arah, instanceMatrix[0].xyz), dot(arah, instanceMatrix[1].xyz));
        vec4 v = viewMatrix * instanceMatrix * vec4(position, 1.0);
        vKuat = rupa.y * (1.0 - smoothstep(${(BANYAK_JEJAK * 0.5).toFixed(1)}, ${BANYAK_JEJAK.toFixed(1)}, urutan - rupa.x)) * (1.0 - smoothstep(28.0, 60.0, -v.z));
        gl_Position = projectionMatrix * v;
      }`,
    // Hanya menggelapkan dan menerangkan tanah di bawahnya, jadi cocok untuk siang, malam, dan di dalam bayangan.
    fragmentShader: `uniform sampler2D peta; uniform float siang; varying vec2 vUv, vSinar; varying float vKuat;
      void main(){
        vec3 t = texture2D(peta, vUv).xyz;
        float cahaya = -dot(t.xy * 2.0 - 1.0, vSinar) * siang, gelap = t.z * 0.42 + max(-cahaya, 0.0) * 0.5, terang = max(cahaya, 0.0) * 0.4;
        gl_FragColor = vec4(vec3(1.0, 0.9, 0.72) * terang, gelap + terang) * vKuat;
      }`,
  }), BANYAK_JEJAK)
  mesh.count = 0
  mesh.frustumCulled = false
  // Sebelum debu dan tulisan nama beliau ﷺ, supaya tidak pernah menimpanya.
  mesh.renderOrder = -0.6
  const terakhir: { x: number; z: number }[] = [], m = new T.Matrix4(), depan = new T.Vector3(), kanan = new T.Vector3()
  return {
    mesh,
    /** Satu telapak menapak. arah = ke mana untanya menghadap, kaki = nomor kakinya. */
    pijak(x: number, z: number, arah: number, kaki: number) {
      const l = terakhir[kaki]
      // Unta yang berputar di tempat tidak menumpuk jejak di titik yang sama.
      if (l && Math.hypot(l.x - x, l.z - z) < 0.3) return
      const muka = mukaTanah(tanah.geometry, x, z)
      if (!muka) return
      terakhir[kaki] = { x, z }
      // Di batu jejaknya hampir tidak membekas, dan di rumput lebih samar.
      const { d, lebar } = tinggiDanJalur(x, z), jalan = halus(lebar + 0.9, lebar * 0.55, d), kuat = (1 - batuan(x, z) * campur(0.92, 0.4, jalan)) * (1 - 0.5 * hijau(x, z))
      const i = urutan.value % BANYAK_JEJAK
      depan.set(Math.sin(arah), 0, Math.cos(arah)).addScaledVector(muka.miring, -(Math.sin(arah) * muka.miring.x + Math.cos(arah) * muka.miring.z)).normalize()
      mesh.setMatrixAt(i, m.makeBasis(kanan.crossVectors(depan, muka.miring), depan, muka.miring).setPosition(x, muka.y + 0.012, z))
      mesh.instanceMatrix.needsUpdate = true
      rupa.setXY(i, ++urutan.value, kuat)
      rupa.needsUpdate = true
      mesh.count = Math.min(BANYAK_JEJAK, urutan.value)
    },
    hapus() { urutan.value = mesh.count = terakhir.length = 0 },
    buang() { peta.dispose() },
  }
}
export type Jejak = ReturnType<typeof buatJejak>
