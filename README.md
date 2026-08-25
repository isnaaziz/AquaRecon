# AquaRecon

Sistem rekonsiliasi muatan ikan hidup dari farm KJA ke cold storage. Next.js App
Router (TypeScript) + Supabase (Postgres, Auth) + Tailwind, deploy ke Vercel.

## Peran

- **admin, manager, supervisor** — akses CRUD penuh: buat/ubah surat jalan (sisi kirim maupun
  terima), verifikasi, dan kelola master data.
- **user** — akses lihat saja: Dashboard, Report, dan Analitik petak. Tidak bisa membuat atau
  mengubah data apa pun.

## 1. Buat project Supabase

1. Buat project baru di [supabase.com](https://supabase.com).
2. Buka **SQL Editor**, jalankan seluruh file di `supabase/migrations/` secara berurutan
   (`0001` sampai `0005`).
3. Jalankan [`supabase/seed.sql`](supabase/seed.sql) untuk mengisi data referensi (farm, petak jaring, kendaraan, cold storage) — opsional, bisa juga diisi lewat halaman **Master data**.
4. Catat **Project URL** dan **anon public key** di Project Settings → API.

## 2. Buat user

Belum ada halaman pendaftaran — dibuat manual oleh admin:

1. Authentication → Users → Add user (isi email + password). User baru otomatis dapat role
   `user` (lihat saja) lewat trigger.
2. Table Editor → `profiles` → cari baris yang baru dibuat, isi `full_name`, dan ubah `role`
   menjadi `admin`, `manager`, atau `supervisor` kalau user itu perlu akses CRUD.

## 3. Jalankan lokal

```bash
npm install
cp .env.local.example .env.local
# isi NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000) — akan diarahkan ke `/login`.

## 4. Deploy ke Vercel

1. Push repo ini ke GitHub.
2. Import project di [vercel.com/new](https://vercel.com/new).
3. Tambahkan environment variable `NEXT_PUBLIC_SUPABASE_URL` dan
   `NEXT_PUBLIC_SUPABASE_ANON_KEY` (sama seperti `.env.local`).
4. Deploy — build command dan output Next.js terdeteksi otomatis.

## Struktur

- `app/(app)/dashboard` — ringkasan operasional, KPI, dan jalan pintas — beradaptasi per peran.
- `app/(app)/kirim` — input & ubah pengiriman, khusus role CRUD (admin/manager/supervisor).
- `app/(app)/terima` — input, ubah, & verifikasi penerimaan, khusus role CRUD.
- `app/(app)/report` — laporan dengan filter tanggal/farm/cold storage/status, tombol unduh Excel/PDF/Word — bisa diakses semua role.
- `app/(app)/analitik` — kinerja per petak jaring dan per armada — bisa diakses semua role.
- `app/(app)/master` — CRUD data referensi (farm, petak jaring, kendaraan, cold storage), khusus role CRUD.
- `app/api/report/export/{excel,pdf,word}` — Route Handler yang menghasilkan file laporan sesuai filter yang sama dengan halaman Report.
- `app/actions` — Server Actions (auth, create/update shipment, save/verify receipt, master data CRUD).
- `lib/auth.ts` — `requireProfile`/`requireEditor` untuk proteksi halaman.
- `lib/roles.ts` — `canEdit(role)`, dipakai di server maupun client component.
- `lib/supabase` — Supabase client untuk browser, server component, dan middleware.
- `lib/calc.ts` — format angka, toleransi selisih, dan agregasi analitik.
- `lib/report.ts` — filter dan query laporan yang dipakai bersama oleh halaman Report dan ketiga endpoint export.
- `supabase/migrations/` — skema tabel, RLS, dan role model (jalankan berurutan 0001–0005).

Kolom selisih, rata-rata bobot, dan persen mortalitas adalah `generated column`
di Postgres — tidak pernah diinput manual, selalu dihitung ulang oleh database.
