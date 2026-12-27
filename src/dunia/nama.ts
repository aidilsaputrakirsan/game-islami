import * as T from 'three'

/** Lebar dan tinggi tulisan di dunia, dalam meter. */
export const LEBAR = 2.6
export const TINGGI = 1.3
/** Tanpa harakat, karena di huruf Amiri harakatnya melayang tinggi dan terbaca seperti kata lain. */
const TULISAN = 'محمد ﷺ'
/**
 * Kaligrafi emas nama Rasulullah ﷺ di atas kitab. Ini judul kisahnya, bukan penanda tempat beliau berada.
 * Karena itu tulisannya diam di kitab, tidak ikut unta pemain, dan tidak memancarkan cahaya.
 */
export function buatNama() {
  const k = document.createElement('canvas'), c = k.getContext('2d')!
  k.width = 1024
  k.height = 512
  const peta = new T.CanvasTexture(k)
  peta.colorSpace = T.SRGBColorSpace
  peta.anisotropy = 8
  const lukis = () => {
    c.font = '400 300px Amiri, serif'
    c.direction = 'rtl'
    c.textAlign = 'center'
    c.textBaseline = 'alphabetic'
    // Diperbesar sampai memenuhi kanvas, lalu diletakkan tepat di tengahnya.
    let u = c.measureText(TULISAN)
    c.font = `400 ${Math.floor(300 * Math.min(960 / (u.actualBoundingBoxLeft + u.actualBoundingBoxRight), 460 / (u.actualBoundingBoxAscent + u.actualBoundingBoxDescent)))}px Amiri, serif`
    u = c.measureText(TULISAN)
    const x = 512 + (u.actualBoundingBoxLeft - u.actualBoundingBoxRight) / 2, y = 256 + (u.actualBoundingBoxAscent - u.actualBoundingBoxDescent) / 2
    const emas = c.createLinearGradient(0, 40, 0, 470)
    emas.addColorStop(0, '#ffe9a8')
    emas.addColorStop(0.5, '#e9b44c')
    emas.addColorStop(1, '#b9791f')
    c.clearRect(0, 0, k.width, k.height)
    // Tepi gelap supaya tetap terbaca di depan langit yang terang.
    c.lineJoin = 'round'
    c.lineWidth = 20
    c.strokeStyle = '#4a2c0a'
    c.strokeText(TULISAN, x, y)
    c.fillStyle = emas
    c.fillText(TULISAN, x, y)
    peta.needsUpdate = true
  }
  lukis()
  // Digambar ulang setelah huruf Arabnya selesai dimuat.
  void document.fonts.load('400 300px Amiri', TULISAN).then(lukis)
  const buka = { value: 1 }
  const buatBahan = () => {
    const bahan = new T.MeshStandardMaterial({ map: peta, emissiveMap: peta, emissive: '#ffffff', emissiveIntensity: 0.35, roughness: 0.6, transparent: true, depthWrite: false, side: T.DoubleSide })
    bahan.onBeforeCompile = (s) => {
      s.uniforms.uBuka = buka
      // Huruf Arab ditulis dari kanan ke kiri, jadi tulisannya terbuka dari sisi kanan.
      s.fragmentShader = s.fragmentShader
        .replace('void main() {', 'uniform float uBuka;\nvoid main() {')
        .replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.a *= smoothstep(0.0, 0.08, vMapUv.x - 1.0 + uBuka * 1.08);')
    }
    return bahan
  }
  const bentuk = new T.PlaneGeometry(LEBAR, TINGGI)
  return {
    /** Satu tulisan untuk satu kitab. Bahannya sendiri-sendiri supaya bisa memudar satu per satu. */
    untuk() {
      const m = new T.Mesh(bentuk, buatBahan())
      m.position.y = 2.15
      return m
    },
    /** 0 = belum ditulis, 1 = lengkap. */
    tulis(n: number) { buka.value = n },
  }
}
