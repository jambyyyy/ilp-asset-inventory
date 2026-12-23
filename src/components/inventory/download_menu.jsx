"use client";
import { useEffect, useRef, useState } from "react";
import {
  ChevronDown,
  Download,
  FileSpreadsheet,
  FileText,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/inventory/ui/button";
import { cn } from "@/lib/utils";
const API = "/api/v1/inventory";
const OPTIONS = [
  {
    id: "excel",
    path: "/assets/export/",
    fallback: "PC-Inventory.xlsx",
    icon: FileSpreadsheet,
    iconTone: "bg-green-100 text-green-700",
    title: "Excel file",
    note: "Every record, in the PC Inventory workbook layout (.xlsx)",
  },
  {
    id: "pdf",
    path: "/assets/export-pdf/",
    fallback: "Inventory-Summary.pdf",
    icon: FileText,
    iconTone: "bg-red-100 text-red-700",
    title: "PDF summary",
    note: "Totals by type, status, site and department (.pdf)",
  },
];
export default function DownloadMenu() {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const box = useRef(null);
  useEffect(() => {
    if (!open) return;
    const away = (e) => {
      if (!box.current?.contains(e.target)) setOpen(false);
    };
    const esc = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", away);
    window.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", away);
      window.removeEventListener("keydown", esc);
    };
  }, [open]);
  const download = async (o) => {
    setBusy(o.id);
    setError("");
    try {
      const r = await fetch(`${API}${o.path}`);
      if (!r.ok) throw new Error(`status ${r.status}`);
      const name =
        /filename="?([^";]+)"?/i.exec(
          r.headers.get("Content-Disposition") || "",
        )?.[1] || o.fallback;
      const url = URL.createObjectURL(await r.blob());
      const a = document.createElement("a");
      a.href = url;
      a.download = name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setOpen(false);
    } catch (e) {
      const status = /^status (\d+)/.exec(e?.message || "")?.[1];
      setError(
        status
          ? `Couldn't download the ${o.title} (server answered ${status}). Restart the backend and try again.`
          : `Couldn't reach the server. Check that the backend is running.`,
      );
    }
    setBusy("");
  };
  return (
    <div ref={box} className="relative">
      <Button
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => {
          setOpen(!open);
          setError("");
        }}
      >
        <Download size={16} />
        Download
        <ChevronDown
          size={16}
          className={cn("transition-transform", open && "rotate-180")}
        />
      </Button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 z-30 mt-2 w-80 rounded-xl border border-slate-300 bg-white p-1.5 shadow-lg"
        >
          {OPTIONS.map((o) => {
            const Icon = o.icon;
            return (
              <button
                key={o.id}
                role="menuitem"
                disabled={!!busy}
                onClick={() => download(o)}
                className="flex w-full items-center gap-3 rounded-lg p-3 text-left transition-colors hover:bg-slate-100 disabled:opacity-60"
              >
                <span
                  className={cn(
                    "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg",
                    o.iconTone,
                  )}
                >
                  <Icon size={20} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-black">
                    {o.title}
                  </span>
                  <span className="block text-xs text-slate-600">
                    {busy === o.id ? "Preparing your file…" : o.note}
                  </span>
                </span>
                {busy === o.id && (
                  <Loader2
                    size={18}
                    className="shrink-0 animate-spin text-ilp"
                  />
                )}
              </button>
            );
          })}
          {error && (
            <p className="mx-1.5 mb-1.5 mt-1 rounded-lg bg-red-50 p-2.5 text-xs text-red-700">
              {error}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
