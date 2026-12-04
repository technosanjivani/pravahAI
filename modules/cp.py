"""
modules/cp.py — Channel Partner management
Visible/usable only for accounts whose org_type is "developer" or "mandate_firm".

Routes (all under /api/channel-partners):
  GET    /                       list (with booked-lead counts)
  POST   /                       create
  GET    /options                active CPs for the "tag channel partner" picker
  GET    /<id>                   one partner + the leads booked through them
  PATCH  /<id>                   edit
  DELETE /<id>                   delete (blocked while leads are booked through it)
  POST   /<id>/documents         upload PAN / Aadhaar / RERA ... (multipart: kind, file[])
  GET    /<id>/documents/<doc>   view / download (login required, never public)
  DELETE /<id>/documents/<doc>   remove a document
"""
import os
import re
import secrets
import shutil
import mimetypes
from datetime import datetime
from functools import wraps

from bson import ObjectId
from bson.errors import InvalidId
from flask import jsonify, request, send_file

CP_ORG_TYPES = {"developer", "mandate_firm"}
LEGACY_DEVELOPER_TYPES = {"builder", "developer_builder"}      # merged into "developer"
CP_STATUSES = {"active", "inactive"}
CP_DOC_KINDS = {
    "pan": "PAN card", "aadhaar": "Aadhaar card", "rera": "RERA certificate",
    "gst": "GST certificate", "agreement": "Agreement / MoU", "other": "Other",
}
CP_DOC_EXT = {"pdf", "jpg", "jpeg", "png", "webp"}
CP_DOC_MAX_MB = 10
CP_MAX_DOCS = 30
PRIVATE_DIR = "_private"          # app.py's /media route refuses anything under this folder

_EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


def normalize_org_type(v):
    v = (v or "").strip()
    return "developer" if v in LEGACY_DEVELOPER_TYPES else v


def cp_enabled_for(user):
    return normalize_org_type((user or {}).get("org_type")) in CP_ORG_TYPES


def resolve_cp_for_booking(db, owner_id, cp_id):
    """Returns the CP doc if this account may use channel partners and the CP belongs to it, else None."""
    if not cp_id or not ObjectId.is_valid(str(cp_id)):
        return None
    try:
        owner = db["pravah-users"].find_one({"_id": ObjectId(owner_id)}, {"org_type": 1})
    except (InvalidId, TypeError):
        return None
    if not cp_enabled_for(owner):
        return None
    return db["pravah-channel-partners"].find_one({"_id": ObjectId(str(cp_id)), "owner_id": owner_id})


def purge_owner_cp(db, media_root, owner_id):
    """Used when an admin deletes a customer account."""
    try:
        db["pravah-channel-partners"].delete_many({"owner_id": owner_id})
        shutil.rmtree(os.path.join(media_root, PRIVATE_DIR, "cp", str(owner_id)), ignore_errors=True)
    except Exception as e:
        print(f"[CP] purge failed for {owner_id}: {e}", flush=True)


def _iso(v):
    return v.isoformat() if v else None


def _ser(c, bookings=0):
    cid = str(c["_id"])
    docs = [{
        "id": d.get("id", ""), "kind": d.get("kind", "other"),
        "kind_label": CP_DOC_KINDS.get(d.get("kind", "other"), "Other"),
        "name": d.get("name", ""), "size": d.get("size", 0),
        "uploaded_at": _iso(d.get("uploaded_at")),
        "url": f"/api/channel-partners/{cid}/documents/{d.get('id', '')}",
    } for d in (c.get("documents") or [])]
    return {
        "_id": cid, "name": c.get("name", ""), "phone": c.get("phone", ""),
        "business_name": c.get("business_name", ""), "email": c.get("email", ""),
        "website": c.get("website", ""), "city": c.get("city", ""), "notes": c.get("notes", ""),
        "rera": c.get("rera") or [], "status": c.get("status", "active"),
        "documents": docs, "bookings": int(bookings or 0),
        "created_at": _iso(c.get("created_at")), "updated_at": _iso(c.get("updated_at")),
    }


def _clean(data):
    """-> (fields, error)"""
    name = (data.get("name") or "").strip()[:120]
    phone = (data.get("phone") or "").strip()[:30]
    if not name:
        return None, "Name is required"
    digits = re.sub(r"\D", "", phone)
    if len(digits) < 6:
        return None, "A valid phone number is required"
    email = (data.get("email") or "").strip().lower()[:120]
    if email and not _EMAIL_RE.match(email):
        return None, "Enter a valid email address"
    website = (data.get("website") or "").strip()[:200]
    if website and not re.match(r"^https?://", website, re.I):
        website = "https://" + website
    status = data.get("status") if data.get("status") in CP_STATUSES else "active"

    rera, seen = [], set()
    for r in (data.get("rera") or [])[:20]:
        if not isinstance(r, dict):
            continue
        num = (r.get("number") or "").strip()[:60]
        if not num or num.lower() in seen:
            continue
        seen.add(num.lower())
        rera.append({"number": num, "state": (r.get("state") or "").strip()[:60]})

    return {
        "name": name, "phone": phone, "phone_key": digits[-10:],
        "business_name": (data.get("business_name") or "").strip()[:150],
        "email": email, "website": website,
        "city": (data.get("city") or "").strip()[:80],
        "notes": (data.get("notes") or "").strip()[:2000],
        "rera": rera, "status": status,
    }, ""


def register_cp(app, db, login_required, current_user_id, media_root):
    cps = db["pravah-channel-partners"]
    leads = db["pravah-leads"]
    users = db["pravah-users"]
    try:
        cps.create_index([("owner_id", 1), ("created_at", -1)])
        cps.create_index([("owner_id", 1), ("phone_key", 1)])
        leads.create_index([("owner_id", 1), ("booked_cp_id", 1)])
    except Exception:
        pass

    def cp_access(view):
        """Only Developer / Mandate Firm accounts may use channel partners."""
        @wraps(view)
        def wrapped(*args, **kwargs):
            try:
                owner = users.find_one({"_id": ObjectId(current_user_id())}, {"org_type": 1})
            except (InvalidId, TypeError):
                owner = None
            if not owner or not cp_enabled_for(owner):
                return jsonify({"error": "Channel partner management is available only for Developer and Mandate Firm accounts.",
                                "cp_not_available": True}), 403
            return view(*args, **kwargs)
        return wrapped

    def _get(cp_id):
        try:
            return cps.find_one({"_id": ObjectId(cp_id), "owner_id": current_user_id()})
        except InvalidId:
            return None

    def _booked_count(cp_id):
        return leads.count_documents({"owner_id": current_user_id(), "booked_cp_id": cp_id})

    def _phone_taken(owner_id, phone_key, exclude=None):
        q = {"owner_id": owner_id, "phone_key": phone_key}
        if exclude:
            q["_id"] = {"$ne": exclude}
        return cps.find_one(q, {"_id": 1})

    # ---------------- list / create ----------------
    @app.route("/api/channel-partners", methods=["GET"])
    @login_required
    @cp_access
    def api_cp_list():
        owner_id = current_user_id()
        rows = list(cps.find({"owner_id": owner_id}).sort("created_at", -1).limit(2000))
        ids = [str(r["_id"]) for r in rows]
        counts = {}
        if ids:
            for g in leads.aggregate([
                {"$match": {"owner_id": owner_id, "booked_cp_id": {"$in": ids}}},
                {"$group": {"_id": "$booked_cp_id", "n": {"$sum": 1}}},
            ]):
                counts[g["_id"]] = g["n"]
        return jsonify({"partners": [_ser(r, counts.get(str(r["_id"]), 0)) for r in rows]})

    @app.route("/api/channel-partners", methods=["POST"])
    @login_required
    @cp_access
    def api_cp_create():
        owner_id = current_user_id()
        f, err = _clean(request.get_json(silent=True) or {})
        if err:
            return jsonify({"error": err}), 400
        if _phone_taken(owner_id, f["phone_key"]):
            return jsonify({"error": "A channel partner with this phone number already exists"}), 400
        now = datetime.utcnow()
        f.update({"owner_id": owner_id, "documents": [], "created_by": current_user_id(),
                  "created_at": now, "updated_at": now})
        res = cps.insert_one(f)
        return jsonify({"partner": _ser(cps.find_one({"_id": res.inserted_id}))}), 201

    # ---------------- options for the booking picker (active partners only) ----------------
    @app.route("/api/channel-partners/options", methods=["GET"])
    @login_required
    @cp_access
    def api_cp_options():
        rows = cps.find({"owner_id": current_user_id(), "status": {"$ne": "inactive"}},
                        {"name": 1, "business_name": 1, "phone": 1}).sort("name", 1)
        return jsonify({"partners": [{"_id": str(r["_id"]), "name": r.get("name", ""),
                                      "business_name": r.get("business_name", ""), "phone": r.get("phone", "")} for r in rows]})

    # ---------------- one partner / edit / delete ----------------
    @app.route("/api/channel-partners/<cp_id>", methods=["GET"])
    @login_required
    @cp_access
    def api_cp_get(cp_id):
        cp = _get(cp_id)
        if not cp:
            return jsonify({"error": "Channel partner not found"}), 404
        booked = []
        for l in leads.find({"owner_id": current_user_id(), "booked_cp_id": cp_id}).sort("booked_cp_at", -1).limit(200):
            a = next((x for x in (l.get("inventory_assignments") or []) if x.get("booked")), None) or {}
            booked.append({"lead_id": str(l["_id"]), "name": l.get("name", ""), "phone": l.get("phone", ""),
                           "property": a.get("headline", ""), "unit": a.get("unit_label", ""),
                           "booked_at": _iso(l.get("booked_cp_at"))})
        return jsonify({"partner": _ser(cp, len(booked)), "booked_leads": booked})

    @app.route("/api/channel-partners/<cp_id>", methods=["PATCH", "PUT"])
    @login_required
    @cp_access
    def api_cp_update(cp_id):
        cp = _get(cp_id)
        if not cp:
            return jsonify({"error": "Channel partner not found"}), 404
        f, err = _clean(request.get_json(silent=True) or {})
        if err:
            return jsonify({"error": err}), 400
        if _phone_taken(current_user_id(), f["phone_key"], exclude=cp["_id"]):
            return jsonify({"error": "Another channel partner already has this phone number"}), 400
        f["updated_at"] = datetime.utcnow()
        cps.update_one({"_id": cp["_id"]}, {"$set": f})
        # keep the name shown on booked leads in sync
        if f["name"] != cp.get("name"):
            leads.update_many({"owner_id": current_user_id(), "booked_cp_id": cp_id}, {"$set": {"booked_cp_name": f["name"]}})
        return jsonify({"partner": _ser(cps.find_one({"_id": cp["_id"]}), _booked_count(cp_id))})

    @app.route("/api/channel-partners/<cp_id>", methods=["DELETE"])
    @login_required
    @cp_access
    def api_cp_delete(cp_id):
        cp = _get(cp_id)
        if not cp:
            return jsonify({"error": "Channel partner not found"}), 404
        n = _booked_count(cp_id)
        if n:
            return jsonify({"error": f"{n} booked lead(s) are tagged to this partner. Mark the partner Inactive instead of deleting it."}), 400
        cps.delete_one({"_id": cp["_id"]})
        shutil.rmtree(os.path.join(media_root, PRIVATE_DIR, "cp", current_user_id(), cp_id), ignore_errors=True)
        return jsonify({"deleted": True})

    # ---------------- documents ----------------
    @app.route("/api/channel-partners/<cp_id>/documents", methods=["POST"])
    @login_required
    @cp_access
    def api_cp_upload_doc(cp_id):
        owner_id = current_user_id()
        cp = _get(cp_id)
        if not cp:
            return jsonify({"error": "Channel partner not found"}), 404
        kind = request.form.get("kind", "other")
        if kind not in CP_DOC_KINDS:
            kind = "other"
        files = [f for f in (request.files.getlist("file") + request.files.getlist("files")) if f and f.filename]
        if not files:
            return jsonify({"error": "Choose a file to upload"}), 400
        if len(cp.get("documents") or []) + len(files) > CP_MAX_DOCS:
            return jsonify({"error": f"You can keep up to {CP_MAX_DOCS} documents per partner"}), 400

        saved, skipped = [], []
        for f in files:
            name = os.path.basename(f.filename)
            ext = name.rsplit(".", 1)[-1].lower() if "." in name else ""
            if ext not in CP_DOC_EXT:
                skipped.append(f"{name}: only PDF, JPG, PNG or WEBP allowed")
                continue
            f.stream.seek(0, os.SEEK_END)
            size = f.stream.tell()
            f.stream.seek(0)
            if size <= 0:
                skipped.append(f"{name}: file is empty")
                continue
            if size > CP_DOC_MAX_MB * 1024 * 1024:
                skipped.append(f"{name}: larger than {CP_DOC_MAX_MB} MB")
                continue
            safe = re.sub(r"[^a-zA-Z0-9_.-]", "_", name)[-80:]
            rel = f"{PRIVATE_DIR}/cp/{owner_id}/{cp_id}/{secrets.token_urlsafe(8)}_{safe}"
            full = os.path.join(media_root, *rel.split("/"))
            try:
                os.makedirs(os.path.dirname(full), exist_ok=True)
                f.save(full)
            except Exception as e:
                skipped.append(f"{name}: could not save ({e})")
                continue
            saved.append({"id": secrets.token_hex(6), "kind": kind, "name": name, "path": rel,
                          "size": size, "uploaded_at": datetime.utcnow()})
        if not saved:
            return jsonify({"error": "; ".join(skipped) or "Upload failed"}), 400
        cps.update_one({"_id": cp["_id"]}, {"$push": {"documents": {"$each": saved}}, "$set": {"updated_at": datetime.utcnow()}})
        return jsonify({"uploaded": len(saved), "skipped": skipped})

    @app.route("/api/channel-partners/<cp_id>/documents/<doc_id>", methods=["GET"])
    @login_required
    @cp_access
    def api_cp_get_doc(cp_id, doc_id):
        owner_id = current_user_id()
        cp = _get(cp_id)
        d = next((x for x in ((cp or {}).get("documents") or []) if x.get("id") == doc_id), None)
        if not d:
            return jsonify({"error": "Document not found"}), 404
        base = os.path.realpath(os.path.join(media_root, PRIVATE_DIR, "cp", owner_id))
        full = os.path.realpath(os.path.join(media_root, *d["path"].split("/")))
        if not full.startswith(base + os.sep) or not os.path.isfile(full):
            return jsonify({"error": "File is missing on the server"}), 404
        resp = send_file(full, mimetype=mimetypes.guess_type(d.get("name", ""))[0] or "application/octet-stream",
                         as_attachment=request.args.get("download") == "1",
                         download_name=d.get("name") or "document", conditional=True)
        resp.headers["X-Content-Type-Options"] = "nosniff"
        resp.headers["Cache-Control"] = "private, no-store"
        return resp

    @app.route("/api/channel-partners/<cp_id>/documents/<doc_id>", methods=["DELETE"])
    @login_required
    @cp_access
    def api_cp_delete_doc(cp_id, doc_id):
        owner_id = current_user_id()
        cp = _get(cp_id)
        d = next((x for x in ((cp or {}).get("documents") or []) if x.get("id") == doc_id), None)
        if not d:
            return jsonify({"error": "Document not found"}), 404
        cps.update_one({"_id": cp["_id"]}, {"$pull": {"documents": {"id": doc_id}}, "$set": {"updated_at": datetime.utcnow()}})
        try:
            base = os.path.realpath(os.path.join(media_root, PRIVATE_DIR, "cp", owner_id))
            full = os.path.realpath(os.path.join(media_root, *d["path"].split("/")))
            if full.startswith(base + os.sep) and os.path.isfile(full):
                os.remove(full)
        except Exception:
            pass
        return jsonify({"deleted": True})