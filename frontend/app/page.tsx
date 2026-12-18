"use client";
import Link from "next/link";
import BannerSlides from "@/components/banner_slides";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Check, Search } from "lucide-react";
import { actions, loadDepartments, saveAsset, RootState } from "@/lib/store";
import { TYPES, FIELDS, CHECKS, PC_LOCATIONS, AssetType } from "@/lib/config";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const STEPS = [
  "Locate asset",
  "Enter details",
  "Observed status",
  "Validate & save",
];
const Field = ({ label, children }: any) => (
  <label className="grid gap-1.5 text-sm font-medium text-navy">
    {label}
    {children}
  </label>
);

// These differ for every unit, so suggesting old values would cause mistakes
const UNIQUE = ["tag", "ict_tag", "po_id", "hostname"];
const STATUSES = ["Active", "Inactive", "Defective", "New or Replaced", "Unverified"];

// Most used values first
const common = (values: any[]) => {
  const n = new Map<string, number>();
  values.forEach((v) => {
    const t = String(v ?? "").trim();
    if (t && t !== "None" && !t.includes("Original status"))
      n.set(t, (n.get(t) ?? 0) + 1);
  });
  return Array.from(n.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([t]) => t);
};

const Stat = ({ label, value, href, hint }: { label: string; value: number; href?: string; hint?: string }) => {
  const body = (
    <>
      <p className="text-3xl font-bold leading-none">{value}</p>
      <p className="mt-1 text-sm text-white/80">{label}</p>
      {hint && <p className="mt-1 text-xs text-white/60">{hint}</p>}
    </>
  );
  const cls = "block rounded-2xl border border-white/20 bg-white/10 p-4 backdrop-blur-sm";
  return href ? (
    <Link href={href} className={`${cls} transition hover:-translate-y-0.5 hover:bg-white/20 hover:shadow-lg`}>
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  );
};

const Chips = ({ items, onPick }: { items: string[]; onPick: (v: string) => void }) => (
  <div className="flex flex-wrap gap-2">
    {items.map((v) => (
      <button
        key={v}
        type="button"
        onClick={() => onPick(v)}
        className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600 transition hover:border-ilp hover:bg-blue-50"
      >
        {v}
      </button>
    ))}
  </div>
);

export default function Page() {
  const d = useDispatch<any>();
  const s = useSelector((x: RootState) => x.wizard);
  useEffect(() => {
    d(loadDepartments());
  }, [d]);
  const router = useRouter();
  const [term, setTerm] = useState("");
  const [records, setRecords] = useState<any[]>([]);
  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API}/assets/`)
      .then((r) => r.json())
      .then((j) => setRecords(Array.isArray(j) ? j : []))
      .catch(() => {}); // no suggestions, typing still works
  }, [s.saved]);
  const sections =
    s.departments.find((x) => String(x.id) === s.departmentId)?.sections ?? [];
  const fields = s.type ? FIELDS[s.type as AssetType] : [];
  const sameType = records.filter((a) => a.asset_type === s.type);
  const suggest = (k: string) =>
    UNIQUE.includes(k)
      ? []
      : common(sameType.map((a) => (k === "location" ? a.location : a.details?.[k])));
  const remarkIdeas = common(sameType.map((a) => a.remarks)).slice(0, 6);
  const needReview = records.filter((a) => a.needs_review).length;
  const reviewed = records.filter(
    (a) => !a.needs_review && String(a.review_note || "").startsWith("Reviewed: "),
  ).length;
  const canStep0 =
    s.sectionId && s.type && (s.type !== "pc" || s.details.location);

  return (
    <>

      <section className="relative isolate overflow-hidden bg-gradient-to-r from-navy-deep via-navy to-[#14409a] px-6 pb-28 pt-14 text-white">
        <BannerSlides />
        <div className="relative z-10 mx-auto max-w-5xl">
          <h1 className="break-words text-4xl font-bold leading-tight md:text-6xl">
            IT Asset
            <br />
            Inventory Review
          </h1>
          <p className="mt-4 max-w-xl text-lg text-white/85">
            Identify, inspect and record every TV, IP phone, printer, scanner
            and PC, assigned to the right department and section.
          </p>
          <form
            role="search"
            className="relative mt-8 max-w-xl"
            onSubmit={(e) => {
              e.preventDefault();
              router.push(term.trim() ? `/inventory?q=${encodeURIComponent(term.trim())}` : "/inventory");
            }}
          >
            <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-white/70" />
            <input
              value={term}
              onChange={(e) => setTerm(e.target.value)}
              placeholder="Search the inventory by tag, hostname or user…"
              aria-label="Search the inventory"
              className="h-12 w-full rounded-full border border-white/30 bg-white/10 pl-11 pr-28 text-sm text-white placeholder:text-white/60 transition focus:border-white focus:bg-white/20 focus:outline-none"
            />
            <button
              type="submit"
              className="absolute right-1.5 top-1/2 h-9 -translate-y-1/2 rounded-full bg-white px-4 text-sm font-semibold text-navy transition hover:bg-blue-50"
            >
              Search
            </button>
          </form>
        </div>
      </section>

      <main className="relative z-10 mx-auto -mt-14 max-w-5xl px-6 pb-16">
        <div className="rounded-2xl bg-white p-6 shadow-xl md:p-8">
          <ol className="mb-8 flex items-center gap-2 border-b border-slate-200 pb-5">
            {STEPS.map((t, i) => (
              <li
                key={t}
                aria-current={i === s.step ? "step" : undefined}
                className="flex flex-1 items-center gap-2 last:flex-none"
              >
                <span
                  className={cn(
                    "grid h-8 w-8 shrink-0 place-items-center rounded-full border text-sm font-semibold",
                    i === s.step
                      ? "border-ilp bg-ilp text-white"
                      : i < s.step
                        ? "border-ilp bg-blue-50 text-ilp"
                        : "border-slate-300 text-slate-400",
                  )}
                >
                  {i < s.step ? <Check size={16} /> : i + 1}
                </span>
                <span
                  className={cn(
                    "text-sm font-medium",
                    i === s.step ? "hidden text-navy sm:inline" : "hidden text-slate-500 md:inline",
                  )}
                >
                  {t}
                </span>
                {i < STEPS.length - 1 && (
                  <span className={cn("h-0.5 flex-1", i < s.step ? "bg-ilp" : "bg-slate-200")} />
                )}
              </li>
            ))}
          </ol>
          {s.step === 0 && (
            <div className="grid gap-6">
              <div className="grid gap-4 md:grid-cols-2">
                <Field label="Department">
                  <Select
                    value={s.departmentId}
                    onChange={(e) =>
                      d(
                        actions.set({
                          departmentId: e.target.value,
                          sectionId: "",
                        }),
                      )
                    }
                  >
                    <option value="" disabled hidden>
                        Choose a department
                      </option>
                    {s.departments.map((x) => (
                      <option key={x.id} value={x.id}>
                        {x.name}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field label="Section">
                  <Select
                    value={s.sectionId}
                    onChange={(e) => {
                      // picking a section first fills in its department
                      const dep = s.departments.find((x: any) =>
                        x.sections?.some((y: any) => String(y.id) === e.target.value),
                      );
                      d(
                        actions.set({
                          sectionId: e.target.value,
                          departmentId: dep ? String(dep.id) : s.departmentId,
                        }),
                      );
                    }}
                  >
                    <option value="" disabled hidden>
                      Choose a section
                    </option>
                    {s.departmentId
                      ? sections.map((x: any) => (
                          <option key={x.id} value={x.id}>
                            {x.name}
                          </option>
                        ))
                      : s.departments.map((dep: any) => (
                          <optgroup key={dep.id} label={dep.name}>
                            {(dep.sections ?? []).map((x: any) => (
                              <option key={x.id} value={x.id}>
                                {x.name}
                              </option>
                            ))}
                          </optgroup>
                        ))}
                  </Select>
                </Field>
              </div>
              <Field label="Asset type">
                <Select
                  value={s.type}
                  onChange={(e) =>
                    d(actions.set({ type: e.target.value as AssetType, details: {} }))
                  }
                >
                  <option value="" disabled hidden>
                    Choose an asset type
                  </option>
                  {TYPES.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.label}
                    </option>
                  ))}
                </Select>
                {s.type && (
                  <span className="text-xs font-normal text-slate-500">
                    {TYPES.find((t) => t.id === s.type)?.hint}
                  </span>
                )}
              </Field>
              {s.type === "pc" && (
                <Field label="PC location">
                  <Select
                    value={s.details.location || ""}
                    onChange={(e) =>
                      d(actions.setDetail(["location", e.target.value]))
                    }
                  >
                    <option value="" disabled hidden>
                        Choose a PC location
                      </option>
                    {PC_LOCATIONS.map((l) => (
                      <option key={l}>{l}</option>
                    ))}
                  </Select>
                </Field>
              )}
              <Button
                disabled={!canStep0}
                onClick={() => d(actions.next())}
                className="justify-self-end"
              >
                Continue to details
              </Button>
            </div>
          )}

          {s.step === 1 && (
            <div className="grid gap-6">
              <div className="grid gap-4 md:grid-cols-2">
                {fields
                  .filter(([k]) => !(s.type === "pc" && k === "location"))
                  .map(([k, l]) => (
                    <Field key={k} label={l}>
                      <Input
                        list={`list-${k}`}
                        placeholder={suggest(k)[0] ? `e.g. ${suggest(k)[0]}` : ""}
                        value={s.details[k] || ""}
                        onChange={(e) =>
                          d(actions.setDetail([k, e.target.value]))
                        }
                      />
                      <datalist id={`list-${k}`}>
                        {suggest(k).map((v) => (
                          <option key={v} value={v} />
                        ))}
                      </datalist>
                    </Field>
                  ))}
              </div>
              <p className="rounded-lg bg-blue-50 p-3 text-sm text-navy">
                {CHECKS[s.type as AssetType]}
              </p>
              <div className="flex justify-between gap-3">
                <Button variant="outline" onClick={() => d(actions.back())}>
                  Back
                </Button>
                <Button onClick={() => d(actions.next())}>
                  Continue to status
                </Button>
              </div>
            </div>
          )}

          {s.step === 2 && (
            <div className="grid gap-6">
              <Field label="Observed asset status">
                <Input
                  placeholder="e.g. Working, powers on, registered"
                  value={s.observed}
                  onChange={(e) => d(actions.set({ observed: e.target.value }))}
                />
              </Field>
              <div className="-mt-4">
                <Chips items={STATUSES} onPick={(v) => d(actions.set({ observed: v }))} />
              </div>
              <div>
                <p className="mb-2 text-sm font-medium text-navy">
                  Issue, inactive status or unverified operation?
                </p>
                <div className="flex gap-2">
                  {[
                    ["No", false],
                    ["Yes", true],
                  ].map(([l, v]: any) => (
                    <button
                      key={l}
                      onClick={() => d(actions.set({ hasIssue: v }))}
                      className={cn(
                        "rounded-full border px-6 py-2 text-sm font-semibold transition",
                        s.hasIssue === v
                          ? "border-ilp bg-ilp text-white"
                          : "border-navy/30 text-navy hover:border-ilp hover:bg-blue-50",
                      )}
                    >
                      {l}
                    </button>
                  ))}
                </div>
              </div>
              <Field
                label={
                  s.hasIssue
                    ? "Issue remarks and recommended action (troubleshoot, repair, upgrade, replace, verify)"
                    : "Remarks / recommendation (defaults to None)"
                }
              >
                <textarea
                  rows={3}
                  value={s.remarks}
                  onChange={(e) => d(actions.set({ remarks: e.target.value }))}
                  className="rounded-lg border border-slate-300 p-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ilp"
                />
              </Field>
              <div className="-mt-4">
                <Chips
                  items={remarkIdeas}
                  onPick={(v) =>
                    d(actions.set({ remarks: s.remarks ? `${s.remarks}; ${v}` : v }))
                  }
                />
              </div>
              <div className="flex justify-between gap-3">
                <Button variant="outline" onClick={() => d(actions.back())}>
                  Back
                </Button>
                <Button
                  disabled={!s.observed}
                  onClick={() => d(actions.next())}
                >
                  Review record
                </Button>
              </div>
            </div>
          )}

          {s.step === 3 && (
            <div className="grid gap-5">
              <dl className="grid gap-x-6 gap-y-2 text-sm md:grid-cols-2">
                {Object.entries(s.details).map(([k, v]) => (
                  <div key={k} className="flex justify-between border-b py-1.5">
                    <dt className="text-slate-500">{k.replace(/_/g, " ")}</dt>
                    <dd className="font-medium">{v}</dd>
                  </div>
                ))}
                <div className="flex justify-between border-b py-1.5">
                  <dt className="text-slate-500">status</dt>
                  <dd className="font-medium">{s.observed}</dd>
                </div>
                <div className="flex justify-between border-b py-1.5">
                  <dt className="text-slate-500">remarks</dt>
                  <dd className="font-medium">{s.remarks || "None"}</dd>
                </div>
              </dl>
              {s.errors.length > 0 && (
                <div
                  role="alert"
                  className="rounded-lg border border-red-300 bg-red-50 p-4 text-sm text-red-800"
                >
                  <p className="font-semibold">Fix these before saving</p>
                  <ul className="ml-5 list-disc">
                    {s.errors.map((e) => (
                      <li key={e}>{e}</li>
                    ))}
                  </ul>
                </div>
              )}
              <div className="flex justify-between gap-3">
                <Button variant="outline" onClick={() => d(actions.back())}>
                  {s.errors.length ? "Correct information" : "Back"}
                </Button>
                <Button disabled={s.loading} onClick={() => d(saveAsset())}>
                  {s.loading ? "Saving…" : "Save asset record"}
                </Button>
              </div>
            </div>
          )}

          {s.step === 4 && (
            <div className="grid gap-5">
              <p className="text-xl font-semibold text-navy">
                {s.result?.action === "updated"
                  ? "Existing asset record updated"
                  : "New asset record created"}
              </p>
              <p className="text-slate-600">
                Tag {s.result?.asset?.tag} is saved under{" "}
                {s.result?.asset?.department_name} /{" "}
                {s.result?.asset?.section_name}.
              </p>
              <div className="flex flex-wrap gap-3">
                <Button onClick={() => d(actions.nextAsset())}>
                  Review next asset
                </Button>
                <Button variant="outline" asChild>
                  <a href="/inventory">View inventory</a>
                </Button>
                <Button
                  variant="outline"
                  onClick={() => d(actions.set({ step: 5 }))}
                >
                  Finish review
                </Button>
              </div>
            </div>
          )}

          {s.step === 5 && (
            <div className="grid gap-3">
              <p className="text-xl font-semibold text-navy">
                Inventory review completed
              </p>
              <p className="text-slate-600">
                {s.saved} asset records were saved. Unresolved issues and
                recommendations stay on each record.
              </p>
              <div className="flex flex-wrap gap-3">
                <Button onClick={() => d(actions.nextAsset())}>
                  Start a new review
                </Button>
                <Button variant="outline" asChild>
                  <a href="/inventory">View inventory</a>
                </Button>
              </div>
            </div>
          )}
        </div>
      </main>
    </>
  );
}