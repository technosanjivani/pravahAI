# modules/attendance.py
"""
PravaahAI — Attendance module (with site geofencing + live map).

Collections:
  pravah-attendance        one document per person per IST day
  pravah-attendance-sites  owner's work sites: {owner_id, name, lat, lng, radius_m, active}

A punch is "on site" when it falls inside the radius of any ACTIVE site.
If the owner has no active site, on_site is None (nothing to compare against).

Env (all optional):
  ATTENDANCE_RETENTION_DAYS=90
  ATTENDANCE_WEEKLY_OFF=sunday
  ATTENDANCE_REQUIRE_LOCATION=1
"""
import os
import math
from datetime import datetime, timedelta

from bson import ObjectId
from bson.errors import InvalidId
from flask import jsonify, request, session
from pymongo.errors import DuplicateKeyError

IST_OFFSET = timedelta(hours=5, minutes=30)
RETENTION_DAYS = int(os.getenv("ATTENDANCE_RETENTION_DAYS", "90"))
WEEKLY_OFF = [d.strip().lower() for d in os.getenv("ATTENDANCE_WEEKLY_OFF", "sunday").split(",") if d.strip()]
REQUIRE_LOCATION = os.getenv("ATTENDANCE_REQUIRE_LOCATION", "1") == "1"
MAX_SITES = 50
MIN_RADIUS, MAX_RADIUS = 20, 5000


def _today_ist():
    return (datetime.utcnow() + IST_OFFSET).date()


def _clean_location(loc):
    if not isinstance(loc, dict):
        return None
    try:
        lat = float(loc.get("lat"))
        lng = float(loc.get("lng"))
    except (TypeError, ValueError):
        return None
    if not (-90 <= lat <= 90 and -180 <= lng <= 180):
        return None
    try:
        acc = round(float(loc.get("accuracy") or 0), 1)
    except (TypeError, ValueError):
        acc = 0.0
    return {"lat": round(lat, 6), "lng": round(lng, 6), "accuracy_m": acc}


def _haversine_m(lat1, lng1, lat2, lng2):
    R = 6371000.0
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dp, dl = p2 - p1, math.radians(lng2 - lng1)
    a = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * R * math.asin(math.sqrt(a))


def _hours(rec):
    a, b = rec.get("check_in_at"), rec.get("check_out_at")
    return round((b - a).total_seconds() / 3600, 2) if (a and b) else None


def _iso(v):
    return v.isoformat() if v else None


def _ser(rec):
    return {
        "date": rec.get("date"),
        "check_in_at": _iso(rec.get("check_in_at")),
        "check_out_at": _iso(rec.get("check_out_at")),
        "check_in_location": rec.get("check_in_location"),
        "check_out_location": rec.get("check_out_location"),
        "check_in_on_site": rec.get("check_in_on_site"),
        "check_in_site_name": rec.get("check_in_site_name", ""),
        "check_in_distance_m": rec.get("check_in_distance_m"),
        "check_out_on_site": rec.get("check_out_on_site"),
        "check_out_site_name": rec.get("check_out_site_name", ""),
        "check_out_distance_m": rec.get("check_out_distance_m"),
        "hours": _hours(rec),
    }


def _ser_site(s):
    return {
        "_id": str(s["_id"]), "name": s.get("name", ""),
        "lat": s.get("lat"), "lng": s.get("lng"),
        "radius_m": int(s.get("radius_m", 100) or 100),
        "active": s.get("active", True) is not False,
    }


def register_attendance(app, db, login_required, current_user_id, current_actor_id):
    col = db["pravah-attendance"]
    sites_col = db["pravah-attendance-sites"]
    users_col = db["pravah-users"]
    teams_col = db["pravah-team"]

    try:
        col.create_index([("actor_id", 1), ("date", 1)], unique=True)
        col.create_index([("owner_id", 1), ("date", -1)])
        col.create_index("created_at", expireAfterSeconds=RETENTION_DAYS * 86400)
        sites_col.create_index("owner_id")
    except Exception as e:
        print(f"[ATTENDANCE] index setup skipped: {e}", flush=True)

    def _is_owner():
        return session.get("role") == "owner"

    def _joined_date(actor_id, owner_id):
        try:
            src = users_col if actor_id == owner_id else teams_col
            doc = src.find_one({"_id": ObjectId(actor_id)}, {"created_at": 1}) or {}
            ca = doc.get("created_at")
            return (ca + IST_OFFSET).date() if ca else None
        except Exception:
            return None

    def _match_site(owner_id, loc):
        """-> (on_site, site_name, distance_m).  on_site None = owner has no active site."""
        sites = list(sites_col.find({"owner_id": owner_id, "active": {"$ne": False}}))
        if not sites:
            return None, "", None
        if not loc:
            return False, "", None
        best = None
        for s in sites:
            d = _haversine_m(loc["lat"], loc["lng"], s["lat"], s["lng"])
            if best is None or d < best[0]:
                best = (d, s)
        d, s = best
        return (d <= int(s.get("radius_m", 100) or 100)), s.get("name", ""), int(round(d))

    # ---------------- today's status ----------------
    @app.route("/api/attendance/today", methods=["GET"])
    @login_required
    def api_attendance_today():
        today = _today_ist().isoformat()
        rec = col.find_one({"actor_id": current_actor_id(), "date": today})
        return jsonify({
            "date": today,
            "checked_in": bool(rec and rec.get("check_in_at")),
            "checked_out": bool(rec and rec.get("check_out_at")),
            "record": _ser(rec) if rec else None,
            "require_location": REQUIRE_LOCATION,
        })

    # ---------------- check in ----------------
    @app.route("/api/attendance/check-in", methods=["POST"])
    @login_required
    def api_attendance_check_in():
        data = request.get_json(silent=True) or {}
        loc = _clean_location(data.get("location"))
        if REQUIRE_LOCATION and not loc:
            return jsonify({"error": "Location is required to mark attendance. Allow location access in your browser and try again."}), 400

        actor_id = current_actor_id()
        owner_id = current_user_id()
        today = _today_ist()
        if col.find_one({"actor_id": actor_id, "date": today.isoformat()}, {"_id": 1}):
            return jsonify({"error": "You have already checked in today."}), 409

        on_site, site_name, dist = _match_site(owner_id, loc)
        now = datetime.utcnow()
        doc = {
            "owner_id": owner_id, "actor_id": actor_id,
            "actor_name": session.get("username", ""), "role": session.get("role", "owner"),
            "date": today.isoformat(),
            "check_in_at": now, "check_in_location": loc,
            "check_in_on_site": on_site, "check_in_site_name": site_name, "check_in_distance_m": dist,
            "check_out_at": None, "check_out_location": None,
            "check_out_on_site": None, "check_out_site_name": "", "check_out_distance_m": None,
            "created_at": now,
        }
        try:
            col.insert_one(doc)
        except DuplicateKeyError:
            return jsonify({"error": "You have already checked in today."}), 409

        keep_from = (today - timedelta(days=RETENTION_DAYS - 1)).isoformat()
        col.delete_many({"actor_id": actor_id, "date": {"$lt": keep_from}})
        return jsonify({"record": _ser(doc)}), 201

    # ---------------- check out ----------------
    @app.route("/api/attendance/check-out", methods=["POST"])
    @login_required
    def api_attendance_check_out():
        data = request.get_json(silent=True) or {}
        loc = _clean_location(data.get("location"))
        if REQUIRE_LOCATION and not loc:
            return jsonify({"error": "Location is required to mark attendance. Allow location access in your browser and try again."}), 400

        actor_id = current_actor_id()
        today = _today_ist().isoformat()
        rec = col.find_one({"actor_id": actor_id, "date": today})
        if not rec or not rec.get("check_in_at"):
            return jsonify({"error": "You have not checked in today."}), 400
        if rec.get("check_out_at"):
            return jsonify({"error": "You have already checked out today."}), 409

        on_site, site_name, dist = _match_site(current_user_id(), loc)
        res = col.update_one(
            {"_id": rec["_id"], "check_out_at": None},
            {"$set": {"check_out_at": datetime.utcnow(), "check_out_location": loc,
                      "check_out_on_site": on_site, "check_out_site_name": site_name, "check_out_distance_m": dist}},
        )
        if res.modified_count == 0:
            return jsonify({"error": "You have already checked out today."}), 409
        return jsonify({"record": _ser(col.find_one({"_id": rec["_id"]}))})

    # ---------------- last 90 days + stats ----------------
    @app.route("/api/attendance/history", methods=["GET"])
    @login_required
    def api_attendance_history():
        actor_id = current_actor_id()
        today = _today_ist()
        window_start = today - timedelta(days=RETENTION_DAYS - 1)

        rows = {r["date"]: r for r in col.find({"actor_id": actor_id, "date": {"$gte": window_start.isoformat()}})}
        first = max(window_start, _joined_date(actor_id, current_user_id()) or window_start)
        if rows:
            first = min(first, datetime.strptime(min(rows), "%Y-%m-%d").date())

        days = []
        present = missed = holidays = no_checkout = on_site_days = 0
        total_hours, hours_days = 0.0, 0

        d = first
        while d <= today:
            key = d.isoformat()
            weekday = d.strftime("%A")
            rec = rows.get(key)
            item = {
                "date": key, "weekday": weekday, "status": "", "no_checkout": False,
                "check_in_at": None, "check_out_at": None, "hours": None,
                "check_in_location": None, "check_out_location": None,
                "check_in_on_site": None, "check_in_site_name": "",
                "check_out_on_site": None, "check_out_site_name": "",
            }
            if rec and rec.get("check_in_at"):
                item.update(_ser(rec))
                item["weekday"] = weekday
                item["status"] = "present"
                present += 1
                if rec.get("check_in_on_site"):
                    on_site_days += 1
                if rec.get("check_out_at"):
                    total_hours += _hours(rec) or 0
                    hours_days += 1
                elif key != today.isoformat():
                    item["no_checkout"] = True
                    no_checkout += 1
            elif key == today.isoformat():
                item["status"] = "pending"
            elif weekday.lower() in WEEKLY_OFF:
                item["status"] = "holiday"
                holidays += 1
            else:
                item["status"] = "missed"
                missed += 1
            days.append(item)
            d += timedelta(days=1)

        days.reverse()
        working = present + missed
        return jsonify({
            "retention_days": RETENTION_DAYS, "weekly_off": WEEKLY_OFF,
            "stats": {
                "present": present, "missed": missed, "holidays": holidays, "no_checkout": no_checkout,
                "on_site_days": on_site_days,
                "total_hours": round(total_hours, 1),
                "avg_hours": round(total_hours / hours_days, 1) if hours_days else 0,
                "rate": round(present / working * 100) if working else 0,
            },
            "days": days,
        })

    # ==================================================================
    # SITES (owner only): pin a location + radius
    # ==================================================================
    def _clean_site(data):
        name = (data.get("name") or "").strip()[:80]
        if not name:
            return None, "Give the site a name"
        loc = _clean_location({"lat": data.get("lat"), "lng": data.get("lng")})
        if not loc:
            return None, "Drop a pin on the map first"
        try:
            radius = int(float(data.get("radius_m")))
        except (TypeError, ValueError):
            return None, "Radius must be a number (metres)"
        if not (MIN_RADIUS <= radius <= MAX_RADIUS):
            return None, f"Radius must be between {MIN_RADIUS} and {MAX_RADIUS} metres"
        return {"name": name, "lat": loc["lat"], "lng": loc["lng"], "radius_m": radius}, ""

    @app.route("/api/attendance/sites", methods=["GET"])
    @login_required
    def api_att_sites_list():
        if not _is_owner():
            return jsonify({"error": "Only the account owner can manage sites"}), 403
        rows = sites_col.find({"owner_id": current_user_id()}).sort("created_at", 1)
        return jsonify({"sites": [_ser_site(s) for s in rows]})

    @app.route("/api/attendance/sites", methods=["POST"])
    @login_required
    def api_att_sites_create():
        if not _is_owner():
            return jsonify({"error": "Only the account owner can manage sites"}), 403
        owner_id = current_user_id()
        if sites_col.count_documents({"owner_id": owner_id}) >= MAX_SITES:
            return jsonify({"error": f"You can keep up to {MAX_SITES} sites"}), 400
        fields, err = _clean_site(request.get_json(silent=True) or {})
        if err:
            return jsonify({"error": err}), 400
        fields.update({"owner_id": owner_id, "active": True, "created_at": datetime.utcnow()})
        res = sites_col.insert_one(fields)
        return jsonify({"site": _ser_site(sites_col.find_one({"_id": res.inserted_id}))}), 201

    @app.route("/api/attendance/sites/<site_id>", methods=["PATCH"])
    @login_required
    def api_att_sites_update(site_id):
        if not _is_owner():
            return jsonify({"error": "Only the account owner can manage sites"}), 403
        try:
            oid = ObjectId(site_id)
        except (InvalidId, TypeError):
            return jsonify({"error": "Invalid site"}), 400
        data = request.get_json(silent=True) or {}
        q = {"_id": oid, "owner_id": current_user_id()}
        if set(data.keys()) == {"active"}:            # quick on/off toggle
            r = sites_col.update_one(q, {"$set": {"active": bool(data["active"])}})
        else:
            fields, err = _clean_site(data)
            if err:
                return jsonify({"error": err}), 400
            r = sites_col.update_one(q, {"$set": fields})
        if r.matched_count == 0:
            return jsonify({"error": "Site not found"}), 404
        return jsonify({"site": _ser_site(sites_col.find_one({"_id": oid}))})

    @app.route("/api/attendance/sites/<site_id>", methods=["DELETE"])
    @login_required
    def api_att_sites_delete(site_id):
        if not _is_owner():
            return jsonify({"error": "Only the account owner can manage sites"}), 403
        try:
            oid = ObjectId(site_id)
        except (InvalidId, TypeError):
            return jsonify({"error": "Invalid site"}), 400
        if sites_col.delete_one({"_id": oid, "owner_id": current_user_id()}).deleted_count == 0:
            return jsonify({"error": "Site not found"}), 404
        return jsonify({"deleted": True})

    # ==================================================================
    # LIVE MAP (owner only): everybody's punches for one day
    # ==================================================================
    @app.route("/api/attendance/live-map", methods=["GET"])
    @login_required
    def api_att_live_map():
        if not _is_owner():
            return jsonify({"error": "Only the account owner can view the team map"}), 403
        owner_id = current_user_id()
        day = (request.args.get("date") or "").strip() or _today_ist().isoformat()
        try:
            datetime.strptime(day, "%Y-%m-%d")
        except ValueError:
            return jsonify({"error": "Invalid date"}), 400

        punched = {}
        for r in col.find({"owner_id": owner_id, "date": day}):
            s = _ser(r)
            s.update({"actor_id": r["actor_id"], "name": r.get("actor_name", ""), "role": r.get("role", "member")})
            punched[r["actor_id"]] = s

        absent = []
        for m in teams_col.find({"owner_id": owner_id, "status": "active"}):
            mid = str(m["_id"])
            if mid not in punched:
                absent.append({"actor_id": mid, "name": m.get("name", ""), "role_name": m.get("role_name") or "Team Member"})
        for mid, p in punched.items():            # nicer role label for members
            if p["role"] == "member":
                try:
                    m = teams_col.find_one({"_id": ObjectId(mid)}, {"role_name": 1})
                    p["role_name"] = (m or {}).get("role_name") or "Team Member"
                except Exception:
                    p["role_name"] = "Team Member"
            else:
                p["role_name"] = "Owner"

        return jsonify({
            "date": day,
            "people": list(punched.values()),
            "absent": absent,
            "sites_count": sites_col.count_documents({"owner_id": owner_id, "active": {"$ne": False}}),
        })