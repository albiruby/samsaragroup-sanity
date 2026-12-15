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

Status 15 Desember 2026 (`npm audit`): **0 critical, 0 high, 14 moderate**. Sejak upgrade
ke `sanity@7.0.0`, rantai `tar`/`skills`/`@sanity/cli-build` yang sebelumnya menjadi satu-satunya
temuan high sudah hilang, begitu juga rantai `node-html-parser` → `css-what`.

Seluruh 14 moderate tersisa berasal dari satu rantai CLI-time:

- `@oclif/core@4.14.0` → `minimatch@10.2.6` (DoS lewat globparts amplification dan
  `minimatch.escape()`).

`@oclif/core` 4.x berhenti di 4.14.0 dan `minimatch` 10.x berhenti di 10.2.6; perbaikannya
baru ada di `@oclif/core` 5.x, yang belum diadopsi Sanity CLI. Risikonya CLI-time
(glob/DoS), bukan runtime Studio, dan tidak ada perbaikan non-breaking yang tersedia saat ini.

`npm run audit` adalah gate CI. Skrip `scripts/audit-gate.mjs` gagal pada setiap advisory
high/critical yang tidak masuk allowlist; allowlist saat ini kosong karena tidak ada lagi
temuan high. Review berikutnya: **15 Maret 2027**, atau lebih cepat saat Sanity CLI memakai
`@oclif/core` 5.

Jangan menjalankan `npm audit fix --force`: npm akan menurunkan `sanity` ke 5.14.1.

Paket CLI di atas tidak ikut ke bundle browser Studio yang di-deploy. `npm audit --omit=dev`
tetap menghitungnya karena `sanity` adalah dependency produksi.

## Di luar cakupan

- Kerentanan pada Sanity beserta infrastrukturnya — laporkan ke Sanity.
- Konten editorial yang sudah terbit.
- Kerentanan pada dependensi pihak ketiga yang hanya dipakai saat build; kami menindaklanjuti
  lewat pembaruan dependensi.
