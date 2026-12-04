/* ==========================================================================
   AI Project Planner — app.js
   Semua logika berjalan di sisi klien dengan data simulasi (tanpa API AI).
   ========================================================================== */
(() => {
  'use strict';

  /* ------------------------------------------------------------------------
     1. Konstanta & data simulasi
     ------------------------------------------------------------------------ */

  const CATEGORIES = {
    iot: { label: 'IoT', icon: 'chip', desc: 'Perangkat terhubung & sensor' },
    pendidikan: { label: 'Pendidikan', icon: 'edu', desc: 'Kurikulum & media ajar' },
    web: { label: 'Web Development', icon: 'web', desc: 'Produk web end-to-end' },
    ai: { label: 'AI', icon: 'ai', desc: 'Model & pipeline machine learning' },
    umum: { label: 'Umum', icon: 'general', desc: 'Proyek lintas bidang' }
  };

  const CATEGORY_ORDER = Object.keys(CATEGORIES);

  const DURATIONS = [
    { key: '2-minggu', label: '2 Minggu', weeks: 2, days: 10 },
    { key: '1-bulan', label: '1 Bulan', weeks: 4, days: 20 },
    { key: '2-bulan', label: '2 Bulan', weeks: 8, days: 40 },
    { key: '3-bulan', label: '3 Bulan', weeks: 12, days: 60 },
    { key: '6-bulan', label: '6 Bulan', weeks: 24, days: 120 }
  ];

  const PRIORITY_LABEL = { high: 'Tinggi', mid: 'Sedang', low: 'Rendah' };

  const STORAGE_KEY = 'aiplanner.plans.v1';
  const MAX_PLANS = 20;
  const GENERATE_DELAY = 1100;

  const SAMPLE_INPUT = {
    name: 'Sistem Monitoring Kualitas Udara',
    category: 'iot',
    description: 'Membangun prototipe perangkat IoT untuk memantau kualitas udara di ruang kelas dan menampilkan data secara real-time kepada pengelola sekolah.',
    duration: '2-bulan'
  };

  const TEMPLATES = {
    /* ---------------- IoT ---------------- */
    iot: {
      summary: 'Rencana bertahap untuk mewujudkan {name} sebagai solusi IoT yang terhubung, mulai dari validasi kebutuhan hingga pengujian prototipe dan dokumentasi.',
      goals: [
        { title: 'Prototipe IoT yang berfungsi', desc: 'Perangkat membaca data sensor secara akurat dan stabil.' },
        { title: 'Alur data end-to-end', desc: 'Data terkirim ke broker, tersimpan, dan tampil real-time.' },
        { title: 'Dashboard monitoring', desc: 'Visualisasi data disertai notifikasi ambang batas.' },
        { title: 'Dokumentasi teknis', desc: 'Panduan perakitan, konfigurasi, dan penggunaan perangkat.' }
      ],
      requirements: {
        tools: ['ESP32 / ESP8266', 'Sensor DHT22 / DS18B20', 'Broker MQTT', 'Node-RED', 'InfluxDB', 'Grafana', 'Arduino IDE'],
        resources: ['Breadboard & kabel jumper', 'Adaptor daya', 'Koneksi internet stabil', 'VPS / cloud', 'Ruang kerja elektronik'],
        skills: ['Embedded C/C++', 'Jaringan & protokol MQTT', 'Elektronika dasar', 'Analisis data']
      },
      phases: [
        { name: 'Discovery & Kebutuhan', weight: 12, desc: 'Memetakan masalah, pengguna, dan kebutuhan perangkat.', deliverable: 'Dokumen kebutuhan & daftar sensor' },
        { name: 'Desain Arsitektur', weight: 14, desc: 'Merancang alur data dari perangkat hingga dashboard.', deliverable: 'Diagram arsitektur & skema MQTT' },
        { name: 'Prototipe Hardware', weight: 22, desc: 'Merakit dan mengalibrasi komponen sensor pada board.', deliverable: 'Prototipe hardware terkalibrasi' },
        { name: 'Pengembangan Firmware', weight: 22, desc: 'Menulis firmware pembacaan sensor dan konektivitas.', deliverable: 'Firmware stabil & terhubung' },
        { name: 'Dashboard & Integrasi', weight: 18, desc: 'Membangun visualisasi data dan notifikasi ambang batas.', deliverable: 'Dashboard monitoring real-time' },
        { name: 'Pengujian & Dokumentasi', weight: 12, desc: 'Menguji akurasi, ketahanan, dan menyusun panduan.', deliverable: 'Laporan pengujian & panduan' }
      ],
      tasks: [
        { title: 'Wawancara kebutuhan & studi kasus', phaseIndex: 0, days: 2, priority: 'high' },
        { title: 'Susun daftar sensor & spesifikasi perangkat', phaseIndex: 0, days: 1.5, priority: 'high' },
        { title: 'Rancang diagram arsitektur end-to-end', phaseIndex: 1, days: 1.5, priority: 'high' },
        { title: 'Tentukan skema topik & payload MQTT', phaseIndex: 1, days: 1, priority: 'mid' },
        { title: 'Rakit prototipe hardware & wiring', phaseIndex: 2, days: 2, priority: 'high' },
        { title: 'Kalibrasi dan uji baca sensor', phaseIndex: 2, days: 2, priority: 'mid' },
        { title: 'Kembangkan firmware pembacaan sensor', phaseIndex: 3, days: 3, priority: 'high' },
        { title: 'Implementasi koneksi Wi-Fi & publish MQTT', phaseIndex: 3, days: 2.5, priority: 'high' },
        { title: 'Setup broker, database, dan alur data', phaseIndex: 4, days: 2.5, priority: 'high' },
        { title: 'Bangun dashboard monitoring real-time', phaseIndex: 4, days: 3, priority: 'mid' },
        { title: 'Uji integrasi, akurasi, dan ketahanan', phaseIndex: 5, days: 2.5, priority: 'high' },
        { title: 'Tulis dokumentasi & panduan deploy', phaseIndex: 5, days: 2, priority: 'low' }
      ]
    },

    /* ---------------- Pendidikan ---------------- */
    pendidikan: {
      summary: 'Rencana pengembangan {name} berfokus pada perancangan materi, validasi ahli, dan uji coba agar hasil pembelajaran dapat diukur.',
      goals: [
        { title: 'Kurikulum selaras tujuan', desc: 'Materi dan aktivitas mendukung capaian pembelajaran.' },
        { title: 'Media ajar yang mudah dipahami', desc: 'Konten disusun dengan alur dan bahasa yang jelas.' },
        { title: 'Validasi oleh ahli', desc: 'Materi ditinjau pengajar dan ahli sebelum digunakan.' },
        { title: 'Efektivitas terukur', desc: 'Uji coba dan evaluasi memberi data perbaikan.' }
      ],
      requirements: {
        tools: ['Google Workspace', 'Canva', 'LMS (Classroom/Moodle)', 'Formulir evaluasi', 'Editor video'],
        resources: ['Silabus & capaian pembelajaran', 'Narasumber / ahli', 'Kelompok uji coba', 'Ruang kelas atau lab'],
        skills: ['Desain instruksional', 'Penulisan materi', 'Produksi multimedia', 'Evaluasi pembelajaran']
      },
      phases: [
        { name: 'Analisis Kebutuhan', weight: 12, desc: 'Memetakan profil peserta didik dan kebutuhan belajar.', deliverable: 'Profil peserta & analisis kebutuhan' },
        { name: 'Desain Kurikulum & Materi', weight: 20, desc: 'Menyusun tujuan, alur materi, aktivitas, dan asesmen.', deliverable: 'Peta kurikulum & draf modul' },
        { name: 'Produksi Media Ajar', weight: 20, desc: 'Membuat slide, video, dan infografis pendukung.', deliverable: 'Paket media ajar' },
        { name: 'Validasi & Revisi', weight: 14, desc: 'Meninjau materi bersama ahli dan memperbaikinya.', deliverable: 'Materi tervalidasi' },
        { name: 'Uji Coba Terbatas', weight: 18, desc: 'Menguji materi pada kelompok kecil dan mengumpulkan umpan balik.', deliverable: 'Laporan uji coba' },
        { name: 'Implementasi & Evaluasi', weight: 16, desc: 'Finalisasi, pelatihan pengajar, dan evaluasi hasil.', deliverable: 'Materi final & laporan evaluasi' }
      ],
      tasks: [
        { title: 'Analisis profil & kebutuhan peserta didik', phaseIndex: 0, days: 2, priority: 'high' },
        { title: 'Rumuskan tujuan pembelajaran & indikator', phaseIndex: 0, days: 1.5, priority: 'high' },
        { title: 'Susun peta kurikulum & alur materi', phaseIndex: 1, days: 2, priority: 'high' },
        { title: 'Kembangkan modul atau bahan ajar utama', phaseIndex: 1, days: 3, priority: 'high' },
        { title: 'Rancang aktivitas belajar & asesmen', phaseIndex: 1, days: 2, priority: 'mid' },
        { title: 'Produksi slide, video, dan infografis', phaseIndex: 2, days: 3, priority: 'mid' },
        { title: 'Uji keterbacaan & konsistensi materi', phaseIndex: 2, days: 1.5, priority: 'low' },
        { title: 'Validasi bersama ahli & pengajar', phaseIndex: 3, days: 2, priority: 'high' },
        { title: 'Revisi berdasarkan masukan validasi', phaseIndex: 3, days: 2, priority: 'high' },
        { title: 'Uji coba pada kelompok kecil', phaseIndex: 4, days: 2.5, priority: 'mid' },
        { title: 'Kumpulkan & analisis umpan balik', phaseIndex: 4, days: 2, priority: 'mid' },
        { title: 'Finalisasi materi & pelatihan pengajar', phaseIndex: 5, days: 2.5, priority: 'high' }
      ]
    },

    /* ---------------- Web Development ---------------- */
    web: {
      summary: 'Rencana pengembangan {name} mencakup desain, implementasi, pengujian, hingga deployment agar produk web siap digunakan.',
      goals: [
        { title: 'Aplikasi web responsif', desc: 'Nyaman digunakan di desktop, tablet, dan ponsel.' },
        { title: 'API & basis data andal', desc: 'Data tersimpan konsisten dan akses terlindungi.' },
        { title: 'Kualitas teruji', desc: 'Fitur utama lolos pengujian fungsional dan responsif.' },
        { title: 'Deployment terdokumentasi', desc: 'Aplikasi berjalan di lingkungan produksi dengan panduan.' }
      ],
      requirements: {
        tools: ['VS Code', 'Git & GitHub', 'Figma', 'Node.js', 'React / Vue', 'PostgreSQL / MySQL', 'Docker', 'Vercel / VPS'],
        resources: ['Domain & hosting', 'Repositori proyek', 'Lingkungan staging', 'Data uji', 'Dokumentasi API'],
        skills: ['HTML, CSS, JavaScript', 'Desain UI/UX', 'Basis data', 'DevOps dasar']
      },
      phases: [
        { name: 'Discovery & Perencanaan', weight: 12, desc: 'Menggali kebutuhan pengguna dan menyusun prioritas fitur.', deliverable: 'User story & ruang lingkup' },
        { name: 'UI/UX Design', weight: 16, desc: 'Merancang alur, wireframe, dan design system.', deliverable: 'Mockup & design system' },
        { name: 'Setup & Arsitektur', weight: 12, desc: 'Menyiapkan repositori, environment, dan rancangan data.', deliverable: 'Environment & skema database' },
        { name: 'Backend & API', weight: 22, desc: 'Membangun autentikasi dan endpoint inti aplikasi.', deliverable: 'API teruji' },
        { name: 'Frontend', weight: 22, desc: 'Mengimplementasikan antarmuka dan integrasi API.', deliverable: 'Antarmuka terintegrasi' },
        { name: 'QA & Deployment', weight: 16, desc: 'Menguji, mengoptimalkan, lalu merilis aplikasi.', deliverable: 'Aplikasi live & dokumentasi' }
      ],
      tasks: [
        { title: 'Wawancara pengguna & susun user story', phaseIndex: 0, days: 2, priority: 'high' },
        { title: 'Definisikan ruang lingkup & prioritas fitur', phaseIndex: 0, days: 1.5, priority: 'high' },
        { title: 'Rancang wireframe & user flow', phaseIndex: 1, days: 2, priority: 'high' },
        { title: 'Bangun mockup & design system', phaseIndex: 1, days: 3, priority: 'mid' },
        { title: 'Setup repository, CI, dan environment', phaseIndex: 2, days: 1.5, priority: 'high' },
        { title: 'Rancang skema database & kontrak API', phaseIndex: 2, days: 2, priority: 'high' },
        { title: 'Implementasi autentikasi & otorisasi', phaseIndex: 3, days: 2.5, priority: 'high' },
        { title: 'Kembangkan endpoint API inti', phaseIndex: 3, days: 3.5, priority: 'high' },
        { title: 'Bangun komponen UI & halaman utama', phaseIndex: 4, days: 3.5, priority: 'high' },
        { title: 'Integrasikan frontend dengan API', phaseIndex: 4, days: 2.5, priority: 'high' },
        { title: 'Pengujian unit, integrasi, dan responsif', phaseIndex: 5, days: 3, priority: 'mid' },
        { title: 'Optimasi performa & keamanan', phaseIndex: 5, days: 2, priority: 'mid' },
        { title: 'Deployment, monitoring, dan dokumentasi', phaseIndex: 5, days: 2.5, priority: 'high' }
      ]
    },

    /* ---------------- AI ---------------- */
    ai: {
      summary: 'Rencana eksperimen {name} menuntun Anda dari framing masalah dan penyiapan data hingga model teruji yang siap di-deploy.',
      goals: [
        { title: 'Masalah terdefinisi jelas', desc: 'Metrik keberhasilan dan batasan proyek disepakati.' },
        { title: 'Dataset bersih & representatif', desc: 'Data diaudit, dibersihkan, dan siap digunakan.' },
        { title: 'Model terukur', desc: 'Performa model dibandingkan dengan baseline.' },
        { title: 'Model siap produksi', desc: 'Model ter-deploy dan kualitasnya terpantau.' }
      ],
      requirements: {
        tools: ['Python', 'Jupyter Notebook', 'pandas', 'scikit-learn', 'PyTorch / TensorFlow', 'MLflow', 'Docker', 'FastAPI'],
        resources: ['Dataset berlabel', 'GPU / cloud compute', 'Lingkungan eksperimen', 'Baseline metrik', 'Reviewer model'],
        skills: ['Statistik', 'Machine learning', 'Rekayasa data', 'MLOps dasar']
      },
      phases: [
        { name: 'Problem Framing & Dataset', weight: 14, desc: 'Menetapkan masalah, metrik, dan sumber data.', deliverable: 'Problem statement & dataset awal' },
        { name: 'Eksplorasi & Persiapan Data', weight: 18, desc: 'Menganalisis kualitas data dan menyiapkan pipeline.', deliverable: 'Data bersih & pipeline preprocessing' },
        { name: 'Baseline Model', weight: 16, desc: 'Membangun model sederhana sebagai pembanding.', deliverable: 'Baseline & metrik awal' },
        { name: 'Pelatihan & Tuning', weight: 22, desc: 'Melakukan eksperimen arsitektur dan hyperparameter.', deliverable: 'Model terbaik hasil eksperimen' },
        { name: 'Evaluasi & Validasi', weight: 16, desc: 'Menguji model dan menganalisis kesalahan prediksi.', deliverable: 'Laporan evaluasi model' },
        { name: 'Deployment & Monitoring', weight: 14, desc: 'Merilis model sebagai layanan dan memantau performanya.', deliverable: 'Model API & dashboard monitoring' }
      ],
      tasks: [
        { title: 'Definisikan problem statement & metrik sukses', phaseIndex: 0, days: 2, priority: 'high' },
        { title: 'Inventarisasi & akuisisi dataset', phaseIndex: 0, days: 2.5, priority: 'high' },
        { title: 'Audit kualitas & etika data', phaseIndex: 1, days: 2, priority: 'mid' },
        { title: 'EDA & visualisasi distribusi data', phaseIndex: 1, days: 2.5, priority: 'mid' },
        { title: 'Feature engineering & pipeline preprocessing', phaseIndex: 1, days: 3, priority: 'high' },
        { title: 'Bangun baseline model sederhana', phaseIndex: 2, days: 2, priority: 'high' },
        { title: 'Eksperimen arsitektur & hyperparameter', phaseIndex: 3, days: 4, priority: 'high' },
        { title: 'Cross-validation & analisis error', phaseIndex: 3, days: 2.5, priority: 'mid' },
        { title: 'Evaluasi pada data uji & bandingkan baseline', phaseIndex: 4, days: 2, priority: 'high' },
        { title: 'Interpretasi model & dokumentasikan batasan', phaseIndex: 4, days: 2, priority: 'mid' },
        { title: 'Bungkus model sebagai API', phaseIndex: 5, days: 2.5, priority: 'high' },
        { title: 'Deployment & monitoring data drift', phaseIndex: 5, days: 3, priority: 'high' },
        { title: 'Susun laporan & panduan penggunaan', phaseIndex: 5, days: 2, priority: 'low' }
      ]
    },

    /* ---------------- Umum ---------------- */
    umum: {
      summary: 'Rencana kerja {name} disusun mengikuti siklus proyek: inisiasi, perencanaan, eksekusi, monitoring, dan penutupan.',
      goals: [
        { title: 'Tujuan & ruang lingkup disepakati', desc: 'Semua pemangku kepentingan memahami batasan proyek.' },
        { title: 'Rencana kerja terukur', desc: 'Milestone, anggaran, dan sumber daya teralokasi.' },
        { title: 'Eksekusi sesuai milestone', desc: 'Pekerjaan berjalan dengan pembagian peran yang jelas.' },
        { title: 'Penutupan & evaluasi', desc: 'Hasil diserahterimakan dan pelajaran didokumentasikan.' }
      ],
      requirements: {
        tools: ['Google Workspace / Notion', 'Trello / Asana', 'Template dokumen proyek', 'Dashboard progres'],
        resources: ['Tim inti & pembagian peran', 'Anggaran proyek', 'Jadwal pemangku kepentingan', 'Ruang rapat'],
        skills: ['Manajemen proyek', 'Komunikasi', 'Pengelolaan risiko', 'Negosiasi']
      },
      phases: [
        { name: 'Inisiasi Proyek', weight: 15, desc: 'Menyepakati tujuan, lingkup, dan pemangku kepentingan.', deliverable: 'Piagam proyek' },
        { name: 'Perencanaan', weight: 20, desc: 'Menyusun WBS, jadwal, anggaran, dan rencana risiko.', deliverable: 'Rencana proyek & RAB' },
        { name: 'Eksekusi', weight: 25, desc: 'Menjalankan pekerjaan sesuai milestone dan peran.', deliverable: 'Hasil kerja sesuai milestone' },
        { name: 'Monitoring & Pengendalian', weight: 20, desc: 'Memantau progres, mengelola perubahan, dan eskalasi isu.', deliverable: 'Laporan progres & log isu' },
        { name: 'Penutupan & Evaluasi', weight: 20, desc: 'Serah terima hasil dan dokumentasi pelajaran proyek.', deliverable: 'Berita acara & laporan akhir' }
      ],
      tasks: [
        { title: 'Susun piagam proyek & tujuan', phaseIndex: 0, days: 1.5, priority: 'high' },
        { title: 'Identifikasi pemangku kepentingan', phaseIndex: 0, days: 1, priority: 'mid' },
        { title: 'Analisis kebutuhan & ruang lingkup', phaseIndex: 1, days: 2, priority: 'high' },
        { title: 'Buat WBS & jadwal milestone', phaseIndex: 1, days: 2.5, priority: 'high' },
        { title: 'Susun RAB & alokasi sumber daya', phaseIndex: 1, days: 2, priority: 'high' },
        { title: 'Identifikasi dan mitigasi risiko', phaseIndex: 1, days: 2, priority: 'mid' },
        { title: 'Kick-off & distribusi tanggung jawab', phaseIndex: 2, days: 1.5, priority: 'high' },
        { title: 'Eksekusi pekerjaan sesuai milestone', phaseIndex: 2, days: 4, priority: 'high' },
        { title: 'Rapat progres & pembaruan status', phaseIndex: 3, days: 1.5, priority: 'mid' },
        { title: 'Kelola perubahan & eskalasi isu', phaseIndex: 3, days: 2, priority: 'mid' },
        { title: 'Uji hasil & serah terima', phaseIndex: 4, days: 2.5, priority: 'high' },
        { title: 'Evaluasi akhir & dokumentasi pelajaran', phaseIndex: 4, days: 2, priority: 'low' }
      ]
    }
  };

  /* ------------------------------------------------------------------------
     2. Util
     ------------------------------------------------------------------------ */

  const numberFormatter = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 1 });
  const dateFormatter = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });

  const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[char]));

  const formatNumber = (value) => numberFormatter.format(value);
  const roundHalf = (value) => Math.round(value * 2) / 2;
  const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

  const icon = (name, className = '') =>
    `<svg class="icon ${className}" aria-hidden="true"><use href="#i-${name}"></use></svg>`;

  const findDuration = (key) => DURATIONS.find((duration) => duration.key === key) || null;

  const formatDate = (iso) => {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return '—';
    return dateFormatter.format(date);
  };

  const relativeDate = (iso) => {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return '—';
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const startOfDate = new Date(date);
    startOfDate.setHours(0, 0, 0, 0);
    const diffDays = Math.round((startOfToday - startOfDate) / 86400000);
    if (diffDays <= 0) return 'Hari ini';
    if (diffDays === 1) return 'Kemarin';
    if (diffDays < 7) return `${diffDays} hari lalu`;
    return formatDate(iso);
  };

  const formatPhaseRange = (startDay, endDay, totalWeeks) => {
    if (totalWeeks <= 2) {
      return startDay === endDay ? `Hari ${startDay}` : `Hari ${startDay}–${endDay}`;
    }
    const startWeek = Math.ceil(startDay / 5);
    const endWeek = Math.ceil(endDay / 5);
    return startWeek === endWeek ? `Minggu ${startWeek}` : `Minggu ${startWeek}–${endWeek}`;
  };

  const formatAverageDuration = (averageDays) => {
    if (!averageDays) return '—';
    const weeks = averageDays / 5;
    if (weeks < 5) return `${formatNumber(Math.round(weeks * 10) / 10)} minggu`;
    return `${formatNumber(Math.round((weeks / 4) * 10) / 10)} bulan`;
  };

  /* ------------------------------------------------------------------------
     3. Generator rencana (simulasi)
     ------------------------------------------------------------------------ */

  const allocatePhases = (phases, totalDays, totalWeeks) => {
    const totalWeight = phases.reduce((sum, phase) => sum + phase.weight, 0);
    const allocated = phases.map((phase) => ({
      ...phase,
      days: Math.max(1, Math.round((phase.weight / totalWeight) * totalDays))
    }));

    let sum = allocated.reduce((total, phase) => total + phase.days, 0);
    let guard = 0;
    while (sum !== totalDays && guard < 300) {
      if (sum < totalDays) {
        const largest = allocated.reduce((a, b) => (b.days > a.days ? b : a));
        largest.days += 1;
        sum += 1;
      } else {
        const candidates = allocated.filter((phase) => phase.days > 1);
        if (!candidates.length) break;
        const largest = candidates.reduce((a, b) => (b.days > a.days ? b : a));
        largest.days -= 1;
        sum -= 1;
      }
      guard += 1;
    }

    let cursor = 1;
    return allocated.map((phase) => {
      const startDay = cursor;
      const endDay = startDay + phase.days - 1;
      cursor = endDay + 1;
      return {
        name: phase.name,
        desc: phase.desc,
        deliverable: phase.deliverable,
        weight: phase.weight,
        days: phase.days,
        startDay,
        endDay,
        rangeLabel: formatPhaseRange(startDay, endDay, totalWeeks)
      };
    });
  };

  const buildPlan = (input) => {
    const template = TEMPLATES[input.category];
    const duration = findDuration(input.duration) || DURATIONS[1];
    const scale = clamp(duration.days / 40, 0.6, 2.2);
    const phases = allocatePhases(template.phases, duration.days, duration.weeks);
    const tasks = template.tasks.map((task) => ({
      ...task,
      days: Math.max(0.5, roundHalf(task.days * scale))
    }));
    const personDays = roundHalf(tasks.reduce((sum, task) => sum + task.days, 0));
    const buffer = roundHalf(personDays * 0.15);
    const effort = roundHalf(personDays + buffer);

    return {
      summary: template.summary.replace('{name}', input.name),
      goals: template.goals,
      requirements: template.requirements,
      phases,
      tasks,
      duration,
      totals: {
        personDays,
        buffer,
        effort,
        hours: Math.round(effort * 8)
      }
    };
  };

  /* Shared state & DOM references are defined in the next section. */

  /* ------------------------------------------------------------------------
     4. State & DOM
     ------------------------------------------------------------------------ */

  const state = {
    plans: [],
    current: null,
    generating: false,
    timer: null,
    storageAvailable: true
  };

  const dom = {
    form: document.getElementById('plan-form'),
    name: document.getElementById('project-name'),
    category: document.getElementById('project-category'),
    description: document.getElementById('project-description'),
    duration: document.getElementById('project-duration'),
    counter: document.getElementById('desc-counter'),
    generateBtn: document.getElementById('generate-btn'),
    generateLabel: document.getElementById('generate-label'),
    resetBtn: document.getElementById('reset-btn'),
    resultCard: document.getElementById('hasil'),
    resultBody: document.getElementById('result-body'),
    recentList: document.getElementById('recent-list'),
    recentCount: document.getElementById('recent-count'),
    toastStack: document.getElementById('toast-stack'),
    overlay: document.querySelector('.sidebar-overlay'),
    menuToggle: document.getElementById('menu-toggle'),
    topbarTitle: document.getElementById('topbar-title'),
    exampleBtn: document.getElementById('example-btn'),
    statTotal: document.getElementById('stat-total'),
    statCategory: document.getElementById('stat-category'),
    statDuration: document.getElementById('stat-duration'),
    statTasks: document.getElementById('stat-tasks')
  };

  const FORM_FIELDS = {
    name: ['project-name', 'name-error'],
    category: ['project-category', 'category-error'],
    description: ['project-description', 'desc-error'],
    duration: ['project-duration', 'duration-error']
  };

  const SECTIONS = [
    { id: 'dashboard', title: 'Dashboard' },
    { id: 'planner', title: 'Buat Rencana' },
    { id: 'hasil', title: 'Hasil Rencana' }
  ];

  /* ------------------------------------------------------------------------
     5. Penyimpanan lokal
     ------------------------------------------------------------------------ */

  const isValidPlan = (plan) => Boolean(
    plan &&
    typeof plan.id === 'string' &&
    plan.input &&
    typeof plan.input.name === 'string' &&
    typeof plan.input.description === 'string' &&
    CATEGORIES[plan.input.category] &&
    findDuration(plan.input.duration) &&
    typeof plan.createdAt === 'string' &&
    !Number.isNaN(Date.parse(plan.createdAt))
  );

  const readPlans = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw === null) return null;
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.filter(isValidPlan) : [];
    } catch (error) {
      state.storageAvailable = false;
      return null;
    }
  };

  const writePlans = () => {
    if (!state.storageAvailable) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.plans));
    } catch (error) {
      state.storageAvailable = false;
      toast('Penyimpanan browser tidak tersedia. Riwayat hanya berlaku selama sesi ini.', 'danger');
    }
  };

  const makeSamplePlan = () => ({
    id: 'plan_contoh_iot',
    input: { ...SAMPLE_INPUT },
    createdAt: new Date(Date.now() - 2 * 86400000).toISOString(),
    isSample: true
  });

  const createPlanId = () =>
    `plan_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;

  const initData = () => {
    const stored = readPlans();
    if (stored === null) {
      state.plans = [makeSamplePlan()];
      writePlans();
    } else {
      state.plans = stored.slice(0, MAX_PLANS);
    }
  };

  /* ------------------------------------------------------------------------
     6. Render: pilihan form
     ------------------------------------------------------------------------ */

  const initSelects = () => {
    CATEGORY_ORDER.forEach((key) => {
      const option = document.createElement('option');
      option.value = key;
      option.textContent = CATEGORIES[key].label;
      dom.category.appendChild(option);
    });

    DURATIONS.forEach((duration) => {
      const option = document.createElement('option');
      option.value = duration.key;
      option.textContent = duration.label;
      option.selected = duration.key === '1-bulan';
      dom.duration.appendChild(option);
    });
  };

  /* ------------------------------------------------------------------------
     7. Render: empty, loading, hasil
     ------------------------------------------------------------------------ */

  const renderEmpty = () => {
    dom.resultBody.innerHTML = `
      <div class="empty-state">
        <div class="empty-illustration">${icon('spark')}</div>
        <h3>Rencana Anda akan muncul di sini</h3>
        <p>Isi detail proyek di samping, lalu klik <strong>Generate Project Plan</strong> untuk melihat hasil lengkap.</p>
        <ol class="empty-steps">
          <li><span>1</span>Tulis nama dan deskripsi proyek</li>
          <li><span>2</span>Pilih kategori serta durasi</li>
          <li><span>3</span>Tinjau tujuan, tahapan, tugas, dan estimasi</li>
        </ol>
      </div>`;
  };

  const renderLoading = () => {
    dom.resultBody.innerHTML = `
      <div class="loading-status" role="status">
        <span class="loading-spinner" aria-hidden="true"></span>
        Menyusun tujuan, tahapan, dan estimasi waktu…
      </div>
      <div class="result-loading" aria-hidden="true">
        <div class="sk sk-badge"></div>
        <div class="sk sk-title"></div>
        <div class="sk-line">
          <div class="sk sk-text"></div>
          <div class="sk sk-text short"></div>
        </div>
        <div class="sk sk-block"></div>
        <div class="sk-grid">
          <div class="sk"></div>
          <div class="sk"></div>
          <div class="sk"></div>
        </div>
        <div class="sk-line">
          <div class="sk sk-text"></div>
          <div class="sk sk-text"></div>
          <div class="sk sk-text short"></div>
        </div>
      </div>`;
  };

  const buildResultMarkup = () => {
    const { input, plan, savedId, isSample, createdAt } = state.current;
    const meta = CATEGORIES[input.category];
    const duration = plan.duration;

    const goals = plan.goals.map((goal, index) => `
      <div class="goal-card">
        <span class="goal-num">${index + 1}</span>
        <div>
          <strong>${escapeHtml(goal.title)}</strong>
          <p>${escapeHtml(goal.desc)}</p>
        </div>
      </div>`).join('');

    const requirementGroup = (title, iconName, items) => `
      <div class="req-group">
        <h4>${icon(iconName)} ${escapeHtml(title)}</h4>
        <div class="chip-list">
          ${items.map((item) => `<span class="chip">${escapeHtml(item)}</span>`).join('')}
        </div>
      </div>`;

    const requirements = [
      requirementGroup('Tools & Teknologi', 'tool', plan.requirements.tools),
      requirementGroup('Sumber Daya', 'users', plan.requirements.resources),
      requirementGroup('Keahlian', 'skill', plan.requirements.skills)
    ].join('');

    const phases = plan.phases.map((phase, index) => `
      <li class="phase">
        <span class="phase-marker">${index + 1}</span>
        <div class="phase-body">
          <div class="phase-head">
            <h4>${escapeHtml(phase.name)}</h4>
            <span class="phase-time">${icon('clock')}${escapeHtml(phase.rangeLabel)}</span>
          </div>
          <p>${escapeHtml(phase.desc)}</p>
          <span class="deliverable">${icon('check')} Deliverable: ${escapeHtml(phase.deliverable)}</span>
        </div>
      </li>`).join('');

    const tasks = plan.tasks.map((task) => `
      <tr>
        <td data-label="Tugas">${escapeHtml(task.title)}</td>
        <td data-label="Tahap" class="task-phase">${escapeHtml(plan.phases[task.phaseIndex].name)}</td>
        <td data-label="Estimasi">${formatNumber(task.days)} hari</td>
        <td data-label="Prioritas"><span class="prio ${task.priority}">${PRIORITY_LABEL[task.priority]}</span></td>
      </tr>`).join('');

    const rawPercentages = plan.phases.map((phase) => (phase.days / duration.days) * 100);
    const percentages = rawPercentages.map(Math.floor);
    const remainder = 100 - percentages.reduce((sum, value) => sum + value, 0);
    rawPercentages
      .map((value, index) => ({ index, fraction: value - Math.floor(value) }))
      .sort((a, b) => b.fraction - a.fraction)
      .slice(0, remainder)
      .forEach(({ index }) => { percentages[index] += 1; });

    const distribution = plan.phases.map((phase, index) => {
      const percent = percentages[index];
      return `
        <div class="dist-item">
          <div class="dist-top">
            <span>${escapeHtml(phase.name)}</span>
            <span>${formatNumber(phase.days)} hari · ${percent}%</span>
          </div>
          <div class="bar"><span style="width:${percent}%"></span></div>
        </div>`;
    }).join('');

    return `
      <div class="result-head">
        <div class="result-badges">
          <span class="badge badge-cat" data-cat="${input.category}">${icon(meta.icon)}${escapeHtml(meta.label)}</span>
          <span class="badge">${icon('clock')}${escapeHtml(duration.label)}</span>
          ${isSample ? `<span class="badge badge-sample">${icon('folder')}Contoh</span>` : ''}
          ${savedId ? `<span class="badge badge-saved">${icon('check')}Tersimpan di riwayat</span>` : ''}
        </div>
        <h2 class="result-title" id="result-title" tabindex="-1">${escapeHtml(input.name)}</h2>
        <p class="result-desc">${escapeHtml(input.description)}</p>
        <p class="result-summary">${escapeHtml(plan.summary)}</p>
        <p class="result-meta">${icon('calendar')} Dibuat ${formatDate(createdAt)} · ${plan.phases.length} tahapan · ${plan.tasks.length} tugas</p>
        <div class="result-actions">
          ${!savedId ? `<button type="button" class="btn btn-primary btn-sm" data-action="save">${icon('save')}Simpan Rencana</button>` : ''}
          <button type="button" class="btn btn-ghost btn-sm" data-action="print">${icon('print')}Cetak</button>
          <button type="button" class="btn btn-ghost btn-sm" data-action="reset">${icon('refresh')}Rencana Baru</button>
        </div>
      </div>

      <section class="r-section" aria-labelledby="sec-goals">
        <div class="r-section-head">
          <span class="r-icon">${icon('target')}</span>
          <div>
            <h3 id="sec-goals">Tujuan proyek</h3>
            <p>Hasil utama yang ingin dicapai</p>
          </div>
        </div>
        <div class="goals-grid">${goals}</div>
      </section>

      <section class="r-section" aria-labelledby="sec-needs">
        <div class="r-section-head">
          <span class="r-icon">${icon('tool')}</span>
          <div>
            <h3 id="sec-needs">Kebutuhan proyek</h3>
            <p>Alat, sumber daya, dan keahlian pendukung</p>
          </div>
        </div>
        <div class="req-grid">${requirements}</div>
      </section>

      <section class="r-section" aria-labelledby="sec-phases">
        <div class="r-section-head">
          <span class="r-icon">${icon('layers')}</span>
          <div>
            <h3 id="sec-phases">Tahapan pengerjaan</h3>
            <p>Urutan fase beserta rentang waktu dan deliverable</p>
          </div>
        </div>
        <ol class="timeline">${phases}</ol>
      </section>

      <section class="r-section" aria-labelledby="sec-tasks">
        <div class="r-section-head">
          <span class="r-icon">${icon('tasks')}</span>
          <div>
            <h3 id="sec-tasks">Daftar tugas</h3>
            <p>${plan.tasks.length} tugas dengan estimasi dan prioritas</p>
          </div>
        </div>
        <div class="tasks-wrap">
          <table class="tasks-table">
            <thead>
              <tr>
                <th scope="col">Tugas</th>
                <th scope="col">Tahap</th>
                <th scope="col">Estimasi</th>
                <th scope="col">Prioritas</th>
              </tr>
            </thead>
            <tbody>${tasks}</tbody>
          </table>
        </div>
      </section>

      <section class="r-section" aria-labelledby="sec-estimate">
        <div class="r-section-head">
          <span class="r-icon">${icon('clock')}</span>
          <div>
            <h3 id="sec-estimate">Estimasi waktu</h3>
            <p>Perkiraan usaha dan distribusi waktu per tahap</p>
          </div>
        </div>
        <div class="estimate-grid">
          <div class="metric">
            <p class="metric-value">${escapeHtml(duration.label)}</p>
            <p class="metric-label">Durasi target</p>
          </div>
          <div class="metric">
            <p class="metric-value">${formatNumber(plan.totals.effort)} hari</p>
            <p class="metric-label">Estimasi usaha (hari-orang)</p>
          </div>
          <div class="metric">
            <p class="metric-value">${formatNumber(plan.totals.buffer)} hari</p>
            <p class="metric-label">Buffer 15%</p>
          </div>
          <div class="metric">
            <p class="metric-value">${formatNumber(plan.totals.hours)} jam</p>
            <p class="metric-label">Total jam kerja</p>
          </div>
        </div>
        <div class="distribution">${distribution}</div>
        <p class="estimate-note">${icon('info')} Estimasi bersifat indikatif dan dapat menyesuaikan kapasitas tim, dependensi, serta perubahan ruang lingkup.</p>
      </section>

      <footer class="result-footer">
        <span>Dibuat dengan data simulasi · tanpa API AI</span>
        <strong>AI Project Planner</strong>
      </footer>`;
  };

  const renderResult = () => {
    if (!state.current) {
      renderEmpty();
      return;
    }
    dom.resultBody.innerHTML = buildResultMarkup();
  };

  /* ------------------------------------------------------------------------
     8. Render: statistik & riwayat
     ------------------------------------------------------------------------ */

  const setStat = (element, value, isText = false) => {
    element.textContent = value;
    element.classList.toggle('is-text', isText);
  };

  const renderStats = () => {
    const total = state.plans.length;
    const counts = {};
    state.plans.forEach((plan) => {
      counts[plan.input.category] = (counts[plan.input.category] || 0) + 1;
    });

    let topCategory = '—';
    if (total > 0) {
      const topKey = CATEGORY_ORDER.reduce(
        (best, key) => ((counts[key] || 0) > (counts[best] || 0) ? key : best),
        CATEGORY_ORDER[0]
      );
      topCategory = CATEGORIES[topKey].label;
    }

    const totalTasks = state.plans.reduce((sum, plan) => {
      const template = TEMPLATES[plan.input.category];
      return sum + (template ? template.tasks.length : 0);
    }, 0);

    const averageDays = total > 0
      ? state.plans.reduce((sum, plan) => {
          const duration = findDuration(plan.input.duration);
          return sum + (duration ? duration.days : 0);
        }, 0) / total
      : 0;

    setStat(dom.statTotal, String(total));
    setStat(dom.statCategory, topCategory, true);
    setStat(dom.statDuration, formatAverageDuration(averageDays), true);
    setStat(dom.statTasks, String(totalTasks));
  };

  const renderRecent = () => {
    const sorted = [...state.plans].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    dom.recentCount.textContent = `${state.plans.length} rencana`;

    if (!sorted.length) {
      dom.recentList.innerHTML = `
        <div class="recent-empty">
          <span class="recent-empty-icon">${icon('folder')}</span>
          <strong>Belum ada rencana tersimpan</strong>
          <p>Rencana yang Anda simpan akan muncul di sini untuk dibuka kembali kapan saja.</p>
          <button type="button" class="btn btn-ghost btn-sm" data-start-plan>Buat rencana pertama</button>
        </div>`;
      return;
    }

    dom.recentList.innerHTML = sorted.slice(0, 5).map((plan) => {
      const meta = CATEGORIES[plan.input.category];
      const duration = findDuration(plan.input.duration);
      return `
        <div class="recent-row" data-cat="${plan.input.category}">
          <button type="button" class="recent-open" data-open-plan="${escapeHtml(plan.id)}" aria-label="Buka rencana ${escapeHtml(plan.input.name)}">
            <span class="recent-icon">${icon(meta.icon)}</span>
            <span class="recent-text">
              <strong>${escapeHtml(plan.input.name)}</strong>
              <span>${escapeHtml(meta.label)} · ${escapeHtml(duration ? duration.label : '—')}${plan.isSample ? ' · Contoh' : ''}</span>
            </span>
            <span class="recent-date">${relativeDate(plan.createdAt)}</span>
          </button>
          <button type="button" class="icon-btn danger" data-delete-plan="${escapeHtml(plan.id)}" aria-label="Hapus rencana ${escapeHtml(plan.input.name)} dari riwayat" title="Hapus">
            ${icon('trash')}
          </button>
        </div>`;
    }).join('');
  };

  /* ------------------------------------------------------------------------
     9. Toast & interaksi umum
     ------------------------------------------------------------------------ */

  const toast = (message, type = 'info') => {
    if (!dom.toastStack) return;
    const toastIcon = { success: 'check', danger: 'alert', info: 'info' }[type] || 'info';
    const element = document.createElement('div');
    element.className = `toast toast-${type}`;
    element.setAttribute('role', type === 'danger' ? 'alert' : 'status');
    element.innerHTML = `${icon(toastIcon)}<span>${escapeHtml(message)}</span>`;
    dom.toastStack.appendChild(element);

    requestAnimationFrame(() => element.classList.add('is-visible'));
    window.setTimeout(() => {
      element.classList.remove('is-visible');
      element.classList.add('is-leaving');
      window.setTimeout(() => element.remove(), 250);
    }, 3600);

    while (dom.toastStack.children.length > 3) {
      dom.toastStack.firstElementChild.remove();
    }
  };

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const scrollBehavior = () => (prefersReducedMotion ? 'auto' : 'smooth');

  const scrollToResult = () => {
    dom.resultCard.scrollIntoView({ behavior: scrollBehavior(), block: 'start' });
  };

  const scrollToForm = () => {
    document.getElementById('planner').scrollIntoView({ behavior: scrollBehavior(), block: 'start' });
  };

  const focusResultTitle = () => {
    requestAnimationFrame(() => {
      const title = document.getElementById('result-title');
      if (title) title.focus({ preventScroll: true });
    });
  };

  const setSidebar = (open) => {
    document.body.classList.toggle('sidebar-open', open);
    dom.menuToggle.setAttribute('aria-expanded', String(open));
    dom.menuToggle.setAttribute('aria-label', open ? 'Tutup menu navigasi' : 'Buka menu navigasi');
    dom.overlay.hidden = !open;
  };

  const updateCounter = () => {
    const length = dom.description.value.length;
    dom.counter.textContent = `${length}/600`;
    dom.counter.classList.toggle('is-near-limit', length > 540);
  };

  /* ------------------------------------------------------------------------
     10. Form: baca, validasi, error
     ------------------------------------------------------------------------ */

  const readForm = () => ({
    name: dom.name.value.trim(),
    category: dom.category.value,
    description: dom.description.value.trim(),
    duration: dom.duration.value
  });

  const validate = (input) => {
    const errors = {};

    if (input.name.length < 3) {
      errors.name = 'Nama proyek minimal 3 karakter.';
    } else if (input.name.length > 80) {
      errors.name = 'Nama proyek maksimal 80 karakter.';
    }

    if (!CATEGORIES[input.category]) {
      errors.category = 'Pilih salah satu kategori proyek.';
    }

    if (input.description.length < 20) {
      errors.description = 'Deskripsi minimal 20 karakter agar rencana lebih terarah.';
    } else if (input.description.length > 600) {
      errors.description = 'Deskripsi maksimal 600 karakter.';
    }

    if (!findDuration(input.duration)) {
      errors.duration = 'Pilih durasi proyek.';
    }

    return errors;
  };

  const setFieldError = (key, message) => {
    const ids = FORM_FIELDS[key];
    if (!ids) return;
    const [inputId, errorId] = ids;
    const input = document.getElementById(inputId);
    const errorElement = document.getElementById(errorId);
    if (errorElement) errorElement.textContent = message || '';
    if (input) {
      const field = input.closest('.field');
      if (field) field.classList.toggle('has-error', Boolean(message));
      if (message) input.setAttribute('aria-invalid', 'true');
      else input.removeAttribute('aria-invalid');
    }
  };

  const applyErrors = (errors) => {
    Object.keys(FORM_FIELDS).forEach((key) => setFieldError(key, errors[key] || ''));
  };

  const fillForm = (input) => {
    dom.name.value = input.name;
    dom.category.value = input.category;
    dom.description.value = input.description;
    dom.duration.value = input.duration;
    updateCounter();
  };

  /* ------------------------------------------------------------------------
     11. Aksi: generate, simpan, buka, hapus, reset, cetak
     ------------------------------------------------------------------------ */

  const setGenerating = (isGenerating) => {
    state.generating = isGenerating;
    dom.generateBtn.disabled = isGenerating;
    dom.generateBtn.classList.toggle('is-loading', isGenerating);
    dom.generateBtn.setAttribute('aria-busy', String(isGenerating));
    dom.generateLabel.textContent = isGenerating ? 'Menyusun rencana…' : 'Generate Project Plan';
  };

  const startGeneration = (input) => {
    clearTimeout(state.timer);
    setGenerating(true);
    renderLoading();
    scrollToResult();

    state.timer = window.setTimeout(() => {
      state.current = {
        input: { ...input },
        plan: buildPlan(input),
        savedId: null,
        isSample: false,
        createdAt: new Date().toISOString()
      };
      setGenerating(false);
      renderResult();
      focusResultTitle();
      toast('Rencana proyek berhasil dibuat.', 'success');
    }, GENERATE_DELAY);
  };

  const resetPlanner = ({ focus = true } = {}) => {
    clearTimeout(state.timer);
    setGenerating(false);
    state.current = null;
    dom.form.reset();
    dom.category.value = '';
    dom.duration.value = '1-bulan';
    applyErrors({});
    updateCounter();
    renderEmpty();
    if (focus) {
      scrollToForm();
      window.setTimeout(() => dom.name.focus({ preventScroll: true }), prefersReducedMotion ? 0 : 420);
    }
  };

  const saveCurrentPlan = () => {
    if (!state.current || state.current.savedId) return;

    const plan = {
      id: createPlanId(),
      input: { ...state.current.input },
      createdAt: state.current.createdAt,
      isSample: state.current.isSample
    };

    state.plans.unshift(plan);
    if (state.plans.length > MAX_PLANS) state.plans.length = MAX_PLANS;
    writePlans();

    state.current.savedId = plan.id;
    renderResult();
    renderStats();
    renderRecent();
    toast('Rencana disimpan ke riwayat lokal.', 'success');
  };

  const openPlan = (id) => {
    const plan = state.plans.find((item) => item.id === id);
    if (!plan) {
      toast('Rencana tidak ditemukan. Mungkin sudah dihapus.', 'danger');
      return;
    }

    fillForm(plan.input);
    applyErrors({});
    state.current = {
      input: { ...plan.input },
      plan: buildPlan(plan.input),
      savedId: plan.id,
      isSample: Boolean(plan.isSample),
      createdAt: plan.createdAt
    };
    renderResult();
    scrollToResult();
    focusResultTitle();
    toast('Rencana dibuka dari riwayat.', 'info');
  };

  const deletePlan = (id) => {
    const plan = state.plans.find((item) => item.id === id);
    if (!plan) return;

    const confirmed = window.confirm(`Hapus rencana "${plan.input.name}" dari riwayat?`);
    if (!confirmed) return;

    state.plans = state.plans.filter((item) => item.id !== id);
    writePlans();

    if (state.current && state.current.savedId === id) {
      state.current.savedId = null;
      renderResult();
    }

    renderStats();
    renderRecent();
    toast('Rencana dihapus dari riwayat.', 'info');
  };

  const printPlan = () => {
    if (!state.current) {
      toast('Buat rencana terlebih dahulu sebelum mencetak.', 'danger');
      return;
    }
    window.print();
  };

  /* ------------------------------------------------------------------------
     12. Event listeners
     ------------------------------------------------------------------------ */

  dom.form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (state.generating) return;

    const input = readForm();
    const errors = validate(input);
    applyErrors(errors);

    const errorKeys = Object.keys(errors);
    if (errorKeys.length) {
      const firstInput = document.getElementById(FORM_FIELDS[errorKeys[0]][0]);
      if (firstInput) firstInput.focus();
      toast('Periksa kembali isian form Anda.', 'danger');
      return;
    }

    startGeneration(input);
  });

  dom.resetBtn.addEventListener('click', () => {
    resetPlanner();
    toast('Form direset. Silakan mulai rencana baru.', 'info');
  });

  dom.name.addEventListener('input', () => setFieldError('name', ''));
  dom.category.addEventListener('change', () => setFieldError('category', ''));
  dom.duration.addEventListener('change', () => setFieldError('duration', ''));
  dom.description.addEventListener('input', () => {
    updateCounter();
    setFieldError('description', '');
  });

  document.querySelectorAll('.category-card').forEach((card) => {
    card.addEventListener('click', () => {
      dom.category.value = card.dataset.category;
      setFieldError('category', '');
      scrollToForm();
      window.setTimeout(() => dom.name.focus({ preventScroll: true }), prefersReducedMotion ? 0 : 440);
    });
  });

  dom.exampleBtn.addEventListener('click', () => {
    const sample = state.plans.find((plan) => plan.isSample);
    if (sample) {
      openPlan(sample.id);
      return;
    }

    fillForm(SAMPLE_INPUT);
    applyErrors({});
    state.current = {
      input: { ...SAMPLE_INPUT },
      plan: buildPlan(SAMPLE_INPUT),
      savedId: null,
      isSample: true,
      createdAt: new Date().toISOString()
    };
    renderResult();
    scrollToResult();
    focusResultTitle();
    toast('Menampilkan contoh rencana.', 'info');
  });

  dom.recentList.addEventListener('click', (event) => {
    const openButton = event.target.closest('[data-open-plan]');
    if (openButton) {
      openPlan(openButton.dataset.openPlan);
      return;
    }

    const deleteButton = event.target.closest('[data-delete-plan]');
    if (deleteButton) {
      deletePlan(deleteButton.dataset.deletePlan);
      return;
    }

    const startButton = event.target.closest('[data-start-plan]');
    if (startButton) {
      scrollToForm();
      window.setTimeout(() => dom.name.focus({ preventScroll: true }), prefersReducedMotion ? 0 : 440);
    }
  });

  dom.resultBody.addEventListener('click', (event) => {
    const button = event.target.closest('[data-action]');
    if (!button) return;

    const action = button.dataset.action;
    if (action === 'save') {
      saveCurrentPlan();
    } else if (action === 'print') {
      printPlan();
    } else if (action === 'reset') {
      resetPlanner();
      toast('Form direset. Silakan mulai rencana baru.', 'info');
    }
  });

  dom.menuToggle.addEventListener('click', () => {
    setSidebar(!document.body.classList.contains('sidebar-open'));
  });

  dom.overlay.addEventListener('click', () => setSidebar(false));

  document.querySelectorAll('[data-nav]').forEach((link) => {
    link.addEventListener('click', () => {
      if (window.innerWidth <= 1024) setSidebar(false);
    });
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') setSidebar(false);
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 1024) setSidebar(false);
  });

  /* ------------------------------------------------------------------------
     13. Scroll spy & inisialisasi
     ------------------------------------------------------------------------ */

  let scrollTicking = false;

  const updateActiveNav = () => {
    const threshold = window.scrollY + 150;
    let active = SECTIONS[0];

    SECTIONS.forEach((section) => {
      const element = document.getElementById(section.id);
      if (!element) return;
      const top = element.getBoundingClientRect().top + window.scrollY;
      if (top <= threshold) active = section;
    });

    document.querySelectorAll('[data-nav]').forEach((link) => {
      if (link.dataset.nav === active.id) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });

    dom.topbarTitle.textContent = active.title;
  };

  window.addEventListener('scroll', () => {
    if (scrollTicking) return;
    scrollTicking = true;
    requestAnimationFrame(() => {
      updateActiveNav();
      scrollTicking = false;
    });
  }, { passive: true });

  const init = () => {
    initSelects();
    initData();
    updateCounter();
    renderStats();
    renderRecent();
    renderEmpty();
    updateActiveNav();
  };

  init();
})();

