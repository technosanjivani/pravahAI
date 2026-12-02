# modules/attendance.py
"""
PravaahAI — Attendance module.

Collection : pravah-attendance   (one document per person per IST day)
Fields     : owner_id, actor_id, actor_name, role, date (YYYY-MM-DD, IST),
             check_in_at / check_out_at (UTC), check_in_location / check_out_location
             ({lat, lng, accuracy_m}), created_at
Retention  : 90 days (TTL index on created_at + lazy cleanup on check-in)

Env (all optional):
  ATTENDANCE_RETENTION_DAYS=90
  ATTENDANCE_WEEKLY_OFF=sunday          (comma separated, e.g. "sunday,saturday")
  ATTENDANCE_REQUIRE_LOCATION=1         (0 = location optional)
"""
import os
from datetime import datetime, timedelta

from bson import ObjectId
from flask import jsonify, request, session
from pymongo.errors import DuplicateKeyError

IST_OFFSET = timedelta(hours=5, minutes=30)
RETENTION_DAYS = int(os.getenv("ATTENDANCE_RETENTION_DAYS", "90"))
WEEKLY_OFF = [d.strip().lower() for d in os.getenv("ATTENDANCE_WEEKLY_OFF", "sunday").split(",") if d.strip()]
REQUIRE_LOCATION = os.getenv("ATTENDANCE_REQUIRE_LOCATION", "1") == "1"


def _today_ist():
    return (datetime.utcnow() + IST_OFFSET).date()


def _clean_location(loc):
    """Validates {lat, lng, accuracy}. Returns a clean dict or None."""
    if not isinstance(loc, dict):
        return None
    try:
        lat = float(loc.get("lat"))
        lng = float(loc.get("lng"))
    except (TypeError, ValueError):
        return None
    if not (-90 <= lat <= 90 and -180 <= lng <= 180):      # also rejects NaN
        return None
    try:
        acc = round(float(loc.get("accuracy") or 0), 1)
    except (TypeError, ValueError):
        acc = 0.0
    return {"lat": round(lat, 6), "lng": round(lng, 6), "accuracy_m": acc}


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
        "hours": _hours(rec),
    }


def register_attendance(app, db, login_required, current_user_id, current_actor_id):
    col = db["pravah-attendance"]
    users_col = db["pravah-users"]
    teams_col = db["pravah-team"]

    try:
        col.create_index([("actor_id", 1), ("date", 1)], unique=True)
        col.create_index([("owner_id", 1), ("date", -1)])
        col.create_index("created_at", expireAfterSeconds=RETENTION_DAYS * 86400)   # auto-delete after 90 days
    except Exception as e:
        print(f"[ATTENDANCE] index setup skipped: {e}", flush=True)

    def _joined_date(actor_id, owner_id):
        """IST date the person's account was created — days before it are never counted as missed."""
        try:
            src = users_col if actor_id == owner_id else teams_col
            doc = src.find_one({"_id": ObjectId(actor_id)}, {"created_at": 1}) or {}
            ca = doc.get("created_at")
            return (ca + IST_OFFSET).date() if ca else None
        except Exception:
            return None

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
        today = _today_ist()
        if col.find_one({"actor_id": actor_id, "date": today.isoformat()}, {"_id": 1}):
            return jsonify({"error": "You have already checked in today."}), 409

        now = datetime.utcnow()
        doc = {
            "owner_id": current_user_id(),
            "actor_id": actor_id,
            "actor_name": session.get("username", ""),
            "role": session.get("role", "owner"),
            "date": today.isoformat(),
            "check_in_at": now,
            "check_in_location": loc,
            "check_out_at": None,
            "check_out_location": None,
            "created_at": now,
        }
        try:
            col.insert_one(doc)
        except DuplicateKeyError:
            return jsonify({"error": "You have already checked in today."}), 409

        # safety net in case the TTL index could not be created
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

        now = datetime.utcnow()
        res = col.update_one(
            {"_id": rec["_id"], "check_out_at": None},
            {"$set": {"check_out_at": now, "check_out_location": loc}},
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
            earliest = datetime.strptime(min(rows), "%Y-%m-%d").date()
            first = min(first, earliest)

        days = []
        present = missed = holidays = no_checkout = 0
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
            }
            if rec and rec.get("check_in_at"):
                item.update(_ser(rec))
                item["weekday"] = weekday
                item["status"] = "present"
                present += 1
                if rec.get("check_out_at"):
                    h = _hours(rec) or 0
                    total_hours += h
                    hours_days += 1
                elif key != today.isoformat():
                    item["no_checkout"] = True
                    no_checkout += 1
            elif key == today.isoformat():
                item["status"] = "pending"            # today is not over yet — never counted as missed
            elif weekday.lower() in WEEKLY_OFF:
                item["status"] = "holiday"
                holidays += 1
            else:
                item["status"] = "missed"
                missed += 1
            days.append(item)
            d += timedelta(days=1)

        days.reverse()                                # newest first
        working = present + missed
        return jsonify({
            "retention_days": RETENTION_DAYS,
            "weekly_off": WEEKLY_OFF,
            "stats": {
                "present": present, "missed": missed, "holidays": holidays, "no_checkout": no_checkout,
                "total_hours": round(total_hours, 1),
                "avg_hours": round(total_hours / hours_days, 1) if hours_days else 0,
                "rate": round(present / working * 100) if working else 0,
            },
            "days": days,
        })