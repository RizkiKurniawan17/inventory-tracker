# Agent Coding Rules — Inventory & Profit Tracker

## 1. Workflow Wajib
- **Baca dulu, baru kerja:** Selalu baca `SPEC.md` dan `TODO.md` sebelum menulis kode.
- **Plan sebelum eksekusi:** Sebelum membuat atau mengubah file, sebutkan file mana saja yang akan disentuh dan tunggu konfirmasi.
- **1 Task per sesi:** Kerjakan hanya task yang diminta di prompt saat ini. Jangan menambahkan fitur di luar `SPEC.md`.

## 2. Aturan Next.js, TypeScript & Tailwind
- Gunakan **Next.js App Router** (`src/app/`).
- Gunakan **TypeScript strict**. Dilarang memakai `any`.
- Pisahkan logic kalkulasi (profit, margin, format Rupiah) ke dalam `src/lib/utils.ts` agar mudah dites dan dibaca.
- Pisahkan logic `localStorage` ke dalam custom hook (misal `src/hooks/useInventory.ts`) dan pastikan aman dari **Next.js hydration mismatch** (cek state `isMounted` sebelum render data dari `localStorage`).
- Styling wajib memakai utility classes **Tailwind CSS**. Pastikan tampilan rapi di layar desktop (tabel) maupun mobile (scroll horizontal atau card list).

## 3. Manajemen Dependency & File
- **Dilarang install package baru** tanpa izin eksplisit (kecuali `lucide-react` jika diminta untuk ikon).
- Pecah komponen UI ke folder `src/components/` (misal: `SummaryCards.tsx`, `InventoryTable.tsx`, `ItemFormModal.tsx`).
- Jangan hapus atau ubah kode yang tidak berkaitan dengan task saat ini.

## 4. Verifikasi Sebelum Selesai
- Setiap selesai mengerjakan 1 task, jalankan `npm run build` atau `npx tsc --noEmit` untuk memastikan tidak ada error TypeScript atau build.
- Laporkan secara singkat: file yang diubah, hasil pengecekan build, dan task berikutnya dari `TODO.md`.