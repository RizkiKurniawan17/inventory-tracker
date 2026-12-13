"use client";

import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import type { InventoryItemInput } from "@/hooks/useInventory";
import {
  formatRupiah,
  isValidIsoDate,
  MAX_ITEM_NAME_LENGTH,
  MAX_ITEM_NOTES_LENGTH,
  MAX_ITEM_PRICE,
} from "@/lib/utils";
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

const DIALOG_LIGHT_DISMISS_ATTR: Record<string, string> = {
  closedby: "any",
};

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
  if (!Number.isFinite(value) || value < 0 || value > MAX_ITEM_PRICE) {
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
  const dialogRef = useRef<HTMLDialogElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);
  const buyPriceInputRef = useRef<HTMLInputElement>(null);
  const extraCostInputRef = useRef<HTMLInputElement>(null);
  const buyDateInputRef = useRef<HTMLInputElement>(null);
  const sellPriceInputRef = useRef<HTMLInputElement>(null);
  const sellDateInputRef = useRef<HTMLInputElement>(null);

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
    const dialog = dialogRef.current;
    if (!dialog) {
      return;
    }

    if (isOpen) {
      const today = getTodayDateString();
      if (editingItem) {
        setName(editingItem.name);
        setNotes(editingItem.notes ?? "");
        setBuyPrice(String(editingItem.buyPrice));
        setExtraCost(String(editingItem.extraCost));
        setStatus(editingItem.status);
        setBuyDate(editingItem.buyDate);
        setSellPrice(
          editingItem.sellPrice !== undefined
            ? String(editingItem.sellPrice)
            : ""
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

      if (!dialog.open) {
        dialog.showModal();
      }
      nameInputRef.current?.focus();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [isOpen, editingItem]);

  // Fallback light-dismiss untuk browser yang belum mendukung <dialog closedby="any"> (mis. Safari)
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || typeof HTMLDialogElement === "undefined") {
      return;
    }

    if ("closedBy" in HTMLDialogElement.prototype) {
      return;
    }

    const isOutside = (event: PointerEvent): boolean => {
      const rect = dialog.getBoundingClientRect();
      return (
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
      );
    };

    let pressedOutside = false;

    const handlePointerDown = (event: PointerEvent) => {
      pressedOutside = isOutside(event);
    };

    const handlePointerUp = (event: PointerEvent) => {
      if (pressedOutside && isOutside(event) && dialog.open) {
        dialog.close();
      }
      pressedOutside = false;
    };

    dialog.addEventListener("pointerdown", handlePointerDown);
    dialog.addEventListener("pointerup", handlePointerUp);

    return () => {
      dialog.removeEventListener("pointerdown", handlePointerDown);
      dialog.removeEventListener("pointerup", handlePointerUp);
    };
  }, []);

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

  const handleDialogClose = () => {
    if (dialogRef.current) {
      dialogRef.current.returnValue = "";
    }
    if (isOpen) {
      onClose();
    }
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const nextErrors: FormErrors = {};
    const trimmedName = name.trim();

    if (!trimmedName) {
      nextErrors.name = "Nama/model barang wajib diisi.";
    } else if (trimmedName.length > MAX_ITEM_NAME_LENGTH) {
      nextErrors.name = `Nama/model maksimal ${MAX_ITEM_NAME_LENGTH} karakter.`;
    }

    const parsedBuy = parseNonNegativeNumber(buyPrice);
    if (parsedBuy === null) {
      nextErrors.buyPrice =
        "Harga beli wajib diisi, tidak negatif, dan dalam batas wajar.";
    }

    const parsedExtra =
      extraCost.trim() === "" ? 0 : parseNonNegativeNumber(extraCost);
    if (parsedExtra === null) {
      nextErrors.extraCost =
        "Biaya tambahan tidak boleh negatif dan harus dalam batas wajar.";
    }

    const trimmedBuyDate = buyDate.trim();
    if (!trimmedBuyDate || !isValidIsoDate(trimmedBuyDate)) {
      nextErrors.buyDate = "Tanggal beli wajib diisi dengan format valid.";
    }

    let parsedSell: number | undefined = undefined;
    let finalSellDate: string | undefined = undefined;

    if (isSold) {
      const sellVal = parseNonNegativeNumber(sellPrice);
      if (sellVal === null) {
        nextErrors.sellPrice =
          "Harga jual wajib diisi, tidak negatif, dan dalam batas wajar saat status Terjual.";
      } else {
        parsedSell = sellVal;
      }

      const trimmedSellDate = sellDate.trim();
      if (!trimmedSellDate || !isValidIsoDate(trimmedSellDate)) {
        nextErrors.sellDate =
          "Tanggal terjual wajib diisi dengan format valid saat status Terjual.";
      } else {
        finalSellDate = trimmedSellDate;
      }
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);

      if (nextErrors.name) {
        nameInputRef.current?.focus();
      } else if (nextErrors.buyPrice) {
        buyPriceInputRef.current?.focus();
      } else if (nextErrors.extraCost) {
        extraCostInputRef.current?.focus();
      } else if (nextErrors.buyDate) {
        buyDateInputRef.current?.focus();
      } else if (nextErrors.sellPrice) {
        sellPriceInputRef.current?.focus();
      } else if (nextErrors.sellDate) {
        sellDateInputRef.current?.focus();
      }
      return;
    }

    const trimmedNotes = notes.trim().slice(0, MAX_ITEM_NOTES_LENGTH);

    onSubmit({
      name: trimmedName,
      notes: trimmedNotes ? trimmedNotes : undefined,
      buyPrice: parsedBuy ?? 0,
      extraCost: parsedExtra ?? 0,
      status,
      buyDate: trimmedBuyDate,
      sellPrice: parsedSell,
      sellDate: finalSellDate,
    });
  };

  return (
    <dialog
      ref={dialogRef}
      {...DIALOG_LIGHT_DISMISS_ATTR}
      aria-labelledby="item-form-modal-title"
      onClose={handleDialogClose}
      className="liquid-dialog"
    >
      <div className="liquid-glass-strong flex max-h-[90vh] w-full flex-col overflow-hidden rounded-3xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/70 bg-white/35 px-6 py-4">
          <div>
            <h2
              id="item-form-modal-title"
              className="text-lg font-bold tracking-tight text-slate-900"
            >
              {isEditMode ? "Edit Barang" : "Tambah Barang Baru"}
            </h2>
            <p className="mt-0.5 text-xs text-slate-600">
              {isEditMode
                ? "Perbarui detail modal, status, atau harga jual barang."
                : "Catat modal pembelian dan detail stok barang dagangan."}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal"
            className="liquid-pill flex h-9 w-9 items-center justify-center rounded-full text-slate-600 transition-all duration-200 hover:bg-white/90 hover:text-slate-900 active:scale-[0.98]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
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
                Nama / Model{" "}
                <span aria-hidden="true" className="text-rose-600">
                  *
                </span>
              </label>
              <input
                ref={nameInputRef}
                id="item-name"
                name="name"
                type="text"
                required
                maxLength={MAX_ITEM_NAME_LENGTH}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? "item-name-error" : undefined}
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (errors.name) {
                    setErrors((prev) => ({ ...prev, name: undefined }));
                  }
                }}
                placeholder="Contoh: iPhone 13 128GB Midnight"
                className="liquid-input mt-1.5 w-full rounded-2xl px-3.5 py-2.5 text-base text-slate-900 placeholder:text-slate-500 focus:border-[#0b2275]/60 focus:ring-2 focus:ring-[#0b2275]/20 sm:text-sm"
              />
              {errors.name ? (
                <p
                  id="item-name-error"
                  className="mt-1 text-xs font-medium text-rose-700"
                >
                  {errors.name}
                </p>
              ) : null}
            </div>

            {/* Kondisi / Catatan */}
            <div>
              <label
                htmlFor="item-notes"
                className="block text-sm font-medium text-slate-700"
              >
                Kondisi / Catatan{" "}
                <span className="font-normal text-slate-600">(opsional)</span>
              </label>
              <textarea
                id="item-notes"
                name="notes"
                rows={2}
                maxLength={MAX_ITEM_NOTES_LENGTH}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Contoh: Mulus 95%, BH 89%, kelengkapan unit + box"
                className="liquid-input mt-1.5 w-full resize-y rounded-2xl px-3.5 py-2.5 text-base text-slate-900 placeholder:text-slate-500 focus:border-[#0b2275]/60 focus:ring-2 focus:ring-[#0b2275]/20 sm:text-sm"
              />
            </div>

            {/* Harga Beli & Biaya Tambahan */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="item-buy-price"
                  className="block text-sm font-medium text-slate-700"
                >
                  Harga Beli (Rp){" "}
                  <span aria-hidden="true" className="text-rose-600">
                    *
                  </span>
                </label>
                <input
                  ref={buyPriceInputRef}
                  id="item-buy-price"
                  name="buyPrice"
                  type="number"
                  required
                  min={0}
                  max={MAX_ITEM_PRICE}
                  step="any"
                  inputMode="numeric"
                  aria-invalid={Boolean(errors.buyPrice)}
                  aria-describedby={
                    errors.buyPrice ? "item-buy-price-error" : undefined
                  }
                  value={buyPrice}
                  onChange={(e) => {
                    setBuyPrice(e.target.value);
                    if (errors.buyPrice) {
                      setErrors((prev) => ({ ...prev, buyPrice: undefined }));
                    }
                  }}
                  placeholder="0"
                  className="liquid-input mt-1.5 w-full rounded-2xl px-3.5 py-2.5 text-base text-slate-900 tabular-nums placeholder:text-slate-500 focus:border-[#0b2275]/60 focus:ring-2 focus:ring-[#0b2275]/20 sm:text-sm"
                />
                {errors.buyPrice ? (
                  <p
                    id="item-buy-price-error"
                    className="mt-1 text-xs font-medium text-rose-700"
                  >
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
                  ref={extraCostInputRef}
                  id="item-extra-cost"
                  name="extraCost"
                  type="number"
                  min={0}
                  max={MAX_ITEM_PRICE}
                  step="any"
                  inputMode="numeric"
                  aria-invalid={Boolean(errors.extraCost)}
                  aria-describedby={
                    errors.extraCost ? "item-extra-cost-error" : undefined
                  }
                  value={extraCost}
                  onChange={(e) => {
                    setExtraCost(e.target.value);
                    if (errors.extraCost) {
                      setErrors((prev) => ({ ...prev, extraCost: undefined }));
                    }
                  }}
                  placeholder="0"
                  className="liquid-input mt-1.5 w-full rounded-2xl px-3.5 py-2.5 text-base text-slate-900 tabular-nums placeholder:text-slate-500 focus:border-[#0b2275]/60 focus:ring-2 focus:ring-[#0b2275]/20 sm:text-sm"
                />
                {errors.extraCost ? (
                  <p
                    id="item-extra-cost-error"
                    className="mt-1 text-xs font-medium text-rose-700"
                  >
                    {errors.extraCost}
                  </p>
                ) : null}
              </div>
            </div>

            {/* Status & Tanggal Beli */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <span
                  id="item-status-label"
                  className="block text-sm font-medium text-slate-700"
                >
                  Status
                </span>
                <div
                  role="group"
                  aria-labelledby="item-status-label"
                  className="mt-1.5 grid grid-cols-2 gap-1 rounded-full border border-white/75 bg-slate-900/[0.05] p-1"
                >
                  <button
                    type="button"
                    onClick={() => handleStatusChange("available")}
                    aria-pressed={!isSold}
                    className={`rounded-full px-3 py-2 text-xs font-semibold transition-all duration-200 active:scale-[0.98] ${
                      !isSold
                        ? "border border-[#0b2275]/25 bg-[#0b2275]/15 text-[#0b2275] shadow-[inset_0_1px_1px_rgba(255,255,255,0.8)]"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    Tersedia
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStatusChange("sold")}
                    aria-pressed={isSold}
                    className={`rounded-full px-3 py-2 text-xs font-semibold transition-all duration-200 active:scale-[0.98] ${
                      isSold
                        ? "border border-emerald-500/30 bg-emerald-500/15 text-emerald-700 shadow-[inset_0_1px_1px_rgba(255,255,255,0.8)]"
                        : "text-slate-600 hover:text-slate-900"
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
                  Tanggal Beli{" "}
                  <span aria-hidden="true" className="text-rose-600">
                    *
                  </span>
                </label>
                <input
                  ref={buyDateInputRef}
                  id="item-buy-date"
                  name="buyDate"
                  type="date"
                  required
                  aria-invalid={Boolean(errors.buyDate)}
                  aria-describedby={
                    errors.buyDate ? "item-buy-date-error" : undefined
                  }
                  value={buyDate}
                  onChange={(e) => {
                    setBuyDate(e.target.value);
                    if (errors.buyDate) {
                      setErrors((prev) => ({ ...prev, buyDate: undefined }));
                    }
                  }}
                  className="liquid-input mt-1.5 w-full rounded-2xl px-3.5 py-2.5 text-base text-slate-900 tabular-nums focus:border-[#0b2275]/60 focus:ring-2 focus:ring-[#0b2275]/20 sm:text-sm"
                />
                {errors.buyDate ? (
                  <p
                    id="item-buy-date-error"
                    className="mt-1 text-xs font-medium text-rose-700"
                  >
                    {errors.buyDate}
                  </p>
                ) : null}
              </div>
            </div>

            {/* Conditional: Harga Jual & Tanggal Terjual */}
            {isSold ? (
              <div className="grid grid-cols-1 gap-4 rounded-2xl border border-emerald-500/25 bg-emerald-500/[0.08] p-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="item-sell-price"
                    className="block text-sm font-medium text-slate-700"
                  >
                    Harga Jual (Rp){" "}
                    <span aria-hidden="true" className="text-rose-600">
                      *
                    </span>
                  </label>
                  <input
                    ref={sellPriceInputRef}
                    id="item-sell-price"
                    name="sellPrice"
                    type="number"
                    required={isSold}
                    min={0}
                    max={MAX_ITEM_PRICE}
                    step="any"
                    inputMode="numeric"
                    aria-invalid={Boolean(errors.sellPrice)}
                    aria-describedby={
                      errors.sellPrice ? "item-sell-price-error" : undefined
                    }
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
                    className="liquid-input mt-1.5 w-full rounded-2xl px-3.5 py-2.5 text-base text-slate-900 tabular-nums placeholder:text-slate-500 focus:border-[#0b2275]/60 focus:ring-2 focus:ring-[#0b2275]/20 sm:text-sm"
                  />
                  {errors.sellPrice ? (
                    <p
                      id="item-sell-price-error"
                      className="mt-1 text-xs font-medium text-rose-700"
                    >
                      {errors.sellPrice}
                    </p>
                  ) : null}
                </div>

                <div>
                  <label
                    htmlFor="item-sell-date"
                    className="block text-sm font-medium text-slate-700"
                  >
                    Tanggal Terjual{" "}
                    <span aria-hidden="true" className="text-rose-600">
                      *
                    </span>
                  </label>
                  <input
                    ref={sellDateInputRef}
                    id="item-sell-date"
                    name="sellDate"
                    type="date"
                    required={isSold}
                    aria-invalid={Boolean(errors.sellDate)}
                    aria-describedby={
                      errors.sellDate ? "item-sell-date-error" : undefined
                    }
                    value={sellDate}
                    onChange={(e) => {
                      setSellDate(e.target.value);
                      if (errors.sellDate) {
                        setErrors((prev) => ({ ...prev, sellDate: undefined }));
                      }
                    }}
                    className="liquid-input mt-1.5 w-full rounded-2xl px-3.5 py-2.5 text-base text-slate-900 tabular-nums focus:border-[#0b2275]/60 focus:ring-2 focus:ring-[#0b2275]/20 sm:text-sm"
                  />
                  {errors.sellDate ? (
                    <p
                      id="item-sell-date-error"
                      className="mt-1 text-xs font-medium text-rose-700"
                    >
                      {errors.sellDate}
                    </p>
                  ) : null}
                </div>
              </div>
            ) : null}

            {/* Ringkasan Kalkulasi Cepat */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/75 bg-white/55 px-4 py-3 text-xs tabular-nums shadow-[inset_0_1px_1px_rgba(255,255,255,0.85)]">
              <span className="text-slate-600">
                Total Modal:{" "}
                <strong className="font-bold text-slate-900">
                  {formatRupiah(totalCostPreview)}
                </strong>
              </span>
              {profitPreview !== null ? (
                <span className="text-slate-600">
                  Estimasi Profit:{" "}
                  <strong
                    className={`font-bold ${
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
          <div className="flex items-center justify-end gap-2.5 border-t border-white/70 bg-white/35 px-6 py-4">
            <button
              type="button"
              onClick={onClose}
              className="liquid-pill rounded-full px-5 py-2.5 text-sm font-semibold text-slate-700 transition-all duration-200 hover:bg-white/90 hover:text-slate-900 active:scale-[0.98]"
            >
              Batal
            </button>
            <button
              type="submit"
              className="liquid-btn-primary rounded-full px-5 py-2.5 text-sm font-semibold text-white transition-all duration-200 active:scale-[0.98]"
            >
              {isEditMode ? "Simpan Perubahan" : "Simpan Barang"}
            </button>
          </div>
        </form>
      </div>
    </dialog>
  );
}
