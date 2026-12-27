import type { Bab } from './skema'

/** Teks Arab dan terjemahan dikutip apa adanya dari data/sumber. Jangan diubah tanpa memperbarui sumbernya. */
export const bab5: Bab = {
  nomor: 5,
  judul: 'Hijrah',
  gambar: 'Diorama perjalanan dari Makkah, melewati bukit batu dan tepi laut, sampai ke Madinah',
  mulai: 'b5-01-mulai',
  tamat: 'b5-80-tamat',
  babak: [
    { judul: 'Di Makkah', dari: 0, gambar: 'kota' },
    { judul: 'Malam di bukit batu', dari: 1, gambar: 'bukit', ucap: 'b5-21-babak-malam' },
    { judul: 'Tiga malam kemudian', dari: 2, gambar: 'laut', ucap: 'b5-34-babak-laut' },
    { judul: 'Sampai di Madinah', dari: 4, gambar: 'kebun', ucap: 'b5-53-babak-madinah' },
  ],
  ilustrasi: 'Bentuk bukit, laut, kebun, rumah, dan warganya adalah ilustrasi, bukan peta jalan hijrah. Ka\'bah, gua, dan masjid digambar menurut sedikit keterangan yang ada di hadits. Sudut Hajar Aswad, pintu, dan Hijr mengikuti letaknya yang masih ada sekarang, sedangkan warna, bentuk batu, dan jarak ke rumah-rumahnya hanya ilustrasi. Berjalan mengelilingi Ka\'bah di game ini hanya untuk melihat-lihat, bukan thawaf. Ketiga tempat itu digambarkan tanpa orang di dekatnya, dan berhala yang dulu ada di sekitar Ka\'bah tidak digambarkan. Masjid Quba juga tidak digambarkan, karena bentuknya tidak disebut di hadits yang dipakai. Tidak ada rumah di sini yang menggambarkan rumah siapa pun di dalam kisah. Langit malam dan subuh hanya mengikuti haditsnya, yang menyebut tiga malam di gua dan berangkat lagi pada waktu subuh.',
  penutup: {
    ringkasan: "Kamu sudah mengenal kisah hijrah Rasulullah ﷺ dari Makkah ke Madinah: bekal yang diikat Asma', tiga malam di gua, penunjuk jalan yang mahir, Suraqah yang berubah menjadi penolong, gembiranya penduduk Madinah, membangun masjid, sampai persaudaraan Muhajirin dan Anshar. Semua haditsnya tersimpan di catatan.",
    takDimuat: {
      teks: "Syair \"Thala'al badru 'alaina\" sering diceritakan sebagai sambutan penduduk Madinah saat hijrah. Al-'Iraqi dan Ibnu Hajar menjelaskan bahwa sanadnya terputus jauh, dan sebagian ulama mengaitkannya dengan kepulangan dari Tabuk. Karena itu, syair ini tidak dimuat sebagai kisah hijrah. Yang shahih adalah kegembiraan mereka, dan itu sudah kamu dengar.",
      label: "Ma Sya'a wa Lam Yatsbut, hlm. 87",
      url: 'https://shamela.ws/book/97932/86',
    },
  },
  pos: [
    {
      id: 'bekal-dari-asma',
      judul: "Bekal dari Asma'",
      tempat: 'Makkah',
      kutipan: {
        arab: 'صَنَعْتُ سُفْرَةً لِلنَّبِيِّ ﷺ وَأَبِي بَكْرٍ، حِينَ أَرَادَا الْمَدِينَةَ، فَقُلْتُ لِأَبِي: مَا أَجِدُ شَيْئًا أَرْبِطُهُ إِلَّا نِطَاقِي، قَالَ: فَشُقِّيهِ، فَفَعَلْتُ، فَسُمِّيتُ ذَاتَ النِّطَاقَيْنِ',
        rujukan: { label: 'Shahih al-Bukhari 3907', sumber: 'bukhari-3907' },
      },
      terjemah: {
        teks: "Aku membuatkan bekal perjalanan untuk Nabi shallallahu 'alaihi wasallam dan Abu Bakar ketika keduanya hendak berangkat hijrah menuju Madinah. Aku katakan kepada bapakku; \"Aku tidak mendapatkan sesuatu untuk mengikat melainkan kain ikat pinggangku\". Bapakku berkata; \"Potonglah kain ikat pinggang itu\". Maka aku melakukannya. Dari situlah kemudian aku dijuluki dengan Dzatin Nithaqain (Wanita yang mempunyai dua potongan ikat pinggang)",
        sumber: 'hadithprophet-34570',
      },
      terkait: [{
        teks: 'Beliau ﷺ berangkat setelah diizinkan Allah. Ketika Abu Bakar meminta ikut menemani, beliau menjawab, "Ya."',
        arab: 'فَإِنِّي قَدْ أُذِنَ لِي فِي الْخُرُوجِ',
        rujukan: { label: 'Shahih al-Bukhari 3905', sumber: 'bukhari-3905' },
      }, {
        teks: 'Di riwayat lain, belahan yang satu untuk mengikat kantong air, dan yang satunya untuk mengikat bekal.',
        arab: 'فَشُقِّيهِ بِاثْنَيْنِ فَارْبِطِيهِ: بِوَاحِدٍ السِّقَاءَ وَبِالْآخَرِ السُّفْرَةَ',
        rujukan: { label: 'Shahih al-Bukhari 2979', sumber: 'bukhari-2979' },
      }, {
        teks: "Tentang gambar Ka'bah: sebelum puasa Ramadhan diwajibkan, Ka'bah ditutup dengan kain pada hari Asyura.",
        arab: 'وَكَانَ يَوْمًا تُسْتَرُ فِيهِ الْكَعْبَةُ',
        rujukan: { label: 'Shahih al-Bukhari 1592', sumber: 'bukhari-1592' },
      }, {
        teks: "Tentang gambar Ka'bah: pintunya tinggi dari tanah. Nabi ﷺ pernah ingin menurunkannya sampai ke tanah, tetapi tidak melakukannya karena kaumnya belum lama meninggalkan jahiliah.",
        arab: 'لولا أن قَوْمَكِ حَدِيثُو عَهْدٍ بِجَاهِلِيَّةٍ (أَوَ قَالَ بِكُفْرٍ) لَأَنْفَقْتُ كَنْزَ الْكَعْبَةِ فِي سَبِيلِ اللَّهِ، وَلَجَعَلْتُ بَابَهَا بِالْأَرْضِ',
        rujukan: { label: 'Shahih Muslim 1333', sumber: 'muslim-1333' },
      }, {
        teks: 'Tentang tumbuhan di gambar: di Makkah ada tumbuhan berduri, dan Nabi ﷺ melarangnya dipotong. Rumput idzkhir dikecualikan, karena dipakai para pandai besi dan untuk rumah mereka.',
        arab: 'لَا يُعْضَدُ شَوْكُهُ',
        rujukan: { label: 'Shahih al-Bukhari 1834', sumber: 'bukhari-1834' },
      }],
      ulama: [{
        nama: 'Ibnu Hajar',
        teks: "Tentang gambar Ka'bah: ia menukil riwayat bahwa tinggi Ka'bah pada masa Nabi ﷺ delapan belas hasta. Gambarnya memakai ukuran itu, sekitar 8,6 meter.",
        arab: 'وَكَانَتِ الْكَعْبَةُ عَلَى عَهْدِ النَّبِيِّ ﷺ ثَمَانِيَةَ عَشْرَ ذِرَاعًا',
        rujukan: { label: 'Fathul Bari', sumber: 'fath-3-442' },
      }, {
        nama: 'Ibnu Hajar',
        teks: 'Hijr sudah ada pada masa Nabi ﷺ, seperti disebut jelas di banyak hadits shahih.',
        arab: 'وَلَمْ يَزَلِ الْحِجْرُ مَوْجُودًا فِي عَهْدِ النَّبِيِّ ﷺ كَمَا صَرَّحَ بِهِ كَثِيرٌ مِنَ الْأَحَادِيثِ الصَّحِيحَةِ',
        rujukan: { label: 'Fathul Bari', sumber: 'fath-3-448' },
      }, {
        nama: 'Ibnu Hajar',
        teks: 'Membawa perlengkapan perjalanan, seperti tempat air dan bekal, tidak mengurangi tawakal kepada Allah.',
        arab: 'وفيه استصحاب آلة السفر كالإداوة والسفرة ولا يقدح ذلك في التوكل',
        rujukan: { label: 'Fathul Bari', sumber: 'fath-7-11' },
      }, {
        nama: 'Ibnu Hajar',
        teks: "Tentang belahan yang satunya, Ibnu Hajar memilih riwayat bahwa Asma' tetap memakainya.",
        arab: 'والمحفوظ كما سيأتي بعد هذا الحديث أنها شقت نطاقها نصفين فشدت بأحدهما الزاد واقتصرت على الآخر',
        rujukan: { label: 'Fathul Bari', sumber: 'fath-7-236' },
      }],
      status: 'shahih',
      kisah: 'b5-13-ikat-kisah',
      adegan: ['tengara', 'karya', 'kitab', 'kitab'],
      kegiatan: 'ikat',
      catatan: "Bekal yang kamu ikat milik seorang musafir, bukan bekal di dalam hadits, dan orang itu bukan tokoh di dalam kisah. Asma' adalah putri Abu Bakar, kakak Aisyah. Ka'bah di gambar adalah ilustrasi: warna kain dan bentuk batunya tidak disebut di hadits yang dipakai. Berjalan di sekitarnya hanya untuk melihat-lihat, bukan thawaf.",
    },
    {
      id: 'di-gua-tsur',
      judul: 'Tiga malam di gua',
      tempat: 'Bukit batu di malam hari',
      kutipan: {
        arab: 'قُلْتُ لِلنَّبِيِّ ﷺ وَأَنَا فِي الْغَارِ: لَوْ أَنَّ أَحَدَهُمْ نَظَرَ تَحْتَ قَدَمَيْهِ لَأَبْصَرَنَا، فَقَالَ: مَا ظَنُّكَ يَا أَبَا بَكْرٍ بِاثْنَيْنِ اللهُ ثَالِثُهُمَا',
        rujukan: { label: 'Shahih al-Bukhari 3653', sumber: 'bukhari-3653' },
      },
      terjemah: {
        teks: 'Aku berkata, "Wahai Rasulullah, seandainya salah seorang mereka melihat kedua kakinya, pasti ia akan melihat kita di bawah kakinya." Lalu beliau bersabda, "Wahai Abu Bakar, apa yang engkau yakini tentang dua orang yang mana pihak ketiganya adalah Allah?"',
        sumber: 'hadeethenc-3447',
      },
      jugaDi: ['Shahih Muslim 2381'],
      ayat: 'quran-9',
      terkait: [{
        teks: 'Gua itu berada di Gunung Tsur. Mereka bersembunyi di sana selama tiga malam.',
        arab: 'فِي جَبَلِ ثَوْرٍ، فَكَمَنَا فِيهِ ثَلَاثَ لَيَالٍ',
        rujukan: { label: 'Shahih al-Bukhari 3905', sumber: 'bukhari-3905' },
      }],
      ulama: [{
        nama: 'an-Nawawi',
        teks: 'Maksudnya, Allah bersama keduanya dengan pertolongan dan penjagaan-Nya.',
        arab: 'معناه ثالثهما بالنصر والمعونة',
        rujukan: { label: 'Syarh Shahih Muslim', sumber: 'nawawi-15-149' },
      }, {
        nama: "Muhammad al-'Awsyan",
        teks: 'Tentang dua merpati yang bertelur di mulut gua, ia tidak menemukan ulama yang menshahihkannya. Kisah sarang laba-laba diperselisihkan ulama. Keduanya tidak diceritakan di game ini.',
        arab: 'أما بيض حمامتين على الغار فلم أر -حسب علمي- من صححه',
        rujukan: { label: "Ma Sya'a wa Lam Yatsbut", sumber: 'awsyan-81' },
      }],
      status: 'shahih',
      kisah: 'b5-20-gua-kisah',
      adegan: ['tengara', 'lembah', 'kitab', 'kitab'],
      catatan: 'Kisah ini hanya dibacakan. Mulut gua di kaki bukit adalah ilustrasi, dan sengaja dibiarkan kosong. Haditsnya hanya menyebut bahwa guanya di Gunung Tsur, dan orang yang berdiri di dekatnya bisa melihat ke dalam kalau memandang ke bawah kakinya. Bintang di langit hanya langit malam biasa.',
    },
    {
      id: 'penunjuk-jalan',
      judul: 'Penunjuk jalan yang mahir',
      tempat: 'Tepi laut saat subuh',
      kutipan: {
        arab: 'وَاسْتَأْجَرَ رَسُولُ اللهِ ﷺ وَأَبُو بَكْرٍ رَجُلًا مِنْ بَنِي الدِّيلِ، وَهُوَ مِنْ بَنِي عَبْدِ بْنِ عَدِيٍّ، هَادِيًا خِرِّيتًا، وَالْخِرِّيتُ الْمَاهِرُ بِالْهِدَايَةِ',
        rujukan: { label: 'Shahih al-Bukhari 3905', sumber: 'bukhari-3905' },
      },
      terjemah: {
        teks: "Kemudian Rasulullah shallallahu 'alaihi wasallam dan Abu Bakar mengupah seseorang dari suku Bani ad Diil, yaitu suku keturunan Bani 'Abdu 'Adi sebagai pemandu jalan. Orang itu adalah orang yang mengerti tentang jalur perjalanan.",
        sumber: 'hadithprophet-34569',
      },
      terkait: [{
        teks: 'Mereka berangkat dari gua pada waktu subuh, lalu dibawa lewat jalan di tepi laut.',
        arab: 'فَأَخَذَ بِهِمْ طَرِيقَ السَّوَاحِلِ',
        rujukan: { label: 'Shahih al-Bukhari 3905', sumber: 'bukhari-3905' },
      }, {
        teks: 'Tentang menunjukkan jalan, Nabi ﷺ bersabda bahwa itu adalah sedekah.',
        arab: 'وَدَلُّ الطَّرِيقِ صَدَقَةٌ',
        rujukan: { label: 'Shahih al-Bukhari 2891', sumber: 'bukhari-2891' },
      }],
      ulama: [{
        nama: 'Ibnu Hajar',
        teks: "Ia menukil perkataan al-Ashma'i: penunjuk jalan disebut khirrit karena bisa menunjukkan jalan sekecil lubang jarum.",
        arab: 'إنما سمي خريتا لأنه يهدي بمثل خرت الإبرة أي ثقبها',
        rujukan: { label: 'Fathul Bari', sumber: 'fath-7-238' },
      }],
      status: 'shahih',
      kisah: 'b5-33-penanda-kisah',
      adegan: ['karya', 'kitab', 'lembah'],
      kegiatan: 'penanda',
      catatan: 'Menyusun batu penanda hanya latihan menolong orang di jalan, bukan bagian dari hadits. Menurut hadits ini, penunjuk jalan itu bukan orang Islam, tetapi keduanya mempercayainya.',
    },
    {
      id: 'suraqah',
      judul: 'Suraqah minta damai',
      tempat: 'Jalan di tepi laut',
      kutipan: {
        arab: 'وَعَرَضْتُ عَلَيْهِمِ الزَّادَ وَالْمَتَاعَ، فَلَمْ يَرْزَآنِي وَلَمْ يَسْأَلَانِي، إِلَّا أَنْ قَالَ: أَخْفِ عَنَّا',
        rujukan: { label: 'Shahih al-Bukhari 3906', sumber: 'bukhari-3906' },
      },
      terjemah: {
        teks: 'Kemudian aku menawarkan kepada mereka berdua perbekalan dan harta bendaku, namun keduanya tidaklah mengurangi dan meminta apa yang ada padaku. Akan tetapi beliau berkata: "Rahasiakanlah keberadaan kami".',
        sumber: 'hadithprophet-34569',
      },
      terkait: [{
        teks: 'Kaki depan kudanya terbenam ke dalam tanah sampai lutut.',
        arab: 'سَاخَتْ يَدَا فَرَسِي فِي الْأَرْضِ، حَتَّى بَلَغَتَا الرُّكْبَتَيْنِ',
        rujukan: { label: 'Shahih al-Bukhari 3906', sumber: 'bukhari-3906' },
      }, {
        teks: 'Suraqah meminta surat jaminan keamanan, dan beliau ﷺ memberikannya.',
        arab: 'فَسَأَلْتُهُ أَنْ يَكْتُبَ لِي كِتَابَ أَمْنٍ، فَأَمَرَ عَامِرَ بْنَ فُهَيْرَةَ فَكَتَبَ فِي رُقْعَةٍ مِنْ أَدِيمٍ',
        rujukan: { label: 'Shahih al-Bukhari 3906', sumber: 'bukhari-3906' },
      }],
      ulama: [{
        nama: 'Ibnu Hajar',
        teks: 'Artinya, keduanya tidak mengambil apa pun dari barang bawaan Suraqah.',
        arab: 'أي لم ينقصاني مما معي شيئا',
        rujukan: { label: 'Fathul Bari', sumber: 'fath-7-242' },
      }, {
        nama: "Muhammad al-'Awsyan",
        teks: 'Kisah bahwa Suraqah dijanjikan gelang Kisra diriwayatkan al-Hasan al-Bashri tanpa menyebut sahabatnya, jadi sanadnya terputus. Kisah itu tidak diceritakan di game ini.',
        arab: 'وهذا مرسل الحسن بن أبي الحسن البصري',
        rujukan: { label: "Ma Sya'a wa Lam Yatsbut", sumber: 'awsyan-85' },
      }],
      status: 'shahih',
      kisah: 'b5-40-suraqah-kisah',
      adegan: ['lembah', 'kitab', 'kitab', 'kitab'],
      catatan: 'Kisah ini hanya dibacakan, dan pengejarannya tidak dijadikan permainan.',
    },
    {
      id: 'tiba-di-madinah',
      judul: 'Tiba di Madinah',
      tempat: 'Kebun kurma di Madinah',
      kutipan: {
        arab: 'وَسَمِعَ الْمُسْلِمُونَ بِالْمَدِينَةِ مَخْرَجَ رَسُولِ اللهِ ﷺ مِنْ مَكَّةَ، فَكَانُوا يَغْدُونَ كُلَّ غَدَاةٍ إِلَى الْحَرَّةِ، فَيَنْتَظِرُونَهُ حَتَّى يَرُدَّهُمْ حَرُّ الظَّهِيرَةِ',
        rujukan: { label: 'Shahih al-Bukhari 3906', sumber: 'bukhari-3906' },
      },
      terjemah: {
        teks: "Kaum Muslimin di Madinah telah mendengar keluarnya Rasulullah shallallahu 'alaihi wasallam dari Makkah, dan mereka setiap pagi pergi ke Harrah untuk menyambut kedatangan beliau sampai udara terik tengah hari memaksa mereka untuk pulang.",
        sumber: 'hadithprophet-34569',
      },
      terkait: [{
        teks: "Al-Bara' bin 'Azib berkata bahwa ia belum pernah melihat penduduk Madinah segembira itu.",
        arab: 'فَمَا رَأَيْتُ أَهْلَ الْمَدِينَةِ فَرِحُوا بِشَيْءٍ فَرَحَهُمْ بِرَسُولِ اللهِ ﷺ',
        rujukan: { label: 'Shahih al-Bukhari 3925', sumber: 'bukhari-3925' },
      }, {
        teks: 'Ketika matahari mengenai beliau ﷺ, Abu Bakar datang dan meneduhi beliau dengan selendangnya. Saat itulah orang-orang mengenali beliau.',
        arab: 'فَأَقْبَلَ أَبُو بَكْرٍ حَتَّى ظَلَّلَ عَلَيْهِ بِرِدَائِهِ، فَعَرَفَ النَّاسُ رَسُولَ اللهِ ﷺ عِنْدَ ذَلِكَ',
        rujukan: { label: 'Shahih al-Bukhari 3906', sumber: 'bukhari-3906' },
      }, {
        teks: 'Para sahabat menghitung tahun mulai dari kedatangan beliau ﷺ di Madinah. Sampai sekarang, tahun itu disebut tahun Hijriah.',
        arab: 'مَا عَدُّوا إِلَّا مِنْ مَقْدَمِهِ الْمَدِينَةَ',
        rujukan: { label: 'Shahih al-Bukhari 3934', sumber: 'bukhari-3934' },
      }],
      ulama: [{
        nama: 'Ibnu Hajar',
        teks: 'Orang yang belum pernah melihat Nabi ﷺ menyangka Abu Bakar adalah beliau, jadi mereka memberi salam kepada Abu Bakar lebih dulu.',
        arab: 'ظاهر السياق يقتضي أن الذي يحيي ممن لا يعرف النبي ﷺ يظنه أبا بكر، فلذلك يبدأ بالسلام عليه',
        rujukan: { label: 'Fathul Bari', sumber: 'fath-7-244' },
      }, {
        nama: 'Ibnu Hajar',
        teks: "Bani 'Amr bin 'Auf, tempat beliau ﷺ singgah lebih dulu, tinggal di Quba.",
        arab: 'ومنازلهم بقباء',
        rujukan: { label: 'Fathul Bari', sumber: 'fath-7-243' },
      }],
      status: 'shahih',
      kisah: 'b5-52-teduh-kisah',
      adegan: ['karya', 'kampung', 'kitab', 'kitab'],
      kegiatan: 'teduh',
      catatan: "Kain peneduh yang kamu bentangkan untuk para musafir, bukan gambaran selendang Abu Bakar. Menurut haditsnya, beliau ﷺ tiba pada hari Senin bulan Rabi'ul Awwal. Tanggalnya diperselisihkan ulama, jadi tidak disebut.",
    },
    {
      id: 'membangun-masjid',
      judul: 'Membangun masjid',
      tempat: 'Dekat perkampungan Madinah',
      kutipan: {
        arab: 'وَطَفِقَ رَسُولُ اللهِ ﷺ يَنْقُلُ مَعَهُمُ اللَّبِنَ فِي بُنْيَانِهِ',
        rujukan: { label: 'Shahih al-Bukhari 3906', sumber: 'bukhari-3906' },
      },
      terjemah: {
        teks: "Selanjutnya beliau membangunnya sebagai masjid dan mulailah Rasulullah shallallahu 'alaihi wasallam bersama para shahabat beliau memindahkan batu-batu untuk membangunnya.",
        sumber: 'hadithprophet-34569',
      },
      terkait: [{
        teks: 'Bani Najjar memberikan kebun mereka untuk masjid itu. Mereka tidak mau dibayar, dan hanya mengharap balasan dari Allah.',
        arab: 'لَا وَاللهِ، لَا نَطْلُبُ ثَمَنَهُ إِلَّا إِلَى اللهِ',
        rujukan: { label: 'Shahih al-Bukhari 428', sumber: 'bukhari-428' },
      }, {
        teks: 'Tentang gambar masjidnya: dindingnya dari bata tanah liat, atapnya pelepah kurma, dan tiangnya batang pohon kurma.',
        arab: 'مَبْنِيًّا بِاللَّبِنِ، وَسَقْفُهُ الْجَرِيدُ، وَعَُمَُدُهُ خَشَبُ النَّخْلِ',
        rujukan: { label: 'Shahih al-Bukhari 446', sumber: 'bukhari-446' },
      }, {
        teks: 'Batang-batang kurma dijajarkan di arah kiblat masjid, dan kedua sisi pintunya dibuat dari batu.',
        arab: 'فَصَفُّوا النَّخْلَ قِبْلَةَ الْمَسْجِدِ، وَجَعَلُوا عِضَادَتَيْهِ الْحِجَارَةَ',
        rujukan: { label: 'Shahih al-Bukhari 428', sumber: 'bukhari-428' },
      }, {
        teks: 'Sambil mengangkut bata, beliau ﷺ berdoa agar Allah merahmati kaum Anshar dan Muhajirin.',
        arab: 'اللَّهُمَّ إِنَّ الْأَجْرَ أَجْرُ الْآخِرَهْ، … فَارْحَمِ الْأَنْصَارَ وَالْمُهَاجِرَهْ',
        rujukan: { label: 'Shahih al-Bukhari 3906', sumber: 'bukhari-3906' },
      }],
      ulama: [{
        nama: 'Ibnu Hajar',
        teks: 'Yang diangkut adalah bata dari tanah liat yang tidak dibakar.',
        arab: 'أي الطوب المعمول من الطين الذي لم يحرق',
        rujukan: { label: 'Fathul Bari', sumber: 'fath-7-246' },
      }],
      status: 'shahih',
      kisah: 'b5-63-bata-kisah',
      adegan: ['tengara', 'tengara', 'tengara', 'kampung'],
      kegiatan: 'bata',
      catatan: 'Bata yang kamu cetak untuk rumah tetangga, bukan untuk masjid di dalam hadits. Sebelum masjidnya dibangun, tanahnya tempat menjemur kurma, seperti disebut di hadits yang sama. Masjid di gambar adalah ilustrasi: ukuran dan jumlah tiangnya tidak disebut di hadits yang dipakai. Kubah dan menara tidak digambarkan, karena juga tidak disebut di sana. Terjemahan di atas menulis "batu-batu", sedangkan teks Arabnya menyebut labin, yaitu bata dari tanah liat.',
    },
    {
      id: 'persaudaraan',
      judul: 'Muhajirin dan Anshar bersaudara',
      tempat: 'Dekat rumah-rumah',
      kutipan: {
        arab: 'لَمَّا قَدِمُوا الْمَدِينَةَ آخَى رَسُولُ اللهِ ﷺ بَيْنَ عَبْدِ الرَّحْمَنِ وَسَعْدِ بْنِ الرَّبِيعِ',
        rujukan: { label: 'Shahih al-Bukhari 3780', sumber: 'bukhari-3780' },
      },
      terjemah: {
        teks: "Ketika mereka (Kaum Muhajirin) telah tiba di Madinah, Rasulullah shallallahu 'alaihi wasallam mempersaudarakan 'Abdur Rahman bin 'Auf dengan Sa'ad bin ar-Rabi'.",
        sumber: 'hadithprophet-34449',
      },
      jugaDi: ['Shahih al-Bukhari 2048', 'Shahih al-Bukhari 3781'],
      terkait: [{
        teks: "Sa'd menawarkan separuh hartanya. Abdurrahman mendoakan keberkahan untuk keluarga dan hartanya, lalu bertanya di mana pasarnya.",
        arab: 'بَارَكَ اللهُ لَكَ فِي أَهْلِكَ وَمَالِكَ، أَيْنَ سُوقُكُمْ؟',
        rujukan: { label: 'Shahih al-Bukhari 3780', sumber: 'bukhari-3780' },
      }],
      ulama: [{
        nama: 'as-Suhaili',
        teks: 'Beliau ﷺ mempersaudarakan para sahabat supaya hilang rasa sepi mereka di tempat baru, terhibur dari jauhnya keluarga, dan saling menguatkan.',
        arab: 'آخى بين أصحابه ليذهب عنهم وحشة الغربة ويتأنسوا من مفارقة الأهل والعشيرة ويشد بعضهم أزر بعض',
        rujukan: { label: 'Fathul Bari', sumber: 'fath-7-270' },
      }],
      status: 'shahih',
      kisah: 'b5-73-bagi-kisah',
      adegan: ['kitab', 'karya', 'kampung', 'kitab'],
      kegiatan: 'bagi',
      catatan: "Membagi makanan hanya latihan berbagi, dan orang yang meminta tolong bukan Sa'd bin ar-Rabi'. Haditsnya juga menyebut urusan pernikahan. Bagian itu tidak dibacakan narator, tetapi bisa dibaca di sumbernya.",
    },
  ],
}
