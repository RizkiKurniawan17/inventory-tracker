"use client";

import { useMemo, useState } from "react";
import {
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
  const { items, isMounted, addItem, updateItem, deleteItem } = useInventory();

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<ItemFilterStatus>("all");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);

  const summary = useMemo(() => getDashboardSummary(items), [items]);

  const filteredItems = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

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
  }, [items, searchQuery, statusFilter]);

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
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0b2275] text-white shadow-xs">
              <Package className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                Inventory &amp; Profit Tracker
              </h1>
              <p className="text-xs text-slate-500 sm:text-sm">
                Catat stok barang dagangan, modal pembelian, dan profit bersih
                secara otomatis.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleOpenAddModal}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0b2275] px-4 py-2.5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-[#091b5e] focus:ring-2 focus:ring-[#0b2275]/40 focus:ring-offset-1 focus:outline-none"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Tambah Barang</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        {!isMounted ? (
          <div
            aria-label="Memuat data inventaris"
            className="space-y-6"
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[0, 1, 2, 3].map((index) => (
                <div
                  key={index}
                  className="h-32 animate-pulse rounded-xl border border-slate-200 bg-white p-5"
                >
                  <div className="h-3 w-28 rounded bg-slate-200" />
                  <div className="mt-4 h-7 w-36 rounded bg-slate-200" />
                  <div className="mt-4 h-3 w-24 rounded bg-slate-100" />
                </div>
              ))}
            </div>

            <div className="h-16 animate-pulse rounded-xl border border-slate-200 bg-white" />
            <div className="h-64 animate-pulse rounded-xl border border-slate-200 bg-white" />
          </div>
        ) : (
          <>
            {/* Summary Cards */}
            <SummaryCards summary={summary} />

            {/* Toolbar: Search, Filter, Export */}
            <section
              aria-label="Pencarian, Filter, dan Export"
              className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs lg:flex-row lg:items-center lg:justify-between"
            >
              <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
                {/* Search */}
                <div className="relative flex-1 sm:max-w-xs">
                  <Search
                    className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari nama barang..."
                    aria-label="Cari nama barang"
                    className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-9 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0b2275] focus:ring-2 focus:ring-[#0b2275]/20 focus:outline-none"
                  />
                  {searchQuery ? (
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      aria-label="Hapus pencarian"
                      className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  ) : null}
                </div>

                {/* Filter Status */}
                <div
                  role="group"
                  aria-label="Filter status barang"
                  className="inline-flex rounded-lg border border-slate-200 bg-slate-100/80 p-1"
                >
                  {FILTER_OPTIONS.map((option) => {
                    const isActive = statusFilter === option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => setStatusFilter(option.value)}
                        aria-pressed={isActive}
                        className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                          isActive
                            ? "bg-[#0b2275] text-white shadow-xs"
                            : "text-slate-600 hover:text-slate-900"
                        }`}
                      >
                        {option.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Export Actions */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => exportToJson(items)}
                  disabled={items.length === 0}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:border-[#0b2275]/30 hover:bg-[#0b2275]/5 hover:text-[#0b2275] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:border-slate-200 disabled:hover:bg-white disabled:hover:text-slate-700"
                >
                  <FileJson className="h-4 w-4" aria-hidden="true" />
                  <span>Export JSON</span>
                </button>
                <button
                  type="button"
                  onClick={() => exportToCsv(items)}
                  disabled={items.length === 0}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:border-[#0b2275]/30 hover:bg-[#0b2275]/5 hover:text-[#0b2275] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:border-slate-200 disabled:hover:bg-white disabled:hover:text-slate-700"
                >
                  <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
                  <span>Export CSV</span>
                </button>
              </div>
            </section>

            {/* Inventory List / Empty States */}
            {items.length === 0 ? (
              <section className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0b2275]/10 text-[#0b2275]">
                  <PackagePlus className="h-7 w-7" aria-hidden="true" />
                </div>
                <h2 className="mt-4 text-base font-semibold text-slate-900">
                  Belum ada stok barang tercatat
                </h2>
                <p className="mt-1.5 max-w-md text-sm text-slate-500">
                  Mulai tambahkan barang dagangan pertama Anda untuk memantau
                  modal tertahan, omzet penjualan, margin, dan total profit
                  bersih secara otomatis.
                </p>
                <button
                  type="button"
                  onClick={handleOpenAddModal}
                  className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#0b2275] px-4 py-2.5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-[#091b5e]"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Tambah Barang Pertama</span>
                </button>
              </section>
            ) : filteredItems.length === 0 ? (
              <section className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
                  <Search className="h-5 w-5" aria-hidden="true" />
                </div>
                <h2 className="mt-4 text-sm font-semibold text-slate-900">
                  Tidak ada barang yang cocok
                </h2>
                <p className="mt-1 max-w-sm text-xs text-slate-500">
                  Coba gunakan kata kunci lain atau reset filter status untuk
                  menampilkan semua barang.
                </p>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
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
