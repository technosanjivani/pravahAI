"""SIM-call recording sync: PWA logs the click, the Android app uploads the matching audio."""
import os, hashlib, secrets
from datetime import datetime, timedelta
from bson import ObjectId
from flask import request, jsonify, session, send_file
from markupsafe import escape

EXT = {"mp3", "m4a", "amr", "wav", "aac", "ogg", "opus", "3gp", "mp4"}

def register_call_sync(app, db, limiter, login_required, current_user_id, current_actor_id, lead_for_actor, media_root):
    calls, tokens = db["pravah-calls"], db["pravah-rec-tokens"]
    tokens.create_index("hash", unique=True)
    sha = lambda s: hashlib.sha256(s.encode()).hexdigest()
    folder = os.path.join(media_root, "_private", "call-recordings")   # /media never serves _private

    def device():
        t = request.headers.get("X-Device-Token", "")
        d = tokens.find_one({"hash": sha(t)}) if t else None
        if not d:
            return None
        owner = db["pravah-users"].find_one({"_id": ObjectId(d["owner_id"])})
        if not owner or owner.get("status", "active") != "active":
            return None
        if d["actor_id"] != d["owner_id"] and not db["pravah-team"].find_one(
                {"_id": ObjectId(d["actor_id"]), "status": "active"}):
            return None
        return d

    @app.route("/rec/connect")
    @login_required
    def rec_connect():
        return f"""<meta name="viewport" content="width=device-width,initial-scale=1">
<h3>Signed in as {escape(session.get('username', ''))}</h3>
<button style="padding:16px" onclick="fetch('/api/rec/pair',{{method:'POST'}}).then(r=>r.json())
.then(d=>location.href='samvixrec://pair?token='+d.token)">Connect this phone</button>"""

    @app.route("/api/rec/me")
    @limiter.exempt
    def rec_me():
        d = device()
        if not d:
            return jsonify({"error": "Invalid token"}), 401
        col = "pravah-users" if d["actor_id"] == d["owner_id"] else "pravah-team"
        u = db[col].find_one({"_id": ObjectId(d["actor_id"])}) or {}
        return jsonify({"name": u.get("name") or u.get("username") or u.get("email", "")})

    @app.route("/api/rec/pair", methods=["POST"])
    @login_required
    def rec_pair():
        t = secrets.token_urlsafe(32)
        who = {"owner_id": current_user_id(), "actor_id": current_actor_id()}
        tokens.delete_many(who)                      # one phone per person
        tokens.insert_one({**who, "hash": sha(t), "created_at": datetime.utcnow()})
        return jsonify({"token": t})

    @app.route("/api/rec/call", methods=["POST"])
    @login_required
    def rec_call():
        lead = lead_for_actor((request.get_json(silent=True) or {}).get("lead_id"))
        if not lead or not lead.get("phone"):
            return jsonify({"error": "Lead not found or has no phone"}), 404
        r = calls.insert_one({
            "owner_id": current_user_id(), "actor_id": current_actor_id(), "campaign_id": None,
            "lead_id": str(lead["_id"]), "lead_name": lead.get("name", ""), "lead_phone": lead["phone"],
            "agent_id": "", "agent_name": f"Manual · {session.get('username', '')}",
            "call_mode": "manual", "provider": "sim", "direction": "outbound",
            "status": "sim_pending", "call_result": "in_progress", "created_at": datetime.utcnow()})
        return jsonify({"call_id": str(r.inserted_id), "phone": lead["phone"]})

    @app.route("/api/rec/pending")
    @limiter.exempt
    def rec_pending():
        d = device()
        if not d:
            return jsonify({"error": "Pair the app again"}), 401
        rows = calls.find({"owner_id": d["owner_id"], "actor_id": d["actor_id"], "status": "sim_pending",
                           "created_at": {"$gte": datetime.utcnow() - timedelta(hours=24)}})
        return jsonify({"calls": [{
            "id": str(c["_id"]), "phone": c["lead_phone"],
            "at": int((c["created_at"] - datetime(1970, 1, 1)).total_seconds() * 1000)} for c in rows]})

    @app.route("/api/rec/upload/<cid>", methods=["POST"])
    @limiter.exempt
    def rec_upload(cid):
        d, f = device(), request.files.get("file")
        if not d:
            return jsonify({"error": "Pair the app again"}), 401
        c = calls.find_one({"_id": ObjectId(cid), "owner_id": d["owner_id"], "actor_id": d["actor_id"],
                            "provider": "sim"}) if ObjectId.is_valid(cid) else None
        if not c or not f:
            return jsonify({"error": "Call or file missing"}), 404
        if c.get("recording_path"):
            return jsonify({"ok": True})             # retry of a finished upload
        ext = f.filename.rsplit(".", 1)[-1].lower()
        if ext not in EXT:
            return jsonify({"error": "Not an audio file"}), 400
        os.makedirs(os.path.join(folder, d["owner_id"]), exist_ok=True)
        path = os.path.join(folder, d["owner_id"], f"{cid}.{ext}")
        f.save(path)
        calls.update_one({"_id": c["_id"]}, {"$set": {
            "recording_path": path, "recording_url": f"/api/rec/audio/{cid}",
            "duration_secs": request.form.get("duration", 0, type=float),
            "status": "completed", "call_result": "answered", "ended_at": datetime.utcnow()}})
        return jsonify({"ok": True})

    @app.route("/api/rec/audio/<cid>")
    @login_required
    def rec_audio(cid):
        c = calls.find_one({"_id": ObjectId(cid), "owner_id": current_user_id()}) if ObjectId.is_valid(cid) else None
        if not c or not c.get("recording_path") or not lead_for_actor(c["lead_id"]):
            return jsonify({"error": "Not found"}), 404
        return send_file(c["recording_path"], conditional=True)