"use client";
import { Search, X } from "lucide-react";
export default function PageHeader({ title, subtitle, q, setQ, placeholder }) {
  return (
    <header className="bg-gradient-to-r from-navy-bar to-[#14409a] px-6 py-6 text-white md:px-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <div>
            <h1 className="text-3xl font-bold">{title}</h1>
            <p className="mt-1 text-sm text-white/70">{subtitle}</p>
          </div>
        </div>
        <div className="relative w-full md:w-96">
          <Search
            size={18}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-white/60"
          />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={placeholder}
            className="h-11 w-full rounded-xl border border-white/25 bg-white/10 pl-10 pr-10 text-sm text-white placeholder:text-white/60 focus-visible:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
          />
          {q && (
            <button
              aria-label="Clear search"
              onClick={() => setQ("")}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-white/70 hover:bg-white/10"
            >
              <X size={16} />
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
