"use client";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchAssets } from "@/lib/inventory";
import { loadDepartments } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { norm } from "@/lib/utils";
import { Input, Select } from "@/components/ui/input";
import ReviewModal from "@/components/review_modal";
import BackButton from "@/components/back_button";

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

const STATUS: Record<string, string> = {
  Active: "bg-green-100 text-green-800",
  Inactive: "bg-red-100 text-red-800",
  Defective: "bg-red-100 text-red-800",
  "New or Replaced": "bg-blue-100 text-blue-800",
  Unverified: "bg-amber-100 text-amber-800",
};

export default function Queue() {
  const d = useDispatch<any>();
  const { items, loading } = useSelector((s: any) => s.inventory);
  const [active, setActive] = useState<any>(null);
  const [tab, setTab] = useState<"pending" | "done">("pending");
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

  const pending = items.filter((a: any) => a.needs_review);
  const done = items.filter(
    (a: any) => !a.needs_review && a.review_note?.startsWith(DONE),
  );
  const list = tab === "pending" ? pending : done;
  const locations = Array.from(
    new Set(
      list
        .filter((a: any) => !type || a.asset_type === type)
        .map((a: any) => a.location)
        .filter(Boolean),
    ),
  ).sort() as string[];
  const base = list.filter(
    (a: any) =>
      (!type || a.asset_type === type) &&
      (!loc || a.location === loc) &&
      (!issue || a.review_note.includes(issue)) &&
      q
        .split(/\s+/)
        .map(norm)
        .filter(Boolean)
        .every((t: string) =>
          [a.tag, a.hostname, a.details?.ict_tag, a.details?.user].some((v) =>
            norm(v).includes(t),
          ),
        ),
  );
  const shown = status
    ? base.filter((a: any) => a.observed_status === status)
    : base;
  const count = (st: string) =>
    base.filter((a: any) => a.observed_status === st).length;
  const pages = Math.max(1, Math.ceil(shown.length / PER_PAGE));
  const current = Math.min(page, pages);
  const rows = shown.slice((current - 1) * PER_PAGE, current * PER_PAGE);

  useEffect(() => {
    if (status && !loading && !count(status)) setStatus("");
  });

  return (
    <>
      <main className="mx-auto max-w-5xl px-6 py-8">
        <BackButton />
        <h1 className="text-3xl font-bold text-navy">Review queue</h1>
        <p className="mt-1 text-slate-600">
          {loading ? "Loading…" : `Showing ${shown.length} of ${list.length}`}
        </p>

        <div className="mt-5 flex gap-6 border-b border-slate-200">
          {(
            [
              ["pending", "Needs review", pending.length],
              ["done", "Reviewed", done.length],
            ] as const
          ).map(([key, label, count]) => (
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
              {label} ({count})
            </button>
          ))}
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-4">
          <Input
            placeholder="Search tag, hostname, user…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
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
          {rows.map((a: any) => {
            return (
              <div key={a.id} className="flex flex-wrap items-center gap-3 p-4 transition-colors hover:bg-blue-50">
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-navy">
                    {a.tag ||
                      a.hostname ||
                      a.details?.ict_tag ||
                      a.details?.user ||
                      "No identifier"}
                  </p>
                  <p className="text-xs text-slate-500">
                    {a.asset_type.replace("_", " ").toUpperCase()}
                    {a.location && ` · ${a.location}`}
                    {a.details?.user && ` · ${a.details.user}`}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1">
                    {a.review_note
                      .replace(DONE, "")
                      .split("; ")
                      .map((r: string) => (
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
            );
          })}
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
          hasNext={shown.some((a: any) => a.id !== active.id)}
          asset={active}
          items={items}
          onClose={() => setActive(null)}
          onSaved={(goNext?: boolean) => {
            const i = shown.findIndex((a: any) => a.id === active.id);
            setActive(goNext ? (shown[i + 1] ?? shown[i - 1] ?? null) : null);
            d(fetchAssets({}));
          }}
        />
      )}
    </>
  );
}