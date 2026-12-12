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
    ? "border-emerald-500/30 bg-emerald-500/15 text-emerald-700"
    : isProfitNegative
      ? "border-rose-500/30 bg-rose-500/15 text-rose-700"
      : "border-white/70 bg-white/60 text-slate-600";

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
      <article className="liquid-glass rounded-3xl p-5 transition-all duration-200 hover:-translate-y-0.5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-semibold tracking-wide text-slate-600 uppercase">
              Total Modal Tertahan
            </p>
            <p className="mt-2 truncate text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
              {formatRupiah(summary.totalCapitalHeld)}
            </p>
          </div>
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[#0b2275]/20 bg-[#0b2275]/10 text-[#0b2275] shadow-[inset_0_1px_1px_rgba(255,255,255,0.7)]">
            <Wallet className="h-5 w-5" aria-hidden="true" />
          </div>
        </div>
        <p className="mt-3.5 text-xs text-slate-600">
          Stok berstatus{" "}
          <span className="font-semibold text-[#0b2275]">Tersedia</span> (
          <span className="font-medium tabular-nums">
            {summary.availableCount}
          </span>{" "}
          unit)
        </p>
      </article>

      {/* 2. Total Omzet */}
      <article className="liquid-glass rounded-3xl p-5 transition-all duration-200 hover:-translate-y-0.5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-semibold tracking-wide text-slate-600 uppercase">
              Total Omzet
            </p>
            <p className="mt-2 truncate text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
              {formatRupiah(summary.totalRevenue)}
            </p>
          </div>
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[#0b2275]/20 bg-[#0b2275]/10 text-[#0b2275] shadow-[inset_0_1px_1px_rgba(255,255,255,0.7)]">
            <Banknote className="h-5 w-5" aria-hidden="true" />
          </div>
        </div>
        <p className="mt-3.5 text-xs text-slate-600">
          Akumulasi penjualan dari{" "}
          <span className="font-semibold text-slate-800 tabular-nums">
            {summary.soldCount}
          </span>{" "}
          unit terjual
        </p>
      </article>

      {/* 3. Total Profit Bersih */}
      <article className="liquid-glass rounded-3xl p-5 transition-all duration-200 hover:-translate-y-0.5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-semibold tracking-wide text-slate-600 uppercase">
              Total Profit Bersih
            </p>
            <p
              className={`mt-2 truncate text-2xl font-bold tracking-tight tabular-nums ${profitValueClass}`}
            >
              {formatRupiah(summary.totalNetProfit)}
            </p>
          </div>
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border shadow-[inset_0_1px_1px_rgba(255,255,255,0.7)] ${profitBadgeClass}`}
          >
            <ProfitIcon className="h-5 w-5" aria-hidden="true" />
          </div>
        </div>
        <p className="mt-3.5 text-xs text-slate-600">{profitCaption}</p>
      </article>

      {/* 4. Jumlah Unit Tersedia vs Terjual */}
      <article className="liquid-glass rounded-3xl p-5 transition-all duration-200 hover:-translate-y-0.5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-semibold tracking-wide text-slate-600 uppercase">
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
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-white/75 bg-white/60 text-slate-700 shadow-[inset_0_1px_1px_rgba(255,255,255,0.85)]">
            <Package className="h-5 w-5" aria-hidden="true" />
          </div>
        </div>
        <div className="mt-3.5 flex items-center gap-3 text-xs text-slate-600">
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
          <span className="ml-auto font-medium text-slate-500 tabular-nums">
            Total {summary.totalCount}
          </span>
        </div>
      </article>
    </section>
  );
}
