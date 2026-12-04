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
from datetime import datetime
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
    shutil.rmtree(os.path.join(media_root, "construction", owner_id), ignore_errors=True)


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