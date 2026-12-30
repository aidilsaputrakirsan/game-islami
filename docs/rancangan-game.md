# Rancangan game sirah 3D, tahap 1

Status per 30 Desember 2026: Bab 1 (Kelahiran dan masa kecil), Bab 2 (Masa muda), Bab 3 (Gua Hira), Bab 4 (Dakwah di Makkah), dan Bab 5 (Hijrah) bisa dimainkan sampai tamat. Kalimat narator dan ucapan warganya sudah direkam semua. Kelimanya menunggu uji coba ke anak dan tinjauan ustaz. Isi cerita mengikuti [riset-sirah-tahap-1.md](riset-sirah-tahap-1.md).

## Konsep

Pemain mengantar untanya menyusuri diorama 3D tempat-tempat sirah. Di tiap pos, hadits menjadi sesuatu yang dikerjakan, bukan hanya dibaca. Gamenya untuk anak-anak dan keluarga: cukup mudah untuk anak 5 tahun yang belum lancar membaca, dan hadits lengkapnya tersedia untuk pendamping. Tahap 1 berisi sembilan bab dan 49 peristiwa.

Layar judul menampilkan kesembilan bab. Bab yang belum dibuat diberi tanda "Segera" dan tidak bisa dipilih. Judulnya diambil dari riset. Daftarnya bisa digulir di layar pendek, jadi tombol mulai selalu terlihat. Di HP rebah kartunya dua kolom.

### Kegiatan di Bab 1

| Pos | Yang dikerjakan pemain | Kaitan dengan hadits |
|---|---|---|
| Nasab pilihan | Menyusun tiga nampan anyaman: Kinanah, Quraisy, Bani Hasyim. 5–7 tahun mengurutkan dari yang paling besar. Yang lebih besar mengurutkan namanya | Tiap kelompok dipilih dari dalam kelompok sebelumnya, jadi nampannya makin kecil |
| Lahir pada hari Senin | Menyalakan tujuh lentera hari, lalu mengetuk hari Senin. Untuk 8 tahun ke atas, harinya diacak | Beliau ﷺ menyebut Senin sebagai hari kelahirannya |
| Disusui Tsuwaibah | Memberi susu kepada anak kambing. Kambingnya melangkah ke mangkuk, susunya berkurang, lalu kambingnya boleh dielus. Untuk 8 tahun ke atas, kambing besar diberi rumput | Hanya latihan menyayangi yang kecil. Game menyebutkan bahwa ini bukan bagian dari hadits |
| Hati yang dibersihkan | Tidak dimainkan, hanya dibacakan | Malaikat Jibril mendatangi beliau ﷺ |
| Ziarah ke makam ibunda | Ziarahnya tidak dimainkan, hanya dibacakan. Makam tidak digambarkan. Sebelum sampai ke kitabnya, pemain membantu seorang ibu membawa air | Beliau ﷺ menangis di makam ibunya. Pesan sesudah membantu: ibu adalah orang yang paling berhak diperlakukan dengan baik |

Membantu ibu pembawa air dikerjakan di jalan, bukan di depan kitab (`singgah` di `src/data/bab1.ts`). Di Bab 2 ada satu lagi yang seperti ini, yaitu mengembalikan kantung. Urutan bagiannya diatur di `src/data/singgah.ts`.

1. Pemain menggantungkan empat kantung air di kanan dan kiri unta. Kalau hanya satu sisi yang terisi, untanya miring. Sisi yang sudah penuh menolak kantung berikutnya, dan ibunya menyarankan sisi yang lain. Tidak ada yang bisa rusak atau tumpah.
2. Pemain mengantar airnya ke rumah ibu itu. Untanya berjalan pelan karena membawa beban, dan ibunya berjalan di depan sebagai penunjuk jalan.
3. Unta duduk, kantungnya diturunkan ke tikar, lalu narator membacakan makna [Shahih al-Bukhari 5971](https://shamela.ws/book/1681/8942). Tombolnya baru bisa ditekan setelah naratornya selesai.

- Cara membawa airnya mengikuti [Shahih al-Bukhari 344](https://shamela.ws/book/1681/588): dua kantung kulit besar di kanan dan kiri unta. Hadits itu menceritakan peristiwa lain, jadi peristiwanya tidak dimainkan. Menolong menaikkan barang ke tunggangan disebut sedekah di [Shahih al-Bukhari 2989](https://shamela.ws/book/1681/4733).
- Ibu itu warga biasa tanpa nama. Ia sudah tidak terlihat sebelum narator menyebut ibunda Rasulullah ﷺ, dan namanya di peta "Rumah warga", supaya tidak ada yang mengira keduanya orang yang sama.
- Pesannya diberi judul "Kebaikan di perjalanan" di catatan, terpisah dari hadits ziarah, karena haditsnya bukan bagian dari kisah masa kecil beliau ﷺ.

Selama kisah nasab diceritakan, nampan yang namanya sedang disebut menyala dan yang lain meredup, jadi anak yang belum bisa membaca pun tahu mana yang dimaksud. Selama lentera dinyalakan langitnya senja, supaya cahayanya terlihat. Langit itu tidak berubah ketika hari Senin ditemukan dan selama kisahnya diceritakan. Kalau langit mendadak terang di saat itu, pemain bisa mengira gamenya sedang menggambarkan peristiwa kelahiran beliau ﷺ. Mengelus kambing tidak wajib: kalau pemain diam, kisahnya terbuka sendiri.

Rencana awalnya memakai batu bertuliskan nama. Itu diganti nampan, karena susunan batu di Makkah bisa disangka berhala, dan nampan yang bertumpuk lebih pas menggambarkan "dipilih dari dalam". Ka'bah tidak ditampilkan di bab ini, karena gambar yang ada di game ini berbentuk seperti setelah dibangun kembali oleh Quraisy: pintunya tinggi dan Hijr ada di luar bangunannya ([Bukhari 1584](https://shamela.ws/book/1681/2546)). Pembangunan itu baru diceritakan di Bab 2.

Bab ini terbagi menjadi tiga babak dengan pola yang sama seperti Bab 4 dan Bab 5:

| Babak | Kisah | Dunianya |
|---|---|---|
| Rumah-rumah Makkah | Nasab pilihan, hari Senin | Jalan yang berkelok di antara rumah-rumah |
| Di pinggir lembah | Disusui Tsuwaibah, hati yang dibersihkan | Kandang kambing di tanah lapang yang bisa dikelilingi, dan jalan pintas ke jalan utama |
| Jalan yang sepi | Ziarah ke makam ibunda | Celah lembah yang sempit. Ibu pembawa air menunggu di awal jalannya, dan rumahnya ada di depannya. Setelah itu tidak ada rumah lagi |

Semula kelima kitabnya ada di satu jalan, dan jaraknya hanya 2 sampai 7 detik. Sekarang sekitar 13 detik.

### Kegiatan di Bab 2

| Pos | Yang dikerjakan pemain | Kaitan dengan hadits |
|---|---|---|
| Menggembala kambing | Menggiring lima kambing ke kandang. Untuk 8 tahun ke atas, ada kambing yang keluar lagi: satu kali, atau dua kali untuk remaja dan dewasa | Ibnu Hajar: kambing dipilih karena lemah dan mudah terpencar, jadi menggembala melatih kesabaran |
| Dikenal jujur | Menimbang kurma sampai pas dengan pemberatnya, lalu menekan "Sudah pas". 5–7 tahun menghitung sampai tiga, yang lebih besar menjumlahkan dua pemberat | Hanya latihan jujur. Haditsnya tentang beliau ﷺ yang tidak pernah dituduh berdusta |
| Mengangkut batu untuk Ka'bah | Menyusun lima batu ke celah yang pas di dinding halaman | Beliau ﷺ ikut mengangkut batu bersama kaumnya. Yang disusun pemain bukan Ka'bah |
| Terlihat di Arafah | Wukufnya tidak dimainkan, hanya dibacakan. Arafah tidak digambarkan. Sebelum sampai ke kitabnya, pemain mengembalikan tiga kantung yang terjatuh | Wukuf adalah ibadah. Pesan sesudah mengembalikan: barang temuan dikenali cirinya, diumumkan, lalu dikembalikan |
| Menikah dengan Khadijah | Tidak dimainkan, hanya dibacakan | Keluarga Nabi ﷺ tidak diperankan |

Remaja dan dewasa tetap mendapat kuis setelah kegiatan-kegiatan itu.

Mengembalikan kantung dikerjakan di jalan, seperti membantu ibu pembawa air di Bab 1:

1. Pemain memungut tiga kantung di jalan. Tiap kantung diperlihatkan berputar dari dekat dulu, supaya kain dan warna talinya sempat diperhatikan.
2. Pemain mencari pemiliknya di tempat musafir beristirahat.
3. Musafir menyebutkan ciri kantungnya satu per satu, dan pemain memilih kantung yang cocok. Kantung yang salah kembali ke tempatnya, lalu cirinya disebutkan lagi. Gambar tangan baru membantu setelah pemain diam cukup lama, karena yang ditunjuknya langsung jawabannya.
4. Narator membacakan makna [Shahih Muslim 1722](https://shamela.ws/book/1727/4442), lalu mengajak mendengar kisah di Arafah.

- Kegiatan ini melanjutkan kisah "Dikenal jujur" di babak pertama dengan perbuatan, bukan pertanyaan.
- Kantungnya ditemukan di luar Makkah dan pemiliknya bukan jamaah haji, karena keduanya punya aturan sendiri ([Shahih al-Bukhari 2434](https://shamela.ws/book/1681/3861) dan [Shahih Muslim 1724](https://shamela.ws/book/1727/4449)).
- Musafirnya kehilangan kantung, bukan unta, supaya tidak disangka Jubair bin Muth'im yang mencari untanya. Selama kisah diceritakan, musafir dan untanya tidak terlihat.
- Di game pemiliknya langsung ditemukan. Aturan mengumumkan selama setahun tetap disampaikan narator dan tertulis di kartunya.

Bab ini terbagi menjadi tiga babak:

| Babak | Kisah | Dunianya |
|---|---|---|
| Padang gembala | Menggembala kambing, dikenal jujur | Padang kering di luar Makkah. Kandangnya di tanah lapang yang bisa dikelilingi |
| Di dekat Ka'bah | Mengangkut batu untuk Ka'bah | Bentang yang sama seperti babak Makkah di Bab 5. Tempat Ka'bah berisi tumpukan batu |
| Padang yang luas | Terlihat di Arafah, menikah dengan Khadijah | Padang terbuka dengan bukit di kejauhan, dan tempat musafir beristirahat di awal jalannya. Arafah tidak digambarkan |

Jarak ke tiap kitab sekitar 13 detik. Sebelumnya 2 sampai 8 detik, karena kelima kitabnya ada di satu jalan.

- **Ka'bah baru tampak di kalimat terakhir kisahnya.** Bentuknya memang bentuk setelah dibangun Quraisy, dengan pintu yang tinggi dan Hijr di luar bangunannya ([Bukhari 1584](https://shamela.ws/book/1681/2546)). Sebelum itu di tempatnya hanya ada tumpukan batu. Cara membangunnya tidak digambarkan, karena hadits yang dipakai hanya menyebut batunya diangkut. Ka'bahnya juga tidak bisa dilihat dari dekat di bab ini.
- **Gambar kisahnya berbeda di tiap kalimat.** Kalimat tentang unta yang hilang memperlihatkan jejak unta yang menjauh, tanpa unta dan tanpa orang. Kalimat "Selama Khadijah masih hidup" memperlihatkan padang tanpa rumah, supaya tidak ada rumah yang disangka rumah beliau. Kalimat "Beliau mengangkut batu" memperlihatkan tumpukan batunya dari sudut yang sama dengan Ka'bah di kalimat berikutnya.
- **Rumputnya kering dan jarang.** Gambar sebelumnya terlalu hijau untuk daerah Makkah.

- **Timbangan tidak selesai sendiri.** Pemain boleh terus menambah kurma walaupun sudah pas, jadi ia bisa kelebihan, bisa kurang, dan harus menilai sendiri sebelum menekan "Sudah pas". Penjual kurmanya menanggapi kalau lebih atau kurang. Untuk 5–7 tahun tombolnya berdenyut saat timbangannya seimbang. Kalau 10 detik tidak disentuh, kegiatannya dilanjutkan, supaya anak yang belum bisa membaca tidak tersangkut.
- **Anak kambing mengikuti induknya.** Dua dari lima kambingnya anak kambing. Begitu induknya digiring, anaknya berjalan di belakangnya. Setelah semuanya masuk, dua daun pintu kandangnya menutup. Selama terbuka, kedua daun itu menjadi corong yang menunjukkan arah masuknya. Kambing yang disentuh mengembik.
- **Batunya diambil dari tumpukan.** Lima batu disusun tiga di bawah dan dua di atas, dan tumpukannya berkurang dari atas. Kalau batu yang masih tertindih digeser, batu di atasnya ikut terbawa, jadi tidak ada yang melayang. Batu yang terpasang berbunyi dan mengepulkan sedikit debu. Tukang batunya hanya berdiri di samping dinding dan tidak mengangkut batu, supaya tidak ada yang menyangkanya Rasulullah ﷺ di kisah sesudahnya.
- **Batu dinding sama dari awal sampai terpasang.** Batu di tanah memakai lebar, pahatan, dan warna yang sama dengan batu yang nanti mengisi celah, untuk semua umur. Batu yang lebarnya tidak cocok ditolak. Untuk 5–7 tahun batu yang benar memantul.

### Nama beliau ﷺ di atas kitab

- **Bab 1:** kitab pertama tanpa nama. Setelah pemain menemukan hari Senin, pandangan berpindah ke kitab dan nama beliau ﷺ ditulis pelan-pelan dari kanan ke kiri. Sejak itu semua kitab berikutnya bertuliskan nama beliau. Rujukan namanya [Shahih al-Bukhari 3532](https://shamela.ws/book/1681/5448).
- **Bab lain:** namanya ada di semua kitab sejak awal. Pengecualian Bab 1 diatur lewat `namaDari` di data babnya.

### Kegiatan di Bab 3

| Pos | Yang dikerjakan pemain | Kaitan dengan hadits |
|---|---|---|
| Mimpi yang benar | Menggeser langit dari malam ke subuh sampai lembah terlihat | Mimpi beliau ﷺ "seperti cahaya subuh" |
| Menyendiri di Hira | Mengisi tas unta dengan bekal | Beliau ﷺ membawa bekal ke Hira |
| Usia empat puluh | 5–7 tahun menyusun empat batu menjadi anak tangga yang menanjak, masing-masing sepuluh tahun, lalu untanya naik ke atasnya. Yang lebih besar menyusun garis waktu 40, 13, dan 10 tahun | Beliau ﷺ diutus pada usia 40, lalu 13 tahun di Makkah dan 10 tahun di Madinah |
| Bacalah | Tidak dimainkan. Dunia hening sebelum ayat ditampilkan | Turunnya wahyu |
| Khadijah meneguhkan | Berlatih lima kebaikan di perkemahan | Lima akhlak yang disebut Khadijah |
| Jawaban Waraqah | Menyingkirkan batu dan ranting berduri dari jalan. Sesudahnya kawanan kambing lewat, dan pesannya dibacakan sebelum kisahnya | Waraqah sudah tua dan buta. Menyingkirkan gangguan dari jalan termasuk iman ([Shahih Muslim 35](https://shamela.ws/book/1727/120)) |
| Al-Muddatstsir | Menggosok noda pakaian, membilas sabunnya di baskom, lalu menjemurnya | "Bersihkanlah pakaianmu" (74:4). Dua pemahaman ulama tentang ayat ini ada di [Fathul Bari 8/679](https://shamela.ws/book/1673/5026) |

Barang, tenda, dan jumlah bekal hanya contoh. Game menyebutkannya di panel bacaan.

Bab ini terbagi menjadi dua babak:

| Babak | Kisah | Dunianya |
|---|---|---|
| Mendaki ke Gua Hira | Mimpi yang benar, menyendiri di Hira, usia empat puluh, bacalah | Lembah di kaki Jabal Nur, lalu jalan yang melingkari gunung sampai mulut gua. Langitnya dari malam ke subuh |
| Kembali ke lembah | Khadijah meneguhkan, jawaban Waraqah, Al-Muddatstsir | Lembah dengan perkemahan. Langitnya dari pagi ke siang |

Semula ketujuh kitabnya ada di satu jalan. Setelah kisah di gua, pemain harus menuruni seluruh gunung, lalu tiga kitab terakhirnya berdekatan di lembah. Sekarang jarak ke tiap kitab 12 sampai 14 detik, dan pendakian terakhir ke gua sekitar 18 detik. Pendakian itu sengaja lebih panjang, karena guanya memang di dekat puncak. Kedua babaknya tetap satu jalan tanpa pelataran: jalan gunungnya sempit, dan tidak ada bangunan yang perlu dikelilingi. Awal babak lembah benar-benar menurun, supaya sesuai dengan kalimat "turun dari gunung".

#### Naik bertakbir, turun bertasbih

Di perjalanan Bab 3 narator tiga kali mengajak berzikir: dua kali di tanjakan (takbir) dan sekali di awal lembah yang menurun (tasbih). Dasarnya cerita Jabir di [Shahih al-Bukhari 2993](https://shamela.ws/book/1681/4741) dan adab melembutkan suara di [Shahih al-Bukhari 2992](https://shamela.ws/book/1681/4739). Letaknya diatur di `src/data/perjalanan.ts`.

- Ini hanya ajakan. Tidak ada tombol, nilai, atau hadiah, karena zikir adalah ibadah dan tidak dimainkan.
- Kalimatnya muncul hanya selama untanya berjalan, sekali di tiap tempat, dan tidak memotong narator yang sedang bicara. Tulisan Arab zikir dan label haditsnya ikut tampil.
- Ustaz membolehkan narator mengucapkan zikir di dalam game dan mengajak pemain menirukannya (30 Desember 2026).

#### Pesan setelah membersihkan jalan

Kegiatannya melatih akhlak dari [Shahih Muslim 35](https://shamela.ws/book/1727/120), bukan isi kisah Waraqah. Jadi haditsnya dibacakan sendiri dulu (`pesan` di `src/data/bab3.ts`), lalu kisah Waraqah dibuka. Yang lewat di jalan yang sudah bersih kawanan kambing tanpa penggembala. Orang tua, orang buta, atau satu laki-laki sendirian bisa disangka tokoh di kisahnya. Karena alasan yang sama, tidak ada pejalan di bawah Gunung Hira, dan pejalan di lembahnya selalu berdua.

#### Gambar kisah

Tiap kalimat di Bab 3 punya gambar yang berbeda. Gua Hira diperlihatkan dari luar, dan kalimat tentang ayat yang turun atau penjelasan sebuah kata memakai kitab dari dekat (`lembaran`). Halaman kitabnya kosong dengan bingkai emas, karena tulisannya sengaja tidak ditiru. Mulai Bab 4 halaman itu bisa memuat gambar (`halaman` di datanya). Kalau kartu kisahnya tinggi, seperti kisah Khadijah di HP tegak, gambarnya dinaikkan supaya kitabnya tidak tertutup.

Di semua bab, sudut kamera kisah dipilih supaya tidak ada rumah persis di belakang kitab dan nama beliau ﷺ. Tanpa aturan ini, rumahnya bisa disangka rumah beliau.

### Kegiatan di Bab 4

| Pos | Yang dikerjakan pemain | Kaitan dengan hadits |
|---|---|---|
| Seruan di Bukit Shafa | Menggeser ke atas untuk naik bukit, lalu menemukan lima hal di lembah yang tadinya tidak terlihat | Dari atas bukit, orang bisa melihat dan memperingatkan apa yang tidak terlihat dari bawah |
| Dibela Abu Bakar | Tidak dimainkan, hanya dibacakan | Beliau ﷺ disakiti ketika shalat |
| Hijrah ke Habasyah | Mengantar perahu mainan ke seberang kolam lewat pelampung. Untuk 8 tahun ke atas, pemain memilih sendiri jalur yang tidak terhalang batu | Abu Musa dan rombongannya naik perahu ke Habasyah |
| Boikot kaum Quraisy | Membagi air yang sedikit ke empat mangkuk sampai sama rata. Untuk 8 tahun ke atas, takarannya mengikuti jumlah orang di papan tiap mangkuk, jadi adil tidak selalu berarti sama banyak | Hanya latihan berbagi dengan adil. Haditsnya tentang keluarga beliau ﷺ yang tidak diajak berjual beli |
| Abu Thalib dan Khadijah | Tidak dimainkan, hanya dibacakan | Kisah wafat |
| Ditolak, tetapi tetap berharap | Menanam dua biji kurma, menyiraminya, lalu menunggu pohonnya tumbuh. Untuk 8 tahun ke atas, bijinya ditutup tanah dulu dan urutannya harus benar | Beliau ﷺ berharap keturunan mereka kelak menyembah Allah |
| Isra | Tidak dimainkan, hanya dibacakan | Perjalanan malam dari Masjidil Haram ke Masjidil Aqsa |
| Mi'raj | Tidak dimainkan, hanya dibacakan | Perkara gaib |
| Shalat lima waktu | Menggeser matahari dari sebelum fajar sampai malam, sambil melihat langit dan bayangan sebuah tongkat berubah. Mataharinya berhenti di lima waktu shalat | Awal tiap waktu shalat menurut [Shahih Muslim 612](https://shamela.ws/book/1727/1329) dan [613](https://shamela.ws/book/1727/1332). Kewajiban shalatnya sendiri hanya dibacakan |
| Bai'at Aqabah | Kisahnya hanya dibacakan. Sebelum sampai di kitabnya, pemain membereskan tendanya sendiri: mengikat kantung air, menutup bejana dengan ranting, menutup pintu, lalu memadamkan pelita | Adab malam hari di [Shahih Muslim 2012](https://shamela.ws/book/1727/5182) dan [Shahih al-Bukhari 3280](https://shamela.ws/book/1681/5130). Tidak ada hubungannya dengan malam Bai'at Aqabah |

Bukit yang dinaiki bukan Bukit Shafa, dan game menyebutkannya. Gangguan, boikot, dan penolakan tidak pernah dijadikan permainan. Yang dimainkan adalah sikap baiknya: memperhatikan, berbagi, dan bersabar.

Bab ini terbagi menjadi lima babak dengan pola yang sama seperti Bab 5, dan tiap babak punya dunia 3D sendiri:

| Babak | Pos | Waktu | Yang dilihat di jalan |
|---|---|---|---|
| Di dekat Ka'bah | Seruan di Bukit Shafa, Dibela Abu Bakar | Siang | Bukit dengan lembah kecil di baliknya, dan Ka'bah yang bisa dikelilingi |
| Hari-hari yang berat | Hijrah ke Habasyah, boikot, Abu Thalib dan Khadijah | Siang | Perkampungan, dan kolam di tanah lapang yang bisa dikelilingi |
| Di luar Makkah | Ditolak, tetapi tetap berharap | Sore | Kebun kurma yang bisa dikelilingi |
| Malam di lembah | Isra, Mi'raj, shalat lima waktu | Malam | Lembah, rumah yang menyala lampunya, dan jam matahari |
| Di malam yang lain | Bai'at Aqabah | Malam, lalu fajar di akhir bab | Tenda pemain |

Jarak ke tiap kitab sekitar 12 sampai 13 detik. Malam mendapat babak sendiri karena haditsnya menyebut malam, dan kisah Thaif sebelumnya tidak ikut gelap. Malam Mi'raj dan malam Bai'at Aqabah dipisah menjadi dua babak, supaya tidak disangka terjadi di malam yang sama. Kebunnya hanya tempat latihan menanam, bukan gambaran kota Thaif. Bangunan Ka'bah di jalan tidak disorot selama kisah. Yang dipakai hanya gambar kecil Ka'bah di halaman kitab Isra.

#### Isra dan Mi'raj dalam tiga kitab

Semula satu kitab dengan empat kalimat. Sekarang tiga kitab: Isra, Mi'raj, dan shalat lima waktu.

- **Yang digambar di halaman kitabnya:** Ka'bah pada malam hari, pintu batu dengan gelangnya, dan langit berbintang. Ketiganya ilustrasi yang dilukis di perangkat (`src/dunia/halaman.ts`), jadi tidak menambah berkas. Pintunya tanpa kubah, karena kubah yang dikenal sekarang dibangun setelah masa Nabi ﷺ.
- **Yang tidak digambar:** Rasulullah ﷺ, para nabi, malaikat, Buraq, dan Sidratul Muntaha. Di kalimat tentang Sidratul Muntaha halamannya sengaja kosong, karena haditsnya menyebut tidak ada yang sanggup menggambarkan keindahannya.
- **Jam mataharinya disederhanakan** dan game menyebutkannya, jadi tidak bisa dipakai untuk menentukan waktu shalat yang sebenarnya. Matahari tidak bisa mundur atau melompati satu waktu. Tanda lengkung di mejanya menunjukkan bayangan yang sudah sepanjang tongkatnya, yaitu awal waktu Asar.
- **Kemajuan pemain lama ikut dipindahkan.** Nomor bacaan setelah Isra bergeser dua, jadi simpanan di perangkat naik ke versi 2 (`pindahkan` di `src/toko.ts`).

#### Tenda, burung, dan pohon yang tetap ada

- **Tenda.** Tidak ada orang di sana. Tiga hal pertama boleh dikerjakan dalam urutan apa pun, dan pelitanya selalu terakhir supaya tempatnya masih terang. Di setiap langkah narator mengucapkan basmalah dan tulisan Arabnya tampil. Pemain hanya diajak menirukannya, tanpa tombol dan tanpa nilai.
- **Burung** datang ke pohon kurma setelah pemain selesai menanam, sesuai hadits tentang tanaman yang dimakan burung ([Shahih Muslim 1552](https://shamela.ws/book/1727/3903)).
- **Pohon yang pernah ditanam tetap ada.** Kalau pemain membuka kebun itu lagi di hari lain, dua pohonnya masih berdiri dan makin tinggi setiap hari sampai berbuah. Harinya dihitung dari tanggal di perangkat. Tidak ada pengingat, dan pohonnya tidak pernah layu kalau pemainnya tidak kembali.
- **Bukit di belakang jam matahari dan tenda** direndahkan, supaya langitnya kelihatan.

#### Gambar dan orang di Bab 4

- **Mendaki bukit.** Kameranya ikut naik melewati punggung bukit, lalu menghadap ke lembah. Dulu kameranya menempel di batu, terutama di laptop.
- **Gambar kisah** dibedakan di hampir semua kalimat. Kisah yang tempatnya sengaja tidak ditunjukkan memakai kitab dari dekat, lembah, atau perkampungan.
- **Tidak ada laki-laki sendirian tanpa keterangan.** Pejalan di Bab 3 dan Bab 4 selalu berdua, dan orang yang bisa disapa punya label pekerjaannya. Kebunnya dirawat suami istri, karena kisah di dekatnya tentang Thaif, dan satu atau dua laki-laki di kebun itu bisa disangka Rasulullah ﷺ. Di misi menanam, orang yang duduk di dekat lubang diberi label "Petani kurma".

### Kegiatan di Bab 5

| Pos | Yang dikerjakan pemain | Kaitan dengan hadits |
|---|---|---|
| Bekal dari Asma' | Melipat empat ujung kain ke atas roti dan kurma, lalu mengikatnya dengan tali | Asma' menyiapkan bekal dan mengikatnya dengan belahan ikat pinggangnya |
| Tiga malam di gua | Tidak dimainkan, hanya dibacakan | Beliau ﷺ menenangkan Abu Bakar |
| Penunjuk jalan yang mahir | Menyusun lagi batu penanda jalan yang roboh, dari yang paling besar | Penunjuk jalan membawa rombongan lewat tepi laut. Menunjukkan jalan adalah sedekah |
| Suraqah minta damai | Tidak dimainkan, hanya dibacakan | Pengejaran tidak dijadikan permainan |
| Tiba di Madinah | Membentangkan tiga kain peneduh untuk para musafir | Abu Bakar meneduhi beliau ﷺ dari terik matahari |
| Membangun masjid | Mencetak tiga bata dari tanah liat untuk rumah tetangga | Beliau ﷺ ikut mengangkut bata bersama para sahabat |
| Muhajirin dan Anshar bersaudara | Membagi roti, kurma, dan keju ke dua nampan sampai isinya sama | Sa'd bin ar-Rabi' menawarkan separuh hartanya kepada saudara barunya |

Kegiatannya milik warga biasa, bukan adegan dari hadits, dan game menyebutkannya di catatan tiap pos. Tidak ada rumah yang persis di belakang kitab, supaya tidak disangka rumah di dalam kisahnya.

Bab ini terbagi menjadi empat babak, dan tiap babak punya dunia 3D sendiri:

| Babak | Pos | Waktu | Yang dilihat di jalan |
|---|---|---|---|
| Di Makkah | Bekal dari Asma' | Siang | Ka'bah yang bisa dikelilingi, sumur Zamzam, rumah, dan kambing |
| Malam di bukit batu | Tiga malam di gua | Malam | Bukit batu dan mulut gua |
| Tiga malam kemudian | Penunjuk jalan, Suraqah | Subuh sampai pagi | Laut, perahu, dan burung camar |
| Sampai di Madinah | Tiba di Madinah, membangun masjid, persaudaraan | Siang | Kebun kurma, batu hitam, rumah, tempat menjemur kurma, dan masjid yang bisa dikelilingi |

Rancangan pertamanya memuat semua tempat itu di satu jalan. Jarak antarkitab jadi hanya sekitar 4 detik, sehingga pergantian tempatnya lewat begitu saja. Sekarang jarak ke tiap kitab sekitar 12 sampai 15 detik. Di antara dua babak unta berjalan pergi, layarnya meredup, lalu muncul judul babak berikutnya dan satu kalimat narator. Pemain berjalan sendiri dengan untanya dan tidak pernah digambarkan ikut rombongan Rasulullah ﷺ.

Waktunya mengikuti hadits yang menyebut tiga malam di gua dan berangkat lagi pada waktu subuh. Tempat-tempatnya ilustrasi, bukan peta jalan hijrah.

Ka'bah, gua, dan masjid digambarkan sebagai ilustrasi atas permintaan pemilik game. Yang digambar hanya bangunan atau tempatnya, tanpa orang:

| Gambar | Yang diambil dari hadits | Yang hanya ilustrasi |
|---|---|---|
| Ka'bah | Ditutup kain ([Bukhari 1592](https://shamela.ws/book/1681/2559)), pintunya tinggi dari tanah ([Bukhari 1584](https://shamela.ws/book/1681/2546), [Muslim 1333](https://shamela.ws/book/1727/3169)), dan Hijr sudah ada di luar bangunannya ([Bukhari 1584](https://shamela.ws/book/1681/2546), [Fathul Bari 3/448](https://shamela.ws/book/1673/2115)). Tingginya 18 hasta, sekitar 8,6 meter, menurut riwayat yang dinukil [Fathul Bari 3/442](https://shamela.ws/book/1673/2109) | Warna kain, susunan batu, dan panjang lebarnya, yang memakai ukuran bangunan sekarang (11,7 × 10,1 meter). Berhala di sekitarnya tidak digambarkan |
| Hajar Aswad dan Zamzam | Keduanya disebut di [Bukhari 1605](https://shamela.ws/book/1681/2582) dan [Bukhari 3364](https://shamela.ws/book/1681/5226) | Bentuk batunya, dan bentuk serta letak sumurnya |
| Gua | Ada di Gunung Tsur ([Bukhari 3905](https://shamela.ws/book/1681/5899)), dan orang di dekatnya bisa melihat ke dalam ([Bukhari 3653](https://shamela.ws/book/1681/5576)) | Bentuk batu dan letaknya. Guanya kosong, tanpa merpati dan sarang laba-laba |
| Masjid | Dinding bata tanah liat, atap pelepah, tiang batang kurma ([Bukhari 446](https://shamela.ws/book/1681/751)), dan sisi pintu dari batu ([Bukhari 428](https://shamela.ws/book/1681/720)) | Ukuran dan jumlah tiang. Kubah dan menara tidak digambarkan |
| Tempat menjemur kurma | Tanah masjidnya dulu dipakai menjemur kurma, milik dua anak yatim ([Bukhari 3906](https://shamela.ws/book/1681/5900)) | Tikar, letak kurma, dan dinding rendahnya |

Dinding dan atap masjidnya muncul bertahap selama kisahnya dibacakan. Yang membangunnya tidak ditampilkan. Masjid Quba tidak digambarkan, karena bentuknya tidak disebut di hadits yang dipakai.

Sisi-sisi Ka'bah mengikuti bangunannya sekarang. Dilihat dari depan pintunya, Hajar Aswad ada di sudut kiri, pintunya dekat sudut itu, dan Hijr di sisi kanan. Gambar pertamanya terbalik: Hijr ada di kiri.

#### Area yang bisa dijelajahi

Delapan babak tidak lagi satu jalan lurus. Di Bab 1 ada "Di pinggir lembah", di Bab 2 ada dua babak pertamanya, di Bab 4 ada tiga babak pertamanya, dan di Bab 5 ada "Di Makkah" dan "Sampai di Madinah". Ka'bah, masjid, kandang, kolam, dan kebun punya pelataran sendiri yang bisa dikelilingi, dan jalan ke sana bercabang di pertigaan. Letak Ka'bah, Hijr, dan Zamzam di ketiga bab itu sama.

- **Pemain bebas berjalan.** Arah analog mengikuti layar, dan kameranya menyusul pelan. Dari pertigaan pemain bisa langsung ke kitabnya atau mampir dulu ke pelataran.
- **Anak kecil tidak tersesat.** Mendorong analog lurus ke depan tetap membawa unta sampai ke kitab. Panah dan gambar tangan selalu menunjukkan jalan ke sana, juga saat kitabnya ada di belakang kamera.
- **Bangunannya tidak bisa ditembus.** Unta menyusuri dindingnya, dan kameranya mendekat kalau ada dinding di belakangnya.
- **Tanahnya dibuat kasar,** berupa pasir dan batu seperti jalan biasa, bukan lantai yang rata.
- **Berkeliling di sini bukan thawaf.** Game tidak menghitung putaran, tidak memberi hadiah, dan catatannya menjelaskan hal itu.

Di dekat empat belas hal muncul tombol "Lihat dari dekat": Hajar Aswad, pintu Ka'bah, Hijr, Zamzam, tempat menjemur kurma, dan masjid, lalu rumput idzkhir dan pemandangan ciptaan Allah di Bab 1, pohon siwak dan unta musafir di Bab 2, batu di kaki gunung dan Gunung Hira di Bab 3, serta pohon kurma dan bintang di Bab 4. Kameranya mendekat, narator membacakan satu atau dua kalimat, dan haditsnya tampil. Melihatnya tidak wajib dan tidak mengubah kemajuan. Isinya ada di `src/data/lihat.ts`. Pemandangan ciptaan Allah memakai [QS al-Ghasyiyah 88:17–20](https://quran.com/88/17-20), jadi unta, langit, gunung, dan tanahnya terlihat sekaligus. Ayatnya hanya tampil sebagai teks, dan narator hanya menyampaikan maknanya. Pohon siwak baru bisa dilihat setelah kisah menggembala, karena haditsnya ([Bukhari 5453](https://shamela.ws/book/1681/8155)) menyebut beliau ﷺ pernah menggembala. Unta musafir terlihat dari samping sampai ke telapak kakinya, karena haditsnya ([Bukhari 2372](https://shamela.ws/book/1681/3763)) menyebutnya sebagai sepatu unta. Batu di kaki gunung ([Muslim 2277](https://shamela.ws/book/1727/5873)) adalah batu biasa tanpa tanda apa pun, dan naratornya menyebutkan itu, supaya tidak disangka batu yang memberi salam. Gunung Hira ([Muslim 2417](https://shamela.ws/book/1727/6182)) dilihat dari lembah, tanpa orang di atasnya.

#### Tumbuhan

Daerah Makkah dibuat gersang di semua bab. Pohonnya kecil, berduri, dan jarang. Sisanya semak berduri dan rumput idzkhir. Dasarnya [Bukhari 1834](https://shamela.ws/book/1681/2933), yang menyebut tumbuhan berduri dan idzkhir di tanah haram, dan [Bukhari 1889](https://shamela.ws/book/1681/3017), yang menyebut idzkhir dan jalil dalam syair Bilal. Pohon kurma hanya ada di Madinah dan di kebun luar Makkah di Bab 4. Pohon siwak hanya ada satu, di padang gembala di Bab 2. Dasarnya Bukhari 5453, dan tempatnya di Marr azh-Zhahran, di luar Makkah ([Syarah an-Nawawi 14/6](https://shamela.ws/book/1711/3043)). Buahnya dibesarkan supaya terlihat di layar HP.

Kaktus tidak dipakai. [Asalnya dari benua Amerika](https://gd.eppo.int/reporting/article-5554), jadi belum ada di Makkah pada masa itu.

### Tingkat umur

Sejak 27 Desember 2026 game hanya punya satu versi, dan pilihan umurnya dihilangkan. Versinya memakai tingkat yang paling mudah, yang di kode dan dokumen ini disebut **5–7 tahun**. Sebutan itu hanya patokan perancangan. Kepada pemain, game ini disebut "untuk anak-anak dan keluarga" tanpa angka umur, karena umur lain juga bisa memainkannya.

- Dua tingkat lainnya sudah jadi di Bab 1–4, tetapi disembunyikan. Kode, rekaman, dan ujinya disimpan. Untuk membukanya lagi, tambahkan tingkatnya ke `UMUR_DIBUKA` di `src/toko.ts`, dan pilihannya muncul sendiri di layar judul dan pengaturan.
- Pemain yang dulu memilih umur lain dipindahkan ke versi ini, dan kemajuannya tetap.
- Bab 5 dan seterusnya hanya dibuat dalam satu versi ini: satu ajakan per kegiatan, tanpa kuis.
- Untuk mencoba tingkat yang disembunyikan di `npm run dev`, jalankan `localStorage.setItem('jejak-sirah:semua-umur', 'ya')` di konsol browser, lalu muat ulang.

| Umur | Yang berbeda |
|---|---|
| 5–7 tahun | Kisahnya diceritakan kalimat demi kalimat di dunia 3D, barang yang benar ditandai, tanpa kuis. Hadits lengkap tersedia untuk pendamping |
| 8–12 tahun | Ditambah terjemahan hadits, bekal tiga malam, dan mencari sendiri kebaikan yang disebut |
| Remaja dan dewasa | Ditambah teks Arab, riwayat lain, penjelasan ulama, dan kuis di sebagian pos |

Rujukan hadits tampil di semua umur.

### Kisah untuk umur 5–7 tahun

Anak seumur ini sering tidak mau membaca panel penuh teks atau mendengar penjelasan sampai habis. Karena itu bacaannya tidak dibuka sebagai panel, melainkan diceritakan di atas dunia 3D.

| Cara kerja | Alasan |
|---|---|
| Satu kalimat, satu pemandangan. Teks dan arah kamera berganti bersama suara narator | Gambar yang bergerak searah dengan ceritanya membantu anak memahami cerita ([Takacs dkk., 2015](https://pmc.ncbi.nlm.nih.gov/articles/PMC4647204/)) |
| Tidak ada kuis, benda yang bisa ditekan, atau permainan di tengah kisah | Hiasan interaktif dan permainan di tengah cerita justru mengganggu pemahaman (studi yang sama, dan [meta-analisis 2025](https://doi.org/10.1080/10409289.2025.2571978)) |
| Tombol lanjut redup dan terisi pelan-pelan, lalu menyala setelah narator selesai. Kalimat yang belum terdengar tidak bisa dilompati | Kisahnya selalu tersampaikan utuh. Kalimat yang sudah terdengar boleh diulang lewat titik-titik di kartu. Kalau suara dimatikan, tombolnya menunggu selama waktu membaca |
| Setelah kisahnya selesai, narator tidak mengulang apa pun di jalan | Kisahnya sudah didengar utuh. Dulu kalimat intinya diulang di jalan, dan itu terdengar seperti suara yang salah putar |
| Hadits lengkap ada di tombol "Pendamping", atau "Lihat ayat" kalau ada ayatnya. Rujukan di kartunya berupa teks, bukan tautan | Orang tua dan guru tetap bisa memeriksa sumbernya, dan anak tidak terbawa keluar dari game |

Aturan pemandangannya:

- Yang disorot hanya hasil kegiatan, kitab, jalan di lembah, padang, jejak unta, rumah, gunung, serta Ka'bah, gua, dan masjid. Tokoh di dalam kisah tidak pernah digambarkan.
- Semua warga menghilang selama kisah. Pengecualiannya adegan `warga`, yang memperlihatkan orang biasa di dekat rumah. Adegan ini hanya dipakai di kalimat tentang penduduk Makkah atau orang Quraisy secara umum: satu kalimat di kisah menggembala, satu di kisah Bukit Shafa, dan dua di kisah boikot.
- Unta pemain menepi selama kisah. Di pemandangan lembah dan gunung untanya selalu di luar gambar, supaya tidak disangka unta tokoh di dalam kisah.
- Nama beliau ﷺ hanya tampil saat kitabnya disorot, dan arah kameranya dipilih supaya nama itu tidak bertumpuk dengan unta.

Umur 8 tahun ke atas tetap membaca di panel. Kalau browser tidak mendukung 3D, umur 5–7 tahun juga memakai panel.

### Dasar perancangan

- Pelajaran menyatu dengan permainannya. [Riset Habgood](https://eprints.nottingham.ac.uk/10385) dan [Cutting dan Iacovides](https://eprints.whiterose.ac.uk/189921/1/LearningByDoingCuttingAndIacovides090822.pdf) menemukan hasil belajar yang lebih tinggi dengan cara ini.
- Semua gerakan cukup dengan satu jari, dan setiap barang bisa diketuk atau digeser. [Uji Nielsen Norman Group](https://www.nngroup.com/articles/children-ux-physical-development/) menunjukkan anak 5 tahun kesulitan memakai kontrol dua tangan dan menggeser dengan tepat. Karena itu analog dan tombol aksi tidak pernah harus dipakai bersamaan. Kalau analognya dimatikan di pengaturan, unta berjalan ke jalan yang diketuk.
- Petunjuk disampaikan lewat suara dan gambar tangan, lalu diulang kalau pemain diam. Ini mengikuti [panduan Sesame Workshop](https://joanganzcooneycenter.org/publication/best-practices-designing-touch-tablet-experiences-for-preschoolers/).
- Setiap model dilihat dari semua sisi sebelum dipakai, supaya tidak ada bentuk yang bisa disalahartikan anak. Karena itu untanya punya rahang, surai, telinga, dan rumbai yang jelas, kurmanya berwarna keemasan lengkap dengan tangkainya, dan biji kurmanya bertunas.
- Tidak ada kalah, waktu habis, atau nilai. Barang yang salah kembali ke tempatnya.

Studi-studi itu bukan tentang sirah, jadi prototipe ini tetap perlu dicoba langsung ke anak.

### Suara narator

Teksnya ada di [naskah-narator.md](naskah-narator.md) dan [tambahannya](naskah-narator-bab-3-tambahan.md) untuk Bab 3, [naskah-narator-bab-1.md](naskah-narator-bab-1.md) dan [tambahannya](naskah-narator-bab-1-tambahan.md) untuk Bab 1, [naskah-narator-bab-2.md](naskah-narator-bab-2.md) dan [tambahannya](naskah-narator-bab-2-tambahan.md) untuk Bab 2, [naskah-narator-bab-4.md](naskah-narator-bab-4.md) dan [tambahannya](naskah-narator-bab-4-tambahan.md) untuk Bab 4, [naskah-narator-bab-5.md](naskah-narator-bab-5.md) untuk Bab 5 beserta warganya, [naskah-narator-warga.md](naskah-narator-warga.md) untuk warga di jalan, dan [naskah-narator-warga-kegiatan.md](naskah-narator-warga-kegiatan.md) untuk warga yang menemani kegiatan. Rekaman MP3 ditaruh di `src/narasi` dan langsung dipakai. Semua kalimat Bab 1 sampai Bab 5 sudah ada rekamannya, 225 berkas: 165 suara narator dan 60 suara warga. Ucapan warga dikeraskan saat diputar karena rekamannya lebih pelan dari narator, tetapi hanya sejauh puncaknya tidak pecah. Kalau nanti ada kalimat baru yang belum direkam, kalimatnya dibacakan suara bahasa Indonesia bawaan perangkat, atau tampil sebagai teks saja kalau perangkatnya tidak punya suara itu. Petunjuk suara selalu menunggu narator selesai bicara. Ayat Al-Qur'an tidak pernah dibacakan suara mesin.

Narator, angin, dan ketukan memakai satu `AudioContext` di `src/audio.ts`. Safari di iPhone hanya mengizinkan suara yang dibuka lewat sentuhan, sedangkan banyak kalimat muncul karena unta sampai di tujuan. Context cukup dibuka sekali saat menekan "Mulai", lalu semua kalimat boleh berbunyi. Kalau suara terputus karena telepon atau pindah aplikasi, sentuhan berikutnya menyalakannya lagi dan kalimat yang tertunda tetap dibacakan.

### Kontrol

Di perangkat sentuh, analog dan tombol aksi menyala sejak awal untuk semua umur. Di laptop, pemain memakai tetikus atau papan tombol, dan analognya bisa dinyalakan lewat pengaturan kalau layarnya bisa disentuh.

| Keadaan | Perilaku |
|---|---|
| Analog didorong ke depan | Unta maju. Dorongan ringan membuatnya berjalan pelan |
| Analog digeser ke kiri atau kanan | Unta membelok dan berjalan ke sisi itu di layar |
| Analog ditarik ke bawah | Unta berbalik sambil melangkah, lalu berjalan ke arah kamera. Kameranya mundur menjaga jarak, tidak berputar, dan sedikit menunduk supaya tanah di depan unta terlihat |
| Analog dilepas saat unta menghadap kamera | Setelah 0,7 detik kameranya pindah pelan ke belakang unta |
| Mendekati kitab tujuan | Unta dibelokkan pelan-pelan ke kitabnya dan berhenti di sana, jadi anak cukup mendorong lurus |
| Unta sampai | Tombol besar berganti menjadi "Mulai" atau "Baca" dan menyala |
| Tombol besar ditekan di depan kitab | Unta berjalan ke tempat menunggunya dan duduk dulu, lalu kegiatan atau kisahnya terbuka. Lamanya sekitar 2 sampai 3 detik |
| Umur 5–7 tahun, tombolnya tidak ditekan selama 4 detik | Kegiatannya dimulai sendiri |
| Kegiatan dibatalkan lewat "Nanti dulu" | Tombolnya tetap menyala selama unta belum pergi dari tempat duduknya, walaupun kitabnya belasan meter dari situ |
| Pemain diam | Gambar tangan menunjukkan gerakan analog, atau tombol aksi kalau unta sudah sampai |
| Analog dimatikan | Kegiatan langsung dimulai saat unta sampai, seperti sebelumnya |

Arah analog selalu sama dengan arah di layar. Dasarnya:

- Kontrol yang dihitung dari arah tokohnya (tank controls) umum di game 3D tahun 1990-an dan dikritik kaku. Setelah itu kamera bebas menjadi [standar](https://en.wikipedia.org/wiki/Tank_controls_(video_games)), dan tokohnya bergerak ke arah yang didorong menurut kameranya.
- Kalau tokohnya berjalan ke arah kamera, kameranya tidak ikut berbalik. Di Dark Souls, menurut [pengembang di forum Unreal](https://forums.unrealengine.com/t/third-person-camera-that-aligns-to-movement-direction/1642), ia hanya terdorong sedikit ke samping, lalu pelan-pelan kembali ke belakang tokohnya. Di Red Dead Redemption 2, tombol mundur [membuat kudanya berbalik](https://steamcommunity.com/app/1174180/discussions/0/4594180031261722687) menurut pemainnya.
- Kamera yang kembali ke belakang tokohnya menunggu dulu [beberapa saat setelah masukan terakhir](https://docs.unity3d.com/Packages/com.unity.cinemachine@3.1/manual/CinemachineOrbitalFollow.html). Game ini tidak punya analog kanan untuk memutar kamera, jadi langkah ini wajib ada.
- Bagian tengah analog yang mati tidak dipotong begitu saja. Kekuatannya [mulai lagi dari nol di tepinya](https://www.gamedeveloper.com/disciplines/doing-thumbstick-dead-zones-right), supaya untanya tidak menyentak.

Sebelumnya, tarikan ke bawah langsung memutar pandangan 180 derajat. Akibatnya jempol menunjuk ke bawah sementara untanya berjalan ke atas layar.

Di perjalanan, tombol di seberang analog dipakai untuk bermain dengan unta:

| Tombol | Yang terjadi | Papan tombol |
|---|---|---|
| Duduk atau Berdiri (besar) | Unta menekuk kaki depan dulu, baru kaki belakang. Saat berdiri urutannya terbalik, seperti unta sungguhan | Spasi |
| Beri makan | Unta menunduk dan merumput sekitar 4 detik | E |
| Elus unta | Unta menoleh ke pemain dan mengangguk | Q |
| Lari | Lebih cepat 1,6 kali sampai analognya dilepas | Shift, ditahan |
| Beri salam (menggantikan tombol besar di dekat orang) | Membuka percakapan dengan orang itu | Enter |

- Kamera bergeser ke samping selama unta duduk, makan, atau dielus, karena dari belakang gerakannya tertutup badan. Kamera memilih sisi yang lebih lapang.
- Unta yang duduk berdiri sendiri saat pemain mendorong analog, atau mengetuk jalan kalau analognya dimatikan.
- Selama kegiatan dan kisah, unta duduk menunggu, apa pun cara bermainnya.
- Bentuk duduknya dihitung di `sikapDuduk` dalam `src/dunia/hewan.ts`, sehingga lutut dan telapaknya tidak menembus tanah.

Analog dan tombol aksi menghilang selama kegiatan dan kisah, karena di sana pemain menyentuh barangnya langsung. Browser tidak mengirim `click` untuk jari kedua selama jari pertama masih menahan analog, jadi tombol aksi juga menerima `pointerup`.

### Dari atas punggung unta

Ikon mata di atas layar, atau tombol V, memindahkan kamera ke punggung unta. Pilihan ini juga ada di pengaturan dan tersimpan. Bawaannya tetap dari belakang unta, karena di sana anak lebih mudah melihat jalannya.

| Keadaan | Perilaku |
|---|---|
| Unta berjalan | Leher, kepala, dan tali kekangnya bergerak, dan pandangan berayun mengikuti langkahnya |
| Unta duduk atau berdiri | Pandangan ikut turun atau naik, condong ke depan dan ke belakang seperti menunggang sungguhan |
| Unta makan | Penunggang melongok ke samping supaya kepala untanya kelihatan |
| Analog ke kiri atau kanan | Menjadi tali kekang: unta berbelok di tempat selama ditahan. Setelah dilepas, unta dan pandangannya tetap di arah itu. Mendorong ke atas berarti maju ke arah yang dilihat, dan di tepi jalan untanya menyusuri tepinya |
| Analog serong ke depan | Unta maju sambil berpindah sisi jalan |
| Analog ditarik ke bawah | Unta mundur pelan dan pandangan tetap ke depan, seperti [kuda di Minecraft](https://minecraft.wiki/w/Horse). Pemain tidak bisa melihat ke belakang, jadi mundurnya sengaja pelan |
| Jari digeser di layar | Menengok ke kiri, kanan, atas, atau bawah. Tanpa analog, mengetuk atau menahan jari berarti berjalan |
| Kegiatan dan kisah | Kamera kembali ke pandangan biasa, lalu naik lagi sesudahnya |
| Perangkat meminta gerakan dikurangi | Ayunannya dimatikan, supaya pemain yang mudah pusing tetap nyaman |

Tulisan nama beliau ﷺ disembunyikan kalau segaris dengan kepala unta atau tidak muat utuh di layar.

### Warga dan percakapan

Jalan dan rumah di Bab 1, 2, 4, dan 5 ditempati warga biasa: ada yang mengobrol, mengambil air, duduk di tikar, dan lewat. Di Bab 3 orangnya hanya ada di kaki gunung dan di lembah. Di lereng, di Gua Hira, dan saat hari gelap tidak ada siapa-siapa.

- **Menyapa.** Tiap bab punya dua orang yang bisa disapa. Pemain memberi salam lebih dulu karena ia berkendara ([Shahih al-Bukhari 6232](https://shamela.ws/book/1681/9331)), orangnya menjawab, lalu menyampaikan satu adab. Hadits yang menjadi dasarnya selalu tampil di kartu. Menyapa tidak wajib untuk menamatkan bab. Penimba air di Bab 1, penjual kurma di Bab 4, dan pemetik kurma di Bab 5 perempuan. Di Bab 2 dan 3 semuanya laki-laki, termasuk musafir di padang, supaya tidak ada yang disangka Khadijah.
- **Menemani kegiatan.** Beberapa kegiatan ditemani seseorang, misalnya pemilik kambing atau tukang batu. Permintaan tolong dan tanggapannya diucapkan orang itu, dengan gambar kecilnya di sebelah teks. Petunjuk menyentuh layar, kisah, nasab, dan lima kebaikan tetap dibacakan narator tanpa gambar orang. Gambarnya hanya tampil untuk kalimat yang sudah direkam dengan suara warga (`SUARA_WARGA` di `src/data/warga.ts`), supaya suara dan orangnya selalu sama. Naskahnya ada di [naskah-narator-warga-kegiatan.md](naskah-narator-warga-kegiatan.md). Lentera, fajar, usia, dan hening tidak ditemani.
- **Ucapan.** Ucapan warga adalah kalimat game untuk pemain, bukan kutipan orang di masa itu. Kalimat yang menyebut Rasulullah ﷺ, keluarga beliau, sahabat, atau tokoh lain di dalam kisah selalu milik narator (`ucapanWarga` di `src/data/warga.ts`).
- **Letak.** Orang yang bisa disapa selalu lebih dari 7 meter dari kitab, supaya tulisan nama beliau ﷺ tidak pernah tampak seperti nama orang itu. Kalau dari kamera keduanya tetap segaris, tulisannya disembunyikan.

Jenis pakaiannya mengikuti yang disebut di hadits shahih. Warna dan potongannya ilustrasi.

| Pakaian | Dasar |
|---|---|
| Gamis, serban, sirwal, burnus, khuf | [Shahih al-Bukhari 1542](https://shamela.ws/book/1681/2484) |
| Kain bergaris dari Yaman (hibarah) | [Shahih al-Bukhari 5813](https://shamela.ws/book/1681/8701) |
| Kerudung perempuan | [Shahih al-Bukhari 4758](https://shamela.ws/book/1681/7024) dan [4759](https://shamela.ws/book/1681/7025) |
| Sandal bertali | [Shahih al-Bukhari 5857](https://shamela.ws/book/1681/8767) |

### Pengaturan

Ikon gerigi ada di layar judul dan di kanan atas selama bermain, jadi cukup sekali tekan. Isinya:

- **Suara:** nyala atau mati, volume narator, serta volume angin dan ketukan.
- **Kontrol:** analog, letaknya di kiri atau kanan, ukurannya, dan getar. Getar hanya ada di Android, karena iPhone tidak mengizinkannya untuk halaman web.
- **Tampilan:** naik di punggung unta, hemat baterai (tanpa bayangan, ketajaman lebih rendah, 30 gambar per detik), gambar lebih halus, dan layar penuh.
- **Aplikasi** dan tombol untuk mengembalikan pengaturan awal.

Pengaturannya disimpan di perangkat. Nilai yang rusak diganti nilai bawaan satu per satu.

### Gambar lebih halus

Dicoba dulu di Bab 5 "Di Makkah". Setelah lancar di HP, dipasang di semua babak. Gaya gambarnya tidak berubah, hanya ditambah:

- **Tekstur pasir dan batu** di tanah, gunung, batu lepas, gua, dinding rumah, batu alas Ka'bah, dan pagar Hijr. Unta dan kambing punya tekstur bulu, dan mangkuk, kendi, serta tempayan punya tekstur tanah liat. Batu dinding di Bab 2, batu pemberat, dan batu bibir sumur bertekstur batu, dan timbangan, pintu kandang, serta tiang sumur berserat kayu. Semua tekstur itu ikut bergerak bersama bendanya. Batu pipih yang disusun pemain di Bab 5 tetap polos. Kain dan pintu Ka'bah, Hajar Aswad, dan orang tidak diberi tekstur.
- **Debu** yang melayang di sekitar pemain, dan pasir halus yang mengalir di atas tanah. Di kebun, padang rumput, dan tepi laut debunya lebih sedikit, dan di tanah yang hijau pasirnya tidak mengalir. Debunya digambar sebelum tulisan nama beliau ﷺ, jadi tidak pernah menutupinya.
- **Langit** dengan peralihan warna yang lebih halus, awan tipis yang bergerak pelan, dan gunung jauh yang memudar ke warna langit di belakangnya. Awannya ikut berwarna saat subuh, dan hampir tidak terlihat di malam hari.

Tekstur dan awannya dihitung sekali di perangkat, sekitar 50 milidetik di laptop, jadi tidak ada berkas tambahan yang diunduh. Debu, pasir, dan awan diam kalau perangkatnya meminta gerakan dikurangi. Semuanya mati selama hemat baterai menyala. Kalau gamenya tersendat, ketajamannya dikurangi dulu, lalu gambar halusnya mati sendiri, dan terakhir bayangannya. Selama mati sendiri, pengaturannya mengatakan begitu, dan menyalakannya lagi berarti mencoba lagi dengan gambar penuh.

iPhone dalam Mode Daya Rendah (ikon baterainya kuning) hanya memberi 30 gambar per detik ke semua halaman web, seringan apa pun gamenya. Dulu keadaan ini disangka tersendat, sehingga gambar halusnya mati di semua bab. Sekarang, sebelum mengurangi apa pun, gamenya berhenti menggambar sekitar seperempat detik. Kalau jedanya tetap panjang, HP-nya yang membatasi dan kualitas gambarnya dipertahankan. Hitungannya ada di `src/dunia/irama.ts`, dan `?ukur` menampilkan batasnya.

| Ukuran layar, diukur di MacBook Air M5 di semua babak | Tanpa | Dengan |
|---|---|---|
| Laptop, 2560 × 1520 | 1,7 sampai 2,2 ms per gambar | 2,2 sampai 2,9 ms per gambar |
| HP, 585 × 1170 | 0,45 sampai 0,61 ms per gambar | 0,56 sampai 0,72 ms per gambar |

Batas untuk 60 gambar per detik adalah 16,7 ms. Babak percobaannya termasuk yang terberat, yaitu 0,69 ms di ukuran HP. Untuk mengukur di HP, tambahkan `?ukur` di akhir alamat game. Di kiri atas muncul jumlah gambar per detik sekarang, dibandingkan dengan menit pertama.

Awan volumetrik dan motion blur tidak dipakai. Awan volumetrik terlalu berat untuk HP, dan motion blur bisa membuat pusing.

### Peta

Peta satu bab dilihat dari atas, satu gambar per babak, di kelima bab. Dibuka dari Menu, dari penunjuk arah di kiri atas, atau dengan tombol M. Dunianya berhenti selama peta dibuka.

| Keputusan | Alasan |
|---|---|
| Layar sendiri, bukan peta kecil di pojok | Di HP tegak bagian atas dan bawah layar sudah terisi, dan peta kecil [tidak boleh menutupi area bermain](https://www.gamedeveloper.com/disciplines/-where-should-we-place-the-mini-map-) |
| Arah petanya tetap, hanya tanda untanya yang berputar | Untuk tempat luas yang sering dilewati, peta yang diam [lebih memudahkan mengingat denahnya](https://gamedeveloper.com/design/minimap-rotation) |
| Seluruh babak langsung muat, tanpa digeser atau diperbesar | Peta yang harus digulir perlu [daftar tempat sebagai gantinya](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/112) |
| Kitab dibedakan dengan centang dan nomor, tempat dengan gambar dan nama | Keterangan [tidak boleh bergantung pada warna saja](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/103) |
| Dilihat agak miring, 55 derajat | Tegak lurus, Ka'bah dan rumah hanya kelihatan atapnya |

- Yang ditandai hanya kitab, tempat, dan unta pemain. Tidak ada tanda untuk Rasulullah ﷺ, keluarga, atau sahabat. Di bawahnya selalu ada tulisan "Gambar ilustrasi, bukan letak dan jarak sebenarnya".
- Babak yang belum dicapai tetap bisa dilihat, dengan tanda "Belum sampai". Di Madinah, tempat menjemur kurma berganti menjadi masjid setelah kisah pembangunannya tuntas. Begitu juga tumpukan batu di Bab 2, yang berganti menjadi Ka'bah. Di Bab 1 Ka'bah tidak ada di peta, dan makam serta Arafah tidak disebut di peta mana pun.
- Gambarnya difoto dari dunia 3D-nya sendiri oleh `scripts/foto-denah.mjs`, karena babak yang tidak sedang dimainkan tidak punya dunia untuk difoto di HP. Kesembilan belas gambarnya berjumlah 0,9 MB. Letak tandanya ikut dihitung di sana. Gunung di kejauhan tidak ikut difoto, dan di babak yang luas tanahnya diperluas supaya tepinya tidak kelihatan.
- Kalau bentang alamnya berubah, jalankan `node scripts/foto-denah.mjs`. `tests/denah.test.ts` gagal kalau letak tandanya ketinggalan, tetapi tidak bisa mengenali bangunan atau warna yang berubah.
- Rumah di peta selalu bernama "Rumah warga", karena tidak ada rumah yang menggambarkan rumah siapa pun di dalam kisah.
- Bab baru mendapat peta dengan menambahkan nama tempatnya di `src/data/denah.ts`, lalu menjalankan skrip yang sama.

### Bentuk unta

Unta pemain dan unta di perkemahan Bab 3 dibuat menyerupai unta Arab sungguhan. Sebelumnya badannya tersusun dari delapan tabung bersudut, jadi sambungan kakinya patah dan warnanya rata.

- **Badannya satu kulit yang menyatu**, dengan punuk, otot bahu dan paha, bantalan di dada dan lutut, dan telapak berjari dua. Bulu panjangnya ada di tenggorokan, tengkuk, ubun-ubun, dan dagu.
- **Warnanya tidak rata.** Lekukan lebih gelap, dan surai, ujung punuk, lutut, dan ujung ekor lebih tua. Kalau gambar lebih halus menyala, kulitnya bertekstur bulu yang ikut bergerak bersama badannya.
- **Wajahnya tetap tidak dirinci**: tanpa mata, lubang hidung, dan mulut. Bentuknya dilihat dari semua sisi, saat berdiri, berjalan, duduk, makan, dan menoleh.
- **Bebannya hampir sama.** Dibandingkan dengan unta sebelumnya, bebannya naik paling banyak 0,08 ms per gambar di ukuran HP, dan tidak terukur di ukuran laptop.

Kulitnya dihitung sekali oleh `scripts/pahat-unta.mjs` dan disimpan di `src/dunia/pahatanUnta.ts` (sekitar 115 KB), jadi HP tidak menghitungnya lagi. Kalau `src/dunia/irisUnta.ts` atau bentuk di skrip itu diubah, jalankan lagi skripnya.

### Bentuk kambing, tanah, dan barang

- **Kambing** dibuat dengan cara yang sama seperti unta: satu kulit yang menyatu dan digerakkan tulang, bertelinga menjuntai, dan tanpa rincian wajah. Yang dewasa bertanduk dan berjanggut. Kulitnya dihitung oleh `scripts/pahat-kambing.mjs` dari `src/dunia/irisKambing.ts`, dan disimpan di `src/dunia/pahatanKambing.ts` (19 KB). Alat pahat yang dipakai bersama unta ada di `scripts/pahat.mjs`.
- **Tanah dan gunung** tidak lagi bersudut segitiga. Lekukannya halus, celahnya lebih gelap, dan retakan batunya mengikuti lereng.
- **Batu** di dekat jalan lebih bulat, sedangkan batu yang jauh di gunung dibuat lebih sederhana.
- **Pohon berduri dan semak** berdaun dari ranting-ranting kecil, bukan gumpalan polos.
- **Pohon kurma** punya pelepah dengan anak daun, batang beruas bekas pelepah, dan tandan buah. Pohon yang ditanam pemain tumbuh dengan pelepah yang terbuka satu per satu. Pohon di Madinah memakai bentuk yang sama.
- **Burung, tenda, dan jam matahari** di Bab 4 dibuat dari bentuk sederhana. Burungnya tanpa mata, dan semuanya digambar dengan dua panggilan saja. Cahaya pelitanya bukan sumber cahaya sungguhan, hanya pendar yang mengikuti permukaan pasir, supaya ringan di HP.
- **Air** di kolam dan mangkuk Bab 4 beriak, memantulkan warna langit, dan berkilau terkena matahari. Riaknya dihitung di kartu grafis, jadi hampir tidak menambah beban. Kolamnya bertepi batu, dangkal di pinggir, dan punya dermaga kayu kecil.
- **Mangkuk, kendi, tempayan, nampan, dan lentera** dibulatkan. Isi mangkuk bisa berkurang mengikuti lekuk dindingnya.
- **Bunyi** langkah unta, embikan, tegukan, dan api lentera dihitung di perangkat seperti bunyi ketukan, tanpa berkas dan tanpa nada musik. Langkah unta tidak berbunyi selama kisah diceritakan.

Diukur di MacBook Air M5, versi sebelumnya dan versi ini digambar bergantian di tempat yang sama:

| Tempat | Sebelum | Sesudah |
|---|---|---|
| Bab 1, rumah-rumah Makkah, ukuran HP | 0,66 ms, 284 ribu segitiga | 0,64 ms, 259 ribu segitiga |
| Bab 1, di pinggir lembah, ukuran HP | 0,66 ms, 157 panggilan gambar | 0,67 ms, 113 panggilan gambar |
| Bab 1, di pinggir lembah, ukuran laptop | 2,84 ms, 204 panggilan gambar | 2,90 ms, 129 panggilan gambar |
| Bab 5, Madinah, ukuran laptop | 2,70 ms, 520 ribu segitiga | 2,79 ms, 489 ribu segitiga |

### Jejak kaki unta

Unta pemain meninggalkan jejak di pasir, supaya tanahnya terasa lembut dan pemain bisa melihat jalan yang sudah ia lewati.

- Bentuknya mengikuti telapak unta: lebar, bulat, terbelah di depan, dengan dua kuku. Jejaknya muncul tepat saat kakinya menapak, dan sisi yang terkena matahari lebih terang.
- Disimpan 160 jejak, kira-kira 100 meter terakhir. Yang paling lama memudar lebih dulu. Di batu dan di rumput jejaknya lebih samar.
- Hanya unta pemain yang meninggalkan jejak. Jejaknya digambar sebelum tulisan nama beliau ﷺ, jadi tidak pernah menutupinya.
- Selalu menyala, juga selama hemat baterai, karena semuanya satu gambar. Dengan 160 jejak di layar, bebannya naik dari 0,60 ke 0,61 ms per gambar di ukuran HP, dan tidak terukur di ukuran laptop.

### Dipasang sebagai aplikasi (PWA)

Game bisa dipasang di layar utama dan dimainkan tanpa internet. Daftar berkasnya ditulis `vite.config.ts` ke `sw.js` saat build, dari contoh di `scripts/sw.js`.

| Bagian | Cara kerja |
|---|---|
| Kode, gaya, font, ikon, dan peta (sekitar 3,1 MB) | Disimpan saat game pertama kali dibuka |
| Rekaman narator (sekitar 29 MB) | Disimpan saat diputar, atau sekaligus lewat Pengaturan. Kalau gamenya sudah dipasang, semuanya disimpan sendiri, kecuali HP sedang menghemat kuota |
| Versi baru | Halaman terbaru didahulukan, dan `sw.js` diminta dengan nomor versinya karena Cloudflare menyimpan berkas itu sampai 4 jam. Kalau internetnya putus atau lebih dari 3,5 detik, dipakai versi yang tersimpan |
| Android | Pengaturan, lalu "Pasang game". Kalau tombolnya tidak muncul, lewat menu browser |
| iPhone | Bagikan, lalu Tambah ke Layar Utama. Gamenya perlu dibuka sekali dari ikonnya selagi ada internet, karena simpanannya terpisah dari Safari |
| Tautan untuk dibagikan | https://myst-tech.com/jejak-sirah/?pasang langsung membuka layar "Pasang Jejak Sirah" |

Tidak ada browser yang mengizinkan game terpasang tanpa ketukan pemain, jadi `?pasang` hanya menyiapkan layarnya:

- **Laptop (Chrome dan Edge):** tombol "Pasang game" langsung siap, lewat [`navigator.install`](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/install).
- **Android (Chrome):** langkah-langkah lewat menu browser tampil lebih dulu. Tombolnya menggantikan langkah itu setelah Chrome mengizinkan, yaitu setelah halamannya [diketuk sekali dan dibuka 30 detik](https://web.dev/articles/install-criteria).
- **iPhone:** tidak ada tombol pasang untuk halaman web, jadi yang tampil langkah lewat tombol Bagikan.
- Layarnya bisa dilewati dengan "Main tanpa memasang", dan tidak muncul kalau game dibuka dari ikonnya.

Browser hanya mengizinkan mode ini di alamat `https`. Alamat `http` situsnya juga melayani game tanpa dialihkan, jadi `index.html` memindahkan pemain ke `https` dan membawa kemajuannya. Cache dihapus hanya kalau namanya berawalan `jejak-sirah:`, karena domainnya dipakai aplikasi lain juga.

### Layar HP

| Keadaan | Perilaku |
|---|---|
| Chrome Android | Menekan "Mulai" membuka layar penuh dan mengunci layar rebah. Pilihan di pengaturan untuk keluar atau masuk lagi |
| iPhone, Safari maupun Chrome | [Layar penuh](https://developer.mozilla.org/docs/Web/API/Element/requestFullscreen) dan [kunci arah layar](https://developer.mozilla.org/docs/Web/API/ScreenOrientation/lock) tidak tersedia untuk halaman web. Pemain disarankan memutar HP. Bilah browser hilang kalau game dibuka dari ikon di layar utama |
| Layar tegak | Tetap bisa dimainkan, dengan sudut pandang yang dilebarkan |

- Selama analog menyala, menyentuh tanah tidak menjalankan unta, supaya untanya tidak pergi karena sentuhan yang tidak disengaja. Orang yang sudah dekat tetap bisa disapa dengan mengetuknya. Mengetuk jalan menjadi cara berjalan di laptop, dan di HP yang analognya dimatikan.
- Tanpa analog, ketukan di tanah di belakang unta membuatnya berbalik dan berjalan ke sana. Pandangannya baru menyusul setelah untanya berhenti, sama seperti dengan analog.
- Setelah sebuah bacaan selesai, pandangan otomatis menghadap pos berikutnya, termasuk saat harus turun dari gua.
- Kotak teks tidak menangkap sentuhan, kecuali ikon pengerasnya.
- Saat berjalan, yang tampil hanya panah, jarak, pengaturan, menu, dan kontrolnya. Judul bacaan tampil 5 detik di awal, lalu mengecil. Catatan, panduan, dan pilihan bab ada di menu.
- Di layar tegak, teks narator berada di atas analog. Di layar rebah, teksnya di antara analog dan tombol aksi.
- Untuk umur 5–7 tahun, teks narator mengecil menjadi ikon pengeras setelah kalimatnya terdengar sampai habis. Kalau suara dimatikan, teksnya tetap utuh.
- Tombol yang tampak kecil tetap punya daerah sentuh minimal 44 piksel, karena jari anak belum tepat.
- Cubitan untuk memperbesar halaman dimatikan, karena sering tidak sengaja dan membuat layar tersangkut membesar.

### Watermark

Tulisan `myst-tech.com` tampil tegak di tepi kiri layar, di layar judul, saat bermain, dan saat kisah. Jalur tepi itu selalu kosong, jadi tulisannya tidak menutupi tombol, teks hadits, atau nama beliau ﷺ. Kodenya di `src/ui/Watermark.tsx`.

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
| `npm run uji:e2e` | Memainkan game otomatis di Chrome (laptop dan HP) dan WebKit (iPhone). WebKit dipasang sekali dengan `npx playwright install webkit` |
| `npm run sumber` | Mengunduh ulang teks sumber ke `data/sumber` |

## Menerbitkan

Alurnya ada di `.github/workflows/pages.yml`. Setiap push ke `main` diuji, dibangun, lalu terbit di GitHub Pages, alamatnya `https://myst-tech.com/jejak-sirah/`. Kalau ujinya gagal, versi lama tetap tayang. Ikonnya dibuat dari [logo.png](logo.png); `ikon-512-aman.png` punya tepi lebih lebar karena Android memotongnya menjadi lingkaran. Halamannya diberi `noindex` karena untuk sementara dipakai pribadi. Hapus baris itu di `index.html` kalau nanti dibuka untuk umum.

Sekali saja di awal, setelah push pertama: buka Settings → Pages di GitHub, pilih Source **GitHub Actions**, lalu jalankan ulang alurnya dari tab Actions.

## Batasan tampilan

| Aturan | Dasar |
|---|---|
| Rasulullah ﷺ, para nabi, dan malaikat tidak ditampilkan dalam bentuk apa pun: tubuh, siluet, bayangan, cahaya, atau suara | Majma' Fiqh Rabithah mengharamkan penggambaran para nabi dan sahabat ([teks keputusan](https://islamqa.info/ar/answers/163107)); Darul Ifta Mesir juga mengharamkan pemeranan para nabi ([fatwa 13236](https://dar-alifta.org/ar/fatwa/details/13236)) |
| Sahabat dan keluarga Nabi juga tidak ditampilkan | Diperselisihkan. Darul Ifta Mesir membolehkan sebagian sahabat dengan syarat, sedangkan Majma' Fiqh melarang. Game memakai pendapat yang lebih hati-hati |
| Warga biasa boleh tampil, dengan wajah polos tanpa mata, hidung, dan mulut. Mereka tidak bernama, dan menghilang selama kisah, kecuali di kalimat tentang penduduk Makkah atau orang Quraisy secara umum | Ustaz yang ditanya pemilik game membolehkan karakter manusia asalkan tanpa wajah dan mata (Desember 2026). Izin itu tidak menyebut sahabat atau keluarga Nabi, jadi dua aturan di atas tetap berlaku. Orang disembunyikan saat kisah supaya tidak disangka tokohnya |
| Tulisan emas "محمد ﷺ" ada di atas kitab, tidak pernah di atas unta atau orang. Tulisannya tidak bercahaya, dan memudar selama kegiatan, saat segaris dengan unta atau orang di layar, atau saat akan terpotong tepi layar | Tulisan itu judul kisahnya, bukan penanda tempat beliau berada. Unta digerakkan pemain, jadi nama di atasnya akan memberi kesan pemain menggerakkan beliau ﷺ. Fatwa khusus tentang tulisan nama di game belum ditemukan, jadi ini kehati-hatian dan perlu ditanyakan ke ustaz |
| Penanda pos berupa kitab di atas rehal, bukan titik cahaya | Cahaya di dalam gua bisa disalahartikan sebagai simbol malaikat atau Nabi ﷺ |
| Pemain selalu menjadi dirinya sendiri. Untanya milik pemain, bukan unta siapa pun di dalam kisah | Pemain tidak memerankan Nabi ﷺ atau sahabat |
| Wahyu, ibadah, dan wafatnya Nabi ﷺ tidak dijadikan permainan | Menjaga adab |
| Badan unta dan kambing dibuat menyerupai aslinya. Keduanya tanpa rincian wajah: tidak ada mata, lubang hidung, atau mulut | [Islam Q&A 310089](https://islamqa.info/ar/answers/310089) mengecualikan gambar digital dan mainan anak dari larangan menggambar makhluk bernyawa. Tetap perlu ditanyakan ke ustaz |
| Perang tidak dimainkan. Pemain mempelajari medan dan pelajarannya | Menjaga adab dan menghindari ucapan atau adegan karangan |
| Tanpa musik. Game memakai suara angin, ketukan kayu, langkah unta, embikan kambing, dan narator | [Islam Q&A 310089](https://islamqa.info/ar/answers/310089) mensyaratkan game bebas musik |

Fatwa yang khusus membahas game sirah 3D belum ditemukan. Keputusan Majma' Fiqh juga menolak alasan "demi dakwah" untuk pemeranan, jadi konsep ini sebaiknya ditunjukkan ke ustaz atau MUI sebelum dirilis.

## Tech stack

| Bagian | Pilihan | Alasan |
|---|---|---|
| Bahasa dan build | TypeScript 7, Vite 8, Node 22 | Hasil build berupa file statis |
| 3D | Three.js 0.188 langsung, tanpa React Three Fiber | Unduhan paling kecil di pengukuran di bawah, dan adegan game ini cukup sederhana untuk ditulis langsung |
| Renderer | WebGL 2 | [Panduan Three.js](https://threejs.org/manual/pages/webgpurenderer.html) masih menyebut WebGPURenderer eksperimental dan menyarankan WebGLRenderer untuk aplikasi WebGL 2 |
| Antarmuka | React 19, Tailwind CSS 4 | Panel hadits dan teks Arab kanan-ke-kiri lebih mudah dibuat di HTML daripada di kanvas 3D |
| Simpanan | Zustand, localStorage | Progres tersimpan di browser, tanpa login |
| Data sirah | TypeScript, divalidasi Zod saat uji | Build gagal kalau ada kutipan tanpa rujukan atau berbeda dari sumbernya |
| Gerak dan medan | Kode sendiri, tanpa mesin fisika | Unta hanya berjalan di jalur, dan barang bergerak ke tujuan yang pasti |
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

Isi bab ada di `src/data/bab1.ts` sampai `src/data/bab5.ts`, daftarnya di `src/data/bab.ts`, dan aturannya di `src/data/skema.ts`. Tiap pos memuat:

| Bagian | Isi |
|---|---|
| `kutipan` | Teks Arab dan rujukannya. `sumber` menunjuk ke berkas di `data/sumber` |
| `terjemah` | Terjemahan Indonesia dan sumbernya |
| `terkait` | Daftar riwayat shahih lain yang melengkapi (opsional) |
| `ulama` | Penjelasan ulama beserta teks Arabnya (opsional) |
| `status` | Hanya `shahih` atau `pendapat-ulama` |
| `kisah` | Kalimat narator, kunci di `src/data/narasi.ts` |
| `adegan` | Pemandangan untuk tiap kalimat kisah di tampilan 5–7 tahun: `karya` (hasil kegiatan), `kitab`, `lembaran` (kitab dari dekat), `lembah` (jalan), `padang` (tanpa rumah), `jejak` (jejak unta yang menjauh), `kampung`, `warga`, `gunung`, `tengara` (Ka'bah, gua, atau masjid), atau `bahan` (tempat yang sama sebelum dibangun) |
| `kegiatan` | Kegiatan 3D di pos itu (opsional), dibuat di `src/dunia/kegiatan*.ts` |
| `singgah` | Judul, tujuan, dan pesan berhadits untuk kegiatan yang dikerjakan di jalan sebelum kitabnya (opsional). Urutannya di `src/data/singgah.ts` |
| `kuisBesar` | Remaja dan dewasa tetap mendapat kuis setelah kegiatannya (opsional) |
| `catatan` | Bagian kegiatan yang hanya contoh (opsional) |
| `tantangan` | Soal memilih atau mengurutkan, dengan penjelasan jawabannya |

Untuk menambah bacaan, tambahkan sumbernya di `scripts/ambil-sumber.mjs`, jalankan `npm run sumber`, lalu tulis pos barunya. `npm run cek` akan gagal kalau kutipannya tidak ada di sumber.

Untuk menambah bab:

1. Tulis datanya di `src/data/babN.ts`, lalu daftarkan di `src/data/bab.ts` dan hapus dari `BAB_NANTI`.
2. Tambahkan bentang alamnya di `src/dunia/medan.ts` dengan nomor yang sama: jalur, tinggi tanah, letak pos, arah matahari, dan kamera judul. Hanya satu bentang yang aktif dalam satu waktu, dan dunia 3D dibuat ulang saat bab diganti.
3. Tulis kalimat naratornya di `src/data/narasi.ts` dengan awalan `bN-`.

Detik pergantian kalimat di tiap rekaman kisah ada di `src/data/jeda.ts`. Kalau sebuah rekaman kisah diganti, angkanya harus diukur lagi dari tengah jeda bicaranya. Uji data hanya memeriksa jumlah dan urutannya, jadi ketepatannya perlu didengarkan.

Kemajuan tiap bab disimpan terpisah di `localStorage`, kunci `jejak-sirah`. Simpanan lama dari masa ketika game hanya berisi Bab 3 (`jejak-sirah:bab3`) dipindahkan otomatis.

## Apresiasi

Setiap bacaan yang tuntas memasang satu keping berwarna pada bintang bersudut delapan (khatam), pola geometri yang lazim di seni Islam. Kepingnya tampil sekitar tiga detik di antara dua kegiatan, lalu hilang sendiri. Saat bab tamat, semua keping terpasang berurutan, dan di bawahnya ada daftar kisah yang sudah dikenal. Tiap kisah bisa didengarkan lagi, jadi anak yang belum lancar membaca juga bisa mengulang. Bintang tiap bab tersimpan di layar judul.

| Pilihan | Alasan |
|---|---|
| Keping menandai kisah yang sudah dikenal, bukan poin, koin, atau peringkat | Hadiah seperti stiker dan bintang bisa menurunkan minat belajar jangka panjang kalau dipakai sebagai pengendali, terutama pada anak ([tinjauan di Education Sciences, 2023](https://www.mdpi.com/2227-7102/13/7/668)) |
| Muncul di antara kegiatan, tidak pernah di tengahnya | Suara, permainan, dan hiasan yang menarik perhatian anak di tengah cerita atau kegiatan dinilai paling bermasalah di aplikasi edukasi ([wawancara penelitinya di Association for Psychological Science](https://www.psychologicalscience.org/publications/observer/obsonline/qa-with-pspi-authors.html)) |
| Tidak disebut pahala, dan jumlahnya tidak bisa ditambah dengan mengulang | Game tidak menilai ibadah atau keimanan pemain |
| Tanpa kembang api dan sorak | Beberapa bab berakhir dengan kisah yang sedih, seperti ziarah ke makam ibunda |

## Hasil uji Bab 1 sampai Bab 5

- 651 uji isi, medan, peta, narasi, soal kegiatan, warga, bentuk dan gerak unta, kambing, jejak, dan tekstur lulus.
- 375 uji permainan otomatis lulus di Chrome dan WebKit. 2 dilewati di WebKit, karena cubitan dan sentuhan dua jari hanya bisa ditiru di Chrome. Tesnya mengetuk dan menggeser di titik yang ditunjuk gambar tangan, di ukuran laptop, HP tegak, dan HP rebah.
- Tampilan kisah umur 5–7 tahun diperiksa di tiap kalimat: kitab dan nama beliau ﷺ tidak tertutup kartu, unta pemain tidak ikut tersorot, dan kalimat berganti bersama suaranya. Tampilan ini belum dicoba ke anak.
- Selama analog ditarik ke bawah kameranya tidak berputar, dan kiri atau kanan di analog selalu sama dengan kiri atau kanan di layar, juga saat unta menghadap kamera. Dari punggung unta, ke bawah berarti mundur pelan dan ke samping berarti membelok.
- Di kelima bab jarak ke tiap kitab dan pergantian babak ikut diuji, begitu juga pembangunan masjid yang bertahap di Bab 5. Beban gambar terberatnya di babak Madinah, sekitar 445 ribu segitiga di ukuran HP. Bab 4 sampai 340 ribu, atau sekitar 360 ribu kalau pohon yang pernah ditanam sudah tumbuh, dan Bab 1 sampai Bab 3 di bawah 340 ribu. Area Ka'bah, kandang, masjid, kolam, dan kebun diuji dengan dikelilingi penuh memakai analog: unta dan kameranya tidak pernah masuk ke bangunan.
- Semua kitab di kelima bab bisa dicapai hanya dengan mendorong analog lurus ke depan, dan di HP tegak juga hanya dengan mengetuk tempat yang ditunjuk gambar tangan. Analog, tombol aksi, dan teks tidak saling menutupi di lima ukuran layar, dari 320 piksel sampai tablet.
- Mode tanpa internet diuji di Chrome: game terbuka, bisa dimainkan, dan naratornya bersuara. Pemasangan di iPhone dan Android sungguhan belum dicoba.
- Aturan suara iPhone hanya ditiru di laptop, jadi perbaikannya masih perlu dipastikan di iPhone sungguhan.
- Sekitar 60 fps di Chrome otomatis (tanpa jendela) pada MacBook Air, untuk kelima bab. Kecepatan di HP sungguhan belum diukur. Rumah-rumah di Bab 1 dan Bab 2 digabung menjadi beberapa mesh saja, supaya bebannya di HP tidak jauh dari Bab 3.
- Kode game sekitar 500 kB setelah gzip, termasuk bentuk unta dan kambingnya, dan belum termasuk font dan rekaman suara.
- Kalau browser tidak mendukung WebGL, bacaan tetap bisa dibuka dalam mode baca.

## Urutan pengerjaan

1. ~~Fondasi proyek, skema data, dan validasi rujukan.~~ Selesai.
2. ~~Bab 3 versi baca.~~ Selesai.
3. ~~Prototipe diorama sentuh: fajar, bekal, dan lima kebaikan.~~ Selesai.
4. Uji coba ke anak dan tinjauan ustaz.
5. ~~Kegiatan untuk tiga pos sisanya di Bab 3.~~ Selesai, dan babnya terbagi menjadi dua babak.
6. ~~Bab 1 dan pilihan bab.~~ Selesai dalam tiga babak, termasuk rekaman naratornya.
7. ~~Bab 2.~~ Selesai dalam tiga babak, termasuk rekaman naratornya.
8. ~~Analog, tombol aksi, pengaturan, dan PWA.~~ Selesai, termasuk rekaman naratornya.
9. ~~Bab 4.~~ Selesai dalam lima babak, termasuk rekaman naratornya.
10. ~~Bab 5.~~ Selesai dalam empat babak, termasuk rekaman suaranya.
11. Empat bab lainnya dengan pola yang sama.
12. Uji ulang di iPhone dan Android sungguhan, lalu rilis.
