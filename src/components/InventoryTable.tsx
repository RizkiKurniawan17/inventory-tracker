"use client";

import { PackageOpen, Pencil, Trash2 } from "lucide-react";
import {
  formatRupiah,
  getMarginPercent,
  getProfit,
  getTotalCost,
} from "@/lib/utils";
import type { InventoryItem } from "@/types/inventory";

export interface InventoryTableProps {
  items: InventoryItem[];
  onEdit: (item: InventoryItem) => void;
  onDelete: (id: string) => void;
}

const shortDateFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "2-digit",
  month: "short",
  year: "numeric",
});

function formatDateLabel(dateString: string | undefined): string {
  if (!dateString) {
    return "-";
  }

  const parts = dateString.split("-").map(Number);
  if (parts.length !== 3 || parts.some((part) => !Number.isFinite(part))) {
    return dateString;
  }

  const [year, month, day] = parts;
  const date = new Date(year, month - 1, day);
  if (Number.isNaN(date.getTime())) {
    return dateString;
  }

  return shortDateFormatter.format(date);
}

function formatMarginLabel(margin: number | null): string {
  if (margin === null) {
    return "";
  }
  const sign = margin > 0 ? "+" : "";
  return `${sign}${margin.toFixed(1).replace(".", ",")}%`;
}

export function InventoryTable({
  items,
  onEdit,
  onDelete,
}: InventoryTableProps) {
  const handleDeleteClick = (item: InventoryItem) => {
    const cleanName = item.name.replace(/[\r\n]+/g, " ").trim();
    const displayName =
      cleanName.length > 80 ? `${cleanName.slice(0, 77)}...` : cleanName;
    const confirmed = window.confirm(
      `Hapus barang "${displayName}"? Data yang dihapus tidak dapat dikembalikan.`
    );
    if (confirmed) {
      onDelete(item.id);
    }
  };

  if (items.length === 0) {
    return (
      <div className="liquid-glass flex flex-col items-center justify-center rounded-3xl px-6 py-14 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/75 bg-white/65 text-slate-600 shadow-[inset_0_1px_1px_rgba(255,255,255,0.9)]">
          <PackageOpen className="h-6 w-6" aria-hidden="true" />
        </div>
        <h3 className="mt-4 text-sm font-semibold text-slate-900">
          Belum ada data barang
        </h3>
        <p className="mt-1 max-w-sm text-xs text-slate-600">
          Tambahkan barang baru atau ubah kata kunci pencarian dan filter status
          untuk melihat daftar inventaris.
        </p>
      </div>
    );
  }

  return (
    <section aria-label="Daftar Inventaris">
      {/* Desktop Table View */}
      <div className="liquid-glass hidden overflow-hidden rounded-3xl md:block">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <caption className="sr-only">
              Daftar stok barang inventaris beserta modal, harga jual, profit,
              margin, dan status
            </caption>
            <thead>
              <tr className="border-b border-white/70 bg-white/40 text-xs font-semibold tracking-wide text-slate-600 uppercase">
                <th scope="col" className="px-5 py-4">
                  Barang &amp; Catatan
                </th>
                <th scope="col" className="px-4 py-4">
                  Tanggal
                </th>
                <th scope="col" className="px-4 py-4 text-right">
                  Total Modal
                </th>
                <th scope="col" className="px-4 py-4 text-right">
                  Harga Jual
                </th>
                <th scope="col" className="px-4 py-4 text-right">
                  Profit &amp; Margin
                </th>
                <th scope="col" className="px-4 py-4 text-center">
                  Status
                </th>
                <th scope="col" className="px-5 py-4 text-right">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-900/[0.06]">
              {items.map((item) => {
                const totalCost = getTotalCost(item);
                const profit = getProfit(item);
                const margin = getMarginPercent(item);
                const isSold = item.status === "sold";

                const profitColorClass =
                  profit === null
                    ? "text-slate-500"
                    : profit > 0
                      ? "text-emerald-700"
                      : profit < 0
                        ? "text-rose-700"
                        : "text-slate-700";

                const marginBadgeClass =
                  profit !== null && profit > 0
                    ? "border-emerald-500/30 bg-emerald-500/15 text-emerald-700"
                    : profit !== null && profit < 0
                      ? "border-rose-500/30 bg-rose-500/15 text-rose-700"
                      : "border-slate-400/30 bg-slate-500/10 text-slate-700";

                return (
                  <tr
                    key={item.id}
                    className="transition-colors duration-150 hover:bg-white/45"
                  >
                    <td className="max-w-xs px-5 py-4 align-top">
                      <p className="font-semibold text-slate-900">{item.name}</p>
                      {item.notes ? (
                        <p className="mt-0.5 line-clamp-2 text-xs text-slate-600">
                          {item.notes}
                        </p>
                      ) : null}
                    </td>

                    <td className="px-4 py-4 align-top whitespace-nowrap text-xs text-slate-600 tabular-nums">
                      <div>Beli: {formatDateLabel(item.buyDate)}</div>
                      {isSold && item.sellDate ? (
                        <div className="mt-0.5 text-slate-500">
                          Jual: {formatDateLabel(item.sellDate)}
                        </div>
                      ) : null}
                    </td>

                    <td className="px-4 py-4 text-right align-top whitespace-nowrap tabular-nums">
                      <div className="font-semibold text-slate-900">
                        {formatRupiah(totalCost)}
                      </div>
                      {item.extraCost > 0 ? (
                        <div className="mt-0.5 text-xs text-slate-600">
                          Beli {formatRupiah(item.buyPrice)} +{" "}
                          {formatRupiah(item.extraCost)}
                        </div>
                      ) : null}
                    </td>

                    <td className="px-4 py-4 text-right align-top whitespace-nowrap tabular-nums">
                      {isSold && typeof item.sellPrice === "number" ? (
                        <span className="font-semibold text-slate-900">
                          {formatRupiah(item.sellPrice)}
                        </span>
                      ) : (
                        <span className="text-slate-500">-</span>
                      )}
                    </td>

                    <td
                      className={`px-4 py-4 text-right align-top whitespace-nowrap tabular-nums ${profitColorClass}`}
                    >
                      {profit === null ? (
                        <span>-</span>
                      ) : (
                        <div className="inline-flex flex-col items-end gap-1">
                          <span className="font-bold">
                            {profit > 0 ? "+" : ""}
                            {formatRupiah(profit)}
                          </span>
                          {margin !== null ? (
                            <span
                              className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold tabular-nums ${marginBadgeClass}`}
                            >
                              {formatMarginLabel(margin)}
                            </span>
                          ) : null}
                        </div>
                      )}
                    </td>

                    <td className="px-4 py-4 text-center align-top whitespace-nowrap">
                      {isSold ? (
                        <span className="inline-flex items-center rounded-full border border-emerald-500/30 bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-700 backdrop-blur-md">
                          Terjual
                        </span>
                      ) : (
                        <span className="inline-flex items-center rounded-full border border-[#0b2275]/25 bg-[#0b2275]/10 px-3 py-1 text-xs font-semibold text-[#0b2275] backdrop-blur-md">
                          Tersedia
                        </span>
                      )}
                    </td>

                    <td className="px-5 py-4 text-right align-top whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onEdit(item)}
                          aria-label={`Edit ${item.name}`}
                          className="liquid-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-slate-700 transition-all duration-200 hover:border-[#0b2275]/30 hover:bg-[#0b2275]/10 hover:text-[#0b2275] active:scale-[0.98]"
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteClick(item)}
                          aria-label={`Hapus ${item.name}`}
                          className="liquid-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-slate-700 transition-all duration-200 hover:border-rose-500/30 hover:bg-rose-500/15 hover:text-rose-700 active:scale-[0.98]"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Hapus</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Card View */}
      <div className="grid grid-cols-1 gap-3.5 md:hidden">
        {items.map((item) => {
          const totalCost = getTotalCost(item);
          const profit = getProfit(item);
          const margin = getMarginPercent(item);
          const isSold = item.status === "sold";

          const profitColorClass =
            profit === null
              ? "text-slate-500"
              : profit > 0
                ? "text-emerald-700"
                : profit < 0
                  ? "text-rose-700"
                  : "text-slate-700";

          const marginBadgeClass =
            profit !== null && profit > 0
              ? "border-emerald-500/30 bg-emerald-500/15 text-emerald-700"
              : profit !== null && profit < 0
                ? "border-rose-500/30 bg-rose-500/15 text-rose-700"
                : "border-slate-400/30 bg-slate-500/10 text-slate-700";

          return (
            <article
              key={item.id}
              className="liquid-glass rounded-3xl p-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="font-semibold text-slate-900">{item.name}</h3>
                  {item.notes ? (
                    <p className="mt-0.5 text-xs text-slate-600">
                      {item.notes}
                    </p>
                  ) : null}
                </div>
                {isSold ? (
                  <span className="inline-flex shrink-0 items-center rounded-full border border-emerald-500/30 bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-700">
                    Terjual
                  </span>
                ) : (
                  <span className="inline-flex shrink-0 items-center rounded-full border border-[#0b2275]/25 bg-[#0b2275]/10 px-3 py-1 text-xs font-semibold text-[#0b2275]">
                    Tersedia
                  </span>
                )}
              </div>

              <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600 tabular-nums">
                <span>Beli: {formatDateLabel(item.buyDate)}</span>
                {isSold && item.sellDate ? (
                  <span>Jual: {formatDateLabel(item.sellDate)}</span>
                ) : null}
              </div>

              <dl className="mt-3.5 grid grid-cols-3 gap-2 rounded-2xl border border-white/70 bg-white/45 p-3.5 text-xs tabular-nums shadow-[inset_0_1px_1px_rgba(255,255,255,0.8)]">
                <div>
                  <dt className="text-slate-600">Total Modal</dt>
                  <dd className="mt-1 font-semibold text-slate-900">
                    {formatRupiah(totalCost)}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-600">Harga Jual</dt>
                  <dd className="mt-1 font-semibold text-slate-900">
                    {isSold && typeof item.sellPrice === "number"
                      ? formatRupiah(item.sellPrice)
                      : "-"}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-600">Profit</dt>
                  <dd className={`mt-1 font-bold ${profitColorClass}`}>
                    {profit === null ? (
                      "-"
                    ) : (
                      <div className="flex flex-col items-start gap-1">
                        <span>
                          {profit > 0 ? "+" : ""}
                          {formatRupiah(profit)}
                        </span>
                        {margin !== null ? (
                          <span
                            className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold tabular-nums ${marginBadgeClass}`}
                          >
                            {formatMarginLabel(margin)}
                          </span>
                        ) : null}
                      </div>
                    )}
                  </dd>
                </div>
              </dl>

              <div className="mt-4 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => onEdit(item)}
                  aria-label={`Edit ${item.name}`}
                  className="liquid-pill inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition-all duration-200 hover:border-[#0b2275]/30 hover:bg-[#0b2275]/10 hover:text-[#0b2275] active:scale-[0.98]"
                >
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteClick(item)}
                  aria-label={`Hapus ${item.name}`}
                  className="liquid-pill inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition-all duration-200 hover:border-rose-500/30 hover:bg-rose-500/15 hover:text-rose-700 active:scale-[0.98]"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Hapus</span>
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
