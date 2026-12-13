import type { DashboardSummary, InventoryItem } from "@/types/inventory";

export const MAX_ITEM_NAME_LENGTH = 150;
export const MAX_ITEM_NOTES_LENGTH = 1000;
export const MAX_ITEM_PRICE = 1_000_000_000_000;

const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const CSV_FORMULA_TRIGGER_REGEX = /^[\t\r]|^[\t\r\n ]*[=+\-@]/;

export function isValidIsoDate(value: string): boolean {
  if (!ISO_DATE_REGEX.test(value)) {
    return false;
  }

  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);

  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
}

const rupiahFormatter = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

function toSafeNumber(value: number | undefined): number {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return 0;
  }
  return Object.is(value, -0) ? 0 : value;
}

/**
 * Total modal per unit = hargaBeli + biayaTambahan.
 */
export function getTotalCost(
  item: Pick<InventoryItem, "buyPrice" | "extraCost">
): number {
  return toSafeNumber(item.buyPrice) + toSafeNumber(item.extraCost);
}

/**
 * Profit per unit (hanya jika status 'sold' dan sellPrice valid).
 * Mengembalikan null jika barang belum terjual atau harga jual belum diisi.
 */
export function getProfit(
  item: Pick<InventoryItem, "buyPrice" | "extraCost" | "sellPrice" | "status">
): number | null {
  if (
    item.status !== "sold" ||
    typeof item.sellPrice !== "number" ||
    !Number.isFinite(item.sellPrice)
  ) {
    return null;
  }

  return item.sellPrice - getTotalCost(item);
}

/**
 * Margin (%) = (profit / totalModal) * 100.
 * Aman dari pembagian dengan nol: mengembalikan null jika belum terjual
 * atau jika total modal <= 0.
 */
export function getMarginPercent(
  item: Pick<InventoryItem, "buyPrice" | "extraCost" | "sellPrice" | "status">
): number | null {
  const profit = getProfit(item);
  if (profit === null) {
    return null;
  }

  const totalCost = getTotalCost(item);
  if (totalCost <= 0) {
    return null;
  }

  const margin = (profit / totalCost) * 100;
  return Number.isFinite(margin) ? margin : null;
}

/**
 * Ringkasan metrik utama dashboard dari seluruh daftar barang.
 */
export function getDashboardSummary(items: InventoryItem[]): DashboardSummary {
  let totalCapitalHeld = 0;
  let totalRevenue = 0;
  let totalNetProfit = 0;
  let availableCount = 0;
  let soldCount = 0;

  for (const item of items) {
    if (item.status === "available") {
      availableCount += 1;
      totalCapitalHeld += getTotalCost(item);
    } else if (item.status === "sold") {
      soldCount += 1;
      totalRevenue += toSafeNumber(item.sellPrice);
      const profit = getProfit(item);
      if (profit !== null) {
        totalNetProfit += profit;
      }
    }
  }

  return {
    totalCapitalHeld,
    totalRevenue,
    totalNetProfit,
    availableCount,
    soldCount,
    totalCount: items.length,
  };
}

/**
 * Format angka ke mata uang Rupiah (id-ID) tanpa desimal.
 */
export function formatRupiah(amount: number): string {
  return rupiahFormatter.format(toSafeNumber(amount));
}

function getTodayDateStamp(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function triggerFileDownload(
  content: string,
  mimeType: string,
  filename: string
): void {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return;
  }

  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function escapeCsvCell(value: string | number | undefined | null): string {
  if (value === undefined || value === null) {
    return "";
  }

  let text = String(value);

  // Netralkan potensi CSV/Formula Injection pada sel teks untuk Excel/Calc
  if (typeof value === "string" && CSV_FORMULA_TRIGGER_REGEX.test(text)) {
    text = `'${text}`;
  }

  if (/[",\r\n]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

/**
 * Export daftar barang ke file JSON untuk backup.
 */
export function exportToJson(
  items: InventoryItem[],
  filename = `inventory-backup-${getTodayDateStamp()}.json`
): void {
  const jsonContent = JSON.stringify(items, null, 2);
  triggerFileDownload(
    jsonContent,
    "application/json;charset=utf-8",
    filename
  );
}

/**
 * Export daftar barang ke file CSV (dengan UTF-8 BOM agar rapi di Excel).
 */
export function exportToCsv(
  items: InventoryItem[],
  filename = `inventory-backup-${getTodayDateStamp()}.csv`
): void {
  const headers = [
    "ID",
    "Nama/Model",
    "Catatan",
    "Harga Beli",
    "Biaya Tambahan",
    "Total Modal",
    "Harga Jual",
    "Profit",
    "Margin (%)",
    "Status",
    "Tanggal Beli",
    "Tanggal Terjual",
    "Dibuat Pada",
  ];

  const rows = items.map((item) => {
    const totalCost = getTotalCost(item);
    const profit = getProfit(item);
    const margin = getMarginPercent(item);

    return [
      item.id,
      item.name,
      item.notes ?? "",
      toSafeNumber(item.buyPrice),
      toSafeNumber(item.extraCost),
      totalCost,
      item.sellPrice ?? "",
      profit ?? "",
      margin !== null ? Number(margin.toFixed(2)) : "",
      item.status === "sold" ? "Terjual" : "Tersedia",
      item.buyDate,
      item.sellDate ?? "",
      item.createdAt,
    ]
      .map(escapeCsvCell)
      .join(",");
  });

  const csvContent = `\uFEFF${[headers.map(escapeCsvCell).join(","), ...rows].join("\r\n")}`;
  triggerFileDownload(csvContent, "text/csv;charset=utf-8", filename);
}
