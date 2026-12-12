"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import type { InventoryItemInput } from "@/hooks/useInventory";
import { formatRupiah } from "@/lib/utils";
import type { InventoryItem, ItemStatus } from "@/types/inventory";

export interface ItemFormModalProps {
  isOpen: boolean;
  editingItem: InventoryItem | null;
  onClose: () => void;
  onSubmit: (data: InventoryItemInput) => void;
}

interface FormErrors {
  name?: string;
  buyPrice?: string;
  extraCost?: string;
  buyDate?: string;
  sellPrice?: string;
  sellDate?: string;
}

function getTodayDateString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function parseNonNegativeNumber(raw: string): number | null {
  if (raw.trim() === "") {
    return null;
  }
  const value = Number(raw);
  if (!Number.isFinite(value) || value < 0) {
    return null;
  }
  return value;
}

export function ItemFormModal({
  isOpen,
  editingItem,
  onClose,
  onSubmit,
}: ItemFormModalProps) {
  const [name, setName] = useState("");
  const [notes, setNotes] = useState("");
  const [buyPrice, setBuyPrice] = useState("");
  const [extraCost, setExtraCost] = useState("0");
  const [status, setStatus] = useState<ItemStatus>("available");
  const [buyDate, setBuyDate] = useState(getTodayDateString);
  const [sellPrice, setSellPrice] = useState("");
  const [sellDate, setSellDate] = useState(getTodayDateString);
  const [errors, setErrors] = useState<FormErrors>({});

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const today = getTodayDateString();
    if (editingItem) {
      setName(editingItem.name);
      setNotes(editingItem.notes ?? "");
      setBuyPrice(String(editingItem.buyPrice));
      setExtraCost(String(editingItem.extraCost));
      setStatus(editingItem.status);
      setBuyDate(editingItem.buyDate);
      setSellPrice(
        editingItem.sellPrice !== undefined ? String(editingItem.sellPrice) : ""
      );
      setSellDate(editingItem.sellDate ?? today);
    } else {
      setName("");
      setNotes("");
      setBuyPrice("");
      setExtraCost("0");
      setStatus("available");
      setBuyDate(today);
      setSellPrice("");
      setSellDate(today);
    }
    setErrors({});
  }, [isOpen, editingItem]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  const isEditMode = editingItem !== null;
  const isSold = status === "sold";

  const parsedBuyPreview = parseNonNegativeNumber(buyPrice) ?? 0;
  const parsedExtraPreview = parseNonNegativeNumber(extraCost) ?? 0;
  const totalCostPreview = parsedBuyPreview + parsedExtraPreview;
  const parsedSellPreview = parseNonNegativeNumber(sellPrice);
  const profitPreview =
    isSold && parsedSellPreview !== null
      ? parsedSellPreview - totalCostPreview
      : null;

  const handleStatusChange = (nextStatus: ItemStatus) => {
    setStatus(nextStatus);
    if (nextStatus === "sold" && !sellDate) {
      setSellDate(getTodayDateString());
    }
    setErrors((prev) => ({
      ...prev,
      sellPrice: undefined,
      sellDate: undefined,
    }));
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const nextErrors: FormErrors = {};
    const trimmedName = name.trim();

    if (!trimmedName) {
      nextErrors.name = "Nama/model barang wajib diisi.";
    }

    const parsedBuy = parseNonNegativeNumber(buyPrice);
    if (parsedBuy === null) {
      nextErrors.buyPrice = "Harga beli wajib diisi dan tidak boleh negatif.";
    }

    const parsedExtra =
      extraCost.trim() === "" ? 0 : parseNonNegativeNumber(extraCost);
    if (parsedExtra === null) {
      nextErrors.extraCost = "Biaya tambahan tidak boleh negatif.";
    }

    if (!buyDate.trim()) {
      nextErrors.buyDate = "Tanggal beli wajib diisi.";
    }

    let parsedSell: number | undefined = undefined;
    let finalSellDate: string | undefined = undefined;

    if (isSold) {
      const sellVal = parseNonNegativeNumber(sellPrice);
      if (sellVal === null) {
        nextErrors.sellPrice =
          "Harga jual wajib diisi dan tidak boleh negatif saat status Terjual.";
      } else {
        parsedSell = sellVal;
      }

      if (!sellDate.trim()) {
        nextErrors.sellDate =
          "Tanggal terjual wajib diisi saat status Terjual.";
      } else {
        finalSellDate = sellDate.trim();
      }
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const trimmedNotes = notes.trim();

    onSubmit({
      name: trimmedName,
      notes: trimmedNotes ? trimmedNotes : undefined,
      buyPrice: parsedBuy ?? 0,
      extraCost: parsedExtra ?? 0,
      status,
      buyDate: buyDate.trim(),
      sellPrice: parsedSell,
      sellDate: finalSellDate,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="item-form-modal-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2
              id="item-form-modal-title"
              className="text-lg font-semibold text-slate-900"
            >
              {isEditMode ? "Edit Barang" : "Tambah Barang Baru"}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              {isEditMode
                ? "Perbarui detail modal, status, atau harga jual barang."
                : "Catat modal pembelian dan detail stok barang dagangan."}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal"
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Form Body */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="flex flex-1 flex-col overflow-y-auto"
        >
          <div className="space-y-4 px-6 py-5">
            {/* Nama/Model */}
            <div>
              <label
                htmlFor="item-name"
                className="block text-sm font-medium text-slate-700"
              >
                Nama / Model <span className="text-rose-600">*</span>
              </label>
              <input
                id="item-name"
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (errors.name) {
                    setErrors((prev) => ({ ...prev, name: undefined }));
                  }
                }}
                placeholder="Contoh: iPhone 13 128GB Midnight"
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0b2275] focus:ring-2 focus:ring-[#0b2275]/20 focus:outline-none"
                autoFocus
              />
              {errors.name ? (
                <p className="mt-1 text-xs text-rose-600">{errors.name}</p>
              ) : null}
            </div>

            {/* Kondisi / Catatan */}
            <div>
              <label
                htmlFor="item-notes"
                className="block text-sm font-medium text-slate-700"
              >
                Kondisi / Catatan{" "}
                <span className="font-normal text-slate-400">(opsional)</span>
              </label>
              <textarea
                id="item-notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Contoh: Mulus 95%, BH 89%, kelengkapan unit + box"
                className="mt-1.5 w-full resize-none rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0b2275] focus:ring-2 focus:ring-[#0b2275]/20 focus:outline-none"
              />
            </div>

            {/* Harga Beli & Biaya Tambahan */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="item-buy-price"
                  className="block text-sm font-medium text-slate-700"
                >
                  Harga Beli (Rp) <span className="text-rose-600">*</span>
                </label>
                <input
                  id="item-buy-price"
                  type="number"
                  min={0}
                  step="any"
                  inputMode="numeric"
                  value={buyPrice}
                  onChange={(e) => {
                    setBuyPrice(e.target.value);
                    if (errors.buyPrice) {
                      setErrors((prev) => ({ ...prev, buyPrice: undefined }));
                    }
                  }}
                  placeholder="0"
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 tabular-nums placeholder:text-slate-400 focus:border-[#0b2275] focus:ring-2 focus:ring-[#0b2275]/20 focus:outline-none"
                />
                {errors.buyPrice ? (
                  <p className="mt-1 text-xs text-rose-600">
                    {errors.buyPrice}
                  </p>
                ) : null}
              </div>

              <div>
                <label
                  htmlFor="item-extra-cost"
                  className="block text-sm font-medium text-slate-700"
                >
                  Biaya Tambahan (Rp)
                </label>
                <input
                  id="item-extra-cost"
                  type="number"
                  min={0}
                  step="any"
                  inputMode="numeric"
                  value={extraCost}
                  onChange={(e) => {
                    setExtraCost(e.target.value);
                    if (errors.extraCost) {
                      setErrors((prev) => ({ ...prev, extraCost: undefined }));
                    }
                  }}
                  placeholder="0"
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 tabular-nums placeholder:text-slate-400 focus:border-[#0b2275] focus:ring-2 focus:ring-[#0b2275]/20 focus:outline-none"
                />
                {errors.extraCost ? (
                  <p className="mt-1 text-xs text-rose-600">
                    {errors.extraCost}
                  </p>
                ) : null}
              </div>
            </div>

            {/* Status & Tanggal Beli */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <span className="block text-sm font-medium text-slate-700">
                  Status
                </span>
                <div className="mt-1.5 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => handleStatusChange("available")}
                    aria-pressed={!isSold}
                    className={`rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
                      !isSold
                        ? "border-[#0b2275] bg-[#0b2275]/10 text-[#0b2275]"
                        : "border-slate-300 bg-white text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    Tersedia
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStatusChange("sold")}
                    aria-pressed={isSold}
                    className={`rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
                      isSold
                        ? "border-emerald-600 bg-emerald-50 text-emerald-700"
                        : "border-slate-300 bg-white text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    Terjual
                  </button>
                </div>
              </div>

              <div>
                <label
                  htmlFor="item-buy-date"
                  className="block text-sm font-medium text-slate-700"
                >
                  Tanggal Beli <span className="text-rose-600">*</span>
                </label>
                <input
                  id="item-buy-date"
                  type="date"
                  value={buyDate}
                  onChange={(e) => {
                    setBuyDate(e.target.value);
                    if (errors.buyDate) {
                      setErrors((prev) => ({ ...prev, buyDate: undefined }));
                    }
                  }}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#0b2275] focus:ring-2 focus:ring-[#0b2275]/20 focus:outline-none"
                />
                {errors.buyDate ? (
                  <p className="mt-1 text-xs text-rose-600">{errors.buyDate}</p>
                ) : null}
              </div>
            </div>

            {/* Conditional: Harga Jual & Tanggal Terjual */}
            {isSold ? (
              <div className="grid grid-cols-1 gap-4 rounded-xl border border-emerald-200 bg-emerald-50/40 p-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="item-sell-price"
                    className="block text-sm font-medium text-slate-700"
                  >
                    Harga Jual (Rp) <span className="text-rose-600">*</span>
                  </label>
                  <input
                    id="item-sell-price"
                    type="number"
                    min={0}
                    step="any"
                    inputMode="numeric"
                    value={sellPrice}
                    onChange={(e) => {
                      setSellPrice(e.target.value);
                      if (errors.sellPrice) {
                        setErrors((prev) => ({
                          ...prev,
                          sellPrice: undefined,
                        }));
                      }
                    }}
                    placeholder="0"
                    className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 tabular-nums placeholder:text-slate-400 focus:border-[#0b2275] focus:ring-2 focus:ring-[#0b2275]/20 focus:outline-none"
                  />
                  {errors.sellPrice ? (
                    <p className="mt-1 text-xs text-rose-600">
                      {errors.sellPrice}
                    </p>
                  ) : null}
                </div>

                <div>
                  <label
                    htmlFor="item-sell-date"
                    className="block text-sm font-medium text-slate-700"
                  >
                    Tanggal Terjual <span className="text-rose-600">*</span>
                  </label>
                  <input
                    id="item-sell-date"
                    type="date"
                    value={sellDate}
                    onChange={(e) => {
                      setSellDate(e.target.value);
                      if (errors.sellDate) {
                        setErrors((prev) => ({ ...prev, sellDate: undefined }));
                      }
                    }}
                    className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#0b2275] focus:ring-2 focus:ring-[#0b2275]/20 focus:outline-none"
                  />
                  {errors.sellDate ? (
                    <p className="mt-1 text-xs text-rose-600">
                      {errors.sellDate}
                    </p>
                  ) : null}
                </div>
              </div>
            ) : null}

            {/* Ringkasan Kalkulasi Cepat */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-50 px-3.5 py-2.5 text-xs tabular-nums">
              <span className="text-slate-600">
                Total Modal:{" "}
                <strong className="font-semibold text-slate-900">
                  {formatRupiah(totalCostPreview)}
                </strong>
              </span>
              {profitPreview !== null ? (
                <span className="text-slate-600">
                  Estimasi Profit:{" "}
                  <strong
                    className={`font-semibold ${
                      profitPreview > 0
                        ? "text-emerald-700"
                        : profitPreview < 0
                          ? "text-rose-700"
                          : "text-slate-900"
                    }`}
                  >
                    {profitPreview > 0 ? "+" : ""}
                    {formatRupiah(profitPreview)}
                  </strong>
                </span>
              ) : null}
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-2.5 border-t border-slate-200 bg-slate-50/70 px-6 py-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100"
            >
              Batal
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#0b2275] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#091b5e] focus:ring-2 focus:ring-[#0b2275]/40 focus:ring-offset-1 focus:outline-none"
            >
              {isEditMode ? "Simpan Perubahan" : "Simpan Barang"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
