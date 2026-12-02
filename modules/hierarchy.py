"""Team hierarchy: org chart (canvas), data scope, lead intake pool, SLA reassign."""
import re
import secrets
import threading
import time
from datetime import datetime, timedelta

from bson import ObjectId
from flask import jsonify, request, session

COL = "pravah-hierarchy"
ORG_TYPES = {
    "developer": "Developer",
    "builder": "Builder",
    "developer_builder": "Developer + Builder",
    "channel_partner": "Channel Partner",
    "mandate_firm": "Mandate Firm",
}
DEPARTMENTS = {"pre_sales", "sales", "hr", "other"}
SCOPES = {"own", "team", "all"}
SLA_ACTIONS = {"reassign", "escalate"}
MAX_NODES = 80
SLA_MAX_MOVES = 3


def _nid():
    return "n" + secrets.token_hex(4)


def _node(i, typ, x, y, title, dept, scope, recv, perms, sla=0):
    return {"id": i, "type": typ, "x": x, "y": y, "data": {
        "title": title, "department": dept, "member_id": "", "scope": scope,
        "receive_leads": recv, "sla_minutes": sla, "sla_action": "reassign", "perms": perms,
    }}


def default_hierarchy(org_type=""):
    pre, sal, hr = _nid(), _nid(), _nid()
    mgr = {"leads": True, "leads_data": True, "dialer": True, "eva": True, "campaigns": True,
           "meetings": True, "site_visits": True, "inventory": True, "leads_assign": True}
    nodes = [
        _node("root", "root", 280, 0, "Top Admin", "other", "all", False, {}),
        _node(pre, "role", 0, 170, "Pre-Sales Manager", "pre_sales", "team", False, dict(mgr)),
        _node(sal, "role", 280, 170, "Sales Manager", "sales", "team", False, dict(mgr)),
        _node(hr, "role", 560, 170, "HR", "hr", "own", False, {"hr": True}),
    ]
    edges = [{"id": "e" + _nid(), "source": "root", "target": t} for t in (pre, sal, hr)]
    return nodes, edges


def clean_graph(nodes, edges, valid_members):
    """-> ((nodes, edges), error)"""
    if not isinstance(nodes, list) or not nodes or len(nodes) > MAX_NODES:
        return None, f"The chart needs 1 to {MAX_NODES} boxes"
    out, ids, used, roots = [], set(), set(), 0
    for n in nodes:
        if not isinstance(n, dict):
            continue
        nid = str(n.get("id") or "")
        if not re.fullmatch(r"[A-Za-z0-9_]{1,40}", nid) or nid in ids:
            continue
        typ = "root" if n.get("type") == "root" else "role"
        roots += typ == "root"
        d = n.get("data") if isinstance(n.get("data"), dict) else {}
        member = "" if typ == "root" else str(d.get("member_id") or "")
        if member and member not in valid_members:
            member = ""
        if member:
            if member in used:
                return None, "The same person can only sit in one box"
            used.add(member)
        try:
            sla = max(0, min(10080, int(d.get("sla_minutes") or 0)))
        except (TypeError, ValueError):
            sla = 0
        try:
            x, y = float(n.get("x", 0)), float(n.get("y", 0))
        except (TypeError, ValueError):
            x = y = 0.0
        perms = d.get("perms") if isinstance(d.get("perms"), dict) else {}
        ids.add(nid)
        out.append({"id": nid, "type": typ, "x": max(0, min(5000, x)), "y": max(0, min(5000, y)), "data": {
            "title": (str(d.get("title") or "Role").strip() or "Role")[:60],
            "department": d.get("department") if d.get("department") in DEPARTMENTS else "other",
            "member_id": member,
            "scope": "all" if typ == "root" else (d.get("scope") if d.get("scope") in SCOPES else "own"),
            "receive_leads": False if typ == "root" else bool(d.get("receive_leads")),
            "sla_minutes": 0 if typ == "root" else sla,
            "sla_action": d.get("sla_action") if d.get("sla_action") in SLA_ACTIONS else "reassign",
            "perms": {k: bool(v) for k, v in perms.items() if re.fullmatch(r"[a-z_]{1,30}", str(k))},
        }})
    if roots != 1:
        return None, "The chart needs exactly one Top Admin box"
    root_id = next(n["id"] for n in out if n["type"] == "root")
    clean_edges, has_parent = [], set()
    for e in (edges or []):
        if not isinstance(e, dict):
            continue
        s, t = str(e.get("source") or ""), str(e.get("target") or "")
        if s in ids and t in ids and s != t and t != root_id and t not in has_parent:
            has_parent.add(t)
            clean_edges.append({"id": str(e.get("id") or "e" + _nid())[:40], "source": s, "target": t})
    seen, stack = {root_id}, [root_id]
    cm = {}
    for e in clean_edges:
        cm.setdefault(e["source"], []).append(e["target"])
    while stack:
        for k in cm.get(stack.pop(), []):
            if k not in seen:
                seen.add(k)
                stack.append(k)
    if len(seen) != len(out):
        return None, "Connect every box to the chart (drag from a box's bottom dot to the next box's top dot)"
    return (out, clean_edges), ""


def _subtree(nid, cm):
    out, stack = [], [nid]
    while stack:
        c = stack.pop()
        out.append(c)
        stack.extend(cm.get(c, []))
    return out


def visible_member_ids(db, owner_id, actor_id):
    """None = may see every lead. Else list of member-id strings whose leads this person may see."""
    h = db[COL].find_one({"owner_id": owner_id}, {"nodes": 1, "edges": 1})
    me = next((n for n in (h or {}).get("nodes", []) if n["data"].get("member_id") == actor_id), None)
    if not me:
        try:
            m = db["pravah-team"].find_one({"_id": ObjectId(actor_id)}, {"permissions": 1})
        except Exception:
            m = None
        return None if ((m or {}).get("permissions") or {}).get("leads_all") else [actor_id]
    scope = me["data"].get("scope", "own")
    if scope == "all":
        return None
    if scope == "own":
        return [actor_id]
    cm = {}
    for e in h.get("edges", []):
        cm.setdefault(e["source"], []).append(e["target"])
    nodes = {n["id"]: n for n in h["nodes"]}
    ids = {nodes[i]["data"].get("member_id") for i in _subtree(me["id"], cm) if i in nodes}
    ids.discard("")
    ids.discard(None)
    ids.add(actor_id)
    return list(ids)


def hierarchy_pick_assignee(db, owner_id):
    """(configured, member_id). configured=False -> caller falls back to the old round robin."""
    h = db[COL].find_one({"owner_id": owner_id})
    if not h:
        return False, None
    pool = []
    for n in h.get("nodes", []):
        d = n["data"]
        if d.get("receive_leads") and d.get("member_id"):
            try:
                m = db["pravah-team"].find_one({"_id": ObjectId(d["member_id"]), "owner_id": owner_id,
                                                "status": "active"}, {"receive_leads": 1})
            except Exception:
                m = None
            if m and m.get("receive_leads", True):
                pool.append(d["member_id"])
    if not pool:
        return False, None
    before = db[COL].find_one_and_update({"owner_id": owner_id}, {"$inc": {"rr_index": 1}})
    return True, pool[int((before or {}).get("rr_index", 0)) % len(pool)]


def hierarchy_sla_tick(db, notify):
    now = datetime.utcnow()
    leads, msgs, calls, teams = db["pravah-leads"], db["pravah-messages"], db["pravah-calls"], db["pravah-team"]
    for h in db[COL].find({"nodes.data.sla_minutes": {"$gt": 0}}):
        owner_id = h["owner_id"]
        nodes = {n["id"]: n for n in h["nodes"]}
        parent = {e["target"]: e["source"] for e in h["edges"]}
        for n in h["nodes"]:
            d = n["data"]
            mins, mid = int(d.get("sla_minutes") or 0), d.get("member_id")
            if mins <= 0 or not mid:
                continue
            for lead in leads.find({"owner_id": owner_id, "assigned_to": mid, "status": "pending"}).limit(200):
                if lead.get("sla_member") != mid or not lead.get("assigned_at"):
                    leads.update_one({"_id": lead["_id"]}, {"$set": {"assigned_at": now, "sla_member": mid}})
                    continue
                since = lead["assigned_at"]
                if since > now - timedelta(minutes=mins) or lead.get("sla_done") == since:
                    continue
                lid = str(lead["_id"])
                touched = (msgs.find_one({"owner_id": owner_id, "lead_id": lid, "direction": "out",
                                          "created_at": {"$gte": since}}, {"_id": 1})
                           or calls.find_one({"owner_id": owner_id, "lead_id": lid,
                                              "created_at": {"$gte": since}}, {"_id": 1}))
                if touched:
                    leads.update_one({"_id": lead["_id"]}, {"$set": {"sla_done": since}})
                    continue
                if int(lead.get("sla_moves", 0) or 0) >= SLA_MAX_MOVES:
                    continue
                pid = parent.get(n["id"])
                parent_member = (nodes.get(pid) or {}).get("data", {}).get("member_id") if pid else ""
                sibs = [x["data"]["member_id"] for x in h["nodes"]
                        if parent.get(x["id"]) == pid and x["id"] != n["id"] and x["data"].get("member_id")]
                target = None
                if d.get("sla_action") == "reassign" and sibs:
                    target = min(sibs, key=lambda s: leads.count_documents({"owner_id": owner_id, "assigned_to": s, "status": "pending"}))
                elif parent_member:
                    target = parent_member
                if not target:
                    continue
                leads.update_one({"_id": lead["_id"]}, {"$set": {
                    "assigned_to": target, "assigned_at": now, "sla_member": target, "updated_at": now},
                    "$inc": {"sla_moves": 1}})
                try:
                    names = {str(m["_id"]): m.get("name", "") for m in teams.find(
                        {"_id": {"$in": [ObjectId(mid), ObjectId(target)]}}, {"name": 1})}
                    db["pravah-lead-notes"].insert_one({
                        "owner_id": owner_id, "lead_id": lid, "kind": "note", "by": "System", "created_at": now,
                        "text": f"SLA: not contacted within {mins} min — moved from {names.get(mid, '?')} to {names.get(target, '?')}"})
                    notify(owner_id, "⏱ Lead moved (SLA)", f"{lead.get('name', 'A lead')} was not contacted in {mins} min and was re-assigned.")
                except Exception:
                    pass


def start_hierarchy_workers(db, notify):
    def loop():
        while True:
            time.sleep(60)
            try:
                hierarchy_sla_tick(db, notify)
            except Exception as e:
                print(f"[HIERARCHY] sla error: {e}", flush=True)
    threading.Thread(target=loop, daemon=True, name="PravaahHierarchySLA").start()


def register_hierarchy(app, db, login_required, owner_required, current_user_id, current_actor_id, clean_perms):
    col, users, teams = db[COL], db["pravah-users"], db["pravah-team"]

    def members(owner_id):
        return [{"_id": str(m["_id"]), "name": m.get("name", ""), "email": m.get("email", ""),
                 "role_name": m.get("role_name", ""), "status": m.get("status", "active")}
                for m in teams.find({"owner_id": owner_id}).sort("created_at", 1)]

    def sync_members(owner_id, nodes):
        for n in nodes:
            d = n["data"]
            if n["type"] == "root" or not d.get("member_id"):
                continue
            perms = dict(d.get("perms") or {})
            perms["leads_all"] = d["scope"] == "all"
            try:
                teams.update_one({"_id": ObjectId(d["member_id"]), "owner_id": owner_id}, {"$set": {
                    "permissions": clean_perms(perms), "role_name": d["title"][:40],
                    "receive_leads": bool(d["receive_leads"])}})
            except Exception:
                pass

    def payload(owner_id, doc):
        u = users.find_one({"_id": ObjectId(owner_id)}, {"org_type": 1}) or {}
        return {"nodes": doc["nodes"], "edges": doc["edges"], "members": members(owner_id),
                "org_type": u.get("org_type", ""), "org_label": ORG_TYPES.get(u.get("org_type", ""), "")}

    def seed(owner_id):
        u = users.find_one({"_id": ObjectId(owner_id)}, {"org_type": 1}) or {}
        nodes, edges = default_hierarchy(u.get("org_type", ""))
        col.update_one({"owner_id": owner_id}, {"$set": {"nodes": nodes, "edges": edges,
                       "updated_at": datetime.utcnow()}, "$setOnInsert": {"rr_index": 0}}, upsert=True)
        return col.find_one({"owner_id": owner_id})

    @app.route("/api/hierarchy", methods=["GET"])
    @login_required
    @owner_required
    def api_hierarchy_get():
        oid = current_user_id()
        return jsonify(payload(oid, col.find_one({"owner_id": oid}) or seed(oid)))

    @app.route("/api/hierarchy", methods=["PUT"])
    @login_required
    @owner_required
    def api_hierarchy_save():
        oid = current_user_id()
        data = request.get_json(silent=True) or {}
        valid = {m["_id"] for m in members(oid)}
        res, err = clean_graph(data.get("nodes"), data.get("edges"), valid)
        if err:
            return jsonify({"error": err}), 400
        nodes, edges = res
        col.update_one({"owner_id": oid}, {"$set": {"nodes": nodes, "edges": edges, "updated_at": datetime.utcnow()},
                                           "$setOnInsert": {"rr_index": 0}}, upsert=True)
        sync_members(oid, nodes)
        return jsonify(payload(oid, {"nodes": nodes, "edges": edges}))

    @app.route("/api/hierarchy/reset", methods=["POST"])
    @login_required
    @owner_required
    def api_hierarchy_reset():
        oid = current_user_id()
        return jsonify(payload(oid, seed(oid)))

    @app.route("/api/org/type", methods=["POST"])
    @login_required
    @owner_required
    def api_org_type():
        t = ((request.get_json(silent=True) or {}).get("org_type") or "").strip()
        if t not in ORG_TYPES:
            return jsonify({"error": "Invalid organization type"}), 400
        users.update_one({"_id": ObjectId(current_user_id())}, {"$set": {"org_type": t, "category": "real_estate"}})
        return jsonify({"saved": True, "org_label": ORG_TYPES[t]})

    @app.route("/api/org/my-scope", methods=["GET"])
    @login_required
    def api_org_my_scope():
        oid, actor = current_user_id(), current_actor_id()
        u = users.find_one({"_id": ObjectId(oid)}, {"org_type": 1}) or {}
        base = {"org_type": u.get("org_type", ""), "org_label": ORG_TYPES.get(u.get("org_type", ""), "")}
        if session.get("role") == "owner":
            return jsonify({**base, "scope": "all", "can_assign": True,
                            "members": [m for m in members(oid) if m["status"] == "active"]})
        me = teams.find_one({"_id": ObjectId(actor)}, {"permissions": 1}) or {}
        ids = visible_member_ids(db, oid, actor)
        can_assign = bool((me.get("permissions") or {}).get("leads_assign"))
        pool = [m for m in members(oid) if m["status"] == "active" and (ids is None or m["_id"] in ids)]
        return jsonify({**base, "scope": "all" if ids is None else "limited", "can_assign": can_assign,
                        "members": pool if can_assign else []})