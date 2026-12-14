"use client";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import Header from "@/components/header";
import { fetchAssets, resolveAsset } from "@/lib/inventory";
import { loadDepartments } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/input";

export default function Queue() {
  const d = useDispatch<any>();
  const { items, loading } = useSelector((s: any) => s.inventory);
  const deps = useSelector((s: any) => s.wizard.departments);
  const [pick, setPick] = useState<
    Record<number, { dep?: string; sec?: string }>
  >({});
  useEffect(() => {
    d(loadDepartments());
    d(fetchAssets({ needsReview: true }));
  }, [d]);
  const set = (id: number, v: any) =>
    setPick((p) => ({ ...p, [id]: { ...p[id], ...v } }));

  return (
    <>
      <Header />
      <main className="mx-auto max-w-5xl px-6 py-8">
        <h1 className="text-3xl font-bold text-navy">Review queue</h1>
        <p className="mt-1 text-slate-600">
          {loading
            ? "Loading…"
            : `${items.length} records need review. Assign a section where it is missing, then mark each as reviewed.`}
        </p>
        <div className="mt-6 grid gap-4">
          {items.map((a: any) => {
            const p = pick[a.id] || {};
            const sections =
              deps.find((x: any) => String(x.id) === p.dep)?.sections ?? [];
            return (
              <div key={a.id} className="rounded-2xl bg-white p-5 shadow">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-navy px-3 py-0.5 text-xs font-semibold text-white">
                    {a.asset_type.replace("_", " ")}
                    {a.location ? ` · ${a.location}` : ""}
                  </span>
                  <p className="font-semibold text-navy">
                    {a.tag ||
                      a.hostname ||
                      a.details?.ict_tag ||
                      a.details?.user ||
                      "No identifier"}
                  </p>
                  <p className="text-sm text-slate-500">
                    {a.hostname} {a.details?.user && `· user ${a.details.user}`}
                  </p>
                </div>
                <p className="mt-2 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
                  {a.review_note}
                </p>
                <div className="mt-3 flex flex-wrap items-end gap-3">
                  {!a.section && (
                    <>
                      <Select
                        className="max-w-56"
                        value={p.dep || ""}
                        onChange={(e) =>
                          set(a.id, { dep: e.target.value, sec: "" })
                        }
                      >
                        <option value="">Department</option>
                        {deps.map((x: any) => (
                          <option key={x.id} value={x.id}>
                            {x.name}
                          </option>
                        ))}
                      </Select>
                      <Select
                        className="max-w-56"
                        disabled={!p.dep}
                        value={p.sec || ""}
                        onChange={(e) => set(a.id, { sec: e.target.value })}
                      >
                        <option value="">Section</option>
                        {sections.map((x: any) => (
                          <option key={x.id} value={x.id}>
                            {x.name}
                          </option>
                        ))}
                      </Select>
                    </>
                  )}
                  <Button
                    disabled={!a.section && !p.sec}
                    onClick={() =>
                      d(
                        resolveAsset({
                          id: a.id,
                          section: p.sec ? Number(p.sec) : undefined,
                        }),
                      )
                    }
                  >
                    Mark reviewed
                  </Button>
                </div>
              </div>
            );
          })}
          {!loading && items.length === 0 && (
            <p className="rounded-2xl bg-white p-10 text-center text-slate-500 shadow">
              The queue is empty. Every record has been reviewed.
            </p>
          )}
        </div>
      </main>
    </>
  );
}
