# AquaRecon

Sistem rekonsiliasi muatan ikan hidup dari farm KJA ke cold storage. Next.js App
Router (TypeScript) + Supabase (Postgres, Auth) + Tailwind, deploy ke Vercel.

## Peran

- **admin** — CRUD penuh + satu-satunya role yang bisa membuat, mengubah, dan menghapus user
  lewat menu **Master data → User**.
- **manager, supervisor** — CRUD penuh: buat/ubah surat jalan (sisi kirim maupun terima),
  verifikasi, dan kelola master data (kecuali manajemen user).
- **user** — akses lihat saja: Dashboard, Report, dan Analitik petak. Tidak bisa membuat atau
  mengubah data apa pun.

## 1. Buat project Supabase

1. Buat project baru di [supabase.com](https://supabase.com).
2. Buka **SQL Editor**, jalankan seluruh file di `supabase/migrations/` secara berurutan
   (`0001` sampai `0006`).
3. Jalankan [`supabase/seed.sql`](supabase/seed.sql) untuk mengisi data referensi (farm, petak jaring, kendaraan, cold storage) — opsional, bisa juga diisi lewat halaman **Master data**.
4. Catat tiga nilai di Project Settings → API: **Project URL**, **anon public key**, dan
   **service_role key** (secret, jangan pernah dipakai di client).

## 2. Buat user pertama (admin)

Belum ada halaman pendaftaran publik. Untuk admin pertama, buat manual sekali saja:

1. Authentication → Users → Add user (isi email + password). User baru otomatis dapat role
   `user` (lihat saja) lewat trigger.
2. Table Editor → `profiles` → cari baris yang baru dibuat, ubah `role` menjadi `admin`.

Setelah itu, admin bisa menambah/mengubah/menghapus user lain langsung dari aplikasi di
**Master data → User** — tidak perlu lagi masuk ke dashboard Supabase.

## 3. Jalankan lokal

```bash
npm install
cp .env.local.example .env.local
# isi NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, dan SUPABASE_SERVICE_ROLE_KEY
npm run dev
```

`SUPABASE_SERVICE_ROLE_KEY` wajib diisi — dipakai server-side saja (Server Actions) untuk
membuat/menghapus user lewat Supabase Admin API. Jangan pernah menambahkan prefix
`NEXT_PUBLIC_` pada key ini.

Buka [http://localhost:3000](http://localhost:3000) — akan diarahkan ke `/login`.

## 4. Deploy ke Vercel

1. Push repo ini ke GitHub.
2. Import project di [vercel.com/new](https://vercel.com/new).
3. Tambahkan tiga environment variable yang sama seperti `.env.local`, termasuk
   `SUPABASE_SERVICE_ROLE_KEY`.
4. Deploy — build command dan output Next.js terdeteksi otomatis.

## Struktur

- `app/(app)/dashboard` — ringkasan operasional, KPI, dan jalan pintas — beradaptasi per peran.
- `app/(app)/kirim` — input & ubah pengiriman, khusus role CRUD (admin/manager/supervisor).
- `app/(app)/terima` — input, ubah, & verifikasi penerimaan, khusus role CRUD.
- `app/(app)/report` — laporan dengan filter tanggal/farm/cold storage/status, tombol unduh Excel/PDF/Word — bisa diakses semua role.
- `app/(app)/analitik` — kinerja per petak jaring dan per armada — bisa diakses semua role.
- `app/(app)/master` — CRUD data referensi (farm, petak jaring, kendaraan, cold storage), khusus role CRUD.
- `app/(app)/master/users` — CRUD user + role, khusus `admin`. Tab "User" di Master data hanya tampil untuk admin.
- `app/api/report/export/{excel,pdf,word}` — Route Handler yang menghasilkan file laporan sesuai filter yang sama dengan halaman Report.
- `app/actions` — Server Actions (auth, create/update shipment, save/verify receipt, master data CRUD, user CRUD).
- `lib/auth.ts` — `requireProfile`/`requireEditor`/`requireAdmin` untuk proteksi halaman.
- `lib/roles.ts` — `canEdit(role)`, `isAdmin(role)` — dipakai di server maupun client component.
- `lib/supabase/admin.ts` — Supabase client dengan `service_role` key, hanya dipakai di Server Action yang sudah digerbang `requireAdmin()`.
- `lib/supabase` — Supabase client untuk browser, server component, dan middleware.
- `lib/calc.ts` — format angka, toleransi selisih, dan agregasi analitik.
- `lib/report.ts` — filter dan query laporan yang dipakai bersama oleh halaman Report dan ketiga endpoint export.
- `supabase/migrations/` — skema tabel, RLS, dan role model (jalankan berurutan 0001–0006).

Kolom selisih, rata-rata bobot, dan persen mortalitas adalah `generated column`
di Postgres — tidak pernah diinput manual, selalu dihitung ulang oleh database.
