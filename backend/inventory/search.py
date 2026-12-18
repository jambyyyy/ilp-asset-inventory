"""Search that matches what people type: ignores case, spaces and dashes
("ICT 0164", "ict-0164" and "ICT - 0164" all find ICT-0164) and looks only at
the fields a person would search by."""
import re


def norm(value):
    return re.sub(r"[^a-z0-9]", "", str(value or "").lower())


def fields(a):
    d = a.details or {}
    ids = [a.tag, a.hostname, d.get("ict_tag")]          # what identifies the asset
    other = [d.get("user"), d.get("brand_model"), d.get("po_id"), a.location,
             a.section.name if a.section else "",
             a.section.department.name if a.section else "", a.observed_status]
    return [norm(v) for v in ids], [norm(v) for v in other]


def search_assets(assets, text):
    terms = [t for t in (norm(x) for x in text.split()) if t]
    if not terms:
        return list(assets)
    whole = norm(text)
    hits = []
    for a in assets:
        ids, other = fields(a)
        if not all(any(t in f for f in ids + other if f) for t in terms):
            continue
        # exact tag or hostname first, then ones that start with it, then the rest
        if whole and whole in ids:
            rank = 0
        elif whole and any(i.startswith(whole) for i in ids if i):
            rank = 1
        elif any(t in i for t in terms for i in ids if i):
            rank = 2
        else:
            rank = 3
        hits.append((rank, a))
    hits.sort(key=lambda h: h[0])                        # stable: newest first inside a rank
    return [a for _, a in hits]
