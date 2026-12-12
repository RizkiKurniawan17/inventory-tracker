import { Package } from "lucide-react";

export default function HomePage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <header className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-900 text-white">
          <Package className="h-5 w-5" aria-hidden="true" />
        </div>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Inventory &amp; Profit Tracker
          </h1>
          <p className="text-sm text-slate-600">
            Setup proyek berhasil. Siap melanjutkan ke tahap implementasi fitur MVP.
          </p>
        </div>
      </header>
    </main>
  );
}
