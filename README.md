# NEXORA AI — Landing Page

Konsep landing page untuk workspace AI yang mempresentasikan kategori tools penulisan, visual, riset, coding, dan workflow.

## Structure

Seluruh source landing page berada di folder `public/`:

- `index.html` — metadata halaman, import map, dan root aplikasi.
- `app.js` — UI dan interaksi utama.
- `styles.css` — layout dan visual styling.
- `orb.js`, `threads.js` — visual components.

## Run locally

Jalankan static server dari folder `public`:

```bash
cd public
python -m http.server 8000
```

Buka `http://localhost:8000`.

Halaman memuat React, Motion, dan HTM melalui import map dari esm.sh. Koneksi internet diperlukan untuk mengambil dependency tersebut.

Repository ini berisi landing-page frontend; jangan menganggap kartu atau kategori yang ditampilkan sebagai integrasi layanan AI yang sudah aktif.
