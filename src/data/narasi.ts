/**
 * Semua kalimat narator. Nama kunci = nama berkas rekaman di src/narasi (tanpa .mp3).
 * Awalan `b1-` menandai Bab 1, dan `b2-` Bab 2. Tanpa awalan berarti Bab 3 atau kalimat umum (`02`, `03`).
 * Angka pertamanya adalah nomor pos, dan dipakai untuk mengunduh rekaman lebih awal.
 * Narator hanya bercerita. Ia tidak memerankan Rasulullah ﷺ, malaikat, keluarga, atau sahabat.
 */
export const NARASI = {
  '01-mulai': 'Assalamu\'alaikum. Ayo kita mendaki Jabal Nur bersama untamu. Ketuk jalannya, dan untamu akan berjalan ke sana.',
  '02-ayo-jalan': 'Ketuk jalan di depan untamu.',
  '03-bagus': 'Masya Allah, bagus sekali!',
  '04-analog': 'Geser lingkaran di bawah layar, dan untamu akan berjalan.',

  '10-fajar-ajak': 'Langit masih gelap, dan lembah belum terlihat jelas. Geser jarimu ke atas, supaya fajar datang.',
  '11-fajar-bantu': 'Geser ke atas, pelan-pelan.',
  '12-fajar-kisah': 'Sekarang semuanya terlihat jelas. Wahyu yang pertama datang kepada Rasulullah ﷺ adalah mimpi yang benar. Setiap mimpi beliau menjadi nyata, sejelas cahaya subuh.',

  '20-bekal-ajak': 'Jalan ke Gua Hira cukup jauh. Masukkan air, kurma, dan roti ke tas untamu.',
  '21-bekal-ajak-tiga-malam': 'Siapkan bekal untuk tiga malam: tiga air, tiga makanan, dan satu selimut.',
  '22-bekal-bantu': 'Ketuk barangnya, atau geser ke tas unta.',
  '23-bekal-berat': 'Yang itu terlalu berat untuk dibawa mendaki.',
  '24-bekal-cukup': 'Yang itu sudah cukup.',
  '25-bekal-kisah': 'Rasulullah ﷺ senang menyendiri di Gua Hira untuk beribadah selama beberapa malam. Beliau membawa bekal. Setelah itu beliau pulang kepada Khadijah, dan mengambil bekal lagi.',

  '30-usia-kisah': 'Rasulullah ﷺ diangkat menjadi nabi ketika berusia empat puluh tahun.',
  '31-usia-ajak': 'Ayo pasang empat batu pijakan di jalan. Satu batu sama dengan sepuluh tahun.',
  '32-usia-ajak-urutan': 'Susun batu waktunya: empat puluh tahun, lalu tiga belas tahun di Makkah, lalu sepuluh tahun di Madinah.',
  '33-usia-bantu': 'Ketuk batunya, atau geser ke jalan.',
  '34-sepuluh': 'Sepuluh.',
  '35-dua-puluh': 'Dua puluh.',
  '36-tiga-puluh': 'Tiga puluh.',
  '37-empat-puluh': 'Empat puluh!',
  '38-usia-lain': 'Bukan batu yang itu. Coba lihat angkanya lagi.',

  '40-iqra-hening': 'Kita sudah sampai di Gua Hira. Sekarang, mari tenang sebentar.',
  '41-iqra-kisah': 'Di Gua Hira, Malaikat Jibril datang membawa wahyu dari Allah, dan berkata, "Bacalah." Rasulullah ﷺ menjawab bahwa beliau tidak bisa membaca. Lalu turunlah ayat-ayat pertama surat Al-\'Alaq.',

  '50-kebaikan-ajak': 'Rasulullah ﷺ pulang dengan hati berdebar. Khadijah meneguhkan beliau, dan menyebut kebaikan-kebaikan beliau. Ayo kita berlatih melakukan kebaikan juga.',
  '51-silaturahmi': 'Menyambung silaturahmi. Antarkan kurma ke tenda keluarga.',
  '52-yang-lemah': 'Menolong yang lemah. Unta ini kelelahan. Turunkan bebannya.',
  '53-yang-tidak-punya': 'Membantu yang tidak punya. Isi mangkuk yang kosong dengan roti.',
  '54-tamu': 'Memuliakan tamu. Hidangkan makanan dan minuman di atas tikar.',
  '55-musibah': 'Menolong yang tertimpa musibah. Tenda ini roboh. Ketuk tendanya sampai berdiri lagi.',
  '56-kebaikan-cari': 'Dengarkan kebaikan yang disebut, lalu cari dan kerjakan yang sesuai.',
  '57-kebaikan-lain': 'Itu untuk kebaikan yang lain.',
  '58-kebaikan-kisah': 'Khadijah berkata kepada Rasulullah ﷺ bahwa Allah tidak akan menghinakan beliau selamanya. Sebab beliau menyambung silaturahmi, menolong yang lemah, membantu yang tidak punya, memuliakan tamu, dan menolong orang yang tertimpa musibah.',

  '60-waraqah-kisah': 'Khadijah lalu membawa Rasulullah ﷺ menemui Waraqah bin Naufal. Waraqah berkata bahwa yang datang itu adalah Namus, yang dahulu Allah turunkan kepada Nabi Musa. Yang dimaksud Namus di sini adalah Malaikat Jibril.',
  '61-jalan-ajak': 'Waraqah bin Naufal sudah tua dan tidak bisa melihat. Ayo berlatih membersihkan jalan, supaya semua orang aman.',
  '62-jalan-bantu': 'Ketuk batu dan ranting berduri di jalan, atau geser ke pinggir.',
  '63-jalan-biarkan': 'Yang itu tidak menghalangi jalan. Biarkan saja.',

  '70-bangkit-kisah': 'Setelah itu, wahyu sempat terhenti. Lalu turunlah surat Al-Muddatstsir. Di dalamnya, Allah memerintahkan Rasulullah ﷺ untuk bangun dan memberi peringatan.',
  '71-cuci-ajak': 'Di surat Al-Muddatstsir ada perintah: bersihkanlah pakaianmu. Ayo kita cuci pakaian kita.',
  '72-cuci-bantu': 'Gosok nodanya dengan jarimu sampai bersih.',
  '73-cuci-jemur': 'Sudah bersih! Sekarang, jemur pakaiannya di tali.',

  '80-tamat': 'Alhamdulillah, perjalanan kita di Bab Gua Hira sudah selesai. Semoga kita bisa meneladani Rasulullah ﷺ.',

  'b1-01-mulai': 'Assalamu\'alaikum. Ayo menyusuri lembah Makkah bersama untamu. Kita akan mendengar kisah Rasulullah ﷺ ketika masih kecil. Ketuk jalannya, dan untamu akan berjalan ke sana.',

  'b1-10-nasab-ajak': 'Ada tiga nampan anyaman. Susun dari yang paling besar.',
  'b1-11-nasab-ajak-nama': 'Dengarkan urutannya: Kinanah, lalu Quraisy, lalu Bani Hasyim. Susun nampannya sesuai urutan itu.',
  'b1-12-nasab-bantu': 'Ketuk nampannya, atau geser ke dalam lingkaran.',
  'b1-13-nasab-lain': 'Yang itu nanti. Cari yang lebih besar dulu.',
  'b1-14-nasab-lain-nama': 'Bukan nama yang itu. Urutannya Kinanah, Quraisy, Bani Hasyim.',
  'b1-15-kinanah': 'Kinanah.',
  'b1-16-quraisy': 'Quraisy.',
  'b1-17-bani-hasyim': 'Bani Hasyim.',
  'b1-18-nasab-kisah': 'Dari keturunan Nabi Ismail, Allah memilih Kinanah. Dari Kinanah, Allah memilih Quraisy. Dari Quraisy, Allah memilih Bani Hasyim. Dan dari Bani Hasyim, Allah memilih Rasulullah ﷺ.',

  'b1-20-lentera-ajak': 'Ada tujuh lentera, satu untuk setiap hari. Ayo nyalakan semuanya.',
  'b1-21-lentera-ajak-urut': 'Nyalakan lentera sesuai urutan hari, mulai dari Ahad.',
  'b1-22-lentera-bantu': 'Ketuk lenteranya, satu per satu.',
  'b1-23-lentera-lain': 'Bukan hari yang itu. Coba lihat lagi.',
  'b1-24-lentera-cari': 'Sekarang, ketuk hari kelahiran Rasulullah ﷺ.',
  'b1-25-ahad': 'Ahad.',
  'b1-25-senin': 'Senin.',
  'b1-25-selasa': 'Selasa.',
  'b1-25-rabu': 'Rabu.',
  'b1-25-kamis': 'Kamis.',
  'b1-25-jumat': 'Jumat.',
  'b1-25-sabtu': 'Sabtu.',
  'b1-26-lentera-kisah': 'Rasulullah ﷺ dilahirkan di Makkah, pada hari Senin. Beliau sendiri yang menyebut harinya, ketika ditanya tentang puasa Senin.',

  'b1-30-kambing-ajak': 'Anak-anak kambing ini haus. Ayo beri mereka susu.',
  'b1-31-kambing-ajak-pilih': 'Anak kambing minum susu, dan kambing besar makan rumput. Beri makan yang ditunjuk lingkaran.',
  'b1-32-kambing-bantu': 'Ketuk makanannya, atau geser ke kambingnya.',
  'b1-33-kambing-lain': 'Bukan yang itu. Anak kambing minum susu, dan kambing besar makan rumput.',
  'b1-34-kambing-kisah': 'Ketika masih bayi, Rasulullah ﷺ disusui oleh Tsuwaibah. Tsuwaibah juga menyusui Abu Salamah. Karena itu, Abu Salamah menjadi saudara sesusuan beliau.',

  'b1-40-dada-kisah': 'Suatu hari, Rasulullah ﷺ yang masih kecil sedang bermain bersama anak-anak lain. Malaikat Jibril datang kepada beliau. Hati beliau dibersihkan dengan air Zamzam, lalu dikembalikan ke tempatnya.',

  'b1-50-ziarah-kisah': 'Rasulullah ﷺ tumbuh sebagai anak yatim, dan Allah melindungi beliau. Di kemudian hari, beliau berziarah ke makam ibunya. Beliau menangis, dan orang-orang di sekitar beliau ikut menangis.',

  'b1-80-tamat': 'Alhamdulillah, perjalanan kita di Bab Masa Kecil sudah selesai. Semoga kita semakin mengenal dan mencintai Rasulullah ﷺ.',

  'b2-01-mulai': 'Assalamu\'alaikum. Ayo menyusuri padang gembala bersama untamu. Kita akan mendengar kisah Rasulullah ﷺ ketika masih muda. Ketuk jalannya, dan untamu akan berjalan ke sana.',

  'b2-10-giring-ajak': 'Kambing-kambing ini terpencar. Ayo giring semuanya ke kandang.',
  'b2-11-giring-ajak-sabar': 'Giring semua kambing ke kandang. Sabar, ya, karena kambing mudah terpencar lagi.',
  'b2-12-giring-bantu': 'Ketuk kambingnya, atau geser ke kandang.',
  'b2-13-giring-lepas': 'Ada yang keluar lagi. Ayo giring dengan sabar.',
  'b2-14-giring-kisah': 'Rasulullah ﷺ bercerita bahwa semua nabi pernah menggembala kambing. Beliau juga pernah. Dahulu, beliau menggembalakan kambing milik penduduk Makkah, dan mendapat upah.',

  'b2-20-timbang-ajak': 'Ayo berlatih jujur. Isi timbangannya dengan kurma, sampai sama berat.',
  'b2-21-timbang-ajak-pas': 'Ayo berlatih jujur. Pilih keranjang yang pas, jangan kurang dan jangan lebih.',
  'b2-22-timbang-bantu': 'Ketuk keranjangnya, atau geser ke timbangan.',
  'b2-23-timbang-lebih': 'Kelebihan. Ketuk satu keranjang untuk mengambilnya lagi.',
  'b2-24-timbang-kisah': 'Sebelum menjadi nabi, Rasulullah ﷺ sudah dikenal jujur. Suatu hari, Abu Sufyan ditanya, apakah beliau pernah dituduh berdusta. Saat itu Abu Sufyan masih memusuhi beliau. Tetapi ia mengakui bahwa beliau tidak pernah dituduh berdusta.',

  'b2-30-dinding-ajak': 'Dinding ini rusak. Ayo bantu menyusun batunya lagi.',
  'b2-31-dinding-ajak-pas': 'Dinding ini rusak. Cari batu yang pas dengan celahnya, mulai dari yang paling bawah.',
  'b2-32-dinding-bantu': 'Ketuk batunya, atau geser ke dinding.',
  'b2-33-dinding-lain': 'Batu itu belum pas. Lihat lagi lebar celahnya.',
  'b2-34-dinding-kisah': 'Ketika kaum Quraisy membangun Ka\'bah, Rasulullah ﷺ ikut bekerja. Beliau mengangkut batu bersama mereka. Saat itu beliau belum menjadi nabi.',

  'b2-40-arafah-kisah': 'Dahulu, ketika berhaji, orang Quraisy tidak ikut wukuf di Arafah. Suatu hari, Jubair bin Muth\'im mencari untanya yang hilang. Ia heran, karena melihat Rasulullah ﷺ sedang wukuf di Arafah, padahal beliau orang Quraisy.',

  'b2-50-khadijah-kisah': 'Rasulullah ﷺ menikah dengan Khadijah. Selama Khadijah masih hidup, beliau tidak menikah dengan wanita lain. Setelah beliau menjadi nabi, Malaikat Jibril membawa kabar gembira, bahwa ada rumah di surga untuk Khadijah.',

  'b2-80-tamat': 'Alhamdulillah, perjalanan kita di Bab Masa Muda sudah selesai. Semoga kita bisa meneladani kejujuran dan kesabaran Rasulullah ﷺ.',
} as const
export type IdNarasi = keyof typeof NARASI
/** Kalimat-kalimat sebuah kisah. Tanda kutip penutup ikut kalimat sebelumnya. */
export const kalimat = (id: IdNarasi): string[] => NARASI[id].match(/\S.*?[.?!]"?(?=\s+[A-Z]|$)/g) ?? [NARASI[id]]
/** Teks sebagian kalimat kisah, atau seluruhnya. */
export const teksNarasi = (id: IdNarasi, sebagian?: number[] | null): string => (sebagian ? sebagian.map((i) => kalimat(id)[i]).join(' ') : NARASI[id])
/** Bentuk yang dibaca narator: tanda ﷺ diucapkan lengkap. */
export const ucapan = (id: IdNarasi, sebagian?: number[] | null) => teksNarasi(id, sebagian).replaceAll('ﷺ', "shallallahu 'alaihi wa sallam")
