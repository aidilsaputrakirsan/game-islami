import * as T from 'three'
import { campur, halus, hash, jepit, pengacak } from './acak'
import { kadarDebu } from './medan'

// Gambar yang lebih halus: tekstur pasir dan batu, debu tertiup angin, dan awan.
// Semua gambarnya dihitung di perangkat, jadi tidak ada yang diunduh, dan semuanya bisa dimatikan tanpa memuat ulang.

const N = 256
/** Derau -1 sampai 1 yang sambung di keempat tepinya. x dan y dari 0 sampai 1, kisi = banyak petaknya, tegak = banyak petaknya ke arah y. */
export function deraUbin(x: number, y: number, kisi: number, benih: number, tegak = kisi) {
  const px = x * kisi, py = y * tegak, xi = Math.floor(px), yi = Math.floor(py), u = px - xi, v = py - yi
  const titik = (i: number, j: number) => hash(((xi + i) % kisi) + benih * 331, ((yi + j) % tegak) + benih * 57)
  const s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v)
  return campur(campur(titik(0, 0), titik(1, 0), s), campur(titik(0, 1), titik(1, 1), s), t) * 2 - 1
}
/** Jarak ke batas antarbongkah, 0 tepat di batasnya. Bongkahnya bersudut tidak beraturan, dan sambung di keempat tepinya. */
function batas(x: number, y: number, kisi: number, benih: number) {
  const px = x * kisi, py = y * kisi, xi = Math.floor(px), yi = Math.floor(py)
  let a = 9, b = 9
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
    const kx = ((xi + i + kisi) % kisi) + benih * 97, ky = ((yi + j + kisi) % kisi) + benih * 41
    const d = Math.hypot(xi + i + 0.15 + hash(kx, ky) * 0.7 - px, yi + j + 0.15 + hash(kx + 500, ky) * 0.7 - py)
    if (d < a) { b = a; a = d } else if (d < b) b = d
  }
  return b - a
}
function tekstur(isi: (x: number, y: number, i: number) => { tinggi: number; terang: number }) {
  const n = N * N, tinggi = new Float32Array(n), data = new Uint8Array(n * 4), bulat = (v: number) => Math.round(jepit(v, 0, 1) * 255)
  for (let i = 0; i < n; i++) { const h = isi((i % N) / N, Math.floor(i / N) / N, i); tinggi[i] = h.tinggi; data[i * 4 + 2] = bulat(h.terang) }
  // Merah dan hijau menyimpan kemiringannya, dipakai untuk membelokkan cahaya. Biru menyimpan terang gelapnya.
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = y * N + x, di = (a: number, b: number) => tinggi[((y + b + N) % N) * N + ((x + a + N) % N)]
    data[i * 4] = bulat(0.5 + (di(1, 0) - di(-1, 0)) * 0.9)
    data[i * 4 + 1] = bulat(0.5 + (di(0, 1) - di(0, -1)) * 0.9)
    data[i * 4 + 3] = 255
  }
  const t = new T.DataTexture(data, N, N)
  Object.assign(t, { wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping, magFilter: T.LinearFilter, minFilter: T.LinearMipmapLinearFilter, generateMipmaps: true, anisotropy: 4, needsUpdate: true })
  return t
}
/** Pasir: riak angin yang tidak rata, butiran halus, dan kerikil kecil di sana-sini. */
const pasir = () => tekstur((x, y, i) => {
  const riak = Math.sin((y * 7 + 0.55 * deraUbin(x, y, 4, 1) + 0.12 * deraUbin(x, y, 12, 2)) * Math.PI * 2) * jepit(0.5 + deraUbin(x, y, 3, 3), 0, 1)
  const butir = hash(i, 11) - 0.5, kerikil = Math.max(0, deraUbin(x, y, 46, 4) - 0.72) * 3.4
  return { tinggi: riak * 0.2 + butir * 0.16 + deraUbin(x, y, 24, 5) * 0.1 + kerikil * 0.5, terang: 0.5 + riak * 0.1 + butir * 0.26 + deraUbin(x, y, 9, 6) * 0.16 - kerikil * 0.28 }
})
/** Batu: retakan, lapisan, dan permukaan yang kasar. */
const batu = () => tekstur((x, y, i) => {
  // Retakannya bergerigi, dan hanya muncul di sebagian tempat.
  const g = 0.012 * deraUbin(x, y, 19, 27), retak = (k: number, b: number, lebar: number) => halus(lebar, 0, batas((x + g + 1) % 1, (y - g + 1) % 1, k, b)) * halus(-0.25, 0.35, deraUbin(x, y, 4, b + 1))
  const celah = retak(4, 21, 0.09) * 0.8 + retak(9, 28, 0.13) * 0.4, lapis = Math.sin((y * 6 + 0.7 * deraUbin(x, y, 4, 23)) * Math.PI * 2)
  const kasar = deraUbin(x, y, 38, 24) * 0.5 + (hash(i, 12) - 0.5) * 0.5
  return { tinggi: -celah * 0.42 + lapis * 0.1 + kasar * 0.2 + deraUbin(x, y, 16, 25) * 0.2, terang: 0.56 - celah * 0.3 + lapis * 0.05 + kasar * 0.14 + deraUbin(x, y, 8, 26) * 0.14 }
})
/** Bulu pendek: helai tipis yang rebah ke bawah, sedikit bergelombang, dan menggumpal di sana-sini. */
const bulu = () => tekstur((x, y) => {
  const g = (x + 0.02 * deraUbin(x, y, 5, 41) + 0.006 * deraUbin(x, y, 13, 42) + 1) % 1
  const helai = deraUbin(g, y, 90, 43, 24) * 0.6 + deraUbin(g, y, 45, 44, 15) * 0.5, gumpal = deraUbin(g, y, 13, 45, 9)
  return { tinggi: helai * 0.24 + gumpal * 0.3, terang: 0.5 + helai * 0.3 + gumpal * 0.2 }
})
/** Gumpalan lembut, dipakai untuk awan dan untuk pasir yang tertiup di tanah. */
function petaAwan() {
  const data = new Uint8Array(N * N)
  for (let i = 0; i < data.length; i++) {
    const x = (i % N) / N, y = Math.floor(i / N) / N
    data[i] = Math.round((0.5 + 0.5 * (deraUbin(x, y, 5, 31) * 0.5 + deraUbin(x, y, 11, 32) * 0.27 + deraUbin(x, y, 23, 33) * 0.15 + deraUbin(x, y, 47, 34) * 0.08)) * 255)
  }
  const t = new T.DataTexture(data, N, N, T.RedFormat)
  Object.assign(t, { wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping, magFilter: T.LinearFilter, minFilter: T.LinearMipmapLinearFilter, generateMipmaps: true, unpackAlignment: 1, needsUpdate: true })
  return t
}

/**
 * Warna langit ke arah n. Makin dekat ufuk, udara yang dilewati cahaya makin tebal, dan di arah matahari lebih hangat.
 * Dipakai juga oleh kabutnya, supaya gunung yang jauh memudar ke warna langit di belakangnya.
 */
export const GLSL_LANGIT = `uniform vec3 atas, ufuk, sinar, arah; uniform float pijar;
vec3 warnaLangit(vec3 n){
  float h = max(n.y, 0.0), a = max(dot(n, arah), 0.0);
  return mix(atas, ufuk, 1.0 - exp(-0.17 / (h + 0.035))) + sinar * pijar * (pow(a, 4.0) * 0.3 * pow(1.0 - h, 3.0) + pow(a, 24.0) * 0.22 + pow(a, 160.0) * 0.4);
}`
/** Kabut berwarna langit di belakangnya. */
const KABUT = `#if defined(HALUS) && defined(USE_FOG)
vec3 udaraH = linearToOutputTexel(vec4(warnaLangit(normalize(vDunia - cameraPosition)), 1.0)).rgb;
gl_FragColor.rgb = mix(gl_FragColor.rgb, udaraH, 1.0 - exp(-fogDensity * fogDensity * vFogDepth * vFogDepth));
#else
#include <fog_fragment>
#endif`
type Seragam = Record<string, { value: unknown }>

/**
 * Tekstur menempel menurut letaknya di dunia, jadi bentuknya tidak perlu punya koordinat tekstur sendiri.
 * Tiap titik memakai satu arah saja, yaitu yang paling menghadap ke mukanya. Di benda yang bidangnya rata, sambungannya jatuh di sudutnya.
 * Tanah dan gunung permukaannya mengalir, jadi arahnya diambil dari lekuknya, dan bidang segitiganya hanya disisakan sedikit supaya batunya tetap tegas.
 */
function pasangTekstur(m: T.MeshStandardMaterial, seragam: Seragam, jenis: 'tanah' | 'gunung' | 'batu') {
  m.defines = { ...m.defines, ...(jenis === 'tanah' ? { TANAH: '' } : {}), ...(jenis === 'batu' ? {} : { ALIR: '' }) }
  m.customProgramCacheKey = () => 'halus'
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, seragam)
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>
#ifdef HALUS
varying vec3 vDunia;
#ifdef TANAH
attribute vec2 lapis; varying vec2 vLapis;
#endif
#endif`)
      .replace('#include <project_vertex>', `#include <project_vertex>
#ifdef HALUS
vec4 letakDunia = vec4(transformed, 1.0);
#ifdef USE_INSTANCING
letakDunia = instanceMatrix * letakDunia;
#endif
vDunia = (modelMatrix * letakDunia).xyz;
#ifdef TANAH
vLapis = lapis;
#endif
#endif`)
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
#ifdef HALUS
varying vec3 vDunia;
uniform sampler2D petaPasir, petaBatu;
${GLSL_LANGIT}
#ifdef TANAH
uniform sampler2D awan; uniform float jam, hembus; varying vec2 vLapis;
#endif
#endif`)
      .replace('#include <color_fragment>', `#include <color_fragment>
#ifdef HALUS
#ifdef ALIR
vec3 mukaH = abs(inverseTransformDirection(vNormal, viewMatrix));
#else
vec3 mukaH = abs(cross(dFdx(vDunia), dFdy(vDunia)));
#endif
bool datarH = mukaH.y > max(mukaH.x, mukaH.z) * 0.75, sampingH = mukaH.x > mukaH.z;
vec2 uvH = datarH ? vDunia.xz : sampingH ? vDunia.zy : vDunia.xy;
float jarakH = length(vViewPosition), dekatH = 1.0 - smoothstep(25.0, 110.0, jarakH);
vec3 rinciH = texture2D(petaBatu, uvH * 0.24).xyz - 0.5, besarH = texture2D(petaBatu, uvH * 0.055 + 0.37).xyz - 0.5;
#ifdef TANAH
rinciH = mix(texture2D(petaPasir, uvH * 0.3).xyz - 0.5, rinciH, vLapis.x);
besarH = mix(texture2D(petaPasir, uvH.yx * 0.071 + 0.61).xyz - 0.5, besarH, vLapis.x);
dekatH = mix(1.0 - smoothstep(12.0, 55.0, jarakH), dekatH, vLapis.x);
#endif
// Retakan besar di gunung dipertegas, karena bentuknya sendiri sudah tidak bersudut.
#ifdef TANAH
float retakH = 1.0 + vLapis.x * 0.9;
#elif defined(ALIR)
float retakH = 1.9;
#else
float retakH = 1.0;
#endif
diffuseColor.rgb *= 1.0 + rinciH.z * dekatH * 0.75 + besarH.z * 0.5 * retakH;
vec2 miringH = rinciH.xy * dekatH * 1.5 + besarH.xy * 0.6 * retakH;
#ifdef TANAH
// Pasir halus yang mengalir di atas tanah, searah dengan debu yang melayang.
vec2 alirH = vec2(dot(vDunia.xz, vec2(0.91, 0.41)), dot(vDunia.xz, vec2(-0.41, 0.91)));
float tiupH = texture2D(awan, vec2(alirH.x * 0.018 - jam * 0.06, alirH.y * 0.12)).r * 0.6 + texture2D(awan, alirH * 0.013 - vec2(jam * 0.02, 0.0)).r * 0.4;
diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.9, 0.76, 0.57), smoothstep(0.5, 0.68, tiupH) * (1.0 - smoothstep(20.0, 70.0, jarakH)) * (1.0 - smoothstep(0.1, 0.7, vLapis.x)) * (1.0 - smoothstep(0.1, 0.5, vLapis.y)) * hembus);
#endif
#endif`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
#ifdef HALUS
vec3 belokH = datarH ? vec3(miringH.x, 0.0, miringH.y) : sampingH ? vec3(0.0, miringH.y, miringH.x) : vec3(miringH, 0.0);
#ifdef ALIR
#ifdef TANAH
float tegasH = vLapis.x * 0.5;
#else
float tegasH = 0.55;
#endif
normal = normalize(mix(normal, normalize(cross(dFdx(vViewPosition), dFdy(vViewPosition))), tegasH));
#endif
normal = normalize(normal - (viewMatrix * vec4(belokH, 0.0)).xyz);
#endif`)
      .replace('#include <fog_fragment>', KABUT)
  }
}

type JenisKulit = 'bulu' | 'liat' | 'pejal' | 'kayu'
/** Gambar yang dipakai tiap jenis kulit, dan seberapa rapat, kuat, lebar, dan dalam guratannya. */
const KULIT: Record<JenisKulit, { peta: 'pasir' | 'batu' | 'bulu'; ULANG: string; TERANG: string; LEBAR: string; TEBAL: string }> = {
  bulu: { peta: 'bulu', ULANG: '2.1', TERANG: '0.62', LEBAR: '0.24', TEBAL: '0.05' },
  // Pasirnya bergaris mendatar. Kalau dirapatkan, garis itu tampak seperti bekas putaran tangan di tanah liat.
  liat: { peta: 'pasir', ULANG: '2.7', TERANG: '0.5', LEBAR: '0.55', TEBAL: '0.018' },
  // Batu yang dipahat atau dipindahkan pemain. Retakannya jarang, supaya tidak tampak pecah.
  pejal: { peta: 'batu', ULANG: '0.62', TERANG: '0.85', LEBAR: '0.5', TEBAL: '0.05' },
  // Helai bulu yang direnggangkan tampak seperti serat kayu. Seratnya searah sumbu y bendanya.
  kayu: { peta: 'bulu', ULANG: '0.85', TERANG: '0.8', LEBAR: '0.4', TEBAL: '0.05' },
}
/**
 * Tekstur yang ikut bergerak bersama bendanya, untuk bulu hewan, wadah tanah liat, batu yang dipindahkan, dan kayu. Tempatnya dihitung dari bentuk aslinya, sebelum digerakkan tulang atau dipindahkan pemain.
 * Bendanya membulat, jadi ketiga arahnya dicampur supaya tidak ada sambungan yang kelihatan.
 */
function pasangKulit(m: T.MeshStandardMaterial, seragam: Seragam, jenis: JenisKulit) {
  const { peta: _, ...ukuran } = KULIT[jenis]
  m.defines = { ...m.defines, ...(jenis === 'bulu' ? { BULU: '' } : {}), ...ukuran }
  m.customProgramCacheKey = () => 'kulit'
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, seragam)
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>
#ifdef HALUS
varying vec3 vDunia, vKulit, vArahKulit;
#endif`)
      .replace('#include <project_vertex>', `#include <project_vertex>
#ifdef HALUS
vDunia = (modelMatrix * vec4(transformed, 1.0)).xyz; vKulit = position; vArahKulit = normal;
#endif`)
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
#ifdef HALUS
varying vec3 vDunia, vKulit, vArahKulit;
uniform sampler2D petaBulu;
${GLSL_LANGIT}
#endif`)
      .replace('#include <color_fragment>', `#include <color_fragment>
#ifdef HALUS
vec3 bagiB = pow(abs(vArahKulit), vec3(4.0)); bagiB /= bagiB.x + bagiB.y + bagiB.z;
vec3 sampingB = texture2D(petaBulu, vKulit.zy * ULANG).xyz - 0.5, depanB = texture2D(petaBulu, vKulit.xy * ULANG).xyz - 0.5, atasB = texture2D(petaBulu, vKulit.xz * ULANG).xyz - 0.5;
float lebarB = texture2D(petaBulu, vec2(vKulit.z + vKulit.x * 0.6, vKulit.y) * 0.62 + 0.3).z - 0.5, jauhB = 1.0 - smoothstep(9.0, 26.0, length(vViewPosition));
diffuseColor.rgb *= 1.0 + dot(bagiB, vec3(sampingB.z, atasB.z, depanB.z)) * TERANG * jauhB + lebarB * LEBAR;
#endif`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
#ifdef HALUS
// Kemiringan helainya dihitung di kulit yang diam, lalu dipindahkan ke kulit yang sedang bergerak lewat perubahannya di layar.
vec3 lerengB = (vec3(0.0, sampingB.y, sampingB.x) * bagiB.x + vec3(atasB.x, 0.0, atasB.y) * bagiB.y + vec3(depanB.xy, 0.0) * bagiB.z) * TEBAL * jauhB;
vec3 kananB = dFdx(-vViewPosition), naikB = dFdy(-vViewPosition), aB = cross(naikB, normal), bB = cross(normal, kananB);
float luasB = dot(kananB, aB);
normal = normalize(abs(luasB) * normal - sign(luasB) * (dot(lerengB, dFdx(vKulit)) * aB + dot(lerengB, dFdy(vKulit)) * bB) * 8.0);
#endif`)
      .replace('#include <opaque_fragment>', `#if defined(HALUS) && defined(BULU)
// Ujung bulu yang halus menangkap cahaya di tepi badannya.
outgoingLight += pow(1.0 - saturate(dot(normal, normalize(vViewPosition))), 3.0) * (reflectedLight.directDiffuse + reflectedLight.indirectDiffuse) * 0.6;
#endif
#include <opaque_fragment>`)
      .replace('#include <fog_fragment>', KABUT)
  }
}

/** Air yang tenang: riaknya dihitung di GPU, dan makin mendatar arah pandangnya, makin jelas langit yang terpantul di permukaannya. RIAK = rapatnya riak. */
function pasangAir(m: T.MeshStandardMaterial, seragam: Seragam) {
  m.customProgramCacheKey = () => 'air'
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, seragam)
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
#ifdef HALUS
varying vec3 vDunia;
#endif`).replace('#include <project_vertex>', `#include <project_vertex>
#ifdef HALUS
vDunia = (modelMatrix * vec4(transformed, 1.0)).xyz;
#endif`)
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
#ifdef HALUS
varying vec3 vDunia; uniform float jam;
${GLSL_LANGIT}
#endif`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
#ifdef HALUS
vec2 letakA = vDunia.xz * RIAK, riakA = vec2(0.0);
riakA += vec2(0.8, 0.6) * cos(dot(letakA, vec2(0.8, 0.6)) + jam * 1.3);
riakA += vec2(-0.5, 0.87) * cos(dot(letakA, vec2(-0.5, 0.87)) * 1.7 + jam * 1.7 + 1.3) * 0.8;
riakA += vec2(0.3, -0.95) * cos(dot(letakA, vec2(0.3, -0.95)) * 2.9 + jam * 2.3 + sin(letakA.x * 0.7)) * 0.6;
riakA += vec2(-0.97, -0.24) * cos(dot(letakA, vec2(-0.97, -0.24)) * 4.3 - jam * 2.9) * 0.4;
normal = normalize(normal + (viewMatrix * vec4(riakA.x, 0.0, riakA.y, 0.0)).xyz * 0.055);
#endif`)
      .replace('#include <opaque_fragment>', `#ifdef HALUS
vec3 pandangA = normalize(vDunia - cameraPosition), mukaA = inverseTransformDirection(normal, viewMatrix), pantulA = reflect(pandangA, mukaA);
pantulA.y = abs(pantulA.y);
float tepiA = 0.05 + 0.95 * pow(1.0 - saturate(dot(-pandangA, mukaA)), 4.0);
outgoingLight = mix(outgoingLight, warnaLangit(pantulA), tepiA * 0.75) + sinar * pow(max(dot(pantulA, arah), 0.0), 260.0) * 1.6;
#endif
#include <opaque_fragment>`)
      .replace('#include <fog_fragment>', KABUT)
  }
}

/** Debu yang melayang terbawa angin di sekitar pemain. Seluruh gerakannya dihitung di GPU. */
function buatDebu(banyak: number, jam: { value: unknown }, siang: { value: unknown }) {
  const r = pengacak(404), kabut = 12, letak = new Float32Array((banyak + kabut) * 3), ukuran = new Float32Array(banyak + kabut)
  for (let i = 0; i < ukuran.length; i++) {
    // Selain butiran kecil, ada beberapa gumpalan debu yang besar dan sangat tipis di dekat tanah.
    const besar = i >= banyak
    letak.set([r(), besar ? 0.02 + r() * 0.1 : Math.pow(r(), 1.6), r()], i * 3)
    ukuran[i] = besar ? 2.6 + r() * 2.4 : 0.022 + r() * 0.04
  }
  const u = { jam, siang, pusat: { value: new T.Vector3() }, sinar: { value: new T.Color() }, skala: { value: 1 } }
  const geo = new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(letak, 3)).setAttribute('ukuran', new T.BufferAttribute(ukuran, 1))
  const o = new T.Points(geo, new T.ShaderMaterial({
    uniforms: u, transparent: true, depthWrite: false,
    vertexShader: `uniform float jam, skala; uniform vec3 pusat; attribute float ukuran; varying float kuat; varying float besar;
      void main(){
        vec3 kotak = vec3(40.0, 6.5, 40.0), p = position * kotak;
        besar = step(1.0, ukuran);
        p.x += jam * (1.1 + position.y * 1.6); p.z += jam * 0.5 + sin(jam * 0.6 + position.x * 25.0) * 0.5;
        p.xz = mod(p.xz - pusat.xz, kotak.xz) - kotak.xz * 0.5;
        p.y += sin(jam * 0.9 + position.z * 40.0) * 0.25 + 0.25;
        vec2 tepi = abs(p.xz) / (kotak.xz * 0.5);
        vec4 v = viewMatrix * vec4(p + pusat, 1.0);
        kuat = (1.0 - smoothstep(0.7, 1.0, max(tepi.x, tepi.y))) * smoothstep(mix(0.8, 5.0, besar), mix(3.0, 12.0, besar), -v.z) * mix(0.55, 0.07, besar);
        gl_Position = projectionMatrix * v;
        // Butiran yang lebih kecil dari satu titik layar dibuat pudar, bukan dibesarkan, supaya tidak tampak seperti bintik.
        float titik = ukuran * skala / max(0.1, -v.z);
        kuat *= min(1.0, titik * titik / 4.0);
        gl_PointSize = kuat < 0.004 ? 0.0 : max(2.0, titik);
      }`,
    fragmentShader: `uniform vec3 sinar; uniform float siang; varying float kuat, besar;
      void main(){
        float r = length(gl_PointCoord - 0.5) * 2.0;
        gl_FragColor = vec4(sinar * mix(0.25, 1.0, siang), kuat * mix(0.5, 1.0, siang) * (1.0 - smoothstep(mix(0.3, 0.0, besar), 1.0, r)));
        #include <colorspace_fragment>
      }`,
  }))
  o.frustumCulled = false
  // Digambar sebelum benda tembus pandang lain, supaya tidak pernah menimpa tulisan nama beliau ﷺ.
  o.renderOrder = -0.5
  return { o, u }
}

/** Teksturnya sama di semua babak, jadi cukup dihitung sekali. */
let gambar: Record<'pasir' | 'batu' | 'bulu' | 'awan', T.DataTexture> | undefined

/** Memasang semuanya ke dunia yang sudah jadi. Awalnya mati, dan dinyalakan lewat `atur`. */
export function buatHalus(adegan: T.Scene, langit: Seragam, kecil: boolean) {
  gambar ??= { pasir: pasir(), batu: batu(), bulu: bulu(), awan: petaAwan() }
  const g = gambar, kadar = kadarDebu(), peta = { petaPasir: { value: g.pasir }, petaBatu: { value: g.batu } }, hembus = { value: 0 }, bahan = new Set<T.MeshStandardMaterial>()
  const debu = buatDebu(Math.round((kecil ? 170 : 320) * kadar), langit.jam, langit.siang)
  langit.awan.value = g.awan
  const petaKulit = { pasir: { value: g.pasir }, batu: { value: g.batu }, bulu: { value: g.bulu } }, ikut = (m: T.Material) => m.userData.tekstur in KULIT
  const semuaBahan = (o: T.Object3D, pakai: (m: T.MeshStandardMaterial) => void) => o.traverse((x) => {
    if (x instanceof T.Mesh) for (const m of [x.material].flat() as T.Material[]) if (m instanceof T.MeshStandardMaterial && m.userData.tekstur) pakai(m)
  })
  const pasang = (m: T.MeshStandardMaterial) => {
    if (bahan.has(m)) return
    bahan.add(m)
    if (ikut(m)) { const jenis = m.userData.tekstur as JenisKulit; pasangKulit(m, { ...langit, petaBulu: petaKulit[KULIT[jenis].peta] }, jenis) }
    else if (m.userData.tekstur === 'air') pasangAir(m, langit)
    else pasangTekstur(m, { ...langit, ...peta, hembus }, m.userData.tekstur)
  }
  const nyalakan = (m: T.MeshStandardMaterial, ya: boolean) => { const { HALUS: _, ...lain } = m.defines ?? {}; m.defines = ya ? { ...lain, HALUS: '' } : lain; m.needsUpdate = true }
  let nyala = false
  semuaBahan(adegan, pasang)
  debu.o.visible = false
  adegan.add(debu.o)
  return {
    /** Barang yang baru datang bersama sebuah kegiatan. Hanya yang teksturnya ikut bergerak, karena barangnya akan dipindahkan pemain. */
    tambah(o: T.Object3D) { semuaBahan(o, (m) => { if (ikut(m) && !bahan.has(m)) { pasang(m); nyalakan(m, nyala) } }) },
    atur(ya: boolean, tenang: boolean) {
      nyala = ya
      debu.o.visible = ya && !tenang
      hembus.value = tenang ? 0 : 0.4 * kadar
      for (const m of bahan) nyalakan(m, ya)
    },
    gerak(pusat: T.Vector3, sinar: T.Color, tinggiLayar: number, fov: number) {
      if (!debu.o.visible) return
      debu.u.pusat.value.copy(pusat)
      debu.u.sinar.value.copy(sinar).multiply(debuWarna)
      debu.u.skala.value = tinggiLayar / Math.tan((fov * Math.PI) / 360) / 2
    },
    /** Hanya salinannya di kartu grafis yang dilepas. Gambarnya disimpan untuk babak berikutnya. */
    buang() { g.pasir.dispose(); g.batu.dispose(); g.bulu.dispose(); g.awan.dispose() },
  }
}
export type Halus = ReturnType<typeof buatHalus>
const debuWarna = new T.Color('#f3dfbd')
