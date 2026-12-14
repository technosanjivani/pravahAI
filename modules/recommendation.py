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


# ---------------- release / availability normalisation ----------------
_RELEASE_MAP = {
    "available": "available", "open": "available", "released": "available", "for sale": "available", "active": "available",
    "hold": "hold", "held": "hold", "on hold": "hold", "block": "hold", "blocked": "hold",
    "management hold": "hold", "mgmt hold": "hold", "management hold / blocked": "hold",
    "unreleased": "unreleased", "not released": "unreleased", "upcoming": "unreleased",
    "prelaunch": "unreleased", "pre launch": "unreleased", "pre-launch": "unreleased",
    "pre-launch / unreleased": "unreleased",
}
_DEAD_STATUS = {"paused", "deleted", "sold", "archived"}


def normalize_release(v, strict=False):
    """-> 'available' | 'hold' | 'unreleased'.  strict=True returns None for unknown / empty values."""
    s = re.sub(r"\s+", " ", str(v or "").strip().lower())
    r = _RELEASE_MAP.get(s) or _RELEASE_MAP.get(s.replace("_", " ").replace("-", " "))
    if r:
        return r
    return None if (strict or s) and strict else "available"


def unit_release(u):
    u = u or {}
    return normalize_release(u.get("release") or u.get("availability_status"))


# ---------------- inventory units (legacy + new schema adapter) ----------------
def flat_unit(u):
    """Flattens nested unit documents (configuration / areas / hierarchy / pricing) into the flat shape the engine uses."""
    out = dict(u or {})
    for nest in ("configuration", "areas", "hierarchy"):
        if isinstance(out.get(nest), dict):
            for k, v in out[nest].items():
                out.setdefault(k, v)
    if isinstance(out.get("pricing"), dict):
        out.setdefault("price", out["pricing"].get("total") or out["pricing"].get("final_price"))
    return out


def item_units(item):
    """Every item has units. Old items without units get one synthetic unit."""
    if item.get("units"):
        return item["units"]
    return [{"key": "main", "label": item.get("headline") or "Property", "bhk": "", "qty": 1,
             "booked": 1 if item.get("status") == "sold" else 0, "price": None, "area_sqft": None}]


def normalized_units(item):
    return [flat_unit(u) for u in item_units(item)]


def unit_left(u):
    return max(0, int(u.get("qty", 0) or 0) - int(u.get("booked", 0) or 0))


def item_left(item):
    return sum(unit_left(u) for u in item_units(item))


def item_status(units):
    return "sold" if units and all(unit_left(u) <= 0 for u in units) else "active"


def unit_available(item, u):
    """Sellable right now: item live, stock left, and released for sale (not hold / pre-launch)."""
    if (item.get("status") or "active") in _DEAD_STATUS:
        return False
    return unit_left(u) > 0 and unit_release(u) == "available"


# ---------------- scoring ----------------
def _num(s):
    m = re.search(r"\d+(?:\.\d+)?", str(s or ""))
    return float(m.group(0)) if m else None


def _tokens(s):
    return [t.strip().lower() for t in re.split(r"[,/;|]+", s or "") if t.strip()]


_TYPE_SYN = [
    {"flat", "apartment", "studio", "penthouse"},
    {"villa", "row house", "bungalow"},
    {"plot", "land", "residential plot", "commercial plot", "villa plot"},
    {"office", "office space"},
    {"shop", "retail", "retail shop", "showroom"},
    {"commercial", "office", "office space", "shop", "retail shop", "showroom", "food court"},
]


def _type_words(q):
    q = (q or "").strip().lower()
    if not q:
        return set()
    words = {q}
    for g in _TYPE_SYN:
        if q in g:
            words |= g
    return words


def unit_bhk(u):
    lab = u.get("label") if u.get("label") != u.get("unit_no") else ""
    return _num(u.get("bhk") or u.get("bedrooms") or lab)


def unit_area(u):
    return _num(u.get("builtup") or u.get("carpet") or u.get("plot_area") or u.get("area_sqft"))


def _unit_price_range(item, u):
    """(lo, hi, is_estimate).  Final configured unit price first; item budget range only as a flagged fallback."""
    try:
        p = float(u.get("price") or 0) or None
    except (TypeError, ValueError):
        p = None
    if p:
        return p, p, False
    lo, hi = item.get("budget_min"), item.get("budget_max")
    if lo or hi:
        return (lo if lo is not None else hi), (hi if hi is not None else lo), True
    return None, None, False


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


def unit_view(item, u, price=None, source="none", estimate=False):
    pid = str(item.get("project_id") or item.get("_id") or "")
    return {
        "project_id": pid, "project_name": item.get("project_name") or item.get("headline", ""),
        "inventory_id": str(item.get("_id", "")), "unit_id": f"{item.get('_id', '')}:{u.get('key', '')}",
        "unit_key": u.get("key", ""), "unit_number": u.get("unit_no") or u.get("label", ""),
        "tower": u.get("tower") or u.get("phase", ""), "floor": u.get("floor", ""),
        "property_type": item.get("property_type", ""), "sub_type": item.get("sub_type", ""),
        "bhk": u.get("bhk") or u.get("bedrooms") or "", "carpet_area": u.get("carpet", ""),
        "built_up_area": u.get("builtup", ""), "plot_area": u.get("plot_area", ""),
        "total_price": price, "price_text": fmt_money(price), "price_source": source, "price_estimate": bool(estimate),
        "availability": "available", "units_left": unit_left(u),
    }


def _score_unit(item, u, req):
    bmin, bmax = req.get("budget_min"), req.get("budget_max")
    loc_q, bhk_q = _tokens(req.get("location")), _num(req.get("bhk"))
    type_q = _type_words(req.get("property_type"))
    possible = (W_BUDGET if (bmin or bmax) else 0) + (W_LOC if loc_q else 0) + (W_BHK if bhk_q is not None else 0) + (W_TYPE if type_q else 0)
    if not possible:
        return None
    earned, reasons = 0.0, []
    lo, hi, estimate = _unit_price_range(item, u)
    if bmin or bmax:
        f, why = _budget_points(lo, hi, bmin, bmax)
        earned += W_BUDGET * f
        if lo is None:
            reasons.append("Price on request")
        elif why:
            reasons.append(why + (" (estimate)" if estimate else ""))
    if bhk_q is not None:
        ub = unit_bhk(u)
        if ub is not None and ub == bhk_q:
            earned += W_BHK
            reasons.append(f"{u.get('label') or str(bhk_q) + ' BHK'} matches")
    hay = " ".join(str(item.get(k) or "") for k in ("city", "area", "headline", "project_name", "location", "address")).lower()
    if loc_q and any(t in hay for t in loc_q):
        earned += W_LOC
        reasons.append("Location match")
    if type_q:
        hay2 = " ".join(str(x or "") for x in (item.get("property_type"), item.get("sub_type"), item.get("category"),
                                               u.get("label"), item.get("headline"))).lower()
        if any(w in hay2 for w in type_q):
            earned += W_TYPE
            reasons.append("Property type match")
    price = lo if (lo is not None and lo == hi) else None
    src = "item_budget_range" if estimate else (u.get("price_source") or ("calculated" if u.get("cost") else ("manual" if price else "none")))
    return {"score": round(earned / possible * 100), "reasons": reasons, "unit_key": u.get("key", ""),
            "unit_label": u.get("label", ""), "unit_price_text": fmt_money(price) if price else "",
            "price_estimate": estimate, "unit": unit_view(item, u, price, src, estimate)}


def score_units(item, req):
    """Every sellable unit of an item, scored, best first."""
    if (item.get("status") or "active") in _DEAD_STATUS:
        return []
    out = []
    for u in normalized_units(item):
        if not unit_available(item, u):
            continue
        r = _score_unit(item, u, req)
        if r:
            out.append(r)
    out.sort(key=lambda r: -r["score"])
    return out


def score_item(item, req):
    """Backward compatible: best unit of the item (dict) or None."""
    s = score_units(item, req)
    return s[0] if s else None


def recommend_inventory(col, owner_id, req, limit=8, min_score=40, per_unit=False):
    """[{'item': doc, score, reasons, unit_key, unit_label, unit_price_text, unit, price_estimate, matches:[...]}] best first.
    per_unit=False -> one row per project (best unit + up to 5 'matches'); per_unit=True -> one row per matching unit."""
    if not req_has_criteria(req):
        return []
    rows = []
    for item in col.find({"owner_id": owner_id, "status": {"$in": ["active", None]}}).limit(3000):
        scored = [m for m in score_units(item, req) if m["score"] >= min_score]
        if not scored:
            continue
        if per_unit:
            rows += [{"item": item, **m, "matches": [m]} for m in scored]
        else:
            rows.append({"item": item, **scored[0],
                         "matches": [{"score": m["score"], "reasons": m["reasons"], "unit": m["unit"]} for m in scored[:5]]})
    rows.sort(key=lambda r: -r["score"])
    return rows[:limit]


def browse_inventory(col, owner_id, q="", city="", limit=30, skip=0, property_type="", bhk="",
                     price_min=None, price_max=None, availability="available", project_id="", unit_no=""):
    """availability: available | hold | unreleased | sold | all.  Returns (items, total)."""
    live = availability == "available"
    query = {"owner_id": owner_id, "status": {"$in": ["active", None]} if live else {"$nin": ["deleted", "archived"]}}
    if city:
        query["city"] = {"$regex": re.escape(city[:60]), "$options": "i"}
    if project_id:
        query["project_id"] = project_id
    if property_type:
        query["property_type"] = {"$regex": re.escape(property_type[:40]), "$options": "i"}
    ql, un, bq = (q or "").strip().lower(), (unit_no or "").strip().lower(), _num(bhk)
    pmin, pmax = parse_amount(price_min), parse_amount(price_max)

    def unit_ok(item, u):
        if availability == "available" and not unit_available(item, u): return False
        if availability in ("hold", "unreleased") and unit_release(u) != availability: return False
        if availability == "sold" and unit_left(u) > 0: return False
        if un and un not in str(u.get("unit_no") or "").lower(): return False
        if bq is not None and unit_bhk(u) != bq: return False
        if pmin or pmax:
            lo, hi, _e = _unit_price_range(item, u)
            if lo is None or (pmin and hi < pmin) or (pmax and lo > pmax): return False
        return True

    def item_ok(item):
        if ql:
            hay = " ".join(str(item.get(k) or "") for k in ("headline", "city", "area", "project_name", "location")).lower()
            units_hay = " ".join(f"{u.get('unit_no', '')} {u.get('tower', '')}" for u in item_units(item)).lower()
            if ql not in hay and ql not in units_hay:
                return False
        return any(unit_ok(item, flat_unit(u)) for u in item_units(item))

    rows = [i for i in col.find(query).sort("created_at", -1).limit(3000) if item_ok(i)]
    return rows[skip:skip + limit], len(rows)