"use client";
import PageLayoutWithSidebar from "@/components/page-layout-with-sidebar";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchAssets } from "@/lib/inventory/assets";
import { Button } from "@/components/inventory/ui/button";
import { cn } from "@/lib/utils";
import AssetModal from "@/components/inventory/asset_modal";
import DownloadMenu from "@/components/inventory/download_menu";
import PageHeader from "@/components/inventory/page_header";
import { loadDepartments } from "@/lib/inventory/wizard";
const PER_PAGE = 20;
const TABS = [
  ["", "All"],
  ["pc", "PC"],
  ["tv", "TV"],
  ["ip_phone", "IP Phone"],
  ["printer_scanner", "Printer / Scanner"],
];
const TONE = {
  Active: "bg-green-100 text-green-800",
  Inactive: "bg-red-100 text-red-800",
  Defective: "bg-red-100 text-red-800",
  "New or Replaced": "bg-blue-100 text-blue-800",
  Unverified: "bg-amber-100 text-amber-800",
};
function InventoryContent() {
  const d = useDispatch();
  const { items, loading } = useSelector((s) => s.inventory);
  const [type, setType] = useState("");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [view, setView] = useState(null);
  const [status, setStatus] = useState("");
  useEffect(() => {
    // arrives from the search box on the dashboard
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
    d(loadDepartments()); // for the department/section pickers when editing
  }, [d]);
  const count = (st) => items.filter((a) => a.observed_status === st).length;
  const filtered = status
    ? items.filter((a) => a.observed_status === status)
    : items;
  const pages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const rows = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  return (
    <>
      <PageHeader
        title="Inventory"
        subtitle={
          loading
            ? "Loading…"
            : status
              ? `${filtered.length} ${status} of ${items.length} records`
              : `${items.length} saved records`
        }
        q={q}
        setQ={setQ}
        placeholder="Search tag, hostname, user…"
      />

      <main className="mx-auto max-w-6xl px-6 py-6">
        <div className="flex flex-wrap items-center gap-2">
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
          <div className="ml-auto">
            <DownloadMenu />
          </div>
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
                {["Asset", "Department", "Location", "Status", ""].map((h) => (
                  <th key={h} className="px-4 py-3 font-semibold">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((a) => (
                <tr
                  key={a.id}
                  onClick={() => setView(a)}
                  className="cursor-pointer border-t transition-colors hover:bg-blue-50"
                >
                  <td className="max-w-72 px-4 py-2">
                    <p className="truncate text-base font-bold text-navy">
                      {TABS.find(([v]) => v === a.asset_type)?.[1]}
                    </p>
                    <p className="truncate text-xs text-slate-600">
                      {a.details?.user || "No user"}
                    </p>
                  </td>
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
                  <td colSpan={5} className="px-4 py-10 text-center">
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
        <AssetModal
          key={view.id}
          asset={view}
          onClose={() => setView(null)}
          onUpdated={(a) => setView(a)}
        />
      )}
    </>
  );
}

export default function Inventory() {
  return (
    <PageLayoutWithSidebar>
      <InventoryContent />
    </PageLayoutWithSidebar>
  );
}
