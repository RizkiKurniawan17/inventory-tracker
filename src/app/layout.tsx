import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  applicationName: "Inventory & Profit Tracker",
  title: "Inventory & Profit Tracker",
  description:
    "Catat stok barang dagangan, modal pembelian, biaya tambahan, harga jual, dan hitung profit bersih secara otomatis.",
};

export const viewport: Viewport = {
  themeColor: "#0b2275",
  colorScheme: "light",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="min-h-screen font-sans text-slate-900 antialiased selection:bg-[#0b2275]/15 selection:text-[#0b2275]">
        {children}
      </body>
    </html>
  );
}
