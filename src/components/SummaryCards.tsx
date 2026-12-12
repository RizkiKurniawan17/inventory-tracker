import {
  Banknote,
  Package,
  TrendingDown,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { formatRupiah } from "@/lib/utils";
import type { DashboardSummary } from "@/types/inventory";

export interface SummaryCardsProps {
  summary: DashboardSummary;
}

export function SummaryCards({ summary }: SummaryCardsProps) {
  const isProfitPositive = summary.totalNetProfit > 0;
  const isProfitNegative = summary.totalNetProfit < 0;

  const profitValueClass = isProfitPositive
    ? "text-emerald-700"
    : isProfitNegative
      ? "text-rose-700"
      : "text-slate-900";

  const profitBadgeClass = isProfitPositive
    ? "bg-emerald-50 text-emerald-700"
    : isProfitNegative
      ? "bg-rose-50 text-rose-700"
      : "bg-slate-100 text-slate-600";

  const profitCaption = isProfitPositive
    ? "Laba bersih terealisasi"
    : isProfitNegative
      ? "Rugi bersih terealisasi"
      : "Belum ada profit terealisasi";

  const ProfitIcon = isProfitNegative ? TrendingDown : TrendingUp;

  return (
    <section
      aria-label="Ringkasan Dashboard"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
    >
      {/* 1. Total Modal Tertahan */}
      <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-medium tracking-wide text-slate-500 uppercase">
              Total Modal Tertahan
            </p>
            <p className="mt-2 truncate text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
              {formatRupiah(summary.totalCapitalHeld)}
            </p>
          </div>
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#0b2275]/10 text-[#0b2275]">
            <Wallet className="h-5 w-5" aria-hidden="true" />
          </div>
        </div>
        <p className="mt-3 text-xs text-slate-500">
          Stok berstatus{" "}
          <span className="font-medium text-[#0b2275]">Tersedia</span> (
          <span className="tabular-nums">{summary.availableCount}</span> unit)
        </p>
      </article>

      {/* 2. Total Omzet */}
      <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-medium tracking-wide text-slate-500 uppercase">
              Total Omzet
            </p>
            <p className="mt-2 truncate text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
              {formatRupiah(summary.totalRevenue)}
            </p>
          </div>
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#0b2275]/10 text-[#0b2275]">
            <Banknote className="h-5 w-5" aria-hidden="true" />
          </div>
        </div>
        <p className="mt-3 text-xs text-slate-500">
          Akumulasi penjualan dari{" "}
          <span className="font-medium text-slate-700 tabular-nums">
            {summary.soldCount}
          </span>{" "}
          unit terjual
        </p>
      </article>

      {/* 3. Total Profit Bersih */}
      <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-medium tracking-wide text-slate-500 uppercase">
              Total Profit Bersih
            </p>
            <p
              className={`mt-2 truncate text-2xl font-bold tracking-tight tabular-nums ${profitValueClass}`}
            >
              {formatRupiah(summary.totalNetProfit)}
            </p>
          </div>
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${profitBadgeClass}`}
          >
            <ProfitIcon className="h-5 w-5" aria-hidden="true" />
          </div>
        </div>
        <p className="mt-3 text-xs text-slate-500">{profitCaption}</p>
      </article>

      {/* 4. Jumlah Unit Tersedia vs Terjual */}
      <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-medium tracking-wide text-slate-500 uppercase">
              Jumlah Unit
            </p>
            <div className="mt-2 flex items-baseline gap-2 tabular-nums">
              <span className="text-2xl font-bold tracking-tight text-[#0b2275]">
                {summary.availableCount}
              </span>
              <span className="text-sm font-medium text-slate-400">/</span>
              <span className="text-2xl font-bold tracking-tight text-emerald-700">
                {summary.soldCount}
              </span>
            </div>
          </div>
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
            <Package className="h-5 w-5" aria-hidden="true" />
          </div>
        </div>
        <div className="mt-3 flex items-center gap-3 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <span
              className="h-2 w-2 rounded-full bg-[#0b2275]"
              aria-hidden="true"
            />
            Tersedia
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              className="h-2 w-2 rounded-full bg-emerald-600"
              aria-hidden="true"
            />
            Terjual
          </span>
          <span className="ml-auto text-slate-400 tabular-nums">
            Total {summary.totalCount}
          </span>
        </div>
      </article>
    </section>
  );
}
