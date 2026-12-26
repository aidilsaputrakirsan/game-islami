import type { Bab } from './skema'

/** Teks Arab dan terjemahan dikutip apa adanya dari data/sumber. Jangan diubah tanpa memperbarui sumbernya. */
export const bab3: Bab = {
  nomor: 3,
  judul: 'Gua Hira',
  pos: [
    {
      id: 'mimpi-yang-benar',
      judul: 'Mimpi yang benar',
      tempat: 'Kaki Jabal Nur',
      kutipan: {
        arab: 'أَوَّلُ مَا بُدِئَ بِهِ رَسُولُ اللهِ ﷺ مِنَ الْوَحْيِ الرُّؤْيَا الصَّالِحَةُ فِي النَّوْمِ، فَكَانَ لَا يَرَى رُؤْيَا إِلَّا جَاءَتْ مِثْلَ فَلَقِ الصُّبْحِ',
        rujukan: { label: 'Shahih al-Bukhari 3', sumber: 'bukhari-3' },
      },
      terjemah: {
        teks: 'Wahyu pertama kepada Rasulullah ﷺ ialah berupa mimpi yang benar dalam tidurnya. Tidaklah beliau melihat suatu mimpi kecuali ia terwujud secara nyata seperti cahaya subuh.',
        sumber: 'hadeethenc-66303',
      },
      jugaDi: ['Shahih Muslim 160'],
      terkait: {
        teks: 'Beliau ﷺ juga mengenali sebuah batu di Makkah yang memberi salam kepadanya sebelum beliau diutus.',
        arab: 'إني لأعرف حجرا بمكة كان يسلم علي قبل أن أبعث',
        rujukan: { label: 'Shahih Muslim 2277', sumber: 'muslim-2277' },
      },
      ulama: {
        nama: 'Ibnu Hajar',
        teks: 'Mimpi itu diumpamakan dengan cahaya subuh karena sama-sama jelas dan tidak menyisakan keraguan.',
        arab: 'والمراد بفلق الصبح ضياؤه. وخص بالتشبيه لظهوره الواضح الذي لا شك فيه',
        rujukan: { label: 'Fathul Bari', sumber: 'fath-1-23' },
      },
      status: 'shahih',
      tantangan: {
        jenis: 'pilih',
        tanya: 'Mimpi beliau ﷺ selalu menjadi nyata. Hadits ini mengumpamakannya dengan apa?',
        opsi: ['Bulan purnama', 'Cahaya subuh', 'Kilat di malam hari', 'Bintang di langit'],
        benar: [1],
        penjelasan: 'Hadits menyebut "mitsla falaqish shubh", seperti cahaya subuh.',
      },
    },
    {
      id: 'menyendiri-di-hira',
      judul: 'Menyendiri di Hira',
      tempat: 'Jalur mendaki',
      kutipan: {
        arab: 'ثُمَّ حُبِّبَ إِلَيْهِ الْخَلَاءُ، وَكَانَ يَخْلُو بِغَارِ حِرَاءٍ، فَيَتَحَنَّثُ فِيهِ وَهُوَ التَّعَبُّدُ اللَّيَالِيَ ذَوَاتِ الْعَدَدِ قَبْلَ أَنْ يَنْزِعَ إِلَى أَهْلِهِ، وَيَتَزَوَّدُ لِذَلِكَ، ثُمَّ يَرْجِعُ إِلَى خَدِيجَةَ فَيَتَزَوَّدُ لِمِثْلِهَا',
        rujukan: { label: 'Shahih al-Bukhari 3', sumber: 'bukhari-3' },
      },
      terjemah: {
        teks: 'Kemudian beliau dihinggapi rasa senang berkhalwat. Beliau berkhalwat di gua Hira dan melakukan taḥannuṡ -yaitu beribadah- sekian hari sebelum pulang ke keluarganya dan mengambil bekal untuk itu. Kemudian beliau pulang lagi ke Khadijah untuk mengambil bekal baru untuk jumlah hari yang sama',
        sumber: 'hadeethenc-66303',
      },
      jugaDi: ['Shahih Muslim 160'],
      terkait: {
        teks: 'Dalam riwayat Jabir, beliau ﷺ bersabda bahwa beliau berdiam di Hira selama sebulan.',
        arab: 'جاورت بحراء شهرا',
        rujukan: { label: 'Shahih Muslim 161', sumber: 'muslim-161' },
      },
      ulama: {
        nama: 'Ibnu Hajar',
        teks: 'Menyendiri membuat hati lapang untuk hal yang sedang dihadapinya.',
        arab: 'والسر فيه أن الخلوة فراغ القلب لما يتوجه له',
        rujukan: { label: 'Fathul Bari', sumber: 'fath-1-23' },
      },
      status: 'shahih',
      tantangan: {
        jenis: 'pilih',
        tanya: 'Ketika bekalnya habis, kepada siapa beliau ﷺ pulang untuk mengambil bekal lagi?',
        opsi: ['Abu Thalib', 'Khadijah', 'Waraqah bin Naufal'],
        benar: [1],
        penjelasan: 'Beliau ﷺ kembali kepada Khadijah, lalu berbekal lagi untuk jumlah malam yang sama.',
      },
    },
    {
      id: 'usia-empat-puluh',
      judul: 'Diutus pada usia empat puluh',
      tempat: 'Lereng atas',
      kutipan: {
        arab: 'بُعِثَ رَسُولُ اللهِ ﷺ لِأَرْبَعِينَ سَنَةً، فَمَكُثَ بِمَكَّةَ ثَلَاثَ عَشْرَةَ سَنَةً يُوحَى إِلَيْهِ، ثُمَّ أُمِرَ بِالْهِجْرَةِ، فَهَاجَرَ عَشْرَ سِنِينَ، وَمَاتَ وَهْوَ ابْنُ ثَلَاثٍ وَسِتِّينَ',
        rujukan: { label: 'Shahih al-Bukhari 3902', sumber: 'bukhari-3902' },
      },
      terjemah: {
        teks: "Rasulullah -ṣallallāhu 'alaihi wa sallam- diangkat sebagai nabi ketika berusia 40 tahun, lalu beliau tinggal di Mekah menerima wahyu selama 13 tahun. Kemudian beliau diperintahkan berhijrah, maka beliau pun berhijrah dan menetap (di Madinah) selama 10 tahun sampai beliau meninggal di usia 63 tahun.",
        sumber: 'hadeethenc-10975',
      },
      status: 'shahih',
      tantangan: {
        jenis: 'pilih',
        tanya: 'Menurut Ibnu Abbas, berapa lama beliau ﷺ menerima wahyu di Makkah sebelum hijrah?',
        opsi: ['3 tahun', '10 tahun', '13 tahun', '23 tahun'],
        benar: [2],
        penjelasan: 'Tiga belas tahun di Makkah, lalu sepuluh tahun di Madinah.',
      },
    },
    {
      id: 'iqra',
      judul: 'Bacalah',
      tempat: 'Mulut Gua Hira',
      kutipan: {
        arab: 'حَتَّى جَاءَهُ الْحَقُّ وَهُوَ فِي غَارِ حِرَاءٍ، فَجَاءَهُ الْمَلَكُ فَقَالَ: اقْرَأْ، قَالَ: مَا أَنَا بِقَارِئٍ. قَالَ: فَأَخَذَنِي فَغَطَّنِي حَتَّى بَلَغَ مِنِّي الجَهْدَ، ثُمَّ أَرْسَلَنِي فَقَالَ: اقْرَأْ',
        rujukan: { label: 'Shahih al-Bukhari 3', sumber: 'bukhari-3' },
      },
      terjemah: {
        teks: 'hingga wahyu datang kepadanya saat berada di gua Hira. Lalu malaikat (Jibril) datang kepadanya dan berkata, "Bacalah." Beliau menjawab, "Aku tidak bisa membaca." Beliau bercerita: Lantas Jibril menarikku dan mendekapku sampai aku sangat kelelahan. Kemudian ia melepaskanku seraya berkata, "Bacalah."',
        sumber: 'hadeethenc-66303',
      },
      jugaDi: ['Shahih Muslim 160'],
      ayat: 'quran-96',
      terkait: {
        teks: 'Peristiwa ini berulang sampai tiga kali. Riwayat lain menyebut bacaannya sampai "mengajarkan manusia apa yang tidak diketahuinya".',
        arab: 'الْآيَاتِ إِلَى قَوْلِهِ: ﴿عَلَّمَ الإِنْسَانَ مَا لَمْ يَعْلَمْ﴾',
        rujukan: { label: 'Shahih al-Bukhari 4953', sumber: 'bukhari-4953' },
      },
      status: 'shahih',
      tantangan: {
        jenis: 'urut',
        tanya: "Susun lima ayat pertama surat al-'Alaq.",
        arab: true,
        urutan: ['96:1', '96:2', '96:3', '96:4', '96:5'],
        penjelasan: "Inilah al-'Alaq ayat 1 sampai 5.",
      },
    },
    {
      id: 'khadijah-meneguhkan',
      judul: 'Khadijah meneguhkan',
      tempat: 'Jalur turun, menghadap lembah Makkah',
      kutipan: {
        arab: 'فَقَالَتْ خَدِيجَةُ: كَلَّا وَاللهِ مَا يُخْزِيكَ اللهُ أَبَدًا، إِنَّكَ لَتَصِلُ الرَّحِمَ، وَتَحْمِلُ الْكَلَّ، وَتَكْسِبُ الْمَعْدُومَ، وَتَقْرِي الضَّيْفَ، وَتُعِينُ عَلَى نَوَائِبِ الْحَقِّ',
        rujukan: { label: 'Shahih al-Bukhari 3', sumber: 'bukhari-3' },
      },
      terjemah: {
        teks: 'Khadijah berkata, "Tidak, sama sekali. Demi Allah! Allah tidak akan menghinakanmu selamanya. Karena engkau benar-benar menyambung silaturahmi, membantu orang lemah, menanggung orang yang tidak mendapatkan penolong, menjamu tamu, dan membantu orang-orang yang ditimpa keburukan dalam kebenaran.',
        sumber: 'hadeethenc-66303',
      },
      jugaDi: ['Shahih Muslim 160'],
      ulama: {
        nama: 'Ibnu Hajar',
        teks: '"Al-kall" dalam ucapan Khadijah adalah orang yang tidak sanggup mengurus urusannya sendiri.',
        arab: 'هو من لا يستقل بأمره',
        rujukan: { label: 'Fathul Bari', sumber: 'fath-1-24' },
      },
      status: 'shahih',
      tantangan: {
        jenis: 'pilih',
        tanya: 'Akhlak mana saja yang disebut Khadijah dalam hadits ini? Pilih semua yang benar.',
        opsi: ['Menyambung silaturahmi', 'Pandai berdagang', 'Memuliakan tamu', 'Menolong orang yang lemah', 'Fasih bersyair'],
        benar: [0, 2, 3],
        penjelasan: 'Yang disebut Khadijah semuanya tentang kebaikan kepada orang lain.',
      },
    },
    {
      id: 'waraqah',
      judul: 'Jawaban Waraqah',
      tempat: 'Lereng bawah',
      kutipan: {
        arab: 'فَقَالَ لَهُ وَرَقَةُ: هَذَا النَّامُوسُ الَّذِي نَزَّلَ اللهُ عَلَى مُوسَى، يَا لَيْتَنِي فِيهَا جَذَعًا، لَيْتَنِي أَكُونُ حَيًّا إِذْ يُخْرِجُكَ قَوْمُكَ، فَقَالَ رَسُولُ اللهِ ﷺ : أَوَمُخْرِجِيَّ هُمْ؟ ! قَالَ: نَعَمْ. لَمْ يَأْتِ رَجُلٌ قَطُّ بِمِثْلِ مَا جِئْتَ بِهِ إِلَّا عُودِيَ',
        rujukan: { label: 'Shahih al-Bukhari 3', sumber: 'bukhari-3' },
      },
      terjemah: {
        teks: 'Waraqah berkata, "Ini adalah Nāmūs yang telah Allah turunkan kepada Musa. Duhai, andai waktu itu aku masih muda. Andainya aku masih hidup saat kamu diusir oleh kaummu." Rasulullah ﷺ berkata, "Apakah mereka akan mengusirku?" Dia menjawab, "Ya. Belum pernah sama sekali ada seseorang datang membawa seperti yang kamu bawa kecuali ia dimusuhi.',
        sumber: 'hadeethenc-66303',
      },
      jugaDi: ['Shahih Muslim 160'],
      ulama: {
        nama: 'Ibnu Hajar',
        teks: 'Yang dimaksud an-Namus di sini adalah Jibril.',
        arab: 'والمراد بالناموس هنا جبريل',
        rujukan: { label: 'Fathul Bari', sumber: 'fath-1-26' },
      },
      status: 'shahih',
      tantangan: {
        jenis: 'pilih',
        tanya: 'Waraqah menyebut an-Namus pernah diturunkan kepada nabi siapa?',
        opsi: ['Nabi Ibrahim', 'Nabi Musa', 'Nabi Isa'],
        benar: [1],
        penjelasan: 'Waraqah menyebut Nabi Musa, lalu mengabarkan bahwa pembawa risalah pasti dimusuhi.',
      },
    },
    {
      id: 'al-muddatstsir',
      judul: 'Bangunlah, berilah peringatan',
      tempat: 'Dasar lembah',
      kutipan: {
        arab: 'بَيْنَا أَنَا أَمْشِي إِذْ سَمِعْتُ صَوْتًا مِنَ السَّمَاءِ فَرَفَعْتُ بَصَرِي، فَإِذَا الْمَلَكُ الَّذِي جَاءَنِي بِحِرَاءٍ جَالِسٌ عَلَى كُرْسِيٍّ بَيْنَ السَّمَاءِ وَالْأَرْضِ، فَرُعِبْتُ مِنْهُ، فَرَجَعْتُ فَقُلْتُ: زَمِّلُونِي',
        rujukan: { label: 'Shahih al-Bukhari 4', sumber: 'bukhari-4' },
      },
      terjemah: {
        teks: "\"Ketika aku sedang berjalan, tiba-tiba aku mendengar suara dari langit. Aku pun melihat ke atas, ternyata ada malaikat yang pernah mendatangiku di gua Hira sedang duduk di atas kursi antara langit dan bumi. Aku merasa ketakutan, sehingga aku segera pulang dan berkata, 'Selimutilah aku.'",
        sumber: 'hadeethenc-66304',
      },
      jugaDi: ['Shahih Muslim 161'],
      ayat: 'quran-74',
      terkait: {
        teks: 'Menurut Jabir, beliau ﷺ sudah turun dari Hira dan berada di dasar lembah ketika dipanggil.',
        arab: 'فَلَمَّا قَضَيْتُ جِوَارِي هَبَطْتُ، فَنُودِيتُ',
        rujukan: { label: 'Shahih al-Bukhari 4922', sumber: 'bukhari-4922' },
      },
      ulama: {
        nama: 'Ibnu Hajar',
        teks: 'Ada yang menganggap al-Muddatstsir turun paling awal. Ucapan "malaikat yang mendatangiku di Hira" menunjukkan surat ini turun setelah Iqra\'.',
        arab: 'على تأخر نزول سورة المدثر عن اقرأ',
        rujukan: { label: 'Fathul Bari', sumber: 'fath-1-28' },
      },
      status: 'shahih',
      tantangan: {
        jenis: 'urut',
        tanya: 'Susun perjalanan yang baru saja kamu ikuti, dari yang paling awal.',
        urutan: ['Mimpi yang benar', 'Menyendiri di Gua Hira', "Turun surat al-'Alaq", 'Khadijah meneguhkan', 'Jawaban Waraqah', 'Turun surat al-Muddatstsir'],
        penjelasan: 'Sesudah Waraqah wafat, wahyu sempat terjeda. Lalu turunlah al-Muddatstsir.',
      },
    },
  ],
}
