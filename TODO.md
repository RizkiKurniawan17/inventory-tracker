# TODO — MVP Inventory & Profit Tracker

Urutan task bertahap untuk menyelesaikan MVP sesuai `SPEC.md` dan `RULES.md`.
Kerjakan **1 task per sesi**, sebutkan file yang akan disentuh sebelum eksekusi, dan verifikasi dengan `npx tsc --noEmit` atau `npm run build` setelah selesai.

- [x] **Task 1: Setup proyek Next.js (App Router, TypeScript strict, Tailwind CSS)**
  - Inisialisasi proyek Next.js di root workspace menggunakan struktur `src/app/` dan `npm`.
  - Pastikan `tsconfig.json` mengaktifkan `strict: true`.
  - Rapikan `src/app/layout.tsx`, `src/app/globals.css`, dan placeholder minimal `src/app/page.tsx`.
  - Catatan: konfirmasi apakah akan menggunakan `lucide-react` untuk ikon sebelum instalasi.

- [x] **Task 2: Tipe data & utilitas kalkulasi (`src/types/inventory.ts`, `src/lib/utils.ts`)**
  - Definisikan `ItemStatus` dan `InventoryItem` sesuai `SPEC.md`.
  - Buat fungsi murni: `getTotalCost`, `getProfit`, `getMarginPercent`, `getDashboardSummary`, dan `formatRupiah`.
  - Buat helper export data ke format JSON dan CSV (`exportToJson` / `exportToCsv`).

- [x] **Task 3: Custom hook `useInventory` (`src/hooks/useInventory.ts`)**
  - Kelola state daftar barang yang tersimpan di `localStorage`.
  - Sediakan fungsi CRUD: `addItem`, `updateItem`, dan `deleteItem`.
  - Gunakan state `isMounted` agar aman dari hydration mismatch Next.js.

- [ ] **Task 4: Komponen Summary Cards (`src/components/SummaryCards.tsx`)**
  - Tampilkan 4 metrik utama: Total Modal Tertahan (stok `Tersedia`), Total Omzet (`Terjual`), Total Profit Bersih (`Terjual`), dan Jumlah Unit `Tersedia` vs `Terjual`.
  - Gunakan Tailwind CSS responsif untuk desktop dan mobile.

- [ ] **Task 5: Komponen Tabel Inventaris & Modal Form (`src/components/InventoryTable.tsx`, `src/components/ItemFormModal.tsx`)**
  - `InventoryTable.tsx`: tampilan tabel di desktop dan responsif di mobile (scroll horizontal atau card list), menampilkan modal total, profit, margin, status, serta aksi Edit & Hapus (dengan konfirmasi sederhana).
  - `ItemFormModal.tsx`: form tambah/edit barang (Nama/Model, Kondisi/Catatan, Harga Beli, Biaya Tambahan, Harga Jual opsional, Status `Tersedia`/`Terjual`, Tanggal Beli, Tanggal Terjual).

- [ ] **Task 6: Integrasi halaman utama & finalisasi (`src/app/page.tsx`)**
  - Hubungkan `useInventory`, `SummaryCards`, toolbar (Search nama barang, Filter status `Semua`/`Tersedia`/`Terjual`, tombol Tambah, tombol Export JSON/CSV), `InventoryTable`, dan `ItemFormModal`.
  - Tangani state belum mounted (loading ringan) dan empty state yang rapi.
  - Verifikasi akhir dengan `npx tsc --noEmit` dan `npm run build`.
