"use client";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { AlertTriangle, Pencil, Trash2, X } from "lucide-react";
import { Button } from "@/components/inventory/ui/button";
import { Input, Select } from "@/components/inventory/ui/input";
import { updateAsset, deleteAsset } from "@/lib/inventory/assets";
import { cn } from "@/lib/utils";
const TYPE_LABEL = {
  pc: "PC",
  tv: "TV",
  ip_phone: "IP Phone",
  printer_scanner: "Printer / Scanner",
};
const STATUSES = [
  "Active",
  "Inactive",
  "Defective",
  "New or Replaced",
  "Unverified",
];
const TONE = {
  Active: "bg-green-100 text-green-800",
  Inactive: "bg-red-100 text-red-800",
  Defective: "bg-red-100 text-red-800",
  "New or Replaced": "bg-blue-100 text-blue-800",
  Unverified: "bg-amber-100 text-amber-800",
};
const LABEL = {
  user: "User",
  tag: "Tag",
  ict_tag: "ICT tag",
  hostname: "Hostname",
  po_id: "PO ID",
  purchased_year: "Purchased",
  brand_model: "Brand / model",
  size: "Size",
  network_type: "Network type",
  os: "Operating system",
  motherboard: "Motherboard",
  cpu: "Processor",
  ram: "RAM",
  ram_type: "RAM type",
  display_card: "Display card",
  hard_disk: "Hard disk",
  monitor: "Monitor",
};
const GROUPS = {
  pc: [
    [
      "Identification",
      ["tag", "ict_tag", "hostname", "user", "po_id", "purchased_year"],
    ],
    [
      "Specifications",
      [
        "os",
        "cpu",
        "motherboard",
        "ram",
        "ram_type",
        "hard_disk",
        "display_card",
        "monitor",
      ],
    ],
  ],
  tv: [
    ["Identification", ["tag", "po_id", "purchased_year"]],
    ["Specifications", ["brand_model", "size"]],
  ],
  ip_phone: [
    ["Identification", ["tag", "user", "po_id", "purchased_year"]],
    ["Specifications", ["brand_model"]],
  ],
  printer_scanner: [
    ["Identification", ["tag", "user", "hostname", "po_id", "purchased_year"]],
    ["Specifications", ["brand_model", "network_type"]],
  ],
};
const WIDE = [
  "os",
  "motherboard",
  "cpu",
  "ram",
  "display_card",
  "hard_disk",
  "monitor",
  "brand_model",
];
const TA =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ilp";
const pretty = (k, v) => {
  const s = String(v ?? "").trim();
  if (k === "purchased_year" && /^\d{4}-\d{2}-\d{2}/.test(s)) {
    const d = new Date(s.slice(0, 10) + "T00:00:00Z");
    if (!isNaN(+d))
      return d.toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
        timeZone: "UTC",
      });
  }
  return s;
};
const Card = ({ title, children }) => (
  <section className="rounded-xl border border-slate-300">
    <h3 className="rounded-t-xl border-b border-slate-300 bg-slate-50 px-4 py-2.5 text-xs font-bold uppercase tracking-wide text-navy">
      {title}
    </h3>
    <div className="grid gap-x-6 gap-y-4 p-4 sm:grid-cols-2">{children}</div>
  </section>
);
const Item = ({ label, value, wide }) => (
  <div className={wide ? "sm:col-span-2" : ""}>
    <dt className="text-xs font-semibold text-black">{label}</dt>
    <dd
      className={cn(
        "mt-0.5 break-words text-sm font-normal",
        value ? "text-black" : "text-slate-500",
      )}
    >
      {value || "—"}
    </dd>
  </div>
);
const Field = ({ label, wide, children }) => (
  <label
    className={cn(
      "grid gap-1 text-xs font-semibold text-black",
      wide && "sm:col-span-2",
    )}
  >
    {label}
    {children}
  </label>
);
export default function AssetModal({ asset, onClose, onUpdated }) {
  const d = useDispatch();
  const deps = useSelector((s) => s.wizard.departments);
  const t = asset.asset_type;
  const groups = GROUPS[t] ?? GROUPS.pc;
  const keys = groups.flatMap(([, ks]) => ks);
  const det = asset.details || {};
  const [editing, setEditing] = useState(false);
  const [confirmDel, setConfirmDel] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [f, setF] = useState({});
  const [dep, setDep] = useState("");
  const [sec, setSec] = useState("");
  const [loc, setLoc] = useState("");
  const [status, setStatus] = useState("");
  const [remarks, setRemarks] = useState("");
  const [rec, setRec] = useState("");
  const startEdit = () => {
    setF(Object.fromEntries(keys.map((k) => [k, String(det[k] ?? "")])));
    setDep(
      String(deps.find((x) => x.name === asset.department_name)?.id ?? ""),
    );
    setSec(asset.section ? String(asset.section) : "");
    setLoc(asset.location || "");
    setStatus(asset.observed_status || "");
    setRemarks(asset.remarks === "None" ? "" : asset.remarks || "");
    setRec(asset.recommendation === "None" ? "" : asset.recommendation || "");
    setError("");
    setConfirmDel(false);
    setEditing(true);
  };
  useEffect(() => {
    const esc = (e) => {
      if (e.key !== "Escape" || busy) return;
      if (confirmDel) setConfirmDel(false);
      else if (editing) setEditing(false);
      else onClose();
    };
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [editing, confirmDel, busy, onClose]);
  const save = async () => {
    const v = Object.fromEntries(
      Object.entries(f).map(([k, x]) => [k, x.trim()]),
    );
    setBusy(true);
    setError("");
    try {
      const updated = await d(
        updateAsset({
          id: asset.id,
          changes: {
            section: sec ? Number(sec) : null,
            tag: v.tag || v.ict_tag || "",
            hostname: v.hostname || "",
            location: loc.trim(),
            details: { ...det, ...v },
            observed_status: status,
            has_issue: ["Inactive", "Defective"].includes(status),
            remarks: remarks.trim() || "None",
            recommendation: rec.trim() || "None",
          },
        }),
      ).unwrap();
      onUpdated(updated);
      setEditing(false);
    } catch {
      setError("Could not save. Check that the backend is running.");
    }
    setBusy(false);
  };
  const remove = async () => {
    setBusy(true);
    setError("");
    try {
      await d(deleteAsset(asset.id)).unwrap();
      onClose();
    } catch {
      setError("Could not delete. Check that the backend is running.");
      setBusy(false);
    }
  };
  const sections = deps.find((x) => String(x.id) === dep)?.sections ?? [];
  const title = asset.tag || asset.hostname || det.ict_tag || "No identifier";
  const none = (s) => (!s || s === "None" ? "" : s);
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={() => !editing && !busy && onClose()}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-4xl flex-col rounded-2xl bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-300 px-6 py-5">
          <div className="min-w-0">
            <h2 className="truncate text-2xl font-bold text-navy">{title}</h2>
            <p className="mt-0.5 text-sm text-slate-600">
              {TYPE_LABEL[t] ?? t}
              {asset.location && ` · ${asset.location}`}
              {asset.tag && asset.hostname && ` · ${asset.hostname}`}
            </p>
          </div>
          <div className="flex items-center gap-3">
            {editing ? (
              <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-800">
                Editing
              </span>
            ) : (
              <span
                className={cn(
                  "rounded-full px-3 py-1 text-xs font-semibold",
                  TONE[asset.observed_status],
                )}
              >
                {asset.observed_status || "-"}
              </span>
            )}
            <button
              aria-label="Close"
              onClick={onClose}
              disabled={busy}
              className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="grid flex-1 gap-4 overflow-y-auto px-6 py-5">
          {!editing ? (
            <dl className="contents">
              <Card title="Assignment">
                <Item label="Department" value={asset.department_name} />
                <Item label="Section" value={asset.section_name} />
                <Item label="Location" value={asset.location} />
                <Item label="Status" value={asset.observed_status} />
              </Card>
              {groups.map(([title, ks]) => (
                <Card key={title} title={title}>
                  {ks.map((k) => (
                    <Item
                      key={k}
                      label={LABEL[k]}
                      value={pretty(k, det[k])}
                      wide={WIDE.includes(k)}
                    />
                  ))}
                </Card>
              ))}
              <Card title="Notes">
                <Item label="Remarks" value={none(asset.remarks)} wide />
                <Item
                  label="Recommendation"
                  value={none(asset.recommendation)}
                  wide
                />
              </Card>
            </dl>
          ) : (
            <>
              <Card title="Assignment">
                <Field label="Department">
                  <Select
                    className="text-black"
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
                    className="text-black"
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
                <Field label="Location">
                  <Input
                    className="text-black"
                    value={loc}
                    onChange={(e) => setLoc(e.target.value)}
                  />
                </Field>
                <Field label="Status">
                  <Select
                    className="text-black"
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
              {groups.map(([title, ks]) => (
                <Card key={title} title={title}>
                  {ks.map((k) => (
                    <Field key={k} label={LABEL[k]} wide={WIDE.includes(k)}>
                      {WIDE.includes(k) ? (
                        <textarea
                          rows={2}
                          className={TA}
                          value={f[k] ?? ""}
                          onChange={(e) => setF({ ...f, [k]: e.target.value })}
                        />
                      ) : (
                        <Input
                          className="text-black"
                          value={f[k] ?? ""}
                          onChange={(e) => setF({ ...f, [k]: e.target.value })}
                        />
                      )}
                    </Field>
                  ))}
                </Card>
              ))}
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
            </>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-slate-300 px-6 py-4">
          {error && <p className="mb-3 text-sm text-red-600">{error}</p>}
          {confirmDel ? (
            <div className="flex flex-wrap items-center gap-3 rounded-xl bg-red-50 p-3">
              <AlertTriangle size={20} className="shrink-0 text-red-600" />
              <p className="min-w-0 flex-1 text-sm text-red-900">
                Delete <b>{title}</b>? This permanently removes the record and
                can’t be undone.
              </p>
              <Button
                variant="outline"
                disabled={busy}
                onClick={() => setConfirmDel(false)}
              >
                Cancel
              </Button>
              <Button
                disabled={busy}
                onClick={remove}
                className="bg-red-600 hover:bg-red-700"
              >
                <Trash2 size={16} />
                {busy ? "Deleting…" : "Yes, delete"}
              </Button>
            </div>
          ) : editing ? (
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                disabled={busy}
                onClick={() => setEditing(false)}
              >
                Cancel
              </Button>
              <Button disabled={busy} onClick={save}>
                {busy ? "Saving…" : "Save changes"}
              </Button>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-2">
              <Button
                variant="outline"
                className="border-red-300 text-red-600 hover:border-red-500 hover:bg-red-50"
                onClick={() => setConfirmDel(true)}
              >
                <Trash2 size={16} />
                Delete
              </Button>
              <Button onClick={startEdit}>
                <Pencil size={16} />
                Edit
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
