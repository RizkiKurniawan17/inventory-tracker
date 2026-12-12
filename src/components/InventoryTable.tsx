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
    const confirmed = window.confirm(
      `Hapus barang "${item.name}"? Data yang dihapus tidak dapat dikembalikan.`
    );
    if (confirmed) {
      onDelete(item.id);
    }
  };

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
          <PackageOpen className="h-6 w-6" aria-hidden="true" />
        </div>
        <h3 className="mt-4 text-sm font-semibold text-slate-900">
          Belum ada data barang
        </h3>
        <p className="mt-1 max-w-sm text-xs text-slate-500">
          Tambahkan barang baru atau ubah kata kunci pencarian dan filter status
          untuk melihat daftar inventaris.
        </p>
      </div>
    );
  }

  return (
    <section aria-label="Daftar Inventaris">
      {/* Desktop Table View */}
      <div className="hidden overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs md:block">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold tracking-wide text-slate-500 uppercase">
                <th scope="col" className="px-4 py-3.5">
                  Barang &amp; Catatan
                </th>
                <th scope="col" className="px-4 py-3.5">
                  Tanggal
                </th>
                <th scope="col" className="px-4 py-3.5 text-right">
                  Total Modal
                </th>
                <th scope="col" className="px-4 py-3.5 text-right">
                  Harga Jual
                </th>
                <th scope="col" className="px-4 py-3.5 text-right">
                  Profit &amp; Margin
                </th>
                <th scope="col" className="px-4 py-3.5 text-center">
                  Status
                </th>
                <th scope="col" className="px-4 py-3.5 text-right">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {items.map((item) => {
                const totalCost = getTotalCost(item);
                const profit = getProfit(item);
                const margin = getMarginPercent(item);
                const isSold = item.status === "sold";

                const profitColorClass =
                  profit === null
                    ? "text-slate-400"
                    : profit > 0
                      ? "text-emerald-700"
                      : profit < 0
                        ? "text-rose-700"
                        : "text-slate-700";

                return (
                  <tr
                    key={item.id}
                    className="transition-colors hover:bg-slate-50/70"
                  >
                    <td className="max-w-xs px-4 py-3.5 align-top">
                      <p className="font-medium text-slate-900">{item.name}</p>
                      {item.notes ? (
                        <p className="mt-0.5 line-clamp-2 text-xs text-slate-500">
                          {item.notes}
                        </p>
                      ) : null}
                    </td>

                    <td className="px-4 py-3.5 align-top whitespace-nowrap text-xs text-slate-600 tabular-nums">
                      <div>Beli: {formatDateLabel(item.buyDate)}</div>
                      {isSold && item.sellDate ? (
                        <div className="mt-0.5 text-slate-500">
                          Jual: {formatDateLabel(item.sellDate)}
                        </div>
                      ) : null}
                    </td>

                    <td className="px-4 py-3.5 text-right align-top whitespace-nowrap tabular-nums">
                      <div className="font-medium text-slate-900">
                        {formatRupiah(totalCost)}
                      </div>
                      {item.extraCost > 0 ? (
                        <div className="mt-0.5 text-xs text-slate-500">
                          Beli {formatRupiah(item.buyPrice)} +{" "}
                          {formatRupiah(item.extraCost)}
                        </div>
                      ) : null}
                    </td>

                    <td className="px-4 py-3.5 text-right align-top whitespace-nowrap tabular-nums">
                      {isSold && typeof item.sellPrice === "number" ? (
                        <span className="font-medium text-slate-900">
                          {formatRupiah(item.sellPrice)}
                        </span>
                      ) : (
                        <span className="text-slate-400">-</span>
                      )}
                    </td>

                    <td
                      className={`px-4 py-3.5 text-right align-top whitespace-nowrap tabular-nums ${profitColorClass}`}
                    >
                      {profit === null ? (
                        <span>-</span>
                      ) : (
                        <>
                          <div className="font-semibold">
                            {profit > 0 ? "+" : ""}
                            {formatRupiah(profit)}
                          </div>
                          {margin !== null ? (
                            <div className="mt-0.5 text-xs font-medium">
                              {formatMarginLabel(margin)}
                            </div>
                          ) : null}
                        </>
                      )}
                    </td>

                    <td className="px-4 py-3.5 text-center align-top whitespace-nowrap">
                      {isSold ? (
                        <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                          Terjual
                        </span>
                      ) : (
                        <span className="inline-flex items-center rounded-full border border-[#0b2275]/20 bg-[#0b2275]/10 px-2.5 py-0.5 text-xs font-medium text-[#0b2275]">
                          Tersedia
                        </span>
                      )}
                    </td>

                    <td className="px-4 py-3.5 text-right align-top whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onEdit(item)}
                          aria-label={`Edit ${item.name}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-[#0b2275]/30 hover:bg-[#0b2275]/5 hover:text-[#0b2275]"
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteClick(item)}
                          aria-label={`Hapus ${item.name}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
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
      <div className="grid grid-cols-1 gap-3 md:hidden">
        {items.map((item) => {
          const totalCost = getTotalCost(item);
          const profit = getProfit(item);
          const margin = getMarginPercent(item);
          const isSold = item.status === "sold";

          const profitColorClass =
            profit === null
              ? "text-slate-400"
              : profit > 0
                ? "text-emerald-700"
                : profit < 0
                  ? "text-rose-700"
                  : "text-slate-700";

          return (
            <article
              key={item.id}
              className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="font-semibold text-slate-900">{item.name}</h3>
                  {item.notes ? (
                    <p className="mt-0.5 text-xs text-slate-500">
                      {item.notes}
                    </p>
                  ) : null}
                </div>
                {isSold ? (
                  <span className="inline-flex shrink-0 items-center rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                    Terjual
                  </span>
                ) : (
                  <span className="inline-flex shrink-0 items-center rounded-full border border-[#0b2275]/20 bg-[#0b2275]/10 px-2.5 py-0.5 text-xs font-medium text-[#0b2275]">
                    Tersedia
                  </span>
                )}
              </div>

              <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500 tabular-nums">
                <span>Beli: {formatDateLabel(item.buyDate)}</span>
                {isSold && item.sellDate ? (
                  <span>Jual: {formatDateLabel(item.sellDate)}</span>
                ) : null}
              </div>

              <dl className="mt-3 grid grid-cols-3 gap-2 rounded-lg bg-slate-50 p-3 text-xs tabular-nums">
                <div>
                  <dt className="text-slate-500">Total Modal</dt>
                  <dd className="mt-0.5 font-semibold text-slate-900">
                    {formatRupiah(totalCost)}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">Harga Jual</dt>
                  <dd className="mt-0.5 font-semibold text-slate-900">
                    {isSold && typeof item.sellPrice === "number"
                      ? formatRupiah(item.sellPrice)
                      : "-"}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500">Profit</dt>
                  <dd className={`mt-0.5 font-semibold ${profitColorClass}`}>
                    {profit === null ? (
                      "-"
                    ) : (
                      <>
                        {profit > 0 ? "+" : ""}
                        {formatRupiah(profit)}
                        {margin !== null ? (
                          <span className="block text-[11px] font-medium">
                            {formatMarginLabel(margin)}
                          </span>
                        ) : null}
                      </>
                    )}
                  </dd>
                </div>
              </dl>

              <div className="mt-3 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => onEdit(item)}
                  aria-label={`Edit ${item.name}`}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-[#0b2275]/30 hover:bg-[#0b2275]/5 hover:text-[#0b2275]"
                >
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteClick(item)}
                  aria-label={`Hapus ${item.name}`}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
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
