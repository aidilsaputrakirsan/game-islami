// Service worker Jejak Sirah. Vite mengisi VERSI, INTI, SUARA, dan HALAMAN saat build (lihat vite.config.ts).
const VERSI = '__VERSI__'
/** Berkas yang dibutuhkan untuk membuka game: kode, gaya, font, dan ikon. */
const INTI = __INTI__
/** Rekaman narator. Disimpan saat diputar, atau sekaligus lewat pengaturan. */
const SUARA = __SUARA__
/** Halamannya disimpan di sini, supaya selalu cocok dengan daftar INTI di atas. */
const HALAMAN = __HALAMAN__

const AWALAN = 'jejak-sirah:inti:', CACHE_INTI = AWALAN + VERSI, CACHE_SUARA = 'jejak-sirah:suara'
const alamat = (u) => new URL(u, self.registration.scope).href
const halaman = () => new Response(HALAMAN, { headers: { 'Content-Type': 'text/html; charset=utf-8' } })

self.addEventListener('install', (e) => e.waitUntil((async () => {
  const c = await caches.open(CACHE_INTI)
  await Promise.all(INTI.map(async (u) => {
    // Nama berkas di assets memuat sidik isinya, jadi yang tidak berubah disalin dari versi sebelumnya.
    const lama = u.startsWith('assets/') && (await caches.match(alamat(u)))
    const r = lama || (await fetch(alamat(u), { cache: 'reload' }))
    if (!r.ok) throw new Error(r.status + ' ' + u)
    await c.put(alamat(u), r)
  }))
})()))

self.addEventListener('activate', (e) => e.waitUntil((async () => {
  // Alamat ini dipakai app lain juga, jadi yang dihapus hanya cache milik game ini.
  for (const k of await caches.keys()) if (k.startsWith(AWALAN) && k !== CACHE_INTI) await caches.delete(k)
  const c = await caches.open(CACHE_SUARA), sah = new Set(SUARA.map(alamat))
  for (const r of await c.keys()) if (!sah.has(r.url)) await c.delete(r)
  await self.clients.claim()
})()))

/** Versi terbaru didahulukan. Kalau internetnya lambat atau putus, dipakai halaman yang tersimpan. */
async function buka(permintaan) {
  let waktu
  try {
    const r = await Promise.race([fetch(permintaan), new Promise((_, gagal) => { waktu = setTimeout(() => gagal(new Error('terlalu lama')), 3500) })])
    return r.ok ? r : halaman()
  } catch { return halaman() } finally { clearTimeout(waktu) }
}
async function ambil(permintaan) {
  const ada = await caches.match(permintaan.url)
  if (ada) return ada
  const r = await fetch(permintaan)
  if (r.ok && permintaan.url.startsWith(alamat('assets/'))) {
    const salinan = r.clone(), nama = permintaan.url.endsWith('.mp3') ? CACHE_SUARA : CACHE_INTI
    // Penyimpanan yang penuh tidak boleh menggagalkan permainan.
    void caches.open(nama).then((c) => c.put(permintaan.url, salinan)).catch(() => {})
  }
  return r
}
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return
  e.respondWith(e.request.mode === 'navigate' ? buka(e.request) : ambil(e.request))
})
