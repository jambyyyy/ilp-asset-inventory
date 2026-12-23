"use client";
import PageLayoutWithSidebar from "@/components/page-layout-with-sidebar";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchAssets } from "@/lib/inventory/assets";
import { loadDepartments } from "@/lib/inventory/wizard";
import { Button } from "@/components/inventory/ui/button";
import { norm } from "@/lib/utils";
import { Select } from "@/components/inventory/ui/input";
import ReviewModal from "@/components/inventory/review_modal";
import PageHeader from "@/components/inventory/page_header";
const DONE = "Reviewed: ";
const PER_PAGE = 10;
const ISSUES = [
  "Missing department/section",
  "Status unverified",
  "No tag or hostname",
  "Duplicate identifier",
];
const TYPES = [
  ["pc", "PC"],
  ["tv", "TV"],
  ["ip_phone", "IP Phone"],
  ["printer_scanner", "Printer / Scanner"],
];
const STATUS = {
  Active: "bg-green-100 text-green-800",
  Inactive: "bg-red-100 text-red-800",
  Defective: "bg-red-100 text-red-800",
  "New or Replaced": "bg-blue-100 text-blue-800",
  Unverified: "bg-amber-100 text-amber-800",
};
function QueueContent() {
  const d = useDispatch();
  const { items, loading } = useSelector((s) => s.inventory);
  const [active, setActive] = useState(null);
  const [tab, setTab] = useState("pending");
  const [type, setType] = useState("");
  const [loc, setLoc] = useState("");
  const [issue, setIssue] = useState("");
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  useEffect(() => {
    d(loadDepartments());
    d(fetchAssets({}));
  }, [d]);
  useEffect(() => {
    setPage(1);
  }, [tab, type, loc, issue, q, status]);
  const pending = items.filter((a) => a.needs_review);
  const done = items.filter(
    (a) => !a.needs_review && a.review_note?.startsWith(DONE),
  );
  const list = tab === "pending" ? pending : done;
  const locations = Array.from(
    new Set(
      list
        .filter((a) => !type || a.asset_type === type)
        .map((a) => a.location)
        .filter(Boolean),
    ),
  ).sort();
  const base = list.filter(
    (a) =>
      (!type || a.asset_type === type) &&
      (!loc || a.location === loc) &&
      (!issue || a.review_note.includes(issue)) &&
      q
        .split(/\s+/)
        .map(norm)
        .filter(Boolean)
        .every((t) =>
          [a.tag, a.hostname, a.details?.ict_tag, a.details?.user].some((v) =>
            norm(v).includes(t),
          ),
        ),
  );
  const shown = status
    ? base.filter((a) => a.observed_status === status)
    : base;
  const count = (st) => base.filter((a) => a.observed_status === st).length;
  const pages = Math.max(1, Math.ceil(shown.length / PER_PAGE));
  const current = Math.min(page, pages);
  const rows = shown.slice((current - 1) * PER_PAGE, current * PER_PAGE);
  useEffect(() => {
    if (status && !loading && !count(status)) setStatus("");
  });
  return (
    <>
      <PageHeader
        title="Review queue"
        subtitle={
          loading
            ? "Loading…"
            : "Check and complete the records that need review"
        }
        q={q}
        setQ={setQ}
        placeholder="Search tag, hostname, user…"
      />

      <main className="mx-auto max-w-5xl px-6 py-6">
        <div className="flex gap-6 border-b border-slate-200">
          {[
            ["pending", "Needs review", pending.length],
            ["done", "Reviewed", done.length],
          ].map(([key, label, total]) => (
            <button
              key={key}
              onClick={() => {
                setTab(key);
                setLoc("");
              }}
              className={`border-b-2 pb-2 text-sm font-semibold transition hover:text-ilp ${
                tab === key
                  ? "border-ilp text-ilp"
                  : "border-transparent text-slate-500"
              }`}
            >
              {label} ({total})
            </button>
          ))}
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <Select
            value={type}
            onChange={(e) => {
              setType(e.target.value);
              setLoc("");
            }}
          >
            <option value="">All types</option>
            {TYPES.map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </Select>
          <Select value={loc} onChange={(e) => setLoc(e.target.value)}>
            <option value="">All locations</option>
            {locations.map((l) => (
              <option key={l}>{l}</option>
            ))}
          </Select>
          <Select value={issue} onChange={(e) => setIssue(e.target.value)}>
            <option value="">All issues</option>
            {ISSUES.map((i) => (
              <option key={i}>{i}</option>
            ))}
          </Select>
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {["", ...Object.keys(STATUS)]
            .filter((st) => !st || count(st) > 0)
            .map((st) => (
              <button
                key={st}
                onClick={() => setStatus(st)}
                className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                  status === st
                    ? "border-ilp bg-ilp text-white"
                    : "border-slate-200 bg-white text-slate-600 hover:border-ilp hover:bg-blue-50"
                }`}
              >
                {st ? `${st} (${count(st)})` : `All status (${base.length})`}
              </button>
            ))}
        </div>

        <div className="mt-4 divide-y divide-slate-100 rounded-2xl bg-white shadow">
          {rows.map((a) => (
            <div
              key={a.id}
              className="flex flex-wrap items-center gap-3 p-4 transition-colors hover:bg-blue-50"
            >
              <div className="min-w-0 flex-1">
                <p className="text-base font-bold text-navy">
                  {TYPES.find(([v]) => v === a.asset_type)?.[1]}
                </p>
                <p className="text-xs text-slate-600">
                  {a.details?.user || "No user"}
                </p>
                <div className="mt-2 flex flex-wrap gap-1">
                  {a.review_note
                    .replace(DONE, "")
                    .split("; ")
                    .filter((r) => r && !r.startsWith("Missing department"))
                    .map((r) => (
                      <span
                        key={r}
                        className="rounded-full bg-amber-50 px-2 py-0.5 text-xs text-amber-900"
                      >
                        {r}
                      </span>
                    ))}
                </div>
              </div>
              <Button size="sm" onClick={() => setActive(a)}>
                {tab === "pending" ? "Review" : "Edit"}
              </Button>
            </div>
          ))}
          {!loading && shown.length === 0 && (
            <p className="p-10 text-center text-slate-500">No records match.</p>
          )}
        </div>

        <div className="mt-4 flex items-center justify-center gap-3 text-sm">
          <Button
            size="sm"
            variant="outline"
            disabled={current === 1}
            onClick={() => setPage(current - 1)}
          >
            Previous
          </Button>
          <span className="text-slate-600">
            Page {current} of {pages}
          </span>
          <Button
            size="sm"
            variant="outline"
            disabled={current === pages}
            onClick={() => setPage(current + 1)}
          >
            Next
          </Button>
        </div>
      </main>

      {active && (
        <ReviewModal
          key={active.id}
          hasNext={shown.some((a) => a.id !== active.id)}
          asset={active}
          items={items}
          onClose={() => setActive(null)}
          onSaved={(goNext) => {
            const i = shown.findIndex((a) => a.id === active.id);
            setActive(goNext ? (shown[i + 1] ?? shown[i - 1] ?? null) : null);
            d(fetchAssets({}));
          }}
        />
      )}
    </>
  );
}

export default function Queue() {
  return (
    <PageLayoutWithSidebar>
      <QueueContent />
    </PageLayoutWithSidebar>
  );
}
