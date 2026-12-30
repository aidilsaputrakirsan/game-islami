/**
 * Semua kalimat narator. Nama kunci = nama berkas rekaman di src/narasi (tanpa .mp3).
 * Awalan `b1-` menandai Bab 1, `b2-` Bab 2, dan seterusnya. Tanpa awalan berarti Bab 3 atau kalimat umum (`02`, `03`).
 * Angka pertamanya adalah nomor pos, dan dipakai untuk mengunduh rekaman lebih awal.
 * Narator hanya bercerita. Ia tidak memerankan Rasulullah ﷺ, malaikat, keluarga, atau sahabat.
 * Kalimat `06` sampai `09`, `b1-02`, `b1-03`, dan seterusnya adalah ucapan warga biasa di jalan, dengan suara laki-laki atau perempuan. Dasar haditsnya ada di warga.ts.
 */
export const NARASI = {
  '01-mulai': 'Assalamu\'alaikum. Ayo kita mendaki Jabal Nur bersama untamu. Ketuk jalannya, dan untamu akan berjalan ke sana.',
  '02-ayo-jalan': 'Ketuk jalan di depan untamu.',
  '03-bagus': 'Masya Allah, bagus sekali!',
  '04-analog': 'Geser lingkaran di bawah layar, dan untamu akan berjalan.',
  '05-salam-dulu': 'Ada orang di tepi jalan. Kita sedang berkendara, jadi kita yang memberi salam lebih dulu.',
  '06-salam-jawab': 'Wa\'alaikumussalam warahmatullah.',
  '09-salam-jawab-ibu': 'Wa\'alaikumussalam warahmatullah.',
  '07-makan': 'Makananku cukup untuk berdua. Kalau dibagi, cukup juga untuk bertiga.',
  '08-salam-semua': 'Berbagilah makanan, dan beri salam kepada siapa saja, yang kamu kenal ataupun tidak.',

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

  // Di perjalanan, bukan di dalam kegiatan. Letaknya di jalan ada di perjalanan.ts.
  '42-naik-ajak': 'Jalannya mulai naik. Jabir, sahabat Rasulullah ﷺ, bercerita, kalau jalannya naik, mereka bertakbir. Ayo kita ucapkan juga.',
  '43-takbir': 'Allahu Akbar. Allah Mahabesar.',
  '44-naik-pelan': 'Jalannya naik lagi. Ucapkan pelan saja, karena Allah Maha Mendengar dan Mahadekat.',
  '45-babak-lembah': 'Sekarang kita turun dari gunung, dan kembali ke lembah. Kisahnya belum selesai.',
  '46-turun-ajak': 'Tadi waktu naik, kita bertakbir. Kalau jalannya turun, para sahabat bertasbih. Ayo kita ucapkan juga.',
  '47-tasbih': 'Subhanallah. Mahasuci Allah.',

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
  '64-jalan-iman': 'Jalannya sudah aman untuk semua. Rasulullah ﷺ mengajarkan, menyingkirkan gangguan dari jalan adalah bagian dari iman.',

  '70-bangkit-kisah': 'Setelah itu, wahyu sempat terhenti. Lalu turunlah surat Al-Muddatstsir. Di dalamnya, Allah memerintahkan Rasulullah ﷺ untuk bangun dan memberi peringatan.',
  '71-cuci-ajak': 'Di surat Al-Muddatstsir ada perintah: bersihkanlah pakaianmu. Ayo kita cuci pakaian kita.',
  '72-cuci-bantu': 'Gosok nodanya dengan jarimu sampai bersih.',
  '73-cuci-jemur': 'Sudah bersih! Sekarang, jemur pakaiannya di tali.',

  '80-tamat': 'Alhamdulillah, perjalanan kita di Bab Gua Hira sudah selesai. Semoga kita bisa meneladani Rasulullah ﷺ.',

  '90-batu': 'Ini batu biasa di kaki gunung. Rasulullah ﷺ pernah bercerita, di Makkah ada sebuah batu yang memberi salam kepada beliau, sebelum beliau diutus menjadi nabi. Beliau masih mengenali batu itu.',
  '91-hira': 'Lihat, itu Gunung Hira yang tadi kita daki. Pada suatu hari, Rasulullah ﷺ berada di atasnya bersama beberapa sahabat, lalu gunungnya bergerak. Beliau bersabda, tenanglah, Hira.',

  'b1-01-mulai': 'Assalamu\'alaikum. Ayo menyusuri lembah Makkah bersama untamu. Kita akan mendengar kisah Rasulullah ﷺ ketika masih kecil. Ketuk jalannya, dan untamu akan berjalan ke sana.',

  'b1-02-tamu': 'Silakan singgah kapan saja. Tamu itu harus dimuliakan.',
  'b1-03-minum': 'Untamu sudah minum? Menolong hewan yang haus itu ada pahalanya.',

  'b1-10-nasab-ajak': 'Ini tiga nampan anyamanku. Tolong susun dari yang paling besar, ya.',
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

  'b1-28-babak-lembah': 'Sekarang kita ke pinggir lembah. Di sana ada kandang kambing.',
  'b1-30-kambing-ajak': 'Anak-anak kambingku haus. Tolong beri mereka susu, ya.',
  'b1-31-kambing-ajak-pilih': 'Anak kambingku minum susu, dan yang besar makan rumput. Tolong beri makan satu per satu, ya.',
  'b1-32-kambing-bantu': 'Ketuk makanannya, atau geser ke kambingnya.',
  'b1-33-kambing-lain': 'Bukan yang itu. Anak kambing minum susu, dan kambing besar makan rumput.',
  'b1-34-kambing-kisah': 'Ketika masih bayi, Rasulullah ﷺ disusui oleh Tsuwaibah. Tsuwaibah juga menyusui Abu Salamah. Karena itu, Abu Salamah menjadi saudara sesusuan beliau.',

  'b1-40-dada-kisah': 'Suatu hari, Rasulullah ﷺ yang masih kecil sedang bermain bersama anak-anak lain. Malaikat Jibril datang kepada beliau. Hati beliau dibersihkan dengan air Zamzam, lalu dikembalikan ke tempatnya.',

  'b1-46-babak-ibu': 'Jalannya sekarang sepi. Di depan ada seorang ibu yang membawa air. Ayo kita bantu.',
  'b1-50-ziarah-kisah': 'Rasulullah ﷺ tumbuh sebagai anak yatim, dan Allah melindungi beliau. Di kemudian hari, beliau berziarah ke makam ibunya. Beliau menangis, dan orang-orang di sekitar beliau ikut menangis.',

  'b1-60-air-ajak': 'Kantung airku berat. Tolong gantungkan di kanan dan kiri untamu, ya.',
  'b1-62-air-bantu': 'Ketuk kantung airnya, atau geser ke unta.',
  'b1-63-air-lain': 'Sisi itu sudah penuh. Coba sisi yang satunya, supaya seimbang.',
  'b1-64-air-antar': 'Nah, sudah seimbang. Rumahku tidak jauh dari sini. Ayo kita antar.',
  'b1-65-air-terima-kasih': 'Terima kasih sudah membantuku. Sekarang anak-anakku bisa minum.',
  'b1-66-air-kisah': 'Seorang laki-laki pernah bertanya, siapa orang yang paling berhak ia perlakukan dengan baik. Rasulullah ﷺ menjawab, ibumu. Beliau menjawab begitu tiga kali. Sesudah itu, beliau menjawab, ayahmu.',
  'b1-67-ziarah-ajak': 'Sekarang, mari dengarkan kisah tentang ibunda Rasulullah ﷺ.',

  'b1-90-idzkhir': 'Ini rumput idzkhir. Baunya harum. Penduduk Makkah memakainya untuk atap rumah mereka.',
  'b1-91-ciptaan': 'Di dalam Al-Qur\'an, Allah menyuruh kita memperhatikan unta, langit, gunung, dan bumi. Semuanya ciptaan Allah.',

  'b1-80-tamat': 'Alhamdulillah, perjalanan kita di Bab Masa Kecil sudah selesai. Semoga kita semakin mengenal dan mencintai Rasulullah ﷺ.',

  'b2-01-mulai': 'Assalamu\'alaikum. Ayo menyusuri padang gembala bersama untamu. Kita akan mendengar kisah Rasulullah ﷺ ketika masih muda. Ketuk jalannya, dan untamu akan berjalan ke sana.',

  'b2-02-jual': 'Kalau berjual beli, bersikaplah baik dan mudah. Semoga Allah merahmati orang yang begitu.',
  'b2-03-bangunan': 'Lihat batu-batu ini, saling menguatkan. Orang beriman juga begitu.',

  'b2-10-giring-ajak': 'Kambing-kambingku terpencar. Tolong giring semuanya ke kandang.',
  'b2-11-giring-ajak-sabar': 'Tolong giring semua kambingku ke kandang. Sabar, ya, karena kambing mudah terpencar lagi.',
  'b2-12-giring-bantu': 'Ketuk kambingnya, atau geser ke kandang.',
  'b2-13-giring-lepas': 'Ada yang keluar lagi. Ayo giring dengan sabar.',
  'b2-14-giring-kisah': 'Rasulullah ﷺ bercerita bahwa semua nabi pernah menggembala kambing. Beliau juga pernah. Dahulu, beliau menggembalakan kambing milik penduduk Makkah, dan mendapat upah.',

  'b2-20-timbang-ajak': 'Aku mau menimbang dengan jujur. Tolong isi timbangannya dengan kurma, sampai sama berat.',
  'b2-21-timbang-ajak-pas': 'Aku mau menimbang dengan jujur. Tolong pilih keranjang yang pas, jangan kurang dan jangan lebih.',
  'b2-22-timbang-bantu': 'Ketuk keranjangnya, atau geser ke timbangan.',
  'b2-23-timbang-lebih': 'Wah, kelebihan. Ambil lagi satu keranjang, ya.',
  'b2-24-timbang-kisah': 'Sebelum menjadi nabi, Rasulullah ﷺ sudah dikenal jujur. Suatu hari, Abu Sufyan ditanya, apakah beliau pernah dituduh berdusta. Saat itu Abu Sufyan masih memusuhi beliau. Tetapi ia mengakui bahwa beliau tidak pernah dituduh berdusta.',
  'b2-25-timbang-kurang': 'Masih kurang. Tambah lagi, ya.',

  'b2-26-babak-kabah': 'Sekarang kita ke Makkah. Ayo dengarkan kisah ketika kaum Quraisy membangun Ka\'bah.',
  'b2-30-dinding-ajak': 'Dinding ini rusak. Tolong bantu aku menyusun batunya lagi.',
  'b2-31-dinding-ajak-pas': 'Dinding ini rusak. Tolong cari batu yang pas dengan celahnya, mulai dari yang paling bawah.',
  'b2-32-dinding-bantu': 'Ketuk batunya, atau geser ke dinding.',
  'b2-33-dinding-lain': 'Batu itu belum pas. Lihat lagi lebar celahnya.',
  'b2-34-dinding-kisah': 'Ketika kaum Quraisy membangun Ka\'bah, Rasulullah ﷺ ikut bekerja. Beliau mengangkut batu bersama mereka. Saat itu beliau belum menjadi nabi.',

  'b2-37-babak-padang': 'Sekarang kita keluar dari Makkah, ke padang yang luas. Masih ada dua kisah lagi.',
  'b2-40-arafah-kisah': 'Dahulu, ketika berhaji, orang Quraisy tidak ikut wukuf di Arafah. Suatu hari, Jubair bin Muth\'im mencari untanya yang hilang. Ia heran, karena melihat Rasulullah ﷺ sedang wukuf di Arafah, padahal beliau orang Quraisy.',

  'b2-50-khadijah-kisah': 'Rasulullah ﷺ menikah dengan Khadijah. Selama Khadijah masih hidup, beliau tidak menikah dengan wanita lain. Setelah beliau menjadi nabi, Malaikat Jibril membawa kabar gembira, bahwa ada rumah di surga untuk Khadijah.',

  // Mengembalikan kantung yang terjatuh. `63`–`66`, `68`, dan `69` diucapkan musafir, yang lain narator.
  'b2-60-kantung-temu': 'Lihat, ada tiga kantung terjatuh di jalan. Ayo kita kembalikan kepada pemiliknya.',
  'b2-61-kantung-ciri': 'Perhatikan kainnya, dan perhatikan juga warna talinya.',
  'b2-62-kantung-antar': 'Di depan ada orang-orang yang sedang beristirahat. Mungkin ini milik mereka. Ayo kita tanyakan.',
  'b2-63-kantung-ajak': 'Kantung kami terjatuh di jalan. Apakah kamu menemukannya?',
  'b2-64-kantung-satu': 'Kantungku dari kain putih, dan talinya merah.',
  'b2-65-kantung-dua': 'Kantung temanku juga putih, tetapi talinya biru.',
  'b2-66-kantung-tiga': 'Yang terakhir kainnya bergaris, dan talinya merah.',
  'b2-67-kantung-bantu': 'Ketuk kantungnya, atau geser ke pemiliknya.',
  'b2-68-kantung-lain': 'Bukan yang itu. Coba lihat lagi kain dan talinya.',
  'b2-69-kantung-terima-kasih': 'Alhamdulillah, semuanya kembali. Terima kasih, kamu sudah jujur.',
  'b2-70-kantung-kisah': 'Rasulullah ﷺ mengajarkan, kalau menemukan barang yang hilang, kenali wadah dan talinya, lalu umumkan selama setahun. Kalau pemiliknya datang, kembalikan kepadanya.',
  'b2-71-arafah-ajak': 'Tadi kita mengembalikan barang yang hilang. Sekarang, mari dengarkan kisah tentang seseorang yang mencari untanya yang hilang.',

  'b2-80-tamat': 'Alhamdulillah, perjalanan kita di Bab Masa Muda sudah selesai. Semoga kita bisa meneladani kejujuran dan kesabaran Rasulullah ﷺ.',

  // Dilihat dari dekat. Tidak wajib dan tanpa pertanyaan.
  'b2-90-siwak': 'Ini pohon siwak, dan ini buahnya. Rasulullah ﷺ berpesan, pilihlah yang hitam, karena itu yang paling enak. Para sahabat bertanya, apakah beliau pernah menggembala kambing. Beliau menjawab, ya.',
  'b2-91-unta': 'Unta kuat berjalan jauh dan tahan haus. Kata Rasulullah ﷺ, unta sudah membawa sepatu dan persediaan airnya sendiri. Sepatunya adalah telapak kakinya.',
  'b4-01-mulai': 'Assalamu\'alaikum. Ayo berjalan di antara bukit-bukit Makkah bersama untamu. Kita akan mendengar kisah Rasulullah ﷺ ketika mengajak orang-orang kepada Allah. Ketuk jalannya, dan untamu akan berjalan ke sana.',

  'b4-02-baik': 'Setiap kebaikan itu sedekah. Kebaikan apa yang kamu lakukan hari ini?',
  'b4-03-jalan': 'Kalau ada batu yang menghalangi jalan, singkirkan, ya. Itu juga sedekah.',

  'b4-10-bukit-ajak': 'Ada apa, ya, di balik bukit ini? Geser jarimu ke atas untuk naik.',
  'b4-11-bukit-ajak-cari': 'Dari bawah sini, lembahnya tidak terlihat. Naiklah, lalu cari lima hal di balik bukit.',
  'b4-12-bukit-bantu': 'Geser jarimu ke atas, pelan-pelan.',
  'b4-13-bukit-cari': 'Sekarang lembahnya terlihat. Ketuk apa saja yang kamu temukan di bawah sana.',
  'b4-14-bukit-kisah': 'Suatu hari, Rasulullah ﷺ naik ke Bukit Shafa dan memanggil orang-orang Quraisy. Beliau bertanya, kalau beliau mengabarkan ada pasukan berkuda di lembah, apakah mereka percaya. Mereka menjawab, ya, karena beliau selalu jujur. Lalu beliau memperingatkan mereka tentang azab Allah yang keras.',
  'b4-15-jujur': 'Dari atas bukit tadi, kamu melihat banyak hal. Kalau bercerita kepada teman, ceritakan apa adanya, ya. Rasulullah ﷺ mengajarkan, kejujuran membawa kepada kebaikan, dan kebaikan membawa ke surga.',

  'b4-20-dibela-kisah': 'Ketika Rasulullah ﷺ sedang shalat, seorang musuh datang dan menyakiti beliau. Abu Bakar segera datang menolong, dan mendorong orang itu menjauh. Abu Bakar menegur mereka, mengapa beliau disakiti hanya karena berkata, Tuhanku adalah Allah.',
  'b4-21-babak-kampung': 'Kaum muslimin di Makkah diganggu dan disakiti. Ayo berjalan ke perkampungan, dan dengarkan kisah mereka.',

  'b4-30-perahu-ajak': 'Perahu kecilku mau ke seberang. Tolong antarkan ke sana, ya.',
  'b4-31-perahu-ajak-jalur': 'Tolong bawa perahu kecilku ke seberang. Pilih jalan yang tidak terhalang batu.',
  'b4-32-perahu-bantu': 'Ketuk pelampung yang dekat dengan perahunya.',
  'b4-33-perahu-batu': 'Ada batu di jalan itu. Coba lewat pelampung yang lain.',
  'b4-34-perahu-kisah': 'Di Makkah, kaum muslimin diganggu dan disakiti. Sebagian sahabat lalu hijrah ke negeri Habasyah yang jauh. Ada juga yang datang ke sana naik perahu. Rasulullah ﷺ berkata bahwa orang-orang yang naik perahu itu mendapat dua kali hijrah.',

  'b4-40-air-ajak': 'Air di kendi ini sedikit. Tolong bagi sama rata ke semua mangkuk, ya.',
  'b4-41-air-ajak-jumlah': 'Bagi airnya dengan adil. Satu takar untuk satu orang, sesuai angka di papannya.',
  'b4-42-air-bantu': 'Ketuk mangkuknya untuk menuangkan air.',
  'b4-43-air-cukup': 'Yang ini sudah cukup. Coba lihat, mangkuk mana yang masih kurang.',
  'b4-44-air-kisah': 'Orang Quraisy pernah bersumpah untuk memusuhi keluarga besar Rasulullah ﷺ. Mereka tidak mau berjual beli, dan tidak mau menikah dengan keluarga beliau. Mereka baru mau berhenti kalau Rasulullah ﷺ diserahkan kepada mereka.',

  'b4-50-wafat-kisah': 'Abu Thalib adalah paman Rasulullah ﷺ yang selalu melindungi beliau. Menjelang pamannya wafat, beliau mengajaknya mengucapkan La ilaha illallah. Tetapi pamannya tidak mau. Khadijah, istri beliau, juga wafat, tiga tahun sebelum hijrah.',
  'b4-51-babak-kebun': 'Rasulullah ﷺ juga mengajak orang-orang di luar Makkah. Ayo kita ke kebun, dan dengarkan kisahnya.',

  'b4-60-tanam-ajak': 'Ini biji kurma. Tolong tanam di lubangnya, lalu sirami.',
  'b4-61-tanam-ajak-urut': 'Tanam bijinya, tutup dengan tanah, lalu sirami. Satu per satu, dengan sabar.',
  'b4-62-tanam-bantu': 'Ketuk barangnya, atau geser ke lubang tanam.',
  'b4-63-tanam-lain': 'Belum waktunya. Bijinya dulu, lalu tanah, lalu air.',
  'b4-64-tanam-tumbuh': 'Pohon tidak langsung tinggi. Kita menunggu dengan sabar, sambil berharap kepada Allah.',
  'b4-65-tanam-kisah': 'Suatu hari, Rasulullah ﷺ ditolak oleh orang-orang yang beliau ajak, dan beliau sangat sedih. Malaikat penjaga gunung menawarkan untuk menghukum mereka. Tetapi beliau tidak mau. Rasulullah ﷺ berharap, kelak anak cucu mereka menyembah Allah.',
  'b4-67-tanam-sedekah': 'Lihat, burung-burung datang ke pohon kurma. Rasulullah ﷺ mengajarkan, kalau tanaman seorang muslim dimakan orang, burung, atau hewan, itu menjadi sedekah baginya.',
  'b4-66-babak-malam': 'Hari sudah malam. Kisah-kisah berikutnya juga terjadi pada malam hari.',

  'b4-70-isra-kisah': 'Pada suatu malam, Allah memperjalankan Rasulullah ﷺ dari Masjidil Haram di Makkah ke Masjidil Aqsa di Baitul Maqdis. Beliau mengendarai Buraq, hewan putih yang sekali melangkah bisa sejauh pandangan matanya. Di sana, beliau mengikatnya di gelang yang dulu dipakai para nabi. Lalu beliau masuk ke masjid, dan shalat dua rakaat.',
  'b4-78-miraj-kisah': 'Dari sana, beliau naik ke langit bersama Malaikat Jibril. Di setiap langit, pintunya dibukakan, dan beliau disambut. Beliau bertemu Nabi Adam, Nabi Isa, Nabi Musa, Nabi Ibrahim, dan nabi-nabi yang lain. Lalu beliau sampai di Sidratul Muntaha, pohon yang begitu indah, sampai tidak ada yang bisa menggambarkan keindahannya.',
  'b4-81-waktu-ajak': 'Dulu, orang melihat matahari dan bayangan untuk mengetahui waktu shalat. Ayo geser mataharinya, dan lihat bayangan tongkat ini.',
  'b4-82-waktu-bantu': 'Geser mataharinya pelan-pelan, mengikuti garisnya.',
  'b4-83-subuh': 'Fajar sudah terbit. Ini waktu Subuh.',
  'b4-84-zuhur': 'Matahari sudah condong dari tengah langit. Ini waktu Zuhur.',
  'b4-85-asar': 'Bayangan tongkatnya sudah sepanjang tongkatnya. Ini waktu Asar.',
  'b4-86-magrib': 'Matahari sudah terbenam. Ini waktu Magrib.',
  'b4-87-isya': 'Cahaya merah di langit sudah hilang. Ini waktu Isya.',
  'b4-88-waktu-pesan': 'Rasulullah ﷺ mengumpamakan shalat lima waktu seperti mandi lima kali sehari, di sungai di depan rumah. Tidak ada kotoran yang tersisa. Begitulah Allah menghapus kesalahan dengan shalat.',
  'b4-89-shalat-kisah': 'Pada malam itu, Allah mewajibkan shalat lima puluh kali sehari. Nabi Musa menyarankan beliau untuk memohon keringanan. Beliau memohon berkali-kali, sampai menjadi lima waktu, dan pahalanya tetap seperti lima puluh. Ketika orang Quraisy tidak percaya, Allah memperlihatkan Baitul Maqdis kepada beliau, sehingga beliau bisa menjelaskannya.',

  'b4-80-aqabah-kisah': 'Suatu malam, orang-orang dari Madinah menemui Rasulullah ﷺ di Aqabah. Mereka berjanji setia kepada Islam. Sejak itu, Islam semakin tersebar. Kelak, beliau hijrah ke kota mereka.',
  // Membereskan tenda sebelum kisah Bai'at Aqabah. "Bismillah" diputar di setiap langkahnya.
  'b4-71-malam-ajak': 'Kita berhenti sebentar di tendamu. Sebelum beristirahat, ayo kita bereskan. Setiap mengerjakan satu hal, ucapkan bismillah, ya.',
  'b4-72-bismillah': 'Bismillah.',
  'b4-73-malam-kantung': 'Mulut kantung airnya masih terbuka. Tarik talinya supaya terikat.',
  'b4-74-malam-bejana': 'Bejana ini tidak ada tutupnya. Tidak apa-apa, letakkan saja ranting ini di atasnya.',
  'b4-75-malam-pintu': 'Pintu tendanya masih terbuka. Geser kainnya sampai tertutup.',
  'b4-76-malam-pelita': 'Semuanya sudah rapi. Sekarang, padamkan pelitanya.',
  'b4-77-malam-pesan': 'Lihat, bintangnya semakin jelas. Rasulullah ﷺ mengajarkan, kalau malam tiba, tutuplah pintu, ikat kantung air, tutup wadah air, dan padamkan lampu, sambil menyebut nama Allah.',

  'b4-90-tamat': 'Alhamdulillah, perjalanan kita di Bab Dakwah di Makkah sudah selesai. Semoga kita bisa meneladani kesabaran Rasulullah ﷺ.',

  // Yang bisa dilihat dari dekat di Bab 4. Dasarnya ada di data/lihat.ts.
  'b4-91-kurma': 'Ini pohon kurma. Daunnya tidak gugur, dan banyak manfaatnya. Rasulullah ﷺ mengumpamakan seorang muslim seperti pohon ini.',
  'b4-92-bintang': 'Dulu, orang yang berjalan di malam hari melihat bintang untuk mengetahui arah. Allah menjadikan bintang-bintang sebagai petunjuk di darat dan di laut.',

  'b5-01-mulai': 'Assalamu\'alaikum. Kali ini jalannya panjang, dari bukit batu, menyusuri tepi laut, sampai ke kebun kurma. Kita akan mendengar kisah hijrah Rasulullah ﷺ dari Makkah ke Madinah. Ketuk jalannya, dan untamu akan berjalan ke sana.',

  'b5-02-tangan': 'Makanan yang paling baik itu dari hasil kerja tangan kita sendiri. Apa yang sudah bisa kamu kerjakan sendiri?',
  'b5-03-saudara': 'Sesama muslim itu bersaudara. Siapa yang mau kamu bantu hari ini?',

  'b5-10-ikat-ajak': 'Aku mau pergi jauh. Tolong bungkus bekalku, lalu ikat yang kuat, ya.',
  'b5-11-ikat-bantu': 'Ketuk ujung kainnya, satu per satu.',
  'b5-12-ikat-tali': 'Bekalnya sudah terbungkus. Sekarang ketuk talinya.',
  'b5-13-ikat-kisah': 'Allah mengizinkan Rasulullah ﷺ hijrah ke Madinah, dan Abu Bakar menemani beliau. Asma\', putri Abu Bakar, menyiapkan bekal untuk mereka. Tetapi ia tidak menemukan tali untuk mengikatnya. Maka Asma\' membelah kain ikat pinggangnya, dan bekal itu diikat dengannya.',

  'b5-20-gua-kisah': 'Rasulullah ﷺ dan Abu Bakar bersembunyi di sebuah gua selama tiga malam. Orang-orang yang mencari mereka sampai di dekat gua itu. Abu Bakar khawatir mereka akan terlihat. Rasulullah ﷺ menenangkannya, bahwa Allah bersama mereka berdua.',

  'b5-21-babak-malam': 'Sekarang kita ke bukit batu di luar Makkah. Hari sudah malam.',

  'b5-30-penanda-ajak': 'Batu penanda jalan ini roboh. Tolong susun lagi, ya, supaya tidak ada yang tersesat.',
  'b5-31-penanda-bantu': 'Mulai dari batu yang paling besar. Ketuk batunya, atau geser ke tempatnya.',
  'b5-32-penanda-lain': 'Batu itu masih terlalu kecil. Cari yang paling besar dulu.',
  'b5-33-penanda-kisah': 'Rasulullah ﷺ dan Abu Bakar mengupah seorang penunjuk jalan yang sangat mahir. Setelah tiga malam di gua, mereka berangkat lagi pada waktu subuh. Penunjuk jalan itu membawa mereka lewat jalan di tepi laut.',

  'b5-34-babak-laut': 'Tiga malam sudah berlalu. Subuh datang, dan jalannya sekarang menyusuri tepi laut.',

  'b5-40-suraqah-kisah': 'Seorang penunggang kuda bernama Suraqah mengejar Rasulullah ﷺ. Ketika ia sudah dekat, kaki kudanya terbenam ke dalam tanah. Suraqah lalu meminta damai, dan menawarkan bekalnya. Rasulullah ﷺ tidak mengambilnya, dan hanya meminta agar perjalanan mereka dirahasiakan.',

  'b5-50-teduh-ajak': 'Siang ini panas sekali. Tolong bentangkan kainnya, supaya para musafir bisa berteduh.',
  'b5-51-teduh-bantu': 'Ketuk gulungan kainnya, atau tarik ke arahmu.',
  'b5-52-teduh-kisah': 'Setiap pagi, kaum muslimin di Madinah menunggu kedatangan Rasulullah ﷺ. Mereka baru pulang kalau hari sudah terlalu panas. Ketika beliau tiba, penduduk Madinah gembira sekali. Saat matahari terik, Abu Bakar meneduhi beliau dengan selendangnya.',

  'b5-53-babak-madinah': 'Setelah perjalanan yang jauh, kita sampai di Madinah. Banyak sekali pohon kurmanya.',

  'b5-60-bata-ajak': 'Aku sedang membuat bata untuk rumah tetanggaku. Tolong bantu mencetaknya, ya.',
  'b5-61-bata-bantu': 'Ketuk tanah liatnya, lalu ketuk cetakannya.',
  'b5-62-bata-lain': 'Cetakannya masih penuh. Angkat dulu cetakannya, ya.',
  'b5-63-bata-kisah': 'Di Madinah, Rasulullah ﷺ membangun masjid. Beliau ikut mengangkut bata bersama para sahabat. Sambil bekerja, beliau berdoa untuk kaum Anshar dan Muhajirin. Anshar adalah penduduk Madinah yang menolong, dan Muhajirin adalah orang-orang yang hijrah ke sana.',

  'b5-70-bagi-ajak': 'Tetanggaku baru pindah ke sini. Tolong bagi makanan ini sama rata, untuk rumahku dan rumahnya.',
  'b5-71-bagi-bantu': 'Ketuk makanannya, atau geser ke salah satu nampan.',
  'b5-72-bagi-lain': 'Nampan ini sudah dapat. Coba taruh di nampan yang satunya.',
  'b5-73-bagi-kisah': 'Rasulullah ﷺ mempersaudarakan Abdurrahman bin Auf dengan Sa\'d bin ar-Rabi\'. Sa\'d menawarkan separuh hartanya untuk saudara barunya itu. Abdurrahman mendoakan Sa\'d, lalu bertanya di mana pasar. Ia berdagang di sana, dan pulang membawa keju dan minyak samin.',

  'b5-80-tamat': 'Alhamdulillah, perjalanan kita di Bab Hijrah sudah selesai. Semoga kita bisa meneladani Rasulullah ﷺ, dan saling menolong seperti para sahabat.',

  // Yang bisa dilihat dari dekat di sekitar Ka'bah dan masjid. Dasar haditsnya ada di data/lihat.ts.
  'b5-90-hajar': 'Ini Hajar Aswad, batu di sudut Ka\'bah. Kata Umar bin Khattab, batu ini tidak bisa memberi manfaat. Ia mengusapnya karena pernah melihat Rasulullah ﷺ mengusapnya.',
  'b5-91-pintu': 'Pintu Ka\'bah tinggi dari tanah. Dulu, orang Quraisy yang meninggikannya, supaya mereka bisa memilih siapa yang boleh masuk.',
  'b5-92-hijr': 'Di balik pagar melengkung ini ada Hijr. Hijr termasuk bagian Ka\'bah. Dulu, orang Quraisy kekurangan biaya, jadi bagian ini tidak ikut dibangun.',
  'b5-93-zamzam': 'Ini sumur Zamzam. Dulu, lembah ini tidak punya air. Lalu Allah memunculkan air di sini, untuk Ismail kecil dan ibunya.',
  'b5-94-mirbad': 'Di tanah ini, kurma dijemur sampai kering. Pemiliknya dua anak yatim, Sahl dan Suhail. Mereka ingin memberikan tanah ini kepada Rasulullah ﷺ, untuk dibangun masjid.',
  'b5-95-masjid': 'Masjid Rasulullah ﷺ dulu sederhana sekali. Dindingnya dari bata, atapnya dari pelepah kurma, dan tiangnya dari batang kurma.',
} as const
export type IdNarasi = keyof typeof NARASI
/** Kalimat-kalimat sebuah kisah. Tanda kutip penutup ikut kalimat sebelumnya. */
export const kalimat = (id: IdNarasi): string[] => NARASI[id].match(/\S.*?[.?!]"?(?=\s+[A-Z]|$)/g) ?? [NARASI[id]]
/** Teks sebagian kalimat kisah, atau seluruhnya. */
export const teksNarasi = (id: IdNarasi, sebagian?: number[] | null): string => (sebagian ? sebagian.map((i) => kalimat(id)[i]).join(' ') : NARASI[id])
/** Bentuk yang dibaca narator: tanda ﷺ diucapkan lengkap. */
export const ucapan = (id: IdNarasi, sebagian?: number[] | null) => teksNarasi(id, sebagian).replaceAll('ﷺ', "shallallahu 'alaihi wa sallam")
