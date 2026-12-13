"use client";

import { useDeferredValue, useMemo, useState } from "react";
import {
  AlertTriangle,
  FileJson,
  FileSpreadsheet,
  Package,
  PackagePlus,
  Plus,
  Search,
  X,
} from "lucide-react";
import { InventoryTable } from "@/components/InventoryTable";
import { ItemFormModal } from "@/components/ItemFormModal";
import { SummaryCards } from "@/components/SummaryCards";
import {
  useInventory,
  type InventoryItemInput,
} from "@/hooks/useInventory";
import {
  exportToCsv,
  exportToJson,
  getDashboardSummary,
} from "@/lib/utils";
import type { InventoryItem, ItemFilterStatus } from "@/types/inventory";

const FILTER_OPTIONS: { value: ItemFilterStatus; label: string }[] = [
  { value: "all", label: "Semua" },
  { value: "available", label: "Tersedia" },
  { value: "sold", label: "Terjual" },
];

export default function HomePage() {
  const {
    items,
    isMounted,
    storageError,
    dismissStorageError,
    addItem,
    updateItem,
    deleteItem,
  } = useInventory();

  const [searchQuery, setSearchQuery] = useState("");
  const deferredSearchQuery = useDeferredValue(searchQuery);
  const [statusFilter, setStatusFilter] = useState<ItemFilterStatus>("all");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);

  const summary = useMemo(() => getDashboardSummary(items), [items]);

  const filteredItems = useMemo(() => {
    const normalizedQuery = deferredSearchQuery.trim().toLowerCase();

    return items.filter((item) => {
      if (statusFilter !== "all" && item.status !== statusFilter) {
        return false;
      }
      if (
        normalizedQuery &&
        !item.name.toLowerCase().includes(normalizedQuery)
      ) {
        return false;
      }
      return true;
    });
  }, [items, deferredSearchQuery, statusFilter]);

  const isFiltering =
    deferredSearchQuery.trim().length > 0 || statusFilter !== "all";

  const handleOpenAddModal = () => {
    setEditingItem(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (item: InventoryItem) => {
    setEditingItem(item);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingItem(null);
  };

  const handleFormSubmit = (data: InventoryItemInput) => {
    if (editingItem) {
      updateItem(editingItem.id, data);
    } else {
      addItem(data);
    }
    handleCloseModal();
  };

  const handleResetFilters = () => {
    setSearchQuery("");
    setStatusFilter("all");
  };

  return (
    <div className="relative min-h-screen pb-14">
      {/* Ambient Static Mesh Blobs */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      >
        <div className="absolute -top-28 -left-24 h-96 w-96 rounded-full bg-sky-200/70 blur-3xl" />
        <div className="absolute top-12 right-0 h-[28rem] w-[28rem] rounded-full bg-indigo-200/55 blur-3xl" />
        <div className="absolute bottom-0 left-1/3 h-96 w-96 rounded-full bg-[#0b2275]/[0.09] blur-3xl" />
        <div className="absolute right-12 bottom-10 h-80 w-80 rounded-full bg-violet-200/50 blur-3xl" />
      </div>

      {/* Floating Glass Header */}
      <div className="sticky top-4 z-20 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <header className="liquid-glass rounded-3xl px-5 py-4 sm:px-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3.5">
              <div className="liquid-btn-primary flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-white">
                <Package className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                  Inventory &amp; Profit Tracker
                </h1>
                <p className="text-xs text-slate-600 sm:text-sm">
                  Catat stok barang dagangan, modal pembelian, dan profit bersih
                  secara otomatis.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleOpenAddModal}
              className="liquid-btn-primary inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-white transition-all duration-200 active:scale-[0.98]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Tambah Barang</span>
            </button>
          </div>
        </header>
      </div>

      {/* Main Content */}
      <main className="mx-auto mt-6 max-w-6xl space-y-6 px-4 sm:px-6 lg:px-8">
        {!isMounted ? (
          <div aria-label="Memuat data inventaris" className="space-y-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[0, 1, 2, 3].map((index) => (
                <div
                  key={index}
                  className="liquid-glass h-32 animate-pulse rounded-3xl p-5"
                >
                  <div className="h-3 w-28 rounded-full bg-slate-900/10" />
                  <div className="mt-4 h-7 w-36 rounded-full bg-slate-900/10" />
                  <div className="mt-4 h-3 w-24 rounded-full bg-slate-900/5" />
                </div>
              ))}
            </div>

            <div className="liquid-glass h-16 animate-pulse rounded-3xl" />
            <div className="liquid-glass h-64 animate-pulse rounded-3xl" />
          </div>
        ) : (
          <>
            {storageError ? (
              <div
                role="alert"
                className="flex items-start justify-between gap-3 rounded-2xl border border-amber-500/35 bg-amber-50/90 px-4 py-3 text-xs text-amber-900 shadow-sm backdrop-blur-md"
              >
                <div className="flex items-start gap-2.5">
                  <AlertTriangle
                    className="mt-0.5 h-4 w-4 shrink-0 text-amber-600"
                    aria-hidden="true"
                  />
                  <p className="leading-relaxed">{storageError}</p>
                </div>
                <button
                  type="button"
                  onClick={dismissStorageError}
                  aria-label="Tutup peringatan penyimpanan"
                  className="rounded-full p-1 text-amber-700 transition-colors hover:bg-amber-900/10 hover:text-amber-950"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            ) : null}

            {/* Summary Cards */}
            <SummaryCards summary={summary} />

            {/* Toolbar: Search, Filter, Export */}
            <div className="liquid-glass flex flex-col gap-3 rounded-3xl p-4 lg:flex-row lg:items-center lg:justify-between">
              <search
                aria-label="Cari dan filter inventaris"
                className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center"
              >
                {/* Search Capsule */}
                <div className="relative flex-1 sm:max-w-xs">
                  <Search
                    className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-600"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    name="search"
                    autoCapitalize="none"
                    spellCheck={false}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari nama barang..."
                    aria-label="Cari nama barang"
                    className="liquid-input w-full rounded-full py-2 pr-9 pl-10 text-base text-slate-900 placeholder:text-slate-500 focus:border-[#0b2275]/50 focus:ring-2 focus:ring-[#0b2275]/20 sm:text-sm"
                  />
                  {searchQuery ? (
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      aria-label="Hapus pencarian"
                      className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-full p-1 text-slate-600 transition-colors hover:bg-slate-900/10 hover:text-slate-900"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  ) : null}
                </div>

                {/* iOS Segmented Control Filter */}
                <div
                  role="group"
                  aria-label="Filter status barang"
                  className="inline-flex rounded-full border border-white/75 bg-slate-900/[0.05] p-1 backdrop-blur-md"
                >
                  {FILTER_OPTIONS.map((option) => {
                    const isActive = statusFilter === option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => setStatusFilter(option.value)}
                        aria-pressed={isActive}
                        className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all duration-200 active:scale-[0.98] ${
                          isActive
                            ? "liquid-btn-primary text-white"
                            : "text-slate-700 hover:text-slate-900"
                        }`}
                      >
                        {option.label}
                      </button>
                    );
                  })}
                </div>
              </search>

              <p aria-live="polite" className="sr-only">
                {isFiltering
                  ? `Menampilkan ${filteredItems.length} dari ${items.length} barang.`
                  : ""}
              </p>

              {/* Export Capsule Buttons */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => exportToJson(items)}
                  disabled={items.length === 0}
                  className="liquid-pill inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-slate-700 transition-all duration-200 hover:border-[#0b2275]/30 hover:bg-[#0b2275]/10 hover:text-[#0b2275] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:border-white/75 disabled:hover:bg-white/60 disabled:hover:text-slate-700"
                >
                  <FileJson className="h-4 w-4" aria-hidden="true" />
                  <span>Export JSON</span>
                </button>
                <button
                  type="button"
                  onClick={() => exportToCsv(items)}
                  disabled={items.length === 0}
                  className="liquid-pill inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-slate-700 transition-all duration-200 hover:border-[#0b2275]/30 hover:bg-[#0b2275]/10 hover:text-[#0b2275] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:border-white/75 disabled:hover:bg-white/60 disabled:hover:text-slate-700"
                >
                  <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
                  <span>Export CSV</span>
                </button>
              </div>
            </div>

            {/* Inventory List / Empty States */}
            {items.length === 0 ? (
              <section className="liquid-glass flex flex-col items-center justify-center rounded-3xl px-6 py-16 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#0b2275]/20 bg-[#0b2275]/10 text-[#0b2275] shadow-[inset_0_1px_1px_rgba(255,255,255,0.75)]">
                  <PackagePlus className="h-7 w-7" aria-hidden="true" />
                </div>
                <h2 className="mt-4 text-base font-bold text-slate-900">
                  Belum ada stok barang tercatat
                </h2>
                <p className="mt-1.5 max-w-md text-sm text-slate-600">
                  Mulai tambahkan barang dagangan pertama Anda untuk memantau
                  modal tertahan, omzet penjualan, margin, dan total profit
                  bersih secara otomatis.
                </p>
                <button
                  type="button"
                  onClick={handleOpenAddModal}
                  className="liquid-btn-primary mt-6 inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-white transition-all duration-200 active:scale-[0.98]"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Tambah Barang Pertama</span>
                </button>
              </section>
            ) : filteredItems.length === 0 ? (
              <section className="liquid-glass flex flex-col items-center justify-center rounded-3xl px-6 py-14 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/75 bg-white/65 text-slate-600 shadow-[inset_0_1px_1px_rgba(255,255,255,0.9)]">
                  <Search className="h-5 w-5" aria-hidden="true" />
                </div>
                <h2 className="mt-4 text-sm font-bold text-slate-900">
                  Tidak ada barang yang cocok
                </h2>
                <p className="mt-1 max-w-sm text-xs text-slate-600">
                  Coba gunakan kata kunci lain atau reset filter status untuk
                  menampilkan semua barang.
                </p>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="liquid-pill mt-4 inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-slate-700 transition-all duration-200 hover:bg-white/90 hover:text-slate-900 active:scale-[0.98]"
                >
                  <span>Reset Filter</span>
                </button>
              </section>
            ) : (
              <InventoryTable
                items={filteredItems}
                onEdit={handleOpenEditModal}
                onDelete={deleteItem}
              />
            )}
          </>
        )}
      </main>

      {/* Modal Tambah / Edit */}
      <ItemFormModal
        isOpen={isModalOpen}
        editingItem={editingItem}
        onClose={handleCloseModal}
        onSubmit={handleFormSubmit}
      />
    </div>
  );
}
