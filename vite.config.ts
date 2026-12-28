import { createHash } from 'node:crypto'
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

/** Menulis sw.js dengan daftar berkas hasil build, supaya game bisa dibuka tanpa internet. */
const pwa = (): Plugin => ({
  name: 'pwa',
  apply: 'build',
  writeBundle({ dir }) {
    const baca = (n: string) => readFileSync(join(dir!, n)), semua = (readdirSync(dir!, { recursive: true }) as string[]).filter((n) => statSync(join(dir!, n)).isFile()).sort()
    // Huruf selain Latin dan Arab tidak dipakai di game, jadi tidak ikut diunduh di awal. latin-ext tetap perlu, karena spasi milik Amiri ada di sana.
    const inti = semua.filter((n) => !/\.mp3$|^(index\.html|sw\.js|\.nojekyll)$/.test(n) && (!/\.woff2?$/.test(n) || /-(latin|latin-ext|arabic)-\d.*\.woff2$/.test(n)))
    const contoh = readFileSync(new URL('scripts/sw.js', import.meta.url), 'utf8'), mentah = baca('index.html').toString()
    const sidik = createHash('sha256').update(contoh).update(mentah)
    for (const n of inti) sidik.update(n).update(baca(n))
    // Halaman memuat versinya sendiri, supaya bisa meminta sw.js yang cocok dengannya (lihat src/pwa.ts).
    const VERSI = sidik.digest('hex').slice(0, 12), halaman = mentah.replace('__VERSI__', VERSI)
    writeFileSync(join(dir!, 'index.html'), halaman)
    const isi = { VERSI, INTI: JSON.stringify(inti), SUARA: JSON.stringify(semua.filter((n) => n.endsWith('.mp3'))), HALAMAN: JSON.stringify(halaman) }
    writeFileSync(join(dir!, 'sw.js'), contoh.replace(/__(VERSI|INTI|SUARA|HALAMAN)__/g, (_, k: keyof typeof isi) => isi[k]))
  },
})
const rekaman = new URL('src/narasi/', import.meta.url)
const mb = readdirSync(rekaman).reduce((n, f) => n + statSync(new URL(f, rekaman)).size, 0) / 1e6

export default defineConfig({
  // Jalur relatif, supaya folder dist bisa disajikan dari subfolder mana pun di Nginx.
  base: './',
  plugins: [react(), tailwindcss(), pwa()],
  define: { __MB_SUARA__: Math.round(mb) },
  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 800,
    rollupOptions: { output: { manualChunks: (id) => (id.includes('node_modules/three/') ? 'three' : undefined) } },
  },
})
