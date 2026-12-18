import re
from collections import Counter
import openpyxl
from django.core.management.base import BaseCommand
from inventory.models import Department, Section, Asset

HEAD = {"department": "department", "section": "section", "location": "location", "user": "user",
        "tag": "tag", "pc tag": "tag", "purchased year": "purchased_year", "po id": "po_id",
        "brand/model": "brand_model", "size": "size", "hostname": "hostname", "network type": "network_type",
        "os": "os", "mother board": "motherboard", "cpu": "cpu", "ram size and speed": "ram",
        "ram type": "ram_type", "display card": "display_card", "hard disk": "hard_disk",
        "monitor brand/model": "monitor", "status": "status", "remarks": "remarks",
        "recommendation": "recommendation", "ict tag": "ict_tag"}
SPEC = ["os", "motherboard", "cpu", "ram", "ram_type", "display_card", "hard_disk", "monitor"]
SITES = ["Luinab", "Gaisano", "Robinson", "Palao"]
SHEETS = {"TV": "tv", "IP Phone": "ip_phone", "Printers and Scanners": "printer_scanner"}
LABEL = re.compile(r"^\s*(OS|Manufacturer|CPU|RAM Size|GPU|Disk|Monitor|Build|Model|Cores|Architecture|Max Speed|Serial)\s*:\s*", re.I)
norm = lambda s: re.sub(r"\s+", "", s or "").lower()

def clean(v, spec=False):
    if v is None: return ""
    if isinstance(v, float) and v.is_integer(): v = int(v)
    parts = [p.strip() for p in str(v).splitlines()]
    if spec: parts = [LABEL.sub("", p).strip() for p in parts]
    s = ", ".join(p for p in parts if p).strip()
    return "" if s.lower() == "none" else s

def map_status(s):
    k = s.strip().lower()
    if k in ("active", "excellent", "functional"): return "Active", ""
    if k == "inactive": return "Inactive", ""
    if k in ("new or replaced", "new", "new replacement", "replaced", "replaced monitor"): return "New or Replaced", ""
    if k == "defective": return "Defective", ""
    return "Unverified", s

class Command(BaseCommand):
    help = "Import the PC Inventory workbook (all sheets)"
    def add_arguments(self, parser): parser.add_argument("path")

    def handle(self, path, **kw):
        wb = openpyxl.load_workbook(path, data_only=True, read_only=True)
        deps = {norm(x.name): x for x in Department.objects.all()}
        secs = {(x.department_id, norm(x.name)): x for x in Section.objects.all()}
        existing = {a.details.get("_key"): a for a in Asset.objects.all() if a.details.get("_key")}
        seen, stats = Counter(), Counter()
        for ws in wb.worksheets:
            t = SHEETS.get(ws.title) or ("pc" if ws.title in SITES else None)
            if not t: continue
            it = ws.iter_rows(min_row=1, max_col=40, values_only=True)
            header = [HEAD.get(str(c).strip().lower()) if c else None for c in next(it)]
            next(it)  # sample row
            recs = []
            for row in it:
                d = {k: clean(v, k in SPEC) for k, v in zip(header, row) if k}
                if not any(d.values()): continue
                ident = any(d.get(k) for k in ("department", "section", "user", "tag", "hostname", "ict_tag", "status", "purchased_year"))
                if t == "pc" and not ident and recs:   # continuation line of the previous PC's specs
                    for k in SPEC:
                        if d.get(k) and d[k] not in recs[-1].get(k, ""):
                            recs[-1][k] = (recs[-1].get(k, "") + ", " + d[k]).strip(", ")
                    continue
                recs.append(d)
            for d in recs:
                loc = ws.title if t == "pc" else d.get("location", "")
                dept, sec, reasons, section = d.get("department", ""), d.get("section", ""), [], None
                if dept and sec:
                    dep = deps.get(norm(dept)) or deps.setdefault(norm(dept), Department.objects.create(name=dept))
                    sk = (dep.id, norm(sec))
                    section = secs.get(sk) or secs.setdefault(sk, Section.objects.create(department=dep, name=sec))
                else:
                    reasons.append(f"Missing department/section (department: {dept or '-'}, section: {sec or '-'})")
                status, extra = map_status(d.get("status", ""))
                if status == "Unverified": reasons.append("Status unverified")
                ident = next(((k, d[k]) for k in ("ict_tag", "tag", "hostname") if d.get(k)), None)
                if ident: base = (t, ident[0], ident[1].lower())
                else:
                    base = (t, "sig", "|".join(norm(d.get(x, "")) for x in ("department", "section", "user", "brand_model")) + "|" + norm(loc))
                    reasons.append("No tag or hostname")
                n = seen[base]; seen[base] += 1
                key = f"{base}#{n}"
                if n and ident: reasons.append("Duplicate identifier in workbook")
                remarks = d.get("remarks") or "None"
                if extra: remarks = ("" if remarks == "None" else remarks + " | ") + "Original status: " + extra
                f = dict(section=section, asset_type=t, tag=d.get("tag") or d.get("ict_tag", ""), hostname=d.get("hostname", ""),
                         location=loc, details={**d, "_key": key}, observed_status=status,
                         has_issue=status in ("Inactive", "Defective"), remarks=remarks,
                         recommendation=d.get("recommendation") or "None",
                         needs_review=bool(reasons), review_note="; ".join(reasons))
                a = existing.get(key)
                if not a and n == 0 and f["tag"]:
                    a = Asset.objects.filter(asset_type=t, tag__iexact=f["tag"]).first()
                if a:
                    for k, v in f.items(): setattr(a, k, v)
                    a.save(); stats["updated"] += 1
                else:
                    a = Asset.objects.create(**f); stats["created"] += 1
                existing[key] = a
                stats["flagged for review"] += bool(reasons)
        self.stdout.write(self.style.SUCCESS(f"Done: {dict(stats)}"))