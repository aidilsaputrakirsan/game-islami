# Rancangan game sirah 3D, tahap 1

Status per 26 Desember 2026: Bab 3 (Gua Hira) sudah bisa dimainkan sampai tamat. Delapan bab lain menunggu hasil tinjauan Bab 3. Isi cerita mengikuti [riset-sirah-tahap-1.md](riset-sirah-tahap-1.md).

## Konsep

Pemain berjalan di diorama 3D tempat-tempat sirah. Di tiap pos ada kitab terbuka di atas rehal. Pemain membaca haditsnya, melihat rujukan dan penjelasan ulama, lalu menjawab satu tantangan untuk membuka pos berikutnya. Tahap 1 berisi sembilan bab dan 47 peristiwa.

Di Bab 3, pemain mendaki Jabal Nur pada malam hari, sampai di Gua Hira pada bacaan keempat, lalu turun ke lembah saat pagi. Ada tujuh bacaan. Bentuk gunung dan guanya adalah gambaran, bukan peta yang akurat.

## Cara menjalankan

Butuh Node 22 (sudah tertulis di `.nvmrc`).

```bash
npm install
npm run dev
```

| Perintah | Fungsi |
|---|---|
| `npm run cek` | Memeriksa tipe dan isi: setiap kutipan Arab harus sama dengan teks sumbernya |
| `npm run build` | Menjalankan `cek`, lalu membuat folder `dist` |
| `npm run uji:e2e` | Memainkan game otomatis di Chrome, ukuran laptop dan HP |
| `npm run sumber` | Mengunduh ulang teks sumber ke `data/sumber` |

## Batasan tampilan

| Aturan | Dasar |
|---|---|
| Rasulullah ﷺ, para nabi, dan malaikat tidak ditampilkan dalam bentuk apa pun: tubuh, siluet, bayangan, cahaya, atau suara | Majma' Fiqh Rabithah mengharamkan penggambaran para nabi dan sahabat ([teks keputusan](https://islamqa.info/ar/answers/163107)); Darul Ifta Mesir juga mengharamkan pemeranan para nabi ([fatwa 13236](https://dar-alifta.org/ar/fatwa/details/13236)) |
| Sahabat dan keluarga Nabi juga tidak ditampilkan | Diperselisihkan. Darul Ifta Mesir membolehkan sebagian sahabat dengan syarat, sedangkan Majma' Fiqh melarang. Game memakai pendapat yang lebih hati-hati |
| Tidak ada manusia sama sekali di dalam adegan pada tahap 1 | Menghindari salah paham bahwa suatu sosok adalah sahabat |
| Penanda pos berupa kitab di atas rehal, bukan titik cahaya | Cahaya di dalam gua bisa disalahartikan sebagai simbol malaikat atau Nabi ﷺ |
| Perang tidak dimainkan. Pemain mempelajari medan dan pelajarannya | Menjaga adab dan menghindari ucapan atau adegan karangan |
| Tanpa musik. Bab 3 hanya memakai suara angin | [Islam Q&A 310089](https://islamqa.info/ar/answers/310089) mensyaratkan game bebas musik |

Fatwa yang khusus membahas game sirah 3D tanpa sosok belum ditemukan. Keputusan Majma' Fiqh juga menolak alasan "demi dakwah" untuk pemeranan, jadi konsep ini sebaiknya ditunjukkan ke ustaz atau MUI sebelum dirilis.

## Tech stack

| Bagian | Pilihan | Alasan |
|---|---|---|
| Bahasa dan build | TypeScript 7, Vite 8, Node 22 | Hasil build berupa file statis |
| 3D | Three.js 0.188 langsung, tanpa React Three Fiber | Unduhan paling kecil di pengukuran di bawah, dan adegan game ini cukup sederhana untuk ditulis langsung |
| Renderer | WebGL 2 | [Panduan Three.js](https://threejs.org/manual/pages/webgpurenderer.html) masih menyebut WebGPURenderer eksperimental dan menyarankan WebGLRenderer untuk aplikasi WebGL 2 |
| Antarmuka | React 19, Tailwind CSS 4 | Panel hadits dan teks Arab kanan-ke-kiri lebih mudah dibuat di HTML daripada di kanvas 3D |
| Simpanan | Zustand, localStorage | Progres tersimpan di browser, tanpa login |
| Data sirah | TypeScript, divalidasi Zod saat uji | Build gagal kalau ada kutipan tanpa rujukan atau berbeda dari sumbernya |
| Gerak dan medan | Kode sendiri, tanpa mesin fisika | Pemain hanya berjalan di atas medan |
| Model 3D | Prosedural, dibuat dari kode | Tidak ada masalah lisensi aset |
| Uji | Vitest dan Playwright | Memeriksa isi dan memastikan bab bisa ditamatkan |

### Perbandingan mesin 3D

Ukuran di bawah berasal dari adegan kecil yang sama, dibuat dengan tiap mesin lalu dikompres gzip.

| Pilihan | Ukuran | Unduhan npm per minggu |
|---|---|---|
| **Three.js + React untuk antarmuka (dipakai)** | **201 kB** | 48,3 juta (three) |
| PlayCanvas | 266 kB | 0,18 juta |
| React Three Fiber | 312 kB | 9,6 juta |
| Babylon.js | 335 kB, belum termasuk file shader | 0,5 juta |

Unduhan npm dihitung untuk 19–25 Desember 2026. Usulan awal memakai React Three Fiber 9 dan drei. Keduanya dicoret karena menambah sekitar 110 kB, dan versi 10 dari React Three Fiber masih beta. Godot tidak dipilih karena ekspor web-nya hanya mendukung WebGL 2, sehingga tidak memberi keunggulan grafis di browser, sementara teks Arab dan panel bacaan lebih mudah dibuat di HTML.

Tahap 1 tidak butuh Laravel, MySQL, atau queue. Di VPS cukup folder `dist` yang disajikan Nginx, dan boleh ditaruh di subfolder. Kalau nanti perlu akun siswa, papan nilai, atau panel guru, backend Laravel di PHP 8.4 bisa ditambahkan tanpa mengubah game.

## Bentuk data

Isi bab ada di `src/data/bab3.ts`, dan aturannya di `src/data/skema.ts`. Tiap pos memuat:

| Bagian | Isi |
|---|---|
| `kutipan` | Teks Arab dan rujukannya. `sumber` menunjuk ke berkas di `data/sumber` |
| `terjemah` | Terjemahan Indonesia dan sumbernya |
| `terkait` | Riwayat shahih lain yang melengkapi (opsional) |
| `ulama` | Penjelasan ulama beserta teks Arabnya (opsional) |
| `status` | Hanya `shahih` atau `pendapat-ulama` |
| `tantangan` | Soal memilih atau mengurutkan, dengan penjelasan jawabannya |

Untuk menambah bacaan, tambahkan sumbernya di `scripts/ambil-sumber.mjs`, jalankan `npm run sumber`, lalu tulis pos barunya. `npm run cek` akan gagal kalau kutipannya tidak ada di sumber.

## Hasil uji Bab 3

- 45 uji isi dan medan lulus, begitu juga 7 uji permainan otomatis di Chrome.
- Sekitar 61 fps di Chrome otomatis (tanpa jendela) pada MacBook Air. HP sungguhan dan Safari belum dites.
- Kode game sekitar 225 kB setelah gzip, belum termasuk font.
- Kalau browser tidak mendukung WebGL, bacaan tetap bisa dibuka dalam mode baca.

## Urutan pengerjaan

1. ~~Fondasi proyek, skema data, dan validasi rujukan.~~ Selesai.
2. ~~Bab 3 sebagai contoh utuh.~~ Selesai.
3. Tinjauan Bab 3 oleh Aidil dan ustaz.
4. Delapan bab lainnya dengan pola yang sama.
5. Uji di HP sungguhan dan Safari, lalu rilis.
