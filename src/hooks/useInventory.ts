"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  isValidIsoDate,
  MAX_ITEM_NAME_LENGTH,
  MAX_ITEM_NOTES_LENGTH,
  MAX_ITEM_PRICE,
} from "@/lib/utils";
import type { InventoryItem, ItemStatus } from "@/types/inventory";

const STORAGE_KEY = "inventory-tracker-items-v1";
const MAX_ID_LENGTH = 100;

export type InventoryItemInput = Omit<InventoryItem, "id" | "createdAt">;

export interface UseInventoryReturn {
  items: InventoryItem[];
  isMounted: boolean;
  storageError: string | null;
  dismissStorageError: () => void;
  addItem: (input: InventoryItemInput) => InventoryItem;
  updateItem: (id: string, updates: Partial<InventoryItemInput>) => void;
  deleteItem: (id: string) => void;
}

interface StorageReadResult {
  items: InventoryItem[];
  corrupted: boolean;
}

function isValidStatus(value: unknown): value is ItemStatus {
  return value === "available" || value === "sold";
}

function isValidPrice(value: unknown): value is number {
  return (
    typeof value === "number" &&
    Number.isFinite(value) &&
    value >= 0 &&
    value <= MAX_ITEM_PRICE
  );
}

function sanitizeInventoryItem(value: unknown): InventoryItem | null {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return null;
  }

  const record = value as Record<string, unknown>;

  if (typeof record.id !== "string" || typeof record.name !== "string") {
    return null;
  }

  const id = record.id.trim();
  const name = record.name.trim();
  if (
    id.length === 0 ||
    id.length > MAX_ID_LENGTH ||
    name.length === 0 ||
    name.length > MAX_ITEM_NAME_LENGTH
  ) {
    return null;
  }

  if (!isValidPrice(record.buyPrice) || !isValidPrice(record.extraCost)) {
    return null;
  }

  if (!isValidStatus(record.status)) {
    return null;
  }

  if (
    typeof record.buyDate !== "string" ||
    !isValidIsoDate(record.buyDate.trim())
  ) {
    return null;
  }

  if (
    typeof record.createdAt !== "string" ||
    record.createdAt.trim().length === 0
  ) {
    return null;
  }

  let notes: string | undefined;
  if (record.notes !== undefined) {
    if (typeof record.notes !== "string") {
      return null;
    }
    const trimmedNotes = record.notes.trim().slice(0, MAX_ITEM_NOTES_LENGTH);
    if (trimmedNotes.length > 0) {
      notes = trimmedNotes;
    }
  }

  let sellPrice: number | undefined;
  let sellDate: string | undefined;

  if (record.status === "sold") {
    if (record.sellPrice !== undefined) {
      if (!isValidPrice(record.sellPrice)) {
        return null;
      }
      sellPrice = record.sellPrice;
    }
    if (record.sellDate !== undefined) {
      if (
        typeof record.sellDate !== "string" ||
        !isValidIsoDate(record.sellDate.trim())
      ) {
        return null;
      }
      sellDate = record.sellDate.trim();
    }
  }

  return {
    id,
    name,
    notes,
    buyPrice: record.buyPrice,
    extraCost: record.extraCost,
    sellPrice,
    status: record.status,
    buyDate: record.buyDate.trim(),
    sellDate,
    createdAt: record.createdAt.trim(),
  };
}

function readItemsFromStorage(): StorageReadResult {
  if (typeof window === "undefined") {
    return { items: [], corrupted: false };
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { items: [], corrupted: false };
    }

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return { items: [], corrupted: true };
    }

    const seenIds = new Set<string>();
    const validItems: InventoryItem[] = [];
    let droppedInvalid = false;

    for (const entry of parsed) {
      const sanitized = sanitizeInventoryItem(entry);
      if (!sanitized || seenIds.has(sanitized.id)) {
        droppedInvalid = true;
        continue;
      }
      seenIds.add(sanitized.id);
      validItems.push(sanitized);
    }

    return { items: validItems, corrupted: droppedInvalid };
  } catch {
    return { items: [], corrupted: true };
  }
}

function writeItemsToStorage(items: InventoryItem[]): boolean {
  if (typeof window === "undefined") {
    return true;
  }

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    return true;
  } catch {
    return false;
  }
}

function generateId(): string {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return crypto.randomUUID();
  }

  if (
    typeof crypto !== "undefined" &&
    typeof crypto.getRandomValues === "function"
  ) {
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join(
      ""
    );
    return `${Date.now()}-${hex}`;
  }

  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function useInventory(): UseInventoryReturn {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [isMounted, setIsMounted] = useState(false);
  const [storageError, setStorageError] = useState<string | null>(null);
  const skipNextWriteRef = useRef(false);

  useEffect(() => {
    const result = readItemsFromStorage();
    setItems(result.items);

    if (result.corrupted) {
      skipNextWriteRef.current = true;
      setStorageError(
        result.items.length === 0
          ? "Data penyimpanan lokal tampak rusak dan tidak dapat dibaca. Data lama tidak ditimpa sampai Anda menambahkan barang baru."
          : "Sebagian entri rusak di penyimpanan lokal dilewati demi keamanan data."
      );
    }

    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (!isMounted) {
      return;
    }

    if (skipNextWriteRef.current) {
      skipNextWriteRef.current = false;
      return;
    }

    const saved = writeItemsToStorage(items);
    if (!saved) {
      setStorageError(
        "Gagal menyimpan perubahan ke penyimpanan lokal (storage penuh atau mode privat aktif)."
      );
    }
  }, [items, isMounted]);

  const dismissStorageError = useCallback(() => {
    setStorageError(null);
  }, []);

  const addItem = useCallback((input: InventoryItemInput): InventoryItem => {
    const newItem: InventoryItem = {
      ...input,
      id: generateId(),
      createdAt: new Date().toISOString(),
    };

    setItems((prev) => [newItem, ...prev]);
    return newItem;
  }, []);

  const updateItem = useCallback(
    (id: string, updates: Partial<InventoryItemInput>): void => {
      setItems((prev) =>
        prev.map((item) => (item.id === id ? { ...item, ...updates } : item))
      );
    },
    []
  );

  const deleteItem = useCallback((id: string): void => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  return {
    items,
    isMounted,
    storageError,
    dismissStorageError,
    addItem,
    updateItem,
    deleteItem,
  };
}
