"""modules/recommendation.py — requirement parsing + inventory matching engine (no Flask, no DB models)."""
import re

_MULT = {"k": 1e3, "thousand": 1e3, "l": 1e5, "lac": 1e5, "lacs": 1e5, "lakh": 1e5, "lakhs": 1e5,
         "cr": 1e7, "crore": 1e7, "crores": 1e7, "m": 1e6, "million": 1e6}
W_BUDGET, W_LOC, W_BHK, W_TYPE = 40, 30, 20, 10


# ---------------- amounts ----------------
def parse_amount(v):
    """'50 lakh' -> 5000000.0 | '1.2cr' -> 12000000.0 | 4500000 -> 4500000.0 | '' -> None"""
    if v is None or v == "":
        return None
    if isinstance(v, (int, float)):
        return float(v) if v > 0 else None
    s = str(v).lower().replace(",", "").replace("₹", "").replace("rs.", "").replace("rs", "").strip()
    m = re.match(r"^([\d.]+)\s*([a-z]*)", s)
    if not m:
        return None
    try:
        n = float(m.group(1))
    except ValueError:
        return None
    mult = _MULT.get(m.group(2), 1) if m.group(2) else 1
    return n * mult if n > 0 else None


def parse_budget_range(v):
    """'50-80 lakh' -> (5000000, 8000000) | '1.2 cr' -> (None, 12000000)"""
    s = str(v or "").lower().replace(",", "").strip()
    if not s:
        return None, None
    parts = [p for p in re.split(r"\s*[-–—]\s*|\s+to\s+", s) if p.strip()]
    if len(parts) >= 2:
        um = re.search(r"([a-z]+)\s*$", parts[1])
        unit = um.group(1) if um else ""
        first = parts[0]
        if unit and not re.search(r"[a-z]", first):
            first = f"{first} {unit}"
        return parse_amount(first), parse_amount(parts[1])
    return None, parse_amount(parts[0])


def _trim(x):
    return f"{x:.2f}".rstrip("0").rstrip(".")


def fmt_money(n):
    if not n:
        return ""
    n = float(n)
    if n >= 1e7:
        return f"₹{_trim(n / 1e7)} Cr"
    if n >= 1e5:
        return f"₹{_trim(n / 1e5)} L"
    return f"₹{int(n):,}"


def fmt_range(lo, hi):
    if lo and hi and lo != hi:
        return f"{fmt_money(lo)} – {fmt_money(hi)}"
    return fmt_money(lo or hi)


# ---------------- requirement ----------------
def build_req(src):
    """Accepts form/import dict. Understands budget_min/budget_max OR a single 'budget' range text."""
    src = src or {}
    g = lambda k: str(src.get(k) or "").strip()
    bmin, bmax = parse_amount(src.get("budget_min")), parse_amount(src.get("budget_max"))
    if bmin is None and bmax is None and g("budget"):
        bmin, bmax = parse_budget_range(src.get("budget"))
    if bmin and bmax and bmin > bmax:
        bmin, bmax = bmax, bmin
    return {
        "purpose": g("purpose")[:20].lower(), "property_type": g("property_type")[:30],
        "bhk": g("bhk")[:10], "location": g("location")[:120],
        "budget_min": bmin, "budget_max": bmax, "timeline": g("timeline")[:40],
        "notes": (g("notes") or g("requirement_notes"))[:500],
    }


def req_has_data(req):
    return any(bool(v) for v in (req or {}).values())


def req_has_criteria(req):
    r = req or {}
    return bool(r.get("budget_min") or r.get("budget_max") or r.get("location") or r.get("bhk") or r.get("property_type"))


def req_summary(req):
    r = req or {}
    lines = []
    if r.get("purpose"): lines.append(f"purpose: {r['purpose']}")
    if r.get("property_type"): lines.append(f"property type: {r['property_type']}")
    if r.get("bhk"): lines.append(f"bhk: {r['bhk']}")
    if r.get("location"): lines.append(f"location: {r['location']}")
    b = fmt_range(r.get("budget_min"), r.get("budget_max"))
    if b: lines.append(f"budget: {b}")
    if r.get("timeline"): lines.append(f"timeline: {r['timeline']}")
    if r.get("notes"): lines.append(f"notes: {r['notes']}")
    return "\n".join(lines)


# ---------------- inventory units ----------------
def item_units(item):
    """Every item has units. Old items without units get one synthetic unit."""
    if item.get("units"):
        return item["units"]
    return [{"key": "main", "label": item.get("headline") or "Property", "bhk": "", "qty": 1,
             "booked": 1 if item.get("status") == "sold" else 0, "price": None, "area_sqft": None}]


def unit_left(u):
    return max(0, int(u.get("qty", 0) or 0) - int(u.get("booked", 0) or 0))


def item_left(item):
    return sum(unit_left(u) for u in item_units(item))


def item_status(units):
    return "sold" if units and all(unit_left(u) <= 0 for u in units) else "active"


# ---------------- scoring ----------------
def _num(s):
    m = re.search(r"\d+(?:\.\d+)?", str(s or ""))
    return float(m.group(0)) if m else None


def _tokens(s):
    return [t.strip().lower() for t in re.split(r"[,/;|]+", s or "") if t.strip()]


def _budget_points(lo, hi, bmin, bmax):
    if lo is None and hi is None:
        return 0.0, None
    lo = lo if lo is not None else hi
    hi = hi if hi is not None else lo
    qmin, qmax = bmin or 0, bmax or float("inf")
    if lo <= qmax and hi >= qmin:
        return 1.0, "Within budget"
    if bmin and hi < bmin:
        return 0.7, "Below budget range"
    if bmax and lo <= bmax * 1.15:
        return 0.5, "Slightly above budget"
    return 0.0, None


def score_item(item, req):
    bmin, bmax = req.get("budget_min"), req.get("budget_max")
    loc_q, bhk_q = _tokens(req.get("location")), _num(req.get("bhk"))
    type_q = (req.get("property_type") or "").lower()
    possible = (W_BUDGET if (bmin or bmax) else 0) + (W_LOC if loc_q else 0) + (W_BHK if bhk_q is not None else 0) + (W_TYPE if type_q else 0)
    if not possible:
        return None
    best = None
    for u in item_units(item):
        if unit_left(u) <= 0:
            continue
        earned, reasons = 0.0, []
        if bmin or bmax:
            p = u.get("price")
            lo, hi = (p, p) if p else (item.get("budget_min"), item.get("budget_max"))
            f, why = _budget_points(lo, hi, bmin, bmax)
            earned += W_BUDGET * f
            if why: reasons.append(why)
        if bhk_q is not None:
            ub = _num(u.get("bhk")) if u.get("bhk") else _num(u.get("label"))
            if ub is not None and ub == bhk_q:
                earned += W_BHK; reasons.append(f"{u.get('label') or str(bhk_q) + ' BHK'} matches")
        if best is None or earned > best[0]:
            best = (earned, reasons, u)
    if best is None:
        return None
    earned, reasons, unit = best
    hay = " ".join([item.get("city") or "", item.get("area") or "", item.get("headline") or ""]).lower()
    if loc_q and any(t in hay for t in loc_q):
        earned += W_LOC; reasons.append("Location match")
    if type_q and type_q in " ".join([item.get("property_type") or "", unit.get("label") or "", item.get("headline") or ""]).lower():
        earned += W_TYPE; reasons.append("Property type match")
    return {"score": round(earned / possible * 100), "reasons": reasons, "unit_key": unit.get("key", ""),
            "unit_label": unit.get("label", ""), "unit_price_text": fmt_money(unit.get("price"))}


def recommend_inventory(col, owner_id, req, limit=8, min_score=40):
    """Returns [{'item': <mongo doc>, score, reasons, unit_key, unit_label, unit_price_text}] best first."""
    if not req_has_criteria(req):
        return []
    rows = []
    for item in col.find({"owner_id": owner_id, "status": "active"}).limit(3000):
        s = score_item(item, req)
        if s and s["score"] >= min_score:
            rows.append({"item": item, **s})
    rows.sort(key=lambda r: -r["score"])
    return rows[:limit]


def browse_inventory(col, owner_id, q="", city="", limit=30, skip=0):
    query = {"owner_id": owner_id, "status": "active"}
    ors = []
    if q:
        sq = re.escape(q[:80])
        ors = [{"headline": {"$regex": sq, "$options": "i"}}, {"city": {"$regex": sq, "$options": "i"}},
               {"area": {"$regex": sq, "$options": "i"}}]
    if ors:
        query["$or"] = ors
    if city:
        query["city"] = {"$regex": re.escape(city[:60]), "$options": "i"}
    total = col.count_documents(query)
    return list(col.find(query).sort("created_at", -1).skip(skip).limit(limit)), total