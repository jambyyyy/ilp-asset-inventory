"use client";
import { useState } from "react";
import { useSelector } from "react-redux";
import { X } from "lucide-react";
import { Button } from "@/components/inventory/ui/button";
import { Input, Select } from "@/components/inventory/ui/input";
const API = "/api/v1/inventory";
const DONE = "Reviewed: ";
const STATUSES = [
  "Active",
  "Inactive",
  "Defective",
  "New or Replaced",
  "Unverified",
];
const TYPE_LABEL = {
  pc: "PC",
  tv: "TV",
  ip_phone: "IP Phone",
  printer_scanner: "Printer / Scanner",
};
const USER = ["user", "User"];
const COMMON = [
  ["tag", "Tag"],
  ["purchased_year", "Purchased year"],
  ["po_id", "PO ID"],
];
// The columns of each Excel sheet
const FIELDS = {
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
const SPECS = [
  "os",
  "motherboard",
  "cpu",
  "ram",
  "ram_type",
  "display_card",
  "hard_disk",
  "brand_model",
  "size",
  "network_type",
];
const LONG = ["os", "motherboard", "cpu", "ram", "display_card", "hard_disk"];
const HINTS = [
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
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ilp";
// Guess the number of monitors from the Excel text
const countUnits = (v) => {
  const n = v.match(/(?:^|,\s*)(\d+)\s*(?:units?\b|x\s)/i);
  if (n) return n[1];
  const serials = v
    .split(",")
    .slice(1)
    .filter((s) => !/inch|\|/i.test(s));
  return serials.length ? String(serials.length) : "";
};
const Field = ({ label, wide, children }) => (
  <label
    className={`grid content-start gap-1 text-xs font-semibold text-black ${wide ? "sm:col-span-2" : ""}`}
  >
    {label}
    {children}
  </label>
);
const Card = ({ title, children }) => (
  <section className="rounded-xl border border-slate-300">
    <h3 className="rounded-t-xl border-b border-slate-300 bg-slate-50 px-4 py-2.5 text-xs font-bold uppercase tracking-wide text-navy">
      {title}
    </h3>
    <div className="grid gap-4 p-4 sm:grid-cols-2">{children}</div>
  </section>
);
export default function ReviewModal({
  asset,
  items,
  onClose,
  onSaved,
  hasNext,
}) {
  const deps = useSelector((s) => s.wizard.departments);
  const t = asset.asset_type;
  const d0 = asset.details || {};
  const isDone = !asset.needs_review;
  const [f, setF] = useState(() => ({
    ...Object.fromEntries(FIELDS[t].map(([k]) => [k, String(d0[k] ?? "")])),
    ...(t !== "pc" && !d0.tag ? { tag: asset.tag } : {}),
    ...(t === "pc"
      ? {
          monitor_qty: String(
            d0.monitor_qty ?? countUnits(String(d0.monitor ?? "")),
          ),
        }
      : {}),
    location: asset.location || "",
  }));
  const [dep, setDep] = useState(
    String(deps.find((x) => x.name === asset.department_name)?.id ?? ""),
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
  const sections = deps.find((x) => String(x.id) === dep)?.sections ?? [];
  const ids = [asset.tag, asset.hostname, d0.ict_tag]
    .filter(Boolean)
    .map((v) => v.toLowerCase());
  const same = items
    .filter(
      (x) =>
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
    .filter((r) => r && !r.startsWith("Missing department"));
  const send = async (method, body, goNext = false) => {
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
  const save = (mode, goNext = false) => {
    const v = Object.fromEntries(
      Object.entries(f).map(([k, x]) => [k, x.trim()]),
    );
    const body = {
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
  const input = (k, label) => {
    const props = {
      value: f[k],
      onChange: (e) => setF({ ...f, [k]: e.target.value }),
    };
    return (
      <Field key={k} label={label} wide={LONG.includes(k)}>
        {LONG.includes(k) ? (
          <textarea rows={2} className={TA} {...props} />
        ) : (
          <Input {...props} />
        )}
      </Field>
    );
  };
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-5xl flex-col rounded-2xl bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-300 px-6 py-5">
          <div>
            <h2 className="text-2xl font-bold text-navy">
              {TYPE_LABEL[t] ?? t}
            </h2>
            <p className="text-sm text-slate-600">{d0.user || "No user"}</p>
          </div>
          <button
            aria-label="Close"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"
          >
            <X size={20} />
          </button>
        </div>

        <div className="grid flex-1 gap-4 overflow-y-auto px-6 py-5">
          {reasons.length > 0 && (
            <ul className="list-disc rounded-xl bg-amber-50 py-3 pl-8 pr-4 text-sm text-amber-900">
              {reasons.map((r) => {
                const hint = HINTS.find(([k]) => r.startsWith(k))?.[1];
                return <li key={r}>{hint ? `${r}: ${hint}` : r}</li>;
              })}
            </ul>
          )}

          {same.length > 0 && (
            <Card title="Other records with the same tag or hostname">
              {same.map((x) => (
                <p key={x.id} className="text-sm text-slate-600 sm:col-span-2">
                  {[
                    x.tag || x.hostname || x.details?.ict_tag,
                    x.location,
                    x.details?.user,
                    x.section_name,
                    x.observed_status,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              ))}
            </Card>
          )}

          <Card title="Assignment">
            <Field label="Department">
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
                {deps.map((x) => (
                  <option key={x.id} value={x.id}>
                    {x.name}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Section">
              <Select
                disabled={!dep}
                value={sec}
                onChange={(e) => setSec(e.target.value)}
              >
                <option value="" disabled hidden>
                  Choose section
                </option>
                {sections.map((x) => (
                  <option key={x.id} value={x.id}>
                    {x.name}
                  </option>
                ))}
              </Select>
            </Field>
            {input("location", "Location")}
            <Field label="Status">
              <Select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                {!STATUSES.includes(status) && <option>{status}</option>}
                {STATUSES.map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </Select>
            </Field>
          </Card>

          <Card title="Identification">
            {FIELDS[t]
              .filter(([k]) => !SPECS.includes(k) && k !== "monitor")
              .map(([k, l]) => input(k, l))}
          </Card>

          <Card title="Specifications">
            {FIELDS[t]
              .filter(([k]) => SPECS.includes(k))
              .map(([k, l]) => input(k, l))}
            {t === "pc" && (
              <>
                <Field label="Monitor brand / model">
                  <textarea
                    rows={2}
                    className={TA}
                    placeholder="e.g. Acer K192HQL"
                    value={/^\d+\s*units?$/i.test(f.monitor) ? "" : f.monitor}
                    onChange={(e) => setF({ ...f, monitor: e.target.value })}
                  />
                </Field>
                <Field label="Number of monitors">
                  <Input
                    type="number"
                    min="0"
                    value={f.monitor_qty}
                    onChange={(e) =>
                      setF({ ...f, monitor_qty: e.target.value })
                    }
                  />
                </Field>
              </>
            )}
          </Card>

          <Card title="Notes">
            <Field label="Remarks" wide>
              <textarea
                rows={2}
                className={TA}
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
              />
            </Field>
            <Field label="Recommendation" wide>
              <textarea
                rows={2}
                className={TA}
                value={rec}
                onChange={(e) => setRec(e.target.value)}
              />
            </Field>
          </Card>
        </div>

        <div className="border-t border-slate-300 px-6 py-4">
          {error && <p className="mb-3 text-sm text-red-600">{error}</p>}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Button
              variant="outline"
              disabled={busy}
              className={
                sure ? "border-red-500 bg-red-50 text-red-700" : "text-red-600"
              }
              onClick={() => (sure ? send("DELETE") : setSure(true))}
            >
              {sure ? "Click again to delete" : "Delete"}
            </Button>
            <div className="flex gap-2">
              <Button
                variant="outline"
                disabled={busy}
                onClick={() => save("keep")}
              >
                Save
              </Button>
              {isDone ? (
                <Button disabled={busy} onClick={() => save("back")}>
                  Move back to queue
                </Button>
              ) : (
                <Button
                  disabled={busy || !sec}
                  title={!sec ? "Choose a department and section first" : ""}
                  onClick={() => save("done", hasNext)}
                >
                  Mark reviewed
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
