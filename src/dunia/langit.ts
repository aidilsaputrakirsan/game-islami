import * as T from 'three'
import { hash, jepit } from './acak'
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
  const u = { atas: { value: new T.Color() }, ufuk: { value: new T.Color() }, sinar: { value: new T.Color() }, arah: { value: new T.Vector3(0, 1, 0) }, pijar: { value: 0 }, cakram: { value: 0 } }
  const kubah = new T.Mesh(
    new T.SphereGeometry(700, 32, 20),
    new T.ShaderMaterial({
      uniforms: u, side: T.BackSide, depthWrite: false, fog: false, toneMapped: false,
      vertexShader: 'varying vec3 v; void main(){ v = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform vec3 atas, ufuk, sinar, arah; uniform float pijar, cakram; varying vec3 v;
        void main(){
          vec3 n = normalize(v); float h = max(n.y, 0.0);
          vec3 c = mix(ufuk, atas, pow(h, 0.5));
          float a = max(dot(n, arah), 0.0);
          c += sinar * pijar * (pow(a, 5.0) * 0.28 * (1.0 - h) + pow(a, 60.0) * 0.35);
          c = mix(c, vec3(1.0, 0.97, 0.9), smoothstep(0.9990, 0.9994, a) * cakram);
          gl_FragColor = vec4(c, 1.0);
          #include <colorspace_fragment>
        }`,
    }),
  )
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
    surya,
    /** pusat = tengah daerah bayangan, mata = letak kamera. */
    atur(t: number, pusat: T.Vector3, mata = pusat) {
      let i = 0
      while (i < KUNCI.length - 2 && t > KUNCI[i + 1].t) i++
      const a = KUNCI[i], b = KUNCI[i + 1], k = jepit((t - a.t) / (b.t - a.t), 0, 1), l = T.MathUtils.lerp
      const wa = warna[i], wb = warna[i + 1]
      u.atas.value.lerpColors(wa.atas, wb.atas, k)
      u.ufuk.value.lerpColors(wa.ufuk, wb.ufuk, k)
      u.sinar.value.lerpColors(wa.sinar, wb.sinar, k)
      u.pijar.value = l(a.pijar, b.pijar, k)
      u.cakram.value = T.MathUtils.smoothstep(t, 0.5, 0.62)
      const e = l(a.tinggi, b.tinggi, k)
      u.arah.value.set(Math.cos(AZIMUT) * Math.cos(e), Math.sin(e), Math.sin(AZIMUT) * Math.cos(e))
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
