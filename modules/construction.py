"""
modules/construction.py — Construction Level Management
Developer accounts only (org_type == "developer").

Features: construction sites (map pin), stage tracking, raw-material records,
supplier records, progress photos, and linking sites to inventory.
Photos are saved under MEDIA_ROOT/construction/<owner_id>/ (outside the project folder).
"""
import os
import re
import shutil
import secrets
from datetime import datetime, timedelta
from functools import wraps

from bson import ObjectId
from bson.errors import InvalidId
from flask import jsonify, request, session

CONSTRUCTION_STAGES = [
    ("planning",   "Planning & Approvals"),
    ("excavation", "Site Clearing & Excavation"),
    ("foundation", "Foundation"),
    ("plinth",     "Plinth Beam & Backfilling"),
    ("structure",  "RCC Structure (Columns & Slabs)"),
    ("masonry",    "Brickwork / Masonry"),
    ("plaster",    "Plastering"),
    ("services",   "Plumbing & Electrical"),
    ("flooring",   "Flooring & Tiling"),
    ("finishing",  "Painting & Finishing"),
    ("handover",   "Final Inspection & Handover"),
]
PROJECT_TYPES = ["Residential", "Commercial", "Plotted Development", "Mixed Use", "Villa / Township", "Other"]


# ---------------- small helpers ----------------
def construction_enabled_for(user):
    return (user or {}).get("org_type") == "developer"


def _iso(v):
    return v.isoformat() if v else None


def _f(v, n):
    return str(v or "").strip()[:n]


def _num(v):
    try:
        return float(str(v).replace(",", "").strip())
    except (TypeError, ValueError):
        return None


def _date(v):
    v = str(v or "").strip()[:10]
    return v if re.fullmatch(r"\d{4}-\d{2}-\d{2}", v) else ""


def _new_stages():
    return [{"key": k, "label": l, "status": "pending", "started_at": None, "completed_at": None}
            for k, l in CONSTRUCTION_STAGES]


def _merge_stages(stages):
    old = {s.get("key"): s for s in (stages or [])}
    out = []
    for k, l in CONSTRUCTION_STAGES:
        o = old.get(k) or {}
        out.append({"key": k, "label": l, "status": o.get("status", "pending"),
                    "started_at": o.get("started_at"), "completed_at": o.get("completed_at")})
    return out


def _progress(stages):
    total = len(stages) or 1
    done = sum(1 for s in stages if s["status"] == "completed")
    cur = sum(1 for s in stages if s["status"] == "in_progress")
    return int(round((done + 0.5 * cur) / total * 100))


def _current(stages):
    for s in stages:
        if s["status"] == "in_progress":
            return s
    if stages and all(s["status"] == "completed" for s in stages):
        return {"key": "completed", "label": "Completed"}
    return None


def _site_status(stages):
    if stages and all(s["status"] == "completed" for s in stages):
        return "completed"
    if any(s["status"] in ("in_progress", "completed") for s in stages):
        return "in_progress"
    return "not_started"


def _ser_material(m, sup_names):
    qty = m.get("quantity") or 0
    rate = m.get("rate")
    sid = m.get("supplier_id", "")
    return {
        "id": m.get("id", ""), "name": m.get("name", ""), "quantity": qty, "unit": m.get("unit", ""),
        "rate": rate, "amount": round(qty * rate, 2) if rate is not None else None,
        "supplier_id": sid, "supplier_name": sup_names.get(sid) or m.get("supplier_name", ""),
        "date": m.get("date", ""), "note": m.get("note", ""), "created_at": _iso(m.get("created_at")),
    }


def _ser_site(s, names=None, sup_names=None, full=False):
    names, sup_names = names or {}, sup_names or {}
    stages = _merge_stages(s.get("stages"))
    cur = _current(stages)
    materials = [_ser_material(m, sup_names) for m in (s.get("materials") or [])]
    updates = s.get("updates") or []
    out = {
        "_id": str(s["_id"]), "name": s.get("name", ""), "project_type": s.get("project_type", ""),
        "address": s.get("address", ""), "city": s.get("city", ""),
        "lat": s.get("lat"), "lng": s.get("lng"),
        "start_date": s.get("start_date", ""), "expected_completion": s.get("expected_completion", ""),
        "contractor": s.get("contractor", ""), "contractor_phone": s.get("contractor_phone", ""),
        "notes": s.get("notes", ""),
        "inventory_ids": s.get("inventory_ids") or [],
        "inventory": [names[i] for i in (s.get("inventory_ids") or []) if i in names],
        "stages": [{**st, "started_at": _iso(st.get("started_at")), "completed_at": _iso(st.get("completed_at"))} for st in stages],
        "progress": _progress(stages), "status": _site_status(stages),
        "current_stage": cur["label"] if cur else "Not started",
        "current_stage_key": cur["key"] if cur else "",
        "materials_count": len(materials),
        "materials_total": round(sum(m["amount"] or 0 for m in materials), 2),
        "updates_count": len(updates),
        "created_at": _iso(s.get("created_at")), "updated_at": _iso(s.get("updated_at")),
    }
    if full:
        out["materials"] = materials
        out["updates"] = [{
            "id": u.get("id", ""), "at": _iso(u.get("at")), "by": u.get("by", ""),
            "title": u.get("title", ""), "note": u.get("note", ""), "photos": u.get("photos") or [],
        } for u in reversed(updates)]
    return out


def _ser_supplier(x):
    return {
        "_id": str(x["_id"]), "name": x.get("name", ""), "contact_person": x.get("contact_person", ""),
        "phone": x.get("phone", ""), "email": x.get("email", ""), "city": x.get("city", ""),
        "address": x.get("address", ""), "gst": x.get("gst", ""), "materials": x.get("materials", ""),
        "notes": x.get("notes", ""), "status": x.get("status", "active"), "created_at": _iso(x.get("created_at")),
    }


def _rm_media(media_root, url):
    try:
        if not (url or "").startswith("/media/construction/"):
            return
        full = os.path.abspath(os.path.join(media_root, *url[len("/media/"):].split("/")))
        if full.startswith(os.path.abspath(media_root) + os.sep) and os.path.isfile(full):
            os.remove(full)
    except Exception:
        pass


# ---------------- helpers used by app.py ----------------
def construction_links_by_inventory(db, owner_id):
    """{inventory_id: [{id, name, stage, progress}]} — shown as chips on Inventory cards."""
    out = {}
    for s in db["pravah-construction-sites"].find(
            {"owner_id": owner_id, "inventory_ids.0": {"$exists": True}}, {"name": 1, "stages": 1, "inventory_ids": 1}):
        stages = _merge_stages(s.get("stages"))
        cur = _current(stages)
        info = {"id": str(s["_id"]), "name": s.get("name", ""),
                "stage": cur["label"] if cur else "Not started", "progress": _progress(stages)}
        for i in s.get("inventory_ids") or []:
            out.setdefault(i, []).append(info)
    return out


def unlink_inventory_from_sites(db, owner_id, inv_id):
    db["pravah-construction-sites"].update_many(
        {"owner_id": owner_id, "inventory_ids": inv_id}, {"$pull": {"inventory_ids": inv_id}})


def purge_owner_construction(db, media_root, owner_id):
    db["pravah-construction-sites"].delete_many({"owner_id": owner_id})
    db["pravah-construction-suppliers"].delete_many({"owner_id": owner_id})
    for c in PROC_COLLECTIONS:
        db[c].delete_many({"owner_id": owner_id})
    shutil.rmtree(os.path.join(media_root, "construction", owner_id), ignore_errors=True)


# ---------------- procurement, stock & cost ----------------
import threading

PROC_COLLECTIONS = ("pravah-cons-activities", "pravah-cons-docs", "pravah-cons-stock")


def _key(x):
    return (x["material"].strip().lower(), x["unit"].strip().lower())


def _take(layers, q):
    cost = 0.0
    while q > 1e-9 and layers:
        t = min(q, layers[0][0])
        cost += t * layers[0][1]
        layers[0][0] -= t
        q -= t
        if layers[0][0] <= 1e-9:
            layers.pop(0)
    return cost


def _value(rows, method):
    """Replays one site's stock ledger using FIFO or weighted average."""
    out = {}
    for r in rows:
        s = out.setdefault(_key(r), {"material": r["material"], "unit": r["unit"], "qty": 0, "layers": [],
                                     "received": 0, "tin": 0, "tout": 0, "used_qty": 0, "consumed": 0})
        q, t = r["qty"], r["type"]
        if t in ("grn", "tin", "return"):
            if t == "return":
                rate = s["consumed"] / s["used_qty"] if s["used_qty"] else 0
                s["used_qty"] -= q
                s["consumed"] -= q * rate
            else:
                rate = r["rates"][method] if t == "tin" else r["rate"]
                s["received" if t == "grn" else "tin"] += q * rate
            s["qty"] += q
            s["layers"].append([q, rate])
            if method == "wavg":
                total = sum(a for a, _ in s["layers"])
                s["layers"] = [[total, sum(a * b for a, b in s["layers"]) / total]]
        else:
            cost = _take(s["layers"], q)
            s["qty"] -= q
            if t == "issue":
                s["used_qty"] += q
                s["consumed"] += cost
            else:
                s["tout"] += cost
    for s in out.values():
        s["value"] = sum(a * b for a, b in s["layers"])
    return out


def register_procurement(app, db, login_required, dev_required, current_user_id, current_actor_id):
    acts, docs, led = (db[c] for c in PROC_COLLECTIONS)
    sites, sups = db["pravah-construction-sites"], db["pravah-construction-suppliers"]
    lock = threading.RLock()
    for c in (acts, docs, led):
        try:
            c.create_index([("owner_id", 1), ("site_id", 1)])
        except Exception:
            pass

    def can_approve():
        if session.get("role") == "owner":
            return True
        aid = current_actor_id()
        m = db["pravah-team"].find_one({"_id": ObjectId(aid), "owner_id": current_user_id()}) if ObjectId.is_valid(aid) else None
        return bool(((m or {}).get("permissions") or {}).get("construction_approve"))

    def q(**kw):
        return {"owner_id": current_user_id(), **kw}

    def find(col, _id, **kw):
        d = col.find_one(q(_id=ObjectId(_id), **kw)) if ObjectId.is_valid(_id or "") else None
        if not d:
            raise ValueError("Record not found")
        return d

    def new(kind, sid, status, **kw):
        docs.insert_one(q(type=kind, site_id=sid, status=status, no=f"{kind.upper()}-{secrets.token_hex(3).upper()}",
                          at=datetime.utcnow(), by=session.get("username", ""), **kw))

    def post(sid, kind, line, qty, **kw):
        led.insert_one(q(site_id=sid, type=kind, material=line["material"], unit=line["unit"], qty=qty,
                         at=datetime.utcnow(), by=session.get("username", ""), **kw))

    def stock(sid, method="wavg"):
        return _value(led.find(q(site_id=sid)).sort("_id", 1), method)

    def num(v, label="Quantity", zero=False):
        n = _num(v)
        if n is None or not (0 <= n < 1e12) or (n == 0 and not zero):
            raise ValueError(f"{label} must be a valid {'non-negative' if zero else 'positive'} number")
        return n

    def nums(text, count, label):
        parts = [p for p in str(text or "").split(",") if p.strip()]
        if len(parts) != count:
            raise ValueError(f"{label}: enter {count} comma-separated value(s), in line order")
        return [num(p, label, True) for p in parts]

    def parse(text, size):
        out = []
        for row in str(text or "").splitlines():
            p = [x.strip() for x in row.split(",")]
            if not row.strip():
                continue
            if len(p) < size or not p[0] or not p[1]:
                raise ValueError(f"Check this line: {row}")
            out.append(p)
        return out

    def item(d):
        line = {"material": _f(d.get("material"), 100), "unit": _f(d.get("unit"), 20)}
        if not line["material"] or not line["unit"]:
            raise ValueError("Material and unit are required")
        return line

    def net_issued(sid, aid, key):
        return sum(r["qty"] if r["type"] == "issue" else -r["qty"]
                   for r in led.find(q(site_id=sid, activity_id=aid, type={"$in": ["issue", "return"]}))
                   if _key(r) == key)

    def act(sid, action, d):
        today = datetime.utcnow().strftime("%Y-%m-%d")
        if action == "activity":
            name, wbs, unit = _f(d.get("name"), 120), _f(d.get("wbs"), 30), _f(d.get("unit"), 20)
            start, end = _date(d.get("start")), _date(d.get("end"))
            if not (name and wbs and unit and start and end) or end < start:
                raise ValueError("WBS, name, unit and a valid start/end date are required")
            norms = [{"material": p[0], "unit": p[1], "per_unit": num(p[2], "Norm"),
                      "wastage": min(5, max(3, _num(p[3] if len(p) > 3 else 3) or 3))} for p in parse(d.get("norms"), 3)]
            if acts.find_one(q(site_id=sid, wbs=wbs)):
                raise ValueError("WBS code already used in this project")
            acts.insert_one(q(site_id=sid, name=name, wbs=wbs, unit=unit, start=start, end=end, norms=norms,
                              boq_qty=num(d.get("boq_qty"), "BOQ quantity"), done_qty=0))
        elif action == "progress":
            a = find(acts, d.get("id"), site_id=sid)
            done = num(d.get("done_qty"), "Done quantity", True)
            if done > a["boq_qty"]:
                raise ValueError("Done quantity cannot exceed BOQ quantity")
            acts.update_one({"_id": a["_id"]}, {"$set": {"done_qty": done}})
        elif action == "mr":
            a = find(acts, d.get("activity_id"), site_id=sid)
            lines = [{**item({"material": p[0], "unit": p[1]}), "qty": num(p[2])} for p in parse(d.get("lines"), 3)]
            if not lines:
                lines = [{"material": n["material"], "unit": n["unit"],
                          "qty": round(a["boq_qty"] * n["per_unit"] - net_issued(sid, str(a["_id"]), _key(n)), 3)} for n in a["norms"]]
                lines = [x for x in lines if x["qty"] > 0]
            if not lines:
                raise ValueError("Nothing to request for this activity")
            have = stock(sid)
            for x in lines:
                x["in_stock"] = round(have.get(_key(x), {}).get("qty", 0), 3)
                x["shortage"] = round(max(0, x["qty"] - x["in_stock"]), 3)
            short = [{"material": x["material"], "unit": x["unit"], "qty": x["shortage"]} for x in lines if x["shortage"]]
            new("mr", sid, "purchase_needed" if short else "in_stock", lines=lines, activity_id=str(a["_id"]))
            if short:
                new("pr", sid, "open", lines=short)
        elif action == "rfq":
            pr = find(docs, d.get("pr_id"), site_id=sid, type="pr", status="open")
            ids = [str(find(sups, i, status="active")["_id"]) for i in d.get("supplier_ids") or []]
            if not ids:
                raise ValueError("Select at least one supplier")
            docs.update_one({"_id": pr["_id"]}, {"$set": {"status": "rfq"}})
            new("rfq", sid, "open", lines=pr["lines"], supplier_ids=ids, quotes=[])
        elif action == "quote":
            r = find(docs, d.get("rfq_id"), site_id=sid, type="rfq", status="open")
            s = d.get("supplier_id")
            if s not in r["supplier_ids"]:
                raise ValueError("This supplier was not invited to the RFQ")
            rates = nums(d.get("rates"), len(r["lines"]), "Rates")
            entry = {"supplier_id": s, "supplier": find(sups, s)["name"], "rates": rates,
                     "days": int(num(d.get("days"), "Delivery days", True)),
                     "total": round(sum(a * x["qty"] for a, x in zip(rates, r["lines"])), 2)}
            docs.update_one({"_id": r["_id"]}, {"$set": {"quotes": [x for x in r["quotes"] if x["supplier_id"] != s] + [entry]}})
        elif action == "po":
            r = find(docs, d.get("rfq_id"), site_id=sid, type="rfq", status="open")
            x = next((x for x in r["quotes"] if x["supplier_id"] == d.get("supplier_id")), None)
            if not x:
                raise ValueError("Pick a supplier who has quoted")
            docs.update_one({"_id": r["_id"]}, {"$set": {"status": "ordered"}})
            new("po", sid, "open", supplier_id=x["supplier_id"], supplier=x["supplier"],
                due=(datetime.utcnow() + timedelta(days=min(x["days"], 3650))).strftime("%Y-%m-%d"),
                lines=[{**l, "rate": rate, "accepted": 0, "billed": 0} for l, rate in zip(r["lines"], x["rates"])])
        elif action == "gate":
            po = find(docs, d.get("po_id"), site_id=sid, type="po", status="open")
            n = len(po["lines"])
            challan, received = nums(d.get("challan"), n, "Challan qty"), nums(d.get("received"), n, "Received qty")
            waiting = list(docs.find(q(type="gate", po_id=str(po["_id"]), status="pending")))
            for i, l in enumerate(po["lines"]):
                left = l["qty"] - l["accepted"] - sum(g["received"][i] for g in waiting)
                if received[i] > left + 1e-9:
                    raise ValueError(f"{l['material']}: only {round(left, 3)} still due on this PO")
            if not _f(d.get("challan_no"), 50):
                raise ValueError("Challan number is required")
            new("gate", sid, "pending", po_id=str(po["_id"]), po_no=po["no"], challan=challan, received=received,
                lines=po["lines"], challan_no=_f(d.get("challan_no"), 50), vehicle=_f(d.get("vehicle"), 30), date=today)
        elif action == "qc":
            g = find(docs, d.get("gate_id"), site_id=sid, type="gate", status="pending")
            po = find(docs, g["po_id"], type="po")
            ok = nums(d.get("accepted"), len(po["lines"]), "Accepted qty")
            if any(a > r for a, r in zip(ok, g["received"])):
                raise ValueError("Accepted cannot exceed received")
            loss = []
            for i, l in enumerate(po["lines"]):
                rej, short = g["received"][i] - ok[i], max(0, g["challan"][i] - g["received"][i])
                if rej or short:
                    loss.append({"material": l["material"], "unit": l["unit"], "rejected": rej, "short": short,
                                 "qty": rej + short, "rate": l["rate"]})
                if ok[i]:
                    post(sid, "grn", l, ok[i], rate=l["rate"], ref=g["challan_no"])
                l["accepted"] += ok[i]
            docs.update_one({"_id": g["_id"]}, {"$set": {"status": "inspected"}})
            docs.update_one({"_id": po["_id"]}, {"$set": {"lines": po["lines"], "status":
                            "received" if all(l["accepted"] >= l["qty"] - 1e-9 for l in po["lines"]) else "open"}})
            new("grn", sid, "done", po_id=g["po_id"], po_no=po["no"], supplier_id=po["supplier_id"],
                supplier=po["supplier"], due=po["due"], date=g["date"], received=sum(g["received"]),
                rejected=sum(g["received"]) - sum(ok), short=sum(x["short"] for x in loss),
                amount=round(sum(a * l["rate"] for a, l in zip(ok, po["lines"])), 2))
            if loss:
                new("dn", sid, "raised", po_no=po["no"], supplier=po["supplier"], lines=loss,
                    amount=round(sum(x["qty"] * x["rate"] for x in loss), 2))
        elif action == "invoice":
            po = find(docs, d.get("po_id"), site_id=sid, type="po")
            inv_no = _f(d.get("invoice_no"), 50)
            if not inv_no or docs.find_one(q(type="inv", supplier_id=po["supplier_id"], invoice_no=inv_no, status="matched")):
                raise ValueError("Enter a new invoice number for this supplier")
            qty, rate = nums(d.get("qtys"), len(po["lines"]), "Billed qty"), nums(d.get("rates"), len(po["lines"]), "Billed rates")
            issues = []
            for i, l in enumerate(po["lines"]):
                if qty[i] > l["accepted"] - l["billed"] + 1e-9:
                    issues.append(f"{l['material']}: billed qty is more than unbilled GRN qty")
                if qty[i] and rate[i] > l["rate"] + 0.01:
                    issues.append(f"{l['material']}: rate is higher than PO")
            if not issues:
                for l, n in zip(po["lines"], qty):
                    l["billed"] += n
                docs.update_one({"_id": po["_id"]}, {"$set": {"lines": po["lines"]}})
            new("inv", sid, "on_hold" if issues else "matched", invoice_no=inv_no, po_no=po["no"],
                supplier_id=po["supplier_id"], supplier=po["supplier"], issues=issues,
                amount=round(sum(a * b for a, b in zip(qty, rate)), 2))
        elif action in ("issue", "return"):
            a, line = find(acts, d.get("activity_id"), site_id=sid), item(d)
            qty, aid, key = num(d.get("qty")), str(a["_id"]), _key(line)
            used = net_issued(sid, aid, key)
            if action == "return":
                if qty > used + 1e-9:
                    raise ValueError("Return is more than the quantity issued")
                return post(sid, "return", line, qty, activity_id=aid)
            if qty > stock(sid).get(key, {}).get("qty", 0) + 1e-9:
                raise ValueError("Not enough stock at this site")
            allowed = sum(a["boq_qty"] * n["per_unit"] * (1 + n["wastage"] / 100) for n in a["norms"] if _key(n) == key)
            if used + qty > allowed + 1e-9:
                new("excess", sid, "pending", activity_id=aid, activity=a["name"], qty=qty,
                    excess=round(used + qty - allowed, 3), **line)
            else:
                post(sid, "issue", line, qty, activity_id=aid)
        elif action == "approve":
            if not can_approve():
                raise ValueError("Only the owner or a construction approver can do this")
            x = find(docs, d.get("doc_id"), site_id=sid, type="excess", status="pending")
            yes = d.get("decision") == "approve"
            if yes:
                if x["qty"] > stock(sid).get(_key(x), {}).get("qty", 0) + 1e-9:
                    raise ValueError("Not enough stock at this site")
                post(sid, "issue", x, x["qty"], activity_id=x["activity_id"])
            docs.update_one({"_id": x["_id"]}, {"$set": {"status": "approved" if yes else "rejected",
                                                         "decided_by": session.get("username", "")}})
        elif action == "transfer":
            to = str(find(sites, d.get("to_site_id"))["_id"])
            line, qty = item(d), num(d.get("qty"))
            rates = {}
            for m in ("fifo", "wavg"):
                s = stock(sid, m).get(_key(line))
                if to == sid or not s or qty > s["qty"] + 1e-9:
                    raise ValueError("Choose another site and a quantity within stock")
                rates[m] = _take([l[:] for l in s["layers"]], qty) / qty
            post(sid, "tout", line, qty, other_site=to)
            post(to, "tin", line, qty, other_site=sid, rates=rates)
        else:
            raise ValueError("Unknown action")

    def supplier_performance():
        rows = []
        grns, rfqs = list(docs.find(q(type="grn"))), list(docs.find(q(type="rfq")))
        for s in sups.find(q()):
            i = str(s["_id"])
            g = [x for x in grns if x["supplier_id"] == i]
            gaps = [(x["total"] / low - 1) * 100 for r in rfqs
                    for low in [min((y["total"] for y in r["quotes"]), default=0)]
                    for x in r["quotes"] if x["supplier_id"] == i and low]
            got = sum(x["received"] for x in g)
            rows.append({"name": s["name"], "deliveries": len(g),
                         "on_time": round(100 * sum(x["date"] <= x["due"] for x in g) / len(g)) if g else None,
                         "rejection": round(100 * sum(x["rejected"] for x in g) / got, 1) if got else None,
                         "short": round(sum(x["short"] for x in g), 3),
                         "price_gap": round(sum(gaps) / len(gaps), 1) if gaps else None})
        return rows

    @app.route("/api/construction/proc/<site_id>", methods=["GET"])
    @login_required
    @dev_required
    def api_cons_proc(site_id):
        try:
            find(sites, site_id)
        except ValueError as e:
            return jsonify({"error": str(e)}), 404
        method = "fifo" if request.args.get("method") == "fifo" else "wavg"
        today = datetime.utcnow().strftime("%Y-%m-%d")
        activities, alerts = [], []
        for a in acts.find(q(site_id=site_id)).sort("wbs", 1):
            aid = str(a["_id"])
            mats = []
            for n in a["norms"]:
                used, theory = net_issued(site_id, aid, _key(n)), a["done_qty"] * n["per_unit"]
                waste = round((used - theory) / theory * 100, 1) if theory else None
                if waste is not None and waste > n["wastage"]:
                    alerts.append(f"{a['wbs']} {a['name']}: {n['material']} wastage {waste}% (allowed {n['wastage']}%)")
                mats.append({"material": n["material"], "unit": n["unit"], "required": round(a["boq_qty"] * n["per_unit"], 3),
                             "used": round(used, 3), "wastage": waste})
            pct = round(a["done_qty"] / a["boq_qty"] * 100)
            activities.append({"id": aid, "wbs": a["wbs"], "name": a["name"], "start": a["start"], "end": a["end"],
                               "boq_qty": a["boq_qty"], "done_qty": a["done_qty"], "unit": a["unit"],
                               "progress": pct, "delayed": a["end"] < today and pct < 100, "materials": mats})
        rows = list(stock(site_id, method).values())
        total = {k: round(sum(r[k] for r in rows), 2) for k in ("received", "tin", "tout", "consumed", "value")}
        records = list(docs.find(q(site_id=site_id)).sort("_id", -1))
        total["invoiced"] = round(sum(x["amount"] for x in records if x["type"] == "inv" and x["status"] == "matched"), 2)
        total["difference"] = round(total["received"] + total["tin"] - total["tout"] - total["consumed"] - total["value"], 2)
        for x in records:
            x["id"], x["at"] = str(x.pop("_id")), _iso(x["at"])
            x.pop("owner_id", None)
        return jsonify({
            "activities": activities, "alerts": alerts, "docs": records, "cost": total, "can_approve": can_approve(),
            "stock": [{"material": r["material"], "unit": r["unit"], "qty": round(r["qty"], 3),
                       "value": round(r["value"], 2), "consumed": round(r["consumed"], 2)} for r in rows],
            "performance": supplier_performance(),
        })

    @app.route("/api/construction/proc/<site_id>/<action>", methods=["POST"])
    @login_required
    @dev_required
    def api_cons_proc_action(site_id, action):
        try:
            with lock:
                find(sites, site_id)
                act(site_id, action, request.get_json(silent=True) or {})
        except ValueError as e:
            return jsonify({"error": str(e)}), 400
        return jsonify({"ok": True})


# ---------------- routes ----------------
def register_construction(app, db, login_required, current_user_id, current_actor_id, media_root, save_media):
    sites_col = db["pravah-construction-sites"]
    sup_col = db["pravah-construction-suppliers"]
    users_col = db["pravah-users"]
    inv_col = db["pravah-inventory"]
    try:
        sites_col.create_index([("owner_id", 1), ("created_at", -1)])
        sup_col.create_index([("owner_id", 1), ("name", 1)])
    except Exception:
        pass

    def dev_required(view):
        @wraps(view)
        def wrapped(*args, **kwargs):
            try:
                user = users_col.find_one({"_id": ObjectId(current_user_id())}, {"org_type": 1})
            except (InvalidId, TypeError):
                user = None
            if not construction_enabled_for(user):
                return jsonify({"error": "Construction management is available for Developer accounts only"}), 403
            return view(*args, **kwargs)
        return wrapped

    def _oid(v):
        try:
            return ObjectId(v)
        except (InvalidId, TypeError):
            return None

    def _site(site_id):
        oid = _oid(site_id)
        return sites_col.find_one({"_id": oid, "owner_id": current_user_id()}) if oid else None

    def _inv_names(rows):
        ids = {i for r in rows for i in (r.get("inventory_ids") or [])}
        oids = [ObjectId(i) for i in ids if ObjectId.is_valid(i)]
        if not oids:
            return {}
        return {str(d["_id"]): {"id": str(d["_id"]), "headline": d.get("headline", ""), "city": d.get("city", "")}
                for d in inv_col.find({"_id": {"$in": oids}, "owner_id": current_user_id()}, {"headline": 1, "city": 1})}

    def _sup_names():
        return {str(x["_id"]): x.get("name", "") for x in sup_col.find({"owner_id": current_user_id()}, {"name": 1})}

    def _clean_photos(v):
        prefix = f"/media/construction/{current_user_id()}/"
        return [p for p in (v or []) if isinstance(p, str) and p.startswith(prefix)][:6]

    # ---------- sites ----------
    def _clean_site(data):
        name = _f(data.get("name"), 120)
        if not name:
            return None, "Site name is required"
        lat, lng = _num(data.get("lat")), _num(data.get("lng"))
        if lat is None or lng is None or not (-90 <= lat <= 90) or not (-180 <= lng <= 180):
            return None, "Drop a pin on the map to mark the site location"
        ptype = _f(data.get("project_type"), 40)
        ids = []
        for x in (data.get("inventory_ids") or [])[:50]:
            if isinstance(x, str) and ObjectId.is_valid(x) and x not in ids:
                ids.append(x)
        if ids:
            valid = {str(d["_id"]) for d in inv_col.find(
                {"owner_id": current_user_id(), "_id": {"$in": [ObjectId(i) for i in ids]}, "status": {"$ne": "deleted"}}, {"_id": 1})}
            ids = [i for i in ids if i in valid]
        return {
            "name": name, "project_type": ptype if ptype in PROJECT_TYPES else "Other",
            "address": _f(data.get("address"), 300), "city": _f(data.get("city"), 80),
            "lat": round(lat, 7), "lng": round(lng, 7),
            "start_date": _date(data.get("start_date")), "expected_completion": _date(data.get("expected_completion")),
            "contractor": _f(data.get("contractor"), 100), "contractor_phone": _f(data.get("contractor_phone"), 30),
            "notes": _f(data.get("notes"), 2000), "inventory_ids": ids,
        }, ""

    @app.route("/api/construction/sites", methods=["GET"])
    @login_required
    @dev_required
    def api_cons_sites():
        rows = list(sites_col.find({"owner_id": current_user_id()}).sort("created_at", -1))
        names = _inv_names(rows)
        return jsonify({
            "sites": [_ser_site(s, names) for s in rows],
            "stages": [{"key": k, "label": l} for k, l in CONSTRUCTION_STAGES],
            "project_types": PROJECT_TYPES,
        })

    @app.route("/api/construction/sites", methods=["POST"])
    @login_required
    @dev_required
    def api_cons_site_create():
        fields, err = _clean_site(request.get_json(silent=True) or {})
        if err:
            return jsonify({"error": err}), 400
        if sites_col.count_documents({"owner_id": current_user_id()}) >= 500:
            return jsonify({"error": "You can keep up to 500 construction sites"}), 400
        now = datetime.utcnow()
        fields.update({"owner_id": current_user_id(), "stages": _new_stages(), "updates": [], "materials": [],
                       "created_by": session.get("username", ""), "created_at": now, "updated_at": now})
        res = sites_col.insert_one(fields)
        s = sites_col.find_one({"_id": res.inserted_id})
        return jsonify({"site": _ser_site(s, _inv_names([s]), full=True)}), 201

    @app.route("/api/construction/sites/<site_id>", methods=["GET"])
    @login_required
    @dev_required
    def api_cons_site_get(site_id):
        s = _site(site_id)
        if not s:
            return jsonify({"error": "Site not found"}), 404
        return jsonify({"site": _ser_site(s, _inv_names([s]), _sup_names(), full=True)})

    @app.route("/api/construction/sites/<site_id>", methods=["PATCH", "PUT"])
    @login_required
    @dev_required
    def api_cons_site_update(site_id):
        s = _site(site_id)
        if not s:
            return jsonify({"error": "Site not found"}), 404
        fields, err = _clean_site(request.get_json(silent=True) or {})
        if err:
            return jsonify({"error": err}), 400
        fields["updated_at"] = datetime.utcnow()
        sites_col.update_one({"_id": s["_id"]}, {"$set": fields})
        s = sites_col.find_one({"_id": s["_id"]})
        return jsonify({"site": _ser_site(s, _inv_names([s]), _sup_names(), full=True)})

    @app.route("/api/construction/sites/<site_id>", methods=["DELETE"])
    @login_required
    @dev_required
    def api_cons_site_delete(site_id):
        s = _site(site_id)
        if not s:
            return jsonify({"error": "Site not found"}), 404
        for u in (s.get("updates") or []):
            for p in (u.get("photos") or []):
                _rm_media(media_root, p)
        sites_col.delete_one({"_id": s["_id"]})
        for c in PROC_COLLECTIONS:
            db[c].delete_many({"owner_id": current_user_id(), "site_id": site_id})
        return jsonify({"deleted": True})

    # ---------- stage / progress update ----------
    @app.route("/api/construction/sites/<site_id>/stage", methods=["POST"])
    @login_required
    @dev_required
    def api_cons_stage(site_id):
        s = _site(site_id)
        if not s:
            return jsonify({"error": "Site not found"}), 404
        data = request.get_json(silent=True) or {}
        key = _f(data.get("stage_key"), 40)
        note = _f(data.get("note"), 1000)
        photos = _clean_photos(data.get("photos"))
        if not key and not note and not photos:
            return jsonify({"error": "Pick a stage or write a note"}), 400

        stages = _merge_stages(s.get("stages"))
        keys = [x["key"] for x in stages]
        now = datetime.utcnow()
        if key:
            if key == "completed":
                idx = len(stages)
            elif key in keys:
                idx = keys.index(key)
            else:
                return jsonify({"error": "Unknown stage"}), 400
            for i, st in enumerate(stages):
                if i < idx:
                    if st["status"] != "completed":
                        st["started_at"] = st.get("started_at") or now
                        st["completed_at"] = now
                    st["status"] = "completed"
                elif i == idx:
                    if st["status"] != "in_progress":
                        st["started_at"] = now
                    st["completed_at"] = None
                    st["status"] = "in_progress"
                else:
                    st["status"], st["started_at"], st["completed_at"] = "pending", None, None
            title = "Project completed" if key == "completed" else f"Moved to stage: {stages[idx]['label']}"
        else:
            cur = _current(stages)
            title = f"Note added — {cur['label']}" if cur else "Note added"

        entry = {"id": secrets.token_hex(5), "at": now, "by": session.get("username", ""),
                 "title": title, "note": note, "photos": photos}
        upd = {"$push": {"updates": {"$each": [entry], "$slice": -300}}, "$set": {"updated_at": now}}
        if key:
            upd["$set"]["stages"] = stages
        sites_col.update_one({"_id": s["_id"]}, upd)
        s = sites_col.find_one({"_id": s["_id"]})
        return jsonify({"site": _ser_site(s, _inv_names([s]), _sup_names(), full=True)})

    # ---------- raw materials (records) ----------
    def _clean_material(data):
        name = _f(data.get("name"), 100)
        qty = _num(data.get("quantity"))
        if not name:
            return None, "Material name is required"
        if qty is None or qty < 0:
            return None, "Enter a valid quantity"
        rate = _num(data.get("rate")) if str(data.get("rate") or "").strip() else None
        if rate is not None and rate < 0:
            return None, "Rate cannot be negative"
        sid, sname = _f(data.get("supplier_id"), 30), ""
        if sid:
            sup = sup_col.find_one({"_id": _oid(sid) or ObjectId(), "owner_id": current_user_id()})
            if not sup:
                return None, "Supplier not found"
            sname = sup.get("name", "")
        return {"name": name, "quantity": qty, "unit": _f(data.get("unit"), 20) or "units", "rate": rate,
                "supplier_id": sid, "supplier_name": sname,
                "date": _date(data.get("date")) or datetime.utcnow().strftime("%Y-%m-%d"),
                "note": _f(data.get("note"), 500)}, ""

    @app.route("/api/construction/sites/<site_id>/materials", methods=["POST"])
    @login_required
    @dev_required
    def api_cons_material_add(site_id):
        s = _site(site_id)
        if not s:
            return jsonify({"error": "Site not found"}), 404
        if len(s.get("materials") or []) >= 1000:
            return jsonify({"error": "Material record limit reached for this site"}), 400
        m, err = _clean_material(request.get_json(silent=True) or {})
        if err:
            return jsonify({"error": err}), 400
        m.update({"id": secrets.token_hex(5), "created_at": datetime.utcnow(), "added_by": session.get("username", "")})
        sites_col.update_one({"_id": s["_id"]}, {"$push": {"materials": m}, "$set": {"updated_at": datetime.utcnow()}})
        return jsonify({"added": True}), 201

    @app.route("/api/construction/sites/<site_id>/materials/<mid>", methods=["PATCH", "PUT"])
    @login_required
    @dev_required
    def api_cons_material_update(site_id, mid):
        s = _site(site_id)
        if not s:
            return jsonify({"error": "Site not found"}), 404
        m, err = _clean_material(request.get_json(silent=True) or {})
        if err:
            return jsonify({"error": err}), 400
        sets = {f"materials.$.{k}": v for k, v in m.items()}
        sets["updated_at"] = datetime.utcnow()
        res = sites_col.update_one({"_id": s["_id"], "materials.id": mid}, {"$set": sets})
        if res.matched_count == 0:
            return jsonify({"error": "Material record not found"}), 404
        return jsonify({"updated": True})

    @app.route("/api/construction/sites/<site_id>/materials/<mid>", methods=["DELETE"])
    @login_required
    @dev_required
    def api_cons_material_delete(site_id, mid):
        s = _site(site_id)
        if not s:
            return jsonify({"error": "Site not found"}), 404
        sites_col.update_one({"_id": s["_id"]}, {"$pull": {"materials": {"id": mid}}, "$set": {"updated_at": datetime.utcnow()}})
        return jsonify({"deleted": True})

    # ---------- suppliers ----------
    def _clean_supplier(data):
        name = _f(data.get("name"), 120)
        if not name:
            return None, "Supplier name is required"
        return {
            "name": name, "contact_person": _f(data.get("contact_person"), 100), "phone": _f(data.get("phone"), 30),
            "email": _f(data.get("email"), 120).lower(), "city": _f(data.get("city"), 80),
            "address": _f(data.get("address"), 300), "gst": _f(data.get("gst"), 30).upper(),
            "materials": _f(data.get("materials"), 300), "notes": _f(data.get("notes"), 1000),
            "status": "inactive" if data.get("status") == "inactive" else "active",
        }, ""

    @app.route("/api/construction/suppliers", methods=["GET"])
    @login_required
    @dev_required
    def api_cons_suppliers():
        rows = sup_col.find({"owner_id": current_user_id()}).sort("name", 1)
        return jsonify({"suppliers": [_ser_supplier(x) for x in rows]})

    @app.route("/api/construction/suppliers", methods=["POST"])
    @login_required
    @dev_required
    def api_cons_supplier_add():
        f, err = _clean_supplier(request.get_json(silent=True) or {})
        if err:
            return jsonify({"error": err}), 400
        if sup_col.count_documents({"owner_id": current_user_id()}) >= 1000:
            return jsonify({"error": "Supplier limit reached"}), 400
        f.update({"owner_id": current_user_id(), "created_at": datetime.utcnow()})
        res = sup_col.insert_one(f)
        return jsonify({"supplier": _ser_supplier(sup_col.find_one({"_id": res.inserted_id}))}), 201

    @app.route("/api/construction/suppliers/<sid>", methods=["PATCH", "PUT"])
    @login_required
    @dev_required
    def api_cons_supplier_update(sid):
        oid = _oid(sid)
        f, err = _clean_supplier(request.get_json(silent=True) or {})
        if err:
            return jsonify({"error": err}), 400
        if not oid or sup_col.update_one({"_id": oid, "owner_id": current_user_id()}, {"$set": f}).matched_count == 0:
            return jsonify({"error": "Supplier not found"}), 404
        return jsonify({"supplier": _ser_supplier(sup_col.find_one({"_id": oid}))})

    @app.route("/api/construction/suppliers/<sid>", methods=["DELETE"])
    @login_required
    @dev_required
    def api_cons_supplier_delete(sid):
        oid = _oid(sid)
        if not oid or sup_col.delete_one({"_id": oid, "owner_id": current_user_id()}).deleted_count == 0:
            return jsonify({"error": "Supplier not found"}), 404
        return jsonify({"deleted": True})   # material records keep the supplier name they were saved with

    # ---------- inventory options + photo upload ----------
    @app.route("/api/construction/inventory-options", methods=["GET"])
    @login_required
    @dev_required
    def api_cons_inventory_options():
        rows = inv_col.find({"owner_id": current_user_id(), "status": {"$ne": "deleted"}}).sort("created_at", -1)
        return jsonify({"items": [{
            "id": str(i["_id"]), "headline": i.get("headline", ""), "city": i.get("city", ""),
            "area": i.get("area", ""), "kind": i.get("kind", "single"),
        } for i in rows]})

    @app.route("/api/construction/upload", methods=["POST"])
    @login_required
    @dev_required
    def api_cons_upload():
        f = request.files.get("file")
        if not f or not f.filename:
            return jsonify({"error": "No photo selected"}), 400
        res = save_media(f, current_user_id(), "construction")
        if not res.get("success"):
            return jsonify({"error": res.get("error", "Upload failed")}), 400
        if res.get("kind") != "image":
            _rm_media(media_root, res.get("url", ""))
            return jsonify({"error": "Only image files can be attached"}), 400
        return jsonify({"url": res["url"], "name": res.get("name", "")})

    register_procurement(app, db, login_required, dev_required, current_user_id, current_actor_id)