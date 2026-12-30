import * as T from 'three'
import { campur, hash, jepit } from './acak'
import { GLSL_LANGIT } from './halus'
import { arahMatahari } from './medan'

// Waktu 0 = malam, 1 = pagi. Cahaya mengikuti kemajuan pemain, bukan keterangan waktu kejadian.
type Kunci = { t: number; atas: string; ufuk: string; sinar: string; kuat: number; langit: string; tanah: string; redup: number; tinggi: number; pijar: number }
const KUNCI: Kunci[] = [
  { t: 0, atas: '#0a1033', ufuk: '#2b3870', sinar: '#9db2ff', kuat: 1.15, langit: '#7587cf', tanah: '#4a4566', redup: 1.6, tinggi: 0.75, pijar: 0 },
  { t: 0.3, atas: '#152052', ufuk: '#5f6299', sinar: '#a9b0ee', kuat: 0.95, langit: '#939dd6', tanah: '#6e6080', redup: 2.1, tinggi: 0.5, pijar: 0.35 },
  { t: 0.55, atas: '#33508f', ufuk: '#e2a68c', sinar: '#ffb27a', kuat: 1.6, langit: '#b4bde2', tanah: '#96756b', redup: 2.4, tinggi: 0.13, pijar: 1 },
  { t: 0.8, atas: '#4c7fba', ufuk: '#f0cfa9', sinar: '#ffd3a0', kuat: 2.6, langit: '#c2d3ea', tanah: '#94765c', redup: 1.9, tinggi: 0.3, pijar: 0.7 },
  { t: 1, atas: '#4f93cf', ufuk: '#d9e6ea', sinar: '#fff0d6', kuat: 3.1, langit: '#cfe2f3', tanah: '#96785a', redup: 1.45, tinggi: 0.55, pijar: 0.35 },
]
const warna = KUNCI.map((k) => ({ atas: new T.Color(k.atas), ufuk: new T.Color(k.ufuk), sinar: new T.Color(k.sinar), langit: new T.Color(k.langit), tanah: new T.Color(k.tanah) }))

export function buatLangit(adegan: T.Scene, bayangan: number) {
  const AZIMUT = arahMatahari()
  const u = { atas: { value: new T.Color() }, ufuk: { value: new T.Color() }, sinar: { value: new T.Color() }, arah: { value: new T.Vector3(0, 1, 0) }, pijar: { value: 0 }, cakram: { value: 0 }, siang: { value: 1 }, jam: { value: 0 }, awan: { value: null as T.Texture | null } }
  const bahanKubah = new T.ShaderMaterial({
      uniforms: u, side: T.BackSide, depthWrite: false, fog: false, toneMapped: false,
      vertexShader: 'varying vec3 v; void main(){ v = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `${GLSL_LANGIT}
        uniform float cakram; varying vec3 v;
        #ifdef HALUS
        uniform float jam, siang; uniform sampler2D awan;
        #endif
        void main(){
          vec3 n = normalize(v); float h = max(n.y, 0.0);
          vec3 c = mix(ufuk, atas, pow(h, 0.5));
          float a = max(dot(n, arah), 0.0);
          c += sinar * pijar * (pow(a, 5.0) * 0.28 * (1.0 - h) + pow(a, 60.0) * 0.35);
          #ifdef HALUS
          c = warnaLangit(n);
          #endif
          c = mix(c, vec3(1.0, 0.97, 0.9), smoothstep(0.9990, 0.9994, a) * cakram);
          #ifdef HALUS
          // Awan tipis di satu lapisan datar. Sisi yang menghadap matahari lebih terang.
          vec2 q = n.xz / (h + 0.2), geser = vec2(jam * 0.0016, jam * 0.0007), ke = normalize(arah.xz + 0.0001) * 0.01;
          vec2 q1 = q * vec2(0.1, 0.17) + geser, q2 = q * vec2(0.31, 0.47) + geser * 1.9;
          float tebal = texture2D(awan, q1).r * 0.66 + texture2D(awan, q2).r * 0.34;
          float sisi = texture2D(awan, q1 + ke).r * 0.66 + texture2D(awan, q2 + ke * 2.7).r * 0.34;
          float tutup = smoothstep(0.5, 0.66, tebal) * smoothstep(0.015, 0.14, n.y);
          vec3 kapas = mix(mix(atas, ufuk, 0.8), ufuk * 0.45 + sinar * 0.6 * siang, clamp(0.75 + (tebal - sisi) * 6.0, 0.0, 1.0));
          c = mix(c, kapas, tutup * mix(0.45, 0.85, siang));
          // Sedikit bintik yang tidak terlihat mata, supaya peralihan warna langitnya tidak bergaris.
          c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 200.0;
          #endif
          gl_FragColor = vec4(c, 1.0);
          #include <colorspace_fragment>
        }`,
  })
  const kubah = new T.Mesh(new T.SphereGeometry(700, 32, 20), bahanKubah)
  kubah.renderOrder = -2
  kubah.frustumCulled = false

  const titik = new Float32Array(1100 * 3)
  for (let i = 0; i < 1100; i++) {
    const a = hash(i, 1) * Math.PI * 2, y = 0.04 + hash(i, 2) * 0.96, r = Math.sqrt(1 - y * y)
    titik.set([Math.cos(a) * r * 650, y * 650, Math.sin(a) * r * 650], i * 3)
  }
  const bintangGeo = new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(titik, 3))
  const bintangMat = new T.PointsMaterial({ color: '#dfe6ff', size: 1.7, sizeAttenuation: false, transparent: true, depthWrite: false, fog: false, toneMapped: false })
  const bintang = new T.Points(bintangGeo, bintangMat)
  bintang.renderOrder = -1
  bintang.frustumCulled = false

  const surya = new T.DirectionalLight()
  surya.castShadow = bayangan > 0
  surya.shadow.mapSize.set(bayangan || 1, bayangan || 1)
  Object.assign(surya.shadow.camera, { left: -34, right: 34, top: 34, bottom: -34, near: 1, far: 220 })
  surya.shadow.normalBias = 0.35
  const ambien = new T.HemisphereLight()
  adegan.fog = new T.FogExp2('#000', 0.0043)
  adegan.add(kubah, bintang, surya, surya.target, ambien)

  return {
    surya, seragam: { atas: u.atas, ufuk: u.ufuk, sinar: u.sinar, arah: u.arah, pijar: u.pijar, siang: u.siang, jam: u.jam, awan: u.awan },
    /** Langit yang lebih halus dan berawan. */
    aturHalus(ya: boolean) {
      bahanKubah.defines = ya ? { HALUS: '' } : {}
      bahanKubah.needsUpdate = true
    },
    gerak(jam: number) { u.jam.value = jam },
    /** pusat = tengah daerah bayangan, mata = letak kamera. mentari = arah mataharinya, kalau pemain sedang menggesernya sendiri. */
    atur(t: number, pusat: T.Vector3, mata = pusat, mentari: T.Vector3 | null = null) {
      let i = 0
      while (i < KUNCI.length - 2 && t > KUNCI[i + 1].t) i++
      const a = KUNCI[i], b = KUNCI[i + 1], k = jepit((t - a.t) / (b.t - a.t), 0, 1), l = T.MathUtils.lerp
      const wa = warna[i], wb = warna[i + 1]
      u.atas.value.lerpColors(wa.atas, wb.atas, k)
      u.ufuk.value.lerpColors(wa.ufuk, wb.ufuk, k)
      u.sinar.value.lerpColors(wa.sinar, wb.sinar, k)
      u.pijar.value = l(a.pijar, b.pijar, k)
      // Setelah gelap, awan dan debunya hampir tidak memantulkan cahaya.
      u.siang.value = campur(0.06, 1, T.MathUtils.smoothstep(t, 0.2, 0.7))
      u.cakram.value = T.MathUtils.smoothstep(t, 0.5, 0.62)
      const e = l(a.tinggi, b.tinggi, k)
      u.arah.value.set(Math.cos(AZIMUT) * Math.cos(e), Math.sin(e), Math.sin(AZIMUT) * Math.cos(e))
      // Setelah terbenam, cahayanya kembali dari arah biasanya, supaya tidak datang dari bawah tanah.
      if (mentari) u.arah.value.lerp(mentari, T.MathUtils.smoothstep(mentari.y, 0.04, 0.3)).normalize()
      surya.color.copy(u.sinar.value)
      surya.intensity = l(a.kuat, b.kuat, k)
      surya.position.copy(pusat).addScaledVector(u.arah.value, 110)
      surya.target.position.copy(pusat)
      ambien.color.lerpColors(wa.langit, wb.langit, k)
      ambien.groundColor.lerpColors(wa.tanah, wb.tanah, k)
      ambien.intensity = l(a.redup, b.redup, k)
      ;(adegan.fog as T.FogExp2).color.copy(u.ufuk.value)
      bintangMat.opacity = jepit(1 - t * 2.4, 0, 1)
      bintang.visible = bintangMat.opacity > 0
      kubah.position.copy(mata)
      bintang.position.copy(mata)
    },
  }
}
