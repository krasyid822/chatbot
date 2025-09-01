Chatbot (static)

Ringkasan

- Ini adalah versi statis dari chatbot yang sebelumnya memerlukan Python + Prolog backend.
- Semua respons Prolog telah dipindahkan ke `script.js` sehingga bisa dijalankan sepenuhnya di browser tanpa server.

Cara deploy ke GitHub Pages

1. Buat repository baru di GitHub (mis. `chatbot`).
2. Commit seluruh folder ini ke repository (semua file dalam folder `chatbot`).
3. Di GitHub, buka Settings -> Pages.
4. Pilih Branch: `main` (atau `gh-pages`) dan folder: `/ (root)` lalu klik Save.
5. Setelah beberapa menit, situs akan tersedia di `https://<username>.github.io/<repo>/`.

Catatan / Limitasi

- Karena GitHub Pages hanya melayani konten statis, integrasi asli dengan Prolog/Python tidak dapat berjalan di sana.
- Jika Anda butuh logika Prolog yang sebenarnya atau integrasi server, pertimbangkan hosting backend terpisah (Heroku, Railway, Azure) dan ubah `fetch` di `script.js` untuk mengarah ke endpoint tersebut.

Perbaikan yang disertakan

- `script.js` telah diubah menjadi frontend-only dengan kamus respons yang disalin dari `chatbot.pl`.
- Tidak diperlukan instalasi Python atau paket.

Langkah cepat (local preview)

- Buka `index.html` di browser lokal (double-click) atau jalankan simple HTTP server di folder ini jika diperlukan (contoh Python 3):

```pwsh
python -m http.server 8000
```

Lalu buka `http://localhost:8000`.

Jika Anda ingin saya membuat repositori Git-ready (mis. menambahkan `.gitignore`, membuat branch `gh-pages`, atau menyiapkan template Action untuk deploy otomatis), beri tahu saya file apa yang mau saya buat dan saya akan melakukannya.
