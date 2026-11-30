import { Campaign, ContentItem } from '../types/penahumas';
import { createDefaultActiveHourGrid, toISODate } from '../utils/workflow';

function relativeDate(offsetDays: number): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return toISODate(d);
}

export function createSeedData(): { campaigns: Campaign[]; contents: ContentItem[] } {
  const camp1Id = 'camp-literasi-2026';
  const camp2Id = 'camp-aduan-24jam';
  const camp3Id = 'camp-pekan-layanan';

  const campaigns: Campaign[] = [
    {
      id: camp1Id,
      name: 'Kampanye Literasi Digital Sekolah 2026',
      description:
        'Edukasi keamanan siber, etika bermedia sosial, dan verifikasi hoaks untuk pelajar SMA/SMK serta orang tua di seluruh kota.',
      createdAt: relativeDate(-14),
      currentStep: 7,
      status: 'Aktif',
      goals: {
        objective:
          'Meningkatkan kesadaran siswa dan orang tua mengenai literasi digital aman dan anti-hoaks menjelang ujian sekolah.',
        audienceAge: '15–22 tahun (Pelajar & Mahasiswa) dan 35–50 tahun (Orang Tua/Guru)',
        audienceInterests: 'Pendidikan, Teknologi, Keamanan Digital, Parenting, Info Sekolah',
        targetPlatforms: ['Instagram', 'TikTok', 'YouTube', 'Website/Siaran Pers'],
        kpiReach: 15000,
        kpiEngagementRate: 4.5,
        kpiClicks: 450,
      },
      activeHours: {
        Instagram: createDefaultActiveHourGrid(2),
        TikTok: createDefaultActiveHourGrid(5),
        X: createDefaultActiveHourGrid(1),
        Facebook: createDefaultActiveHourGrid(4),
        YouTube: createDefaultActiveHourGrid(3),
        LinkedIn: createDefaultActiveHourGrid(6),
        'Website/Siaran Pers': createDefaultActiveHourGrid(0),
      },
    },
    {
      id: camp2Id,
      name: 'Peluncuran Layanan Aduan Publik Cepat 24 Jam',
      description:
        'Sosialisasi kanal pengaduan warga terintegrasi agar masyarakat mudah melapor fasilitas umum dan layanan administrasi.',
      createdAt: relativeDate(-5),
      currentStep: 4,
      status: 'Aktif',
      goals: {
        objective:
          'Memperkenalkan nomor hotline dan portal aduan publik baru dengan target 1.000 kunjungan portal pada minggu peluncuran.',
        audienceAge: '22–55 tahun (Warga Aktif & Komunitas RT/RW)',
        audienceInterests: 'Layanan Publik, Berita Daerah, Transportasi, Infrastruktur Kota',
        targetPlatforms: ['Instagram', 'X', 'Facebook', 'Website/Siaran Pers'],
        kpiReach: 12000,
        kpiEngagementRate: 3.8,
        kpiClicks: 600,
      },
      activeHours: {
        Instagram: createDefaultActiveHourGrid(3),
        X: createDefaultActiveHourGrid(7),
        Facebook: createDefaultActiveHourGrid(1),
        'Website/Siaran Pers': createDefaultActiveHourGrid(2),
      },
    },
    {
      id: camp3Id,
      name: 'Sosialisasi Pekan Layanan Publik Terpadu',
      description:
        'Rangkaian publikasi acara pameran layanan perizinan, kependudukan, dan konsultasi UMKM gratis di alun-alun kota.',
      createdAt: relativeDate(-40),
      currentStep: 11,
      status: 'Selesai',
      completedAt: relativeDate(-3),
      goals: {
        objective:
          'Mengajak minimal 3.500 warga hadir langsung ke stan pelayanan publik terpadu selama 5 hari penyelenggaraan.',
        audienceAge: '20–60 tahun (Pelaku UMKM & Masyarakat Umum)',
        audienceInterests: 'UMKM, Dokumen Kependudukan, Perizinan Usaha, Acara Kota',
        targetPlatforms: ['Instagram', 'Facebook', 'YouTube', 'Website/Siaran Pers'],
        kpiReach: 18000,
        kpiEngagementRate: 4.0,
        kpiClicks: 500,
      },
      activeHours: {
        Instagram: createDefaultActiveHourGrid(1),
        Facebook: createDefaultActiveHourGrid(4),
        YouTube: createDefaultActiveHourGrid(2),
        'Website/Siaran Pers': createDefaultActiveHourGrid(0),
      },
      evaluation: {
        whatWorked:
          'Video reel tur singkat loket layanan dan infografis jadwal persyaratan paling banyak disimpan dan dibagikan warga.',
        whatLacked:
          'Siaran pers tertulis terbit agak sore sehingga liputan media lokal baru naik keesokan harinya.',
        lessonsLearned:
          'Rilis media cetak/online sebaiknya dikirim minimal H-2 pukul 09:00 WIB agar masuk agenda redaksi pagi.',
        nextRecommendations:
          'Siapkan paket visual vertikal 9:16 untuk semua pengumuman acara lapangan dan aktifkan jadwal tayang di Jam Emas pukul 19:00 WIB.',
        evaluatedAt: relativeDate(-4),
        evaluator: 'Nadia Kusuma (Staf Humas)',
      },
    },
  ];

  const contents: ContentItem[] = [
    // Kampanye 1 — berbagai status untuk menunjukkan seluruh state machine
    {
      id: 'cnt-101',
      campaignId: camp1Id,
      title: 'Infografis 5 Ciri Tautan Phishing di Grup Chat',
      caption:
        'Jangan asal klik tautan berhadiah! Kenali 5 ciri tautan penipuan yang sering beredar di grup keluarga dan sekolah. Simpan dan bagikan ke teman sekelasmu.',
      platform: 'Instagram',
      type: 'Infografis',
      scheduledDate: relativeDate(-6),
      scheduledTime: '19:00',
      pic: 'Nadia Kusuma',
      status: 'Target Tercapai',
      publishedAt: relativeDate(-6),
      revisionHistory: [],
      versions: [
        {
          version: 1,
          updatedAt: relativeDate(-8),
          summary: 'Versi awal disetujui & diterbitkan',
          title: 'Infografis 5 Ciri Tautan Phishing di Grup Chat',
          caption:
            'Jangan asal klik tautan berhadiah! Kenali 5 ciri tautan penipuan yang sering beredar di grup keluarga dan sekolah.',
          scheduledDate: relativeDate(-6),
          scheduledTime: '19:00',
        },
      ],
      metrics: {
        reach: 21400,
        impressions: 28900,
        likes: 980,
        comments: 112,
        shares: 265,
        clicks: 620,
        engagementRate: 6.34,
        recordedAt: relativeDate(-4),
      },
    },
    {
      id: 'cnt-102',
      campaignId: camp1Id,
      title: 'Video Pendek: Cek Fakta Sebelum Sebar',
      caption:
        'Cuma butuh 10 detik cek sumber berita sebelum pencet teruskan! Yuk jadi pelajar cerdas anti-hoaks.',
      platform: 'TikTok',
      type: 'Video',
      scheduledDate: relativeDate(-4),
      scheduledTime: '15:00', // di luar jam emas -> performa rendah -> Perlu Revisi Konten
      pic: 'Raka Pratama',
      status: 'Perlu Revisi Konten',
      publishedAt: relativeDate(-4),
      revisionHistory: [
        {
          round: 1,
          date: relativeDate(-2),
          reviewer: 'Evaluasi Performa KPI',
          note: 'Jangkauan & ER masih di bawah target (2,1% vs target 4,5%). Perlu hook pembuka lebih kuat & geser jam tayang ke Jam Emas 19:00.',
          type: 'konten',
        },
      ],
      versions: [
        {
          version: 1,
          updatedAt: relativeDate(-5),
          summary: 'Unggahan pertama pukul 15:00',
          title: 'Video Pendek: Cek Fakta Sebelum Sebar',
          caption:
            'Cuma butuh 10 detik cek sumber berita sebelum pencet teruskan! Yuk jadi pelajar cerdas anti-hoaks.',
          scheduledDate: relativeDate(-4),
          scheduledTime: '15:00',
        },
      ],
      metrics: {
        reach: 8200,
        impressions: 10500,
        likes: 132,
        comments: 18,
        shares: 24,
        clicks: 140,
        engagementRate: 2.12,
        recordedAt: relativeDate(-2),
      },
    },
    {
      id: 'cnt-103',
      campaignId: camp1Id,
      title: 'Siaran Pers: Pelatihan Guru Duta Literasi Digital',
      caption:
        'Pemerintah daerah menggelar pelatihan bagi 250 guru pembina OSIS untuk mendampingi siswa menghadapi tantangan ruang digital yang sehat.',
      platform: 'Website/Siaran Pers',
      type: 'Siaran Pers',
      scheduledDate: relativeDate(-2),
      scheduledTime: '09:00',
      pic: 'Nadia Kusuma',
      status: 'Dipantau',
      publishedAt: relativeDate(-2),
      revisionHistory: [],
      versions: [
        {
          version: 1,
          updatedAt: relativeDate(-3),
          summary: 'Rilis resmi portal humas',
          title: 'Siaran Pers: Pelatihan Guru Duta Literasi Digital',
          caption:
            'Pemerintah daerah menggelar pelatihan bagi 250 guru pembina OSIS untuk mendampingi siswa menghadapi tantangan ruang digital yang sehat.',
          scheduledDate: relativeDate(-2),
          scheduledTime: '09:00',
        },
      ],
      metrics: {
        reach: 16200,
        impressions: 19800,
        likes: 510,
        comments: 64,
        shares: 190,
        clicks: 520,
        engagementRate: 4.72,
        recordedAt: relativeDate(-1),
      },
    },
    {
      id: 'cnt-104',
      campaignId: camp1Id,
      title: 'Karosel Foto: Aksi Saring Sebelum Sharing di SMAN 2',
      caption:
        'Serunya diskusi interaktif bersama siswa SMAN 2 pagi ini! Ternyata banyak yang sudah paham cara mengaktifkan autentikasi dua faktor.',
      platform: 'Instagram',
      type: 'Foto',
      scheduledDate: relativeDate(-1),
      scheduledTime: '12:00',
      pic: 'Sinta Dewi',
      status: 'Terjadwal', // Past date -> triggers "Waktunya Terbit!"
      revisionHistory: [],
      versions: [
        {
          version: 1,
          updatedAt: relativeDate(-2),
          summary: 'Disetujui untuk tayang',
          title: 'Karosel Foto: Aksi Saring Sebelum Sharing di SMAN 2',
          caption:
            'Serunya diskusi interaktif bersama siswa SMAN 2 pagi ini! Ternyata banyak yang sudah paham cara mengaktifkan autentikasi dua faktor.',
          scheduledDate: relativeDate(-1),
          scheduledTime: '12:00',
        },
      ],
    },
    {
      id: 'cnt-105',
      campaignId: camp1Id,
      title: 'Video Wawancara Pelajar: Tips Password Aman',
      caption:
        'Masih pakai tanggal lahir jadi kata sandi? Simak obrolan santai bareng teman-teman SMK tentang cara bikin password kuat tapi gampang diingat.',
      platform: 'YouTube',
      type: 'Video',
      scheduledDate: relativeDate(2),
      scheduledTime: '19:00',
      pic: 'Raka Pratama',
      status: 'Disetujui',
      revisionHistory: [],
      versions: [
        {
          version: 1,
          updatedAt: relativeDate(-1),
          summary: 'Disetujui Atasan',
          title: 'Video Wawancara Pelajar: Tips Password Aman',
          caption:
            'Masih pakai tanggal lahir jadi kata sandi? Simak obrolan santai bareng teman-teman SMK tentang cara bikin password kuat tapi gampang diingat.',
          scheduledDate: relativeDate(2),
          scheduledTime: '19:00',
        },
      ],
    },
    {
      id: 'cnt-106',
      campaignId: camp1Id,
      title: 'Poster Digital: Lomba Konten Kreatif Pelajar',
      caption:
        'Punya ide video edukasi berdurasi 60 detik? Ikuti Lomba Konten Literasi Digital 2026 dan menangkan beasiswa pembinaan!',
      platform: 'Instagram',
      type: 'Infografis',
      scheduledDate: relativeDate(3),
      scheduledTime: '13:00',
      pic: 'Nadia Kusuma',
      status: 'Menunggu Persetujuan',
      revisionHistory: [],
      versions: [
        {
          version: 1,
          updatedAt: relativeDate(0),
          summary: 'Diajukan ke Atasan',
          title: 'Poster Digital: Lomba Konten Kreatif Pelajar',
          caption:
            'Punya ide video edukasi berdurasi 60 detik? Ikuti Lomba Konten Literasi Digital 2026 dan menangkan beasiswa pembinaan!',
          scheduledDate: relativeDate(3),
          scheduledTime: '13:00',
        },
      ],
    },
    {
      id: 'cnt-107',
      campaignId: camp1Id,
      title: 'Artikel Panduan Orang Tua Dampingi Anak Bermain Gim',
      caption:
        'Bagaimana mengatur waktu layar anak tanpa memicu pertengkaran di rumah? Baca panduan praktis komunikasi positif dari tim humas pendidikan.',
      platform: 'Website/Siaran Pers',
      type: 'Artikel',
      scheduledDate: relativeDate(4),
      scheduledTime: '23:00', // di luar jam emas + ditolak Atasan
      pic: 'Sinta Dewi',
      status: 'Perlu Revisi Jadwal',
      revisionHistory: [
        {
          round: 1,
          date: relativeDate(0),
          reviewer: 'Bapak Hendra (Kabag Humas)',
          note: 'Jam tayang pukul 23:00 terlalu malam untuk orang tua. Mohon pindahkan ke Jam Emas pagi (09:00) atau sore (19:00), serta tambahkan tautan unduh buku saku.',
          type: 'jadwal',
        },
      ],
      versions: [
        {
          version: 1,
          updatedAt: relativeDate(-1),
          summary: 'Pengajuan awal pukul 23:00',
          title: 'Artikel Panduan Orang Tua Dampingi Anak Bermain Gim',
          caption:
            'Bagaimana mengatur waktu layar anak tanpa memicu pertengkaran di rumah? Baca panduan praktis komunikasi positif dari tim humas pendidikan.',
          scheduledDate: relativeDate(4),
          scheduledTime: '23:00',
        },
      ],
    },
    // Kampanye 2 — tahap awal
    {
      id: 'cnt-201',
      campaignId: camp2Id,
      title: 'Utas X: Cara Lapor Fasilitas Rusak dalam 3 Langkah',
      caption:
        'Lihat lampu jalan padam atau jalan berlubang? Jangan bingung, cukup foto, kirim lokasi, dan pantau tiket aduanmu secara transparan!',
      platform: 'X',
      type: 'Infografis',
      scheduledDate: relativeDate(1),
      scheduledTime: '12:00',
      pic: 'Raka Pratama',
      status: 'Menunggu Persetujuan',
      revisionHistory: [],
      versions: [
        {
          version: 1,
          updatedAt: relativeDate(0),
          summary: 'Draft utas siap direview',
          title: 'Utas X: Cara Lapor Fasilitas Rusak dalam 3 Langkah',
          caption:
            'Lihat lampu jalan padam atau jalan berlubang? Jangan bingung, cukup foto, kirim lokasi, dan pantau tiket aduanmu secara transparan!',
          scheduledDate: relativeDate(1),
          scheduledTime: '12:00',
        },
      ],
    },
    {
      id: 'cnt-202',
      campaignId: camp2Id,
      title: 'Video Animasi Alur Respon Cepat 24 Jam',
      caption:
        'Dari laporan masuk hingga petugas turun ke lapangan, semua tercatat rapi dalam dasbor respon cepat 24 jam.',
      platform: 'Instagram',
      type: 'Video',
      scheduledDate: relativeDate(5),
      scheduledTime: '19:00',
      pic: 'Nadia Kusuma',
      status: 'Draft',
      revisionHistory: [],
      versions: [
        {
          version: 1,
          updatedAt: relativeDate(0),
          summary: 'Draft awal naskah animasi',
          title: 'Video Animasi Alur Respon Cepat 24 Jam',
          caption:
            'Dari laporan masuk hingga petugas turun ke lapangan, semua tercatat rapi dalam dasbor respon cepat 24 jam.',
          scheduledDate: relativeDate(5),
          scheduledTime: '19:00',
        },
      ],
    },
    // Kampanye 3 — Arsip Selesai
    {
      id: 'cnt-301',
      campaignId: camp3Id,
      title: 'Reel Tur Loket Layanan Publik Terpadu',
      caption:
        'Urus dokumen kependudukan dan konsultasi UMKM kini satu atap! Yuk intip suasana hari pertama Pekan Layanan Publik.',
      platform: 'Instagram',
      type: 'Video',
      scheduledDate: relativeDate(-20),
      scheduledTime: '19:00',
      pic: 'Nadia Kusuma',
      status: 'Selesai',
      publishedAt: relativeDate(-20),
      revisionHistory: [],
      versions: [
        {
          version: 1,
          updatedAt: relativeDate(-22),
          summary: 'Versi final',
          title: 'Reel Tur Loket Layanan Publik Terpadu',
          caption:
            'Urus dokumen kependudukan dan konsultasi UMKM kini satu atap! Yuk intip suasana hari pertama Pekan Layanan Publik.',
          scheduledDate: relativeDate(-20),
          scheduledTime: '19:00',
        },
      ],
      metrics: {
        reach: 24500,
        impressions: 31200,
        likes: 1120,
        comments: 145,
        shares: 310,
        clicks: 740,
        engagementRate: 6.43,
        recordedAt: relativeDate(-15),
      },
    },
    {
      id: 'cnt-302',
      campaignId: camp3Id,
      title: 'Infografis Jadwal & Syarat Layanan UMKM Gratis',
      caption:
        'Catat jadwalnya dan bawa fotokopi KTP untuk pembuatan NIB langsung jadi di lokasi pameran!',
      platform: 'Facebook',
      type: 'Infografis',
      scheduledDate: relativeDate(-18),
      scheduledTime: '12:00',
      pic: 'Sinta Dewi',
      status: 'Selesai',
      publishedAt: relativeDate(-18),
      revisionHistory: [],
      versions: [
        {
          version: 1,
          updatedAt: relativeDate(-19),
          summary: 'Versi final',
          title: 'Infografis Jadwal & Syarat Layanan UMKM Gratis',
          caption:
            'Catat jadwalnya dan bawa fotokopi KTP untuk pembuatan NIB langsung jadi di lokasi pameran!',
          scheduledDate: relativeDate(-18),
          scheduledTime: '12:00',
        },
      ],
      metrics: {
        reach: 19200,
        impressions: 24100,
        likes: 640,
        comments: 92,
        shares: 215,
        clicks: 580,
        engagementRate: 4.93,
        recordedAt: relativeDate(-14),
      },
    },
  ];

  return { campaigns, contents };
}
