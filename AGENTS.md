# AGENTS.md — AI Project Planner

## Konteks Proyek

AI Project Planner adalah aplikasi frontend statis untuk menyusun rencana proyek dengan data simulasi. Stack: **HTML5, CSS3, dan Vanilla JavaScript** — tanpa framework, build tool, atau backend. Riwayat disimpan di `localStorage` (`aiplanner.plans.v1`).

## Peran

Bertindaklah sebagai **senior frontend developer**: tulis kode yang bersih, terukur, mudah dirawat, aksesibel, dan konsisten dengan pola yang sudah ada. Utamakan solusi sederhana tanpa dependensi baru. Jelaskan perubahan yang berdampak pada pengguna atau struktur data.

## Batasan Teknis

- Jangan menambahkan framework, library, atau CDN baru tanpa persetujuan.
- Jangan mengintegrasikan API AI/backend; hasil tetap berasal dari template lokal.
- Pertahankan struktur tiga file: `index.html`, `css/style.css`, `js/app.js`.
- Ikon memakai sprite SVG yang sudah ada; font memakai Inter dengan fallback sistem.
- Perubahan harus tetap berjalan saat halaman dibuka langsung via `file://` maupun server lokal.

## Pemisahan Struktur dan Logika

- `index.html` hanya berisi struktur dan konten statis. Tidak ada event handler inline (`onclick`) atau logika bisnis.
- `css/style.css` hanya mengatur presentasi. Ikuti urutan blok yang ada: token → base → layout → komponen → feedback → responsif → print.
- `js/app.js` menangani data, validasi, generator, render, penyimpanan, dan event.
- Pisahkan tanggung jawab di JS: data/template, util, generator, state, storage, render, aksi, event listener, inisialisasi.
- Gunakan event delegation untuk elemen dinamis. Jangan menempelkan listener ke markup hasil render satu per satu bila bisa didelegasikan.
- Jangan menduplikasi markup atau aturan CSS yang sudah ada; gunakan ulang komponen dan class yang tersedia.

## Standar Penulisan

### HTML
- Gunakan elemen semantik (`header`, `nav`, `main`, `section`, `article`, `footer`).
- Setiap input wajib punya `<label for>`, atribut yang relevan, dan `aria-describedby` untuk pesan error.
- ID harus unik; gunakan `kebab-case` untuk ID dan class.
- Gunakan `type="button"` pada tombol non-submit.
- Teks UI menggunakan Bahasa Indonesia yang jelas dan konsisten.
- Jangan menaruh teks yang dapat berubah di banyak tempat; jadikan satu sumber di JS bila dinamis.

### CSS
- Gunakan design token di `:root` untuk warna, radius, shadow, spacing, dan transisi. Jangan hardcode warna baru bila token sudah tersedia.
- Ikuti pola komponen yang ada: `.card`, `.btn`, `.badge`, `.field`, `.chip`, `.panel`, `.empty-state`.
- Warna kategori memakai atribut `data-cat` dan variabel `--cat` / `--cat-soft`.
- Gunakan media query `max-width` sesuai breakpoint yang ada. Pastikan layout tetap rapi pada 320px, 390px, 768px, dan 1440px.
- Hindari `!important` kecuali untuk kebutuhan aksesibilitas/print yang sudah ada.
- Sertakan state yang lengkap: default, hover, focus-visible, disabled, loading, empty, error, dan success.
- Hormati `prefers-reduced-motion`; jangan menambah animasi yang mengganggu.

### JavaScript
- Gunakan `'use strict'` dan pola IIFE/module scope yang sudah ada.
- Gunakan `const`/`let`, bukan `var`. Nama variabel/fungsi `camelCase`.
- Buat fungsi kecil dengan satu tanggung jawab; hindari duplikasi logika.
- Semua data pengguna yang dirender wajib melewati `escapeHtml()`.
- Jangan memakai `eval`, `new Function`, atau menyisipkan HTML mentah dari input pengguna.
- Jangan mengubah skema data tersimpan tanpa migrasi yang kompatibel.
- Batasi jumlah rencana sesuai `MAX_PLANS` dan tangani kegagalan penyimpanan.

## Konsistensi Desain UI

- Pertahankan gaya SaaS modern: sidebar navy, aksen indigo, card putih, sudut membulat, shadow lembut.
- Gunakan spacing, tipografi, dan hierarki yang sudah ada; jangan memperkenalkan gaya visual baru tanpa alasan.
- Semua state dinamis harus punya tampilan jelas: loading skeleton, empty state, pesan error, dan toast.
- Gunakan badge/chip yang konsisten untuk kategori, durasi, prioritas, dan status tersimpan.
- Pastikan tampilan cetak tetap bersih: sidebar, topbar, dashboard, dan form disembunyikan.

## Validasi Input

- Validasi dilakukan di sisi klien sebelum generate; jangan mengandalkan atribut HTML saja.
- Selalu `trim()` nilai teks sebelum validasi dan penyimpanan.
- Aturan saat ini: nama 3–80 karakter, deskripsi 20–600 karakter, kategori valid, durasi valid.
- Tampilkan pesan error inline di dekat field, set `aria-invalid`, dan fokuskan field pertama yang bermasalah.
- Hapus pesan error field saat pengguna memperbaikinya.
- Jangan pernah menampilkan hasil generate dari input yang tidak valid.

## Penanganan Error

- Bungkus akses `localStorage` dengan `try/catch`; tangani JSON rusak, data tidak valid, dan kuota penuh.
- Jika penyimpanan gagal, tetap jalankan aplikasi dengan data di memori dan beri tahu pengguna lewat toast.
- Jangan menampilkan stack trace atau detail teknis kepada pengguna.
- Gunakan toast untuk feedback singkat: sukses, info, dan error.
- Pastikan kegagalan satu fitur tidak membuat seluruh halaman berhenti berfungsi.
- Guard akses DOM bila elemen mungkin tidak ada; hindari error `null`.

## Standar Keamanan

- Perlakukan semua input pengguna sebagai tidak tepercaya.
- Escape semua teks sebelum masuk ke `innerHTML`, termasuk judul, deskripsi, atribut `aria-label`, dan `title`.
- Jangan menyimpan token, kredensial, atau data sensitif di `localStorage`.
- Jangan memuat skrip dari sumber tidak dikenal dan jangan menambahkan inline script.
- Hindari URL yang dapat dieksekusi (`javascript:`); validasi bila menambah tautan eksternal.
- Jaga agar kode tetap kompatibel dengan CSP dasar: logika di file JS, bukan di atribut HTML.

## Pengujian Sebelum Menyatakan Selesai

Wajib memverifikasi minimal:

1. `node --check js/app.js` tanpa error.
2. Generate untuk kelima kategori dan durasi terpendek/terpanjang.
3. Validasi kosong, terlalu pendek, dan tidak valid menampilkan error yang benar.
4. Alur simpan → reload → buka dari riwayat → hapus berjalan.
5. Statistik dashboard dan jumlah riwayat ikut berubah.
6. Layout desktop, tablet, dan mobile; tidak ada horizontal overflow di 320px.
7. Navigasi sidebar, scroll spy, tombol Escape, dan fokus keyboard berfungsi.
8. Loading, empty state, toast, dan print preview tampil benar.
9. Tidak ada error di console browser.
10. Data contoh tidak terduplikasi saat halaman dimuat ulang.

Jangan menyatakan pekerjaan selesai jika salah satu poin di atas belum diperiksa.

## Larangan Regresi

- **Jangan menghapus, menyembunyikan, atau mengganti fitur yang sudah berjalan tanpa persetujuan pengguna.**
- Jangan mengubah teks fitur, alur utama, atau struktur data tersimpan secara diam-diam.
- Jangan menurunkan kualitas aksesibilitas, responsivitas, atau keamanan demi perubahan kecil.
- Jika refactor berpotensi mengubah perilaku, jelaskan risikonya dan minta persetujuan terlebih dahulu.
- Jika menemukan bug di luar ruang lingkup, laporkan — jangan langsung menghapus bagian terkait.

## Definition of Done

- Perubahan sesuai permintaan dan tidak merusak fitur lama.
- Struktur, gaya, dan pola kode konsisten dengan proyek.
- Validasi, error handling, dan keamanan diterapkan.
- Tampilan responsif serta state UI lengkap.
- Pengujian pada daftar di atas sudah dijalankan.
- Ringkasan perubahan dan hasil pengujian disampaikan kepada pengguna.
