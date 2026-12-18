"""Writes the current records into a copy of the original workbook layout."""
import io
from copy import copy

import openpyxl
from django.conf import settings
from openpyxl.cell.cell import ILLEGAL_CHARACTERS_RE
from openpyxl.styles import Alignment

from .management.commands.import_excel import HEAD, SHEETS, SITES
from .models import Asset

TEMPLATE = settings.BASE_DIR / "PC-Inventory-2026.xlsx"
MARK = "Original status: "


def row_values(a):
    d = dict(a.details or {})
    status, remarks = a.observed_status, a.remarks or "None"
    # Put back the wording from the old sheet for records nobody has verified yet
    if MARK in remarks:
        before, original = remarks.split(MARK, 1)
        remarks = before.rstrip(" |") or "None"
        if status == "Unverified":
            status = original
    elif status == "Unverified":
        status = ""  # it was blank in the sheet
    if a.section:
        d["department"], d["section"] = a.section.department.name, a.section.name
    d.update(location=a.location, status=status, remarks=remarks,
             recommendation=a.recommendation or "None",
             hostname=a.hostname or d.get("hostname", ""))
    if a.asset_type != "pc":
        d["tag"] = a.tag
    return d


def build_workbook():
    wb = openpyxl.load_workbook(TEMPLATE)
    groups = {}
    for a in Asset.objects.select_related("section__department").order_by("id"):
        if a.asset_type == "pc":
            name = next((s for s in SITES if s.lower() == a.location.strip().lower()), "Other PC")
        else:
            name = next(sheet for sheet, t in SHEETS.items() if t == a.asset_type)
        groups.setdefault(name, []).append(row_values(a))

    if "Other PC" in groups:  # PCs whose location is not one of the four sites
        wb.copy_worksheet(wb[SITES[0]]).title = "Other PC"

    for ws in wb.worksheets:
        if ws.title not in SHEETS and ws.title not in SITES + ["Other PC"]:
            continue
        keys = [HEAD.get(str(c.value).strip().lower()) if c.value else None for c in ws[1]]
        while keys and keys[-1] is None:
            keys.pop()
        styles = [copy(ws.cell(3, i + 1)._style) for i in range(len(keys))]
        if ws.max_row > 2:
            ws.delete_rows(3, ws.max_row - 2)
        for r, data in enumerate(groups.get(ws.title, []), start=3):
            for i, key in enumerate(keys):
                value = ILLEGAL_CHARACTERS_RE.sub("", str(data.get(key, "") or "")) if key else ""
                cell = ws.cell(r, i + 1, value or None)
                cell._style = copy(styles[i])
                cell.alignment = Alignment(wrap_text=True, vertical="top")
                if value.startswith("="):
                    cell.data_type = "s"  # keep typed text from running as a formula

    out = io.BytesIO()
    wb.save(out)
    return out.getvalue()
