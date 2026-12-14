"use client";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Check } from "lucide-react";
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

export default function Page() {
  const d = useDispatch<any>();
  const s = useSelector((x: RootState) => x.wizard);
  useEffect(() => {
    d(loadDepartments());
  }, [d]);
  const sections =
    s.departments.find((x) => String(x.id) === s.departmentId)?.sections ?? [];
  const fields = s.type ? FIELDS[s.type as AssetType] : [];
  const canStep0 =
    s.sectionId && s.type && (s.type !== "pc" || s.details.location);

  return (
    <>
      <header className="sticky top-0 z-10 flex items-center gap-4 bg-navy-bar px-6 py-3 text-white">
        <img
          src="/logo.png"
          alt="Iligan Light & Power logo"
          className="h-12 w-12 rounded-full"
        />
        <div>
          <p className="text-lg font-bold leading-tight">
            ILIGAN LIGHT &amp; POWER, INC.
          </p>
          <p className="text-sm font-medium">We Power the future NOW</p>
        </div>
        <span className="ml-auto rounded-full border border-white/40 px-4 py-1.5 text-sm">
          {s.saved} reviewed this session
        </span>
      </header>

      <section className="bg-gradient-to-r from-navy-deep via-navy to-[#14409a] px-6 pb-24 pt-14 text-white">
        <div className="mx-auto max-w-5xl">
          <h1 className="text-4xl font-bold leading-tight md:text-6xl">
            IT Asset
            <br />
            Inventory Review
          </h1>
          <p className="mt-4 max-w-xl text-lg text-white/85">
            Identify, inspect and record every TV, IP phone, printer, scanner
            and PC, assigned to the right department and section.
          </p>
          <ol className="mt-8 flex flex-wrap gap-2">
            {STEPS.map((t, i) => (
              <li
                key={t}
                className={cn(
                  "flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium",
                  i === s.step
                    ? "border-white bg-white text-navy"
                    : i < s.step
                      ? "border-white/40 bg-white/15"
                      : "border-white/30 text-white/70",
                )}
              >
                {i < s.step && <Check size={14} />}
                {t}
              </li>
            ))}
          </ol>
        </div>
      </section>

      <main className="mx-auto -mt-14 max-w-5xl px-6 pb-16">
        <div className="rounded-2xl bg-white p-6 shadow-xl md:p-8">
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
                    <option value="">Choose a department</option>
                    {s.departments.map((x) => (
                      <option key={x.id} value={x.id}>
                        {x.name}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field label="Section">
                  <Select
                    disabled={!s.departmentId}
                    value={s.sectionId}
                    onChange={(e) =>
                      d(actions.set({ sectionId: e.target.value }))
                    }
                  >
                    <option value="">
                      {sections.length || !s.departmentId
                        ? "Choose a section"
                        : "No sections: flag for review"}
                    </option>
                    {sections.map((x: any) => (
                      <option key={x.id} value={x.id}>
                        {x.name}
                      </option>
                    ))}
                  </Select>
                </Field>
              </div>
              <div>
                <p className="mb-2 text-sm font-medium text-navy">Asset type</p>
                <div className="flex flex-wrap gap-2">
                  {TYPES.map((t) => (
                    <button
                      key={t.id}
                      onClick={() =>
                        d(actions.set({ type: t.id, details: {} }))
                      }
                      title={t.hint}
                      className={cn(
                        "rounded-full border px-5 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ilp",
                        s.type === t.id
                          ? "border-ilp bg-ilp text-white"
                          : "border-navy/30 text-navy hover:bg-slate-100",
                      )}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>
              {s.type === "pc" && (
                <Field label="PC location">
                  <Select
                    value={s.details.location || ""}
                    onChange={(e) =>
                      d(actions.setDetail(["location", e.target.value]))
                    }
                  >
                    <option value="">Choose a PC location</option>
                    {PC_LOCATIONS.map((l) => (
                      <option key={l}>{l}</option>
                    ))}
                  </Select>
                </Field>
              )}
              <Button
                disabled={!canStep0}
                onClick={() => d(actions.next())}
                className="justify-self-start"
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
                        value={s.details[k] || ""}
                        onChange={(e) =>
                          d(actions.setDetail([k, e.target.value]))
                        }
                      />
                    </Field>
                  ))}
              </div>
              <p className="rounded-lg bg-blue-50 p-3 text-sm text-navy">
                {CHECKS[s.type as AssetType]}
              </p>
              <div className="flex gap-3">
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
                        "rounded-full border px-6 py-2 text-sm font-semibold",
                        s.hasIssue === v
                          ? "border-ilp bg-ilp text-white"
                          : "border-navy/30 text-navy",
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
              <div className="flex gap-3">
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
              <div className="flex gap-3">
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
                {s.result?.asset?.section_name}.
              </p>
              <div className="flex gap-3">
                <Button onClick={() => d(actions.nextAsset())}>
                  Review next asset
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
              <Button
                className="justify-self-start"
                onClick={() => d(actions.nextAsset())}
              >
                Start a new review
              </Button>
            </div>
          )}
        </div>
      </main>
    </>
  );
}
