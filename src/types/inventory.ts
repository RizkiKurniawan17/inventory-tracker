export type ItemStatus = "available" | "sold";

export type ItemFilterStatus = "all" | ItemStatus;

export interface InventoryItem {
  id: string;
  name: string;
  notes?: string;
  buyPrice: number; // dalam Rupiah (angka murni)
  extraCost: number; // biaya servis/aksesoris/ongkir
  sellPrice?: number; // diisi saat barang terjual
  status: ItemStatus;
  buyDate: string; // format YYYY-MM-DD
  sellDate?: string; // format YYYY-MM-DD
  createdAt: string;
}

export interface DashboardSummary {
  totalCapitalHeld: number;
  totalRevenue: number;
  totalNetProfit: number;
  availableCount: number;
  soldCount: number;
  totalCount: number;
}
