"use client";

import { useCallback, useEffect, useState } from "react";
import type { InventoryItem, ItemStatus } from "@/types/inventory";

const STORAGE_KEY = "inventory-tracker-items-v1";

export type InventoryItemInput = Omit<InventoryItem, "id" | "createdAt">;

export interface UseInventoryReturn {
  items: InventoryItem[];
  isMounted: boolean;
  addItem: (input: InventoryItemInput) => InventoryItem;
  updateItem: (id: string, updates: Partial<InventoryItemInput>) => void;
  deleteItem: (id: string) => void;
}

function isValidStatus(value: unknown): value is ItemStatus {
  return value === "available" || value === "sold";
}

function isValidInventoryItem(value: unknown): value is InventoryItem {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const record = value as Record<string, unknown>;

  return (
    typeof record.id === "string" &&
    typeof record.name === "string" &&
    (record.notes === undefined || typeof record.notes === "string") &&
    typeof record.buyPrice === "number" &&
    Number.isFinite(record.buyPrice) &&
    typeof record.extraCost === "number" &&
    Number.isFinite(record.extraCost) &&
    (record.sellPrice === undefined ||
      (typeof record.sellPrice === "number" &&
        Number.isFinite(record.sellPrice))) &&
    isValidStatus(record.status) &&
    typeof record.buyDate === "string" &&
    (record.sellDate === undefined || typeof record.sellDate === "string") &&
    typeof record.createdAt === "string"
  );
}

function readItemsFromStorage(): InventoryItem[] {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return [];
    }

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.filter(isValidInventoryItem);
  } catch {
    return [];
  }
}

function writeItemsToStorage(items: InventoryItem[]): void {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Abaikan error penyimpanan (mis. storage penuh atau mode privat)
  }
}

function generateId(): string {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function useInventory(): UseInventoryReturn {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setItems(readItemsFromStorage());
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (!isMounted) {
      return;
    }
    writeItemsToStorage(items);
  }, [items, isMounted]);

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
    addItem,
    updateItem,
    deleteItem,
  };
}
