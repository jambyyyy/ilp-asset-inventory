"use client";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import Header from "@/components/header";
import { fetchAssets } from "@/lib/inventory";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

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
const HIDE = [
  "_key",
  "department",
  "section",
  "remarks",
  "recommendation",
  "status",
];

export default function Inventory() {
  const d = useDispatch<any>();
  const { items, loading } = useSelector((s: any) => s.inventory);
  const [type, setType] = useState("");
  const [q, setQ] = useState("");
  useEffect(() => {
    const t = setTimeout(() => d(fetchAssets({ type, q })), 250);
    return () => clearTimeout(t);
  }, [type, q, d]);
  return (
    <>
      <Header />
      <main className="mx-auto max-w-7xl px-6 py-8">
        <h1 className="text-3xl font-bold text-navy">Inventory</h1>
        <p className="mt-1 text-slate-600">
          {loading ? "Loading…" : `${items.length} saved records`}
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-2">
          {TABS.map(([v, l]) => (
            <button
              key={v}
              onClick={() => setType(v)}
              className={cn(
                "rounded-full border px-4 py-2 text-sm font-semibold",
                type === v
                  ? "border-ilp bg-ilp text-white"
                  : "border-navy/30 text-navy hover:bg-slate-100",
              )}
            >
              {l}
            </button>
          ))}
          <Input
            className="ml-auto max-w-xs"
            placeholder="Search tag, hostname, user, department…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
        <div className="mt-5 overflow-x-auto rounded-2xl bg-white shadow">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead className="bg-navy text-white">
              <tr>
                {[
                  "Type",
                  "Tag / Hostname",
                  "User",
                  "Department / Section",
                  "Location",
                  "Status",
                  "Remarks",
                  "Specs",
                ].map((h) => (
                  <th key={h} className="px-4 py-3 font-semibold">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {items.map((a: any) => (
                <tr key={a.id} className="border-t align-top">
                  <td className="px-4 py-3">
                    {a.asset_type.replace("_", " ")}
                  </td>
                  <td className="px-4 py-3 font-medium">
                    {a.tag || "-"}
                    <div className="text-xs text-slate-500">{a.hostname}</div>
                  </td>
                  <td className="px-4 py-3">{a.details?.user || "-"}</td>
                  <td className="px-4 py-3">
                    {a.section_name ? (
                      `${a.department_name} / ${a.section_name}`
                    ) : (
                      <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs text-amber-800">
                        Needs review
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3">{a.location}</td>
                  <td className="px-4 py-3">
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-0.5 text-xs font-semibold",
                        TONE[a.observed_status],
                      )}
                    >
                      {a.observed_status}
                    </span>
                  </td>
                  <td className="max-w-xs px-4 py-3">{a.remarks}</td>
                  <td className="px-4 py-3">
                    <details>
                      <summary className="cursor-pointer text-ilp">
                        View
                      </summary>
                      <dl className="mt-2 grid gap-1 text-xs">
                        {Object.entries(a.details || {})
                          .filter(([k, v]) => !HIDE.includes(k) && v)
                          .map(([k, v]: any) => (
                            <div key={k}>
                              <dt className="inline text-slate-500">
                                {k.replace(/_/g, " ")}:{" "}
                              </dt>
                              <dd className="inline">{v}</dd>
                            </div>
                          ))}
                      </dl>
                    </details>
                  </td>
                </tr>
              ))}
              {!loading && items.length === 0 && (
                <tr>
                  <td
                    colSpan={8}
                    className="px-4 py-10 text-center text-slate-500"
                  >
                    No records yet. Run the Excel import or save a review.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </main>
    </>
  );
}
