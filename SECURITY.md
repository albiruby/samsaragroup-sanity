# Kebijakan Keamanan

## Melaporkan celah

**Jangan** membuka issue publik untuk masalah keamanan.

Gunakan **Security → Report a vulnerability** pada tab Security repo ini. Laporan masuk
sebagai private security advisory dan hanya terlihat oleh pemilik repositori.

Kami berusaha membalas dalam 7 hari kerja.

## Cakupan

Berlaku untuk Studio di https://samsaragroup.sanity.studio dan seluruh kode di repo ini:
schema, komponen input kustom, konfigurasi workspace, serta skrip backup di `scripts/`.

Perhatikan bahwa dataset `production` dan `staging` bersifat **public-read** — dokumen yang
diunggah dapat dibaca siapa pun yang mengetahui project ID. Jangan pernah menyimpan kredensial,
data pribadi pelanggan, atau berkas internal di dalam dokumen CMS.

## Dependensi build-time

Studio memakai Sanity CLI saat `dev`, `build`, `deploy`, dan audit. Sebagian dependensi
transitif CLI masih membawa advisory yang belum diperbaiki upstream.

Status 10 Desember 2026 (`npm audit`): **0 critical, 3 high, 17 moderate**. Seluruh temuan
high berasal dari satu rantai:

| Paket         | Versi  | Rantai                                 | Kenapa diterima                                                                                   |
| ------------- | ------ | -------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `tar`         | 7.5.24 | `skills@1.10.1` ← `@sanity/cli@8.40.1` | hanya dipakai CLI; `skills` terbaru masih `tar ^7.5.22`; `tar` 8.1.5 milik CLI sendiri sudah aman |
| `skills`      | 1.10.1 | Sanity CLI                             | ikut hilang saat `tar` diperbarui                                                                 |
| `@sanity/cli` | 8.40.1 | propagasi dari `tar`                   | sama                                                                                              |

Moderate 17 terbagi dua rantai CLI-time, keduanya di bawah `sanity` → `@sanity/cli@8.40.1`:

- `@oclif/core@4.14.0` → `minimatch@10.2.6`. Sanity CLI masih memakai `@oclif/core ^4`,
  perbaikannya baru ada di v5.
- `@sanity/cli-build` → `node-html-parser@7.1.0` → `css-select@5.2.2` → `css-what@6.2.2`.
  Advisory `css-what` baru terbit pada 10 Des 2026; versinya tidak berubah karena update
  `sanity` 6.28.1. `css-what@7` adalah perbaikan major yang belum diadopsi hulu.

Risiko keduanya CLI-time (glob/DoS/CSS selector parsing), bukan runtime Studio. Angka 17
moderate juga muncul saat `npm audit` dijalankan pada lockfile sebelum update
(`sanity@6.28.0`), jadi kenaikan dari 14 bukan akibat pembaruan ini.

`npm run audit` adalah gate CI. Skrip `scripts/audit-gate.mjs` hanya menerima
`tar@7.5.24` pada level high; critical selalu gagal dan high baru di luar allowlist juga
gagal. Review berikutnya: **9 Januari 2027**, atau lebih cepat saat `skills`/`@sanity/cli`
merilis versi baru.

Jangan menjalankan `npm audit fix --force`: npm akan menurunkan `sanity` ke 5.14.1.
Override `ws` 8.23.1 ada di `package.json` untuk menghapus advisory yang sudah diperbaiki;
hapus override itu saat workbench memakai `@module-federation/dts-plugin` ≥ 2.9.7.

Paket CLI di atas tidak ikut ke bundle browser Studio yang di-deploy. `npm audit --omit=dev`
tetap menghitungnya karena `sanity` adalah dependency produksi.

## Di luar cakupan

- Kerentanan pada Sanity beserta infrastrukturnya — laporkan ke Sanity.
- Konten editorial yang sudah terbit.
- Kerentanan pada dependensi pihak ketiga yang hanya dipakai saat build; kami menindaklanjuti
  lewat pembaruan dependensi.
