"use client";
import { useState } from "react";
import { useSelector } from "react-redux";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";

const API = process.env.NEXT_PUBLIC_API;
const DONE = "Reviewed: ";
const STATUSES = [
  "Active",
  "Inactive",
  "Defective",
  "New or Replaced",
  "Unverified",
];
const USER: [string, string] = ["user", "User"];
const COMMON: [string, string][] = [
  ["tag", "Tag"],
  ["purchased_year", "Purchased year"],
  ["po_id", "PO ID"],
];
// The columns of each Excel sheet
const FIELDS: Record<string, [string, string][]> = {
  pc: [
    USER,
    ["tag", "PC tag"],
    ["ict_tag", "ICT tag"],
    ["purchased_year", "Purchased year"],
    ["po_id", "PO ID"],
    ["hostname", "Hostname"],
    ["os", "Operating system"],
    ["motherboard", "Motherboard"],
    ["cpu", "Processor"],
    ["ram", "RAM size and speed"],
    ["ram_type", "RAM type"],
    ["display_card", "Display card"],
    ["hard_disk", "Hard disk"],
    ["monitor", "Monitor"],
  ],
  tv: [...COMMON, ["brand_model", "Brand / model"], ["size", "Size"]],
  ip_phone: [USER, ...COMMON, ["brand_model", "Brand / model"]],
  printer_scanner: [
    USER,
    ...COMMON,
    ["hostname", "Hostname (host PC)"],
    ["network_type", "Network type"],
    ["brand_model", "Brand / model"],
  ],
};
// Required by the inventory rules (see backend logic.py)
const NEEDED: Record<string, string[]> = {
  pc: [
    "tag",
    "ict_tag",
    "purchased_year",
    "po_id",
    "hostname",
    "os",
    "motherboard",
    "cpu",
    "ram",
    "display_card",
    "hard_disk",
    "monitor",
  ],
  tv: ["tag", "purchased_year", "po_id", "brand_model", "size"],
  ip_phone: ["tag", "purchased_year", "po_id", "brand_model"],
  printer_scanner: [
    "tag",
    "purchased_year",
    "po_id",
    "brand_model",
    "hostname",
    "network_type",
  ],
};
const LONG = [
  "os",
  "motherboard",
  "cpu",
  "ram",
  "display_card",
  "hard_disk",
  "monitor",
];
const HINTS: [string, string][] = [
  ["Missing department", "Choose the department and section below."],
  [
    "Status unverified",
    "Set the real status below. Check Remarks for the original Excel value.",
  ],
  [
    "No tag or hostname",
    "Add a tag or hostname so this item can be identified.",
  ],
  [
    "Duplicate identifier",
    "Another row has the same tag or hostname. Compare the matches below, then fix this one or delete the copy.",
  ],
];
const TA =
  "w-full rounded-lg border bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ilp";

const Field = ({ label, need, children }: any) => (
  <label className="grid gap-1 text-xs font-medium text-slate-600">
    <span>
      {label}
      {need && <span className="ml-1 text-amber-600">· needed</span>}
    </span>
    {children}
  </label>
);

export default function ReviewModal({ asset, items, onClose, onSaved, hasNext }: any) {
  const deps = useSelector((s: any) => s.wizard.departments);
  const t: string = asset.asset_type;
  const d0 = asset.details || {};
  const isDone = !asset.needs_review;
  const [f, setF] = useState<Record<string, string>>(() => ({
    ...Object.fromEntries(FIELDS[t].map(([k]) => [k, String(d0[k] ?? "")])),
    ...(t !== "pc" && !d0.tag ? { tag: asset.tag } : {}),
    location: asset.location || "",
  }));
  const [dep, setDep] = useState(
    String(deps.find((x: any) => x.name === asset.department_name)?.id ?? ""),
  );
  const [sec, setSec] = useState(asset.section ? String(asset.section) : "");
  const [status, setStatus] = useState(asset.observed_status);
  const [remarks, setRemarks] = useState(
    asset.remarks === "None" ? "" : asset.remarks,
  );
  const [rec, setRec] = useState(
    asset.recommendation === "None" ? "" : asset.recommendation,
  );
  const [busy, setBusy] = useState(false);
  const [sure, setSure] = useState(false);
  const [error, setError] = useState("");

  const sections = deps.find((x: any) => String(x.id) === dep)?.sections ?? [];
  const ids = [asset.tag, asset.hostname, d0.ict_tag]
    .filter(Boolean)
    .map((v: string) => v.toLowerCase());
  const same = items
    .filter(
      (x: any) =>
        x.id !== asset.id &&
        x.asset_type === t &&
        [x.tag, x.hostname, x.details?.ict_tag].some(
          (v) => v && ids.includes(String(v).toLowerCase()),
        ),
    )
    .slice(0, 5);
  const reasons = (asset.review_note || "")
    .replace(DONE, "")
    .split("; ")
    .filter(Boolean);

  const send = async (method: string, body?: any, goNext = false) => {
    setBusy(true);
    setError("");
    try {
      const r = await fetch(`${API}/assets/${asset.id}/`, {
        method,
        headers: { "Content-Type": "application/json" },
        body: body && JSON.stringify(body),
      });
      if (!r.ok) throw new Error();
      onSaved(goNext);
    } catch {
      setError("Could not save. Check that the backend is running.");
      setBusy(false);
    }
  };

  const save = (mode: "keep" | "done" | "back", goNext = false) => {
    const v = Object.fromEntries(
      Object.entries(f).map(([k, x]) => [k, x.trim()]),
    );
    const body: any = {
      section: sec ? Number(sec) : null,
      tag: v.tag || v.ict_tag || "",
      hostname: v.hostname || "",
      location: v.location,
      details: { ...d0, ...v },
      observed_status: status,
      has_issue: ["Inactive", "Defective"].includes(status),
      remarks: remarks.trim() || "None",
      recommendation: rec.trim() || "None",
    };
    if (mode === "done") {
      body.needs_review = false;
      body.review_note = DONE + (asset.review_note || "Checked");
    }
    if (mode === "back") {
      body.needs_review = true;
      body.review_note = (asset.review_note || "").replace(DONE, "");
    }
    send("PATCH", body, goNext);
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-black/50 p-4"
      onClick={onClose}
    >
      <div
        className="mx-auto my-6 w-full max-w-3xl rounded-2xl bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-navy">
              {asset.tag || asset.hostname || d0.ict_tag || "No identifier"}
            </h2>
            <p className="text-sm text-slate-500">
              {t.replace("_", " ").toUpperCase()}
              {asset.location && ` · ${asset.location}`}
            </p>
          </div>
          <button
            aria-label="Close"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"
          >
            <X size={20} />
          </button>
        </div>

        {reasons.length > 0 && (
          <div className="mt-4 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">
            <p className="font-semibold">Why this needs review</p>
            <ul className="mt-1 list-disc pl-5">
              {reasons.map((r: string) => (
                <li key={r}>
                  {r}
                  {HINTS.find(([k]) => r.startsWith(k)) &&
                    `: ${HINTS.find(([k]) => r.startsWith(k))![1]}`}
                </li>
              ))}
            </ul>
          </div>
        )}

        {same.length > 0 && (
          <div className="mt-4 rounded-xl border border-slate-200 p-4 text-sm">
            <p className="font-semibold text-navy">
              Other records with the same tag or hostname
            </p>
            <ul className="mt-1 divide-y divide-slate-100">
              {same.map((x: any) => (
                <li key={x.id} className="py-1.5 text-slate-600">
                  {x.tag || x.hostname || x.details?.ict_tag}
                  {x.location && ` · ${x.location}`}
                  {x.details?.user && ` · ${x.details.user}`}
                  {x.section_name &&
                    ` · ${x.department_name} / ${x.section_name}`}
                  {` · ${x.observed_status || "no status"}`}
                </li>
              ))}
            </ul>
          </div>
        )}

        <h3 className="mt-6 text-sm font-semibold text-navy">Assignment</h3>
        <div className="mt-2 grid gap-3 sm:grid-cols-3">
          <Field label="Department" need={!sec && !dep}>
            <Select
              value={dep}
              onChange={(e) => {
                setDep(e.target.value);
                setSec("");
              }}
            >
              <option value="" disabled hidden>
                Choose department
              </option>
              {deps.map((x: any) => (
                <option key={x.id} value={x.id}>
                  {x.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Section" need={!sec}>
            <Select
              disabled={!dep}
              value={sec}
              onChange={(e) => setSec(e.target.value)}
            >
              <option value="" disabled hidden>
                Choose section
              </option>
              {sections.map((x: any) => (
                <option key={x.id} value={x.id}>
                  {x.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Location" need={!f.location}>
            <Input
              value={f.location}
              onChange={(e) => setF({ ...f, location: e.target.value })}
            />
          </Field>
        </div>

        <h3 className="mt-6 text-sm font-semibold text-navy">
          Details from the Excel sheet
        </h3>
        <div className="mt-2 grid gap-3 sm:grid-cols-2">
          {FIELDS[t].map(([k, label]) => {
            const need = NEEDED[t].includes(k) && !f[k].trim();
            const props = {
              value: f[k],
              onChange: (e: any) => setF({ ...f, [k]: e.target.value }),
            };
            return (
              <Field key={k} label={label} need={need}>
                {LONG.includes(k) ? (
                  <textarea
                    rows={2}
                    className={`${TA} ${need ? "border-amber-400 bg-amber-50" : "border-slate-300"}`}
                    {...props}
                  />
                ) : (
                  <Input
                    className={need ? "border-amber-400 bg-amber-50" : ""}
                    {...props}
                  />
                )}
              </Field>
            );
          })}
        </div>

        <h3 className="mt-6 text-sm font-semibold text-navy">
          Status and notes
        </h3>
        <div className="mt-2 grid gap-3">
          <Field label="Status">
            <Select value={status} onChange={(e) => setStatus(e.target.value)}>
              {!STATUSES.includes(status) && <option>{status}</option>}
              {STATUSES.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </Select>
          </Field>
          <Field label="Remarks">
            <textarea
              rows={2}
              className={`${TA} border-slate-300`}
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
            />
          </Field>
          <Field label="Recommendation">
            <textarea
              rows={2}
              className={`${TA} border-slate-300`}
              value={rec}
              onChange={(e) => setRec(e.target.value)}
            />
          </Field>
        </div>
        <p className="mt-2 text-xs text-slate-500">
          Fields marked “needed” are required by the inventory rules. You can
          still save without them.
        </p>

        {error && <p className="mt-3 text-sm text-red-600">{error}</p>}

        <div className="mt-6 flex flex-wrap items-center gap-2 border-t pt-4">
          <Button
            variant="outline"
            disabled={busy}
            className={
              sure ? "border-red-500 bg-red-50 text-red-700" : "text-red-600"
            }
            onClick={() => (sure ? send("DELETE") : setSure(true))}
          >
            {sure ? "Click again to delete" : "Delete record"}
          </Button>
          <div className="ml-auto flex flex-wrap gap-2">
            <Button variant="outline" disabled={busy} onClick={onClose}>
              Cancel
            </Button>
            <Button
              variant="outline"
              disabled={busy}
              onClick={() => save("keep")}
            >
              Save changes
            </Button>
            {isDone ? (
              <Button disabled={busy} onClick={() => save("back")}>
                Move back to queue
              </Button>
            ) : (
              <Button
                variant={hasNext ? "outline" : "default"}
                disabled={busy || !sec}
                title={!sec ? "Choose a department and section first" : ""}
                onClick={() => save("done")}
              >
                Save and mark reviewed
              </Button>
            )}
            {!isDone && hasNext && (
              <Button disabled={busy || !sec} onClick={() => save("done", true)}>
                Save and next
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}