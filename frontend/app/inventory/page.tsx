"use client";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchAssets } from "@/lib/inventory";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { Download, X } from "lucide-react";
import BackButton from "@/components/back_button";

const PER_PAGE = 20;
const TABS = [
  ["", "All"],
  ["pc", "PC"],
  ["tv", "TV"],
  ["ip_phone", "IP Phone"],
  ["printer_scanner", "Printer / Scanner"],
];
const TONE: Record<string, string> = {
  Active: "bg-green-100 text-green-800",
  Inactive: "bg-red-100 text-red-800",
  Defective: "bg-red-100 text-red-800",
  "New or Replaced": "bg-blue-100 text-blue-800",
  Unverified: "bg-amber-100 text-amber-800",
};
const SPECS = [
  ["brand_model", "Brand / model"],
  ["size", "Size"],
  ["os", "Operating system"],
  ["motherboard", "Motherboard"],
  ["cpu", "Processor"],
  ["ram", "RAM"],
  ["ram_type", "RAM type"],
  ["display_card", "Display card"],
  ["hard_disk", "Hard disk"],
  ["monitor", "Monitor"],
  ["network_type", "Network"],
  ["purchased_year", "Purchased year"],
  ["po_id", "PO ID"],
  ["ict_tag", "ICT tag"],
];

export default function Inventory() {
  const d = useDispatch<any>();
  const { items, loading } = useSelector((s: any) => s.inventory);
  const [type, setType] = useState("");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [view, setView] = useState<any>(null);
  const [status, setStatus] = useState("");

  useEffect(() => {
    // arrives from the search box in the top bar
    setQ(new URLSearchParams(window.location.search).get("q") ?? "");
  }, []);

  useEffect(() => {
    setPage(1);
    const t = setTimeout(() => d(fetchAssets({ type, q })), 250);
    return () => clearTimeout(t);
  }, [type, q, d]);

  useEffect(() => {
    setPage(1);
  }, [status]);

  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setView(null);
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, []);

  const count = (st: string) =>
    items.filter((a: any) => a.observed_status === st).length;
  const filtered = status
    ? items.filter((a: any) => a.observed_status === status)
    : items;
  const pages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const rows = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  return (
    <>
      <main className="mx-auto max-w-6xl px-6 py-8">
        <BackButton />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-3xl font-bold text-navy">Inventory</h1>
          <Button asChild>
            <a href={`${process.env.NEXT_PUBLIC_API}/assets/export/`} download>
              <Download size={16} />
              Download Excel
            </a>
          </Button>
        </div>
        <p className="mt-1 text-slate-600">
          {loading
            ? "Loading…"
            : status
              ? `${filtered.length} ${status} of ${items.length} records`
              : `${items.length} saved records`}
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-2">
          {TABS.map(([v, l]) => (
            <Button
              key={v}
              size="sm"
              variant={type === v ? "default" : "outline"}
              onClick={() => setType(v)}
            >
              {l}
            </Button>
          ))}
          <Input
            className="ml-auto max-w-xs"
            placeholder="Search tag, hostname, user…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {["", ...Object.keys(TONE)].map((st) => (
            <button
              key={st}
              onClick={() => setStatus(st)}
              className={cn(
                "rounded-full border px-3 py-1 text-xs font-semibold transition",
                status === st
                  ? "border-ilp bg-ilp text-white"
                  : "border-slate-200 bg-white text-slate-600 hover:border-ilp hover:bg-blue-50",
              )}
            >
              {st ? `${st} (${count(st)})` : "All status"}
            </button>
          ))}
        </div>

        <div className="mt-4 max-h-[65vh] overflow-auto rounded-2xl bg-white shadow">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead className="sticky top-0 bg-navy text-white">
              <tr>
                {["Asset", "User", "Department", "Location", "Status", ""].map(
                  (h) => (
                    <th key={h} className="px-4 py-3 font-semibold">
                      {h}
                    </th>
                  ),
                )}
              </tr>
            </thead>
            <tbody>
              {rows.map((a: any) => (
                <tr
                  key={a.id}
                  onClick={() => setView(a)}
                  className="cursor-pointer border-t transition-colors hover:bg-blue-50"
                >
                  <td className="max-w-64 px-4 py-2">
                    <p className="truncate font-semibold text-navy">
                      {a.tag || a.hostname || "No identifier"}
                    </p>
                    <p className="truncate text-xs text-slate-500">
                      {TABS.find(([v]) => v === a.asset_type)?.[1]}
                      {a.tag && a.hostname ? ` · ${a.hostname}` : ""}
                    </p>
                  </td>
                  <td className="px-4 py-2">{a.details?.user || "-"}</td>
                  <td className="px-4 py-2">
                    {a.section_name
                      ? `${a.department_name} / ${a.section_name}`
                      : "-"}
                  </td>
                  <td className="px-4 py-2">{a.location || "-"}</td>
                  <td className="px-4 py-2">
                    <span
                      className={cn(
                        "whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold",
                        TONE[a.observed_status],
                      )}
                    >
                      {a.observed_status || "-"}
                    </span>
                  </td>
                  <td className="px-4 py-2 text-right">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setView(a)}
                    >
                      Details
                    </Button>
                  </td>
                </tr>
              ))}
              {!loading && filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center">
                    No records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="mt-4 flex items-center justify-end gap-3 text-sm">
          <Button
            size="sm"
            variant="outline"
            disabled={page === 1}
            onClick={() => setPage(page - 1)}
          >
            Previous
          </Button>
          <span>
            Page {page} of {pages}
          </span>
          <Button
            size="sm"
            variant="outline"
            disabled={page >= pages}
            onClick={() => setPage(page + 1)}
          >
            Next
          </Button>
        </div>
      </main>

      {view && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setView(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-navy">
                  {view.tag || view.hostname || "No identifier"}
                </h2>
                <p className="text-sm text-slate-500">
                  {TABS.find(([v]) => v === view.asset_type)?.[1]}
                  {view.tag && view.hostname ? ` · ${view.hostname}` : ""}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span
                  className={cn(
                    "rounded-full px-3 py-1 text-xs font-semibold",
                    TONE[view.observed_status],
                  )}
                >
                  {view.observed_status || "-"}
                </span>
                <button
                  aria-label="Close"
                  onClick={() => setView(null)}
                  className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            <dl className="mt-5 grid gap-4 border-t pt-5 sm:grid-cols-2">
              {[
                ["Department", view.department_name],
                ["Section", view.section_name],
                ["Location", view.location],
                ["User", view.details?.user],
                ...SPECS.map(([k, l]) => [l, view.details?.[k]]),
                ["Remarks", view.remarks],
              ]
                .filter(([, v]) => v)
                .map(([label, v]) => (
                  <div key={label}>
                    <dt className="text-xs text-slate-500">{label}</dt>
                    <dd className="break-words text-sm">{v}</dd>
                  </div>
                ))}
            </dl>
          </div>
        </div>
      )}
    </>
  );
}