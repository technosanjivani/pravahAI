"""
wirebaseapi.py — thin client for Wirebase's Developer (multi-tenant) API.
PravaahAI = ONE developer app. Every PravaahAI customer = ONE tenant
(externalUserId = customer's Mongo _id) with ONE WhatsApp instance.
"""
import os
import re
import requests


def _cfg():
    return (
        os.getenv("WIREBASE_DEV_BASE_URL", "").rstrip("/"),
        os.getenv("WIREBASE_APP_SECRET", ""),
    )


def is_configured() -> bool:
    base, secret = _cfg()
    return bool(base and secret)


def _call(method, path, json_body=None, params=None, timeout=20):
    base, secret = _cfg()
    if not (base and secret):
        return {"success": False, "error": "WIREBASE_DEV_BASE_URL / WIREBASE_APP_SECRET missing in server .env"}
    try:
        resp = requests.request(
            method, f"{base}/api/v1/developer{path}",
            headers={"Authorization": f"Bearer {secret}", "Content-Type": "application/json"},
            json=json_body, params=params, timeout=timeout,
        )
    except requests.exceptions.RequestException as e:
        return {"success": False, "error": f"Could not reach Wirebase: {e}"}

    try:
        body = resp.json()
    except ValueError:
        body = {"raw": resp.text[:500]}

    if resp.status_code >= 400:
        err = (body.get("error") or body.get("message")) if isinstance(body, dict) else None
        return {
            "success": False,
            "error": str(err) if err else f"Wirebase returned HTTP {resp.status_code}",
            "status_code": resp.status_code, "raw": body,
        }
    return {"success": True, "data": body, "status_code": resp.status_code}


def upsert_tenant(external_user_id, name, webhook_url=""):
    body = {"externalUserId": str(external_user_id), "name": name or str(external_user_id)}
    if webhook_url:
        body["webhookUrl"] = webhook_url
    return _call("POST", "/tenants", body)


def create_instance(external_user_id, name, webhook_url=""):
    body = {"name": name}
    if webhook_url:
        body["webhookUrl"] = webhook_url
    return _call("POST", f"/tenants/{external_user_id}/instances", body)


def connect_instance(instance_id):
    return _call("POST", f"/instances/{instance_id}/connect")


def logout_instance(instance_id):
    """Unpair the WhatsApp device and wipe the session. The instance stays,
    so connect_instance() can pair it again."""
    return _call("POST", f"/instances/{instance_id}/logout")


def delete_instance(instance_id):
    """Log out AND permanently delete the instance and its messages."""
    return _call("DELETE", f"/instances/{instance_id}")


def list_tenant_instances(external_user_id):
    """Used to recover an instance that exists on Wirebase but is missing locally."""
    return _call("GET", f"/tenants/{external_user_id}/instances")


def get_status(instance_id):
    return _call("GET", f"/instances/{instance_id}/status")


def get_qr(instance_id):
    return _call("GET", f"/instances/{instance_id}/qr")


def send_text(instance_id, to, message):
    digits = re.sub(r"\D", "", to or "")
    if not digits:
        return {"success": False, "error": "Invalid phone number"}
    return _call("POST", f"/instances/{instance_id}/messages",
                 {"to": digits, "type": "text", "message": message})


def extract_qr(data) -> str:
    """Find a QR anywhere in the response: data-URL, bare base64 PNG,
    or a raw WhatsApp pairing string (starts with 1@/2@ and has commas)."""
    def looks_like_qr(s):
        s = s.strip()
        return (s.startswith(("data:image", "iVBOR", "1@", "2@"))
                or (len(s) > 100 and "," in s))

    def norm(s):
        s = s.strip()
        return "data:image/png;base64," + s if s.startswith("iVBOR") else s

    if isinstance(data, str):
        return norm(data) if looks_like_qr(data) else ""
    if isinstance(data, dict):
        for k in ("qr", "qrCode", "qrcode", "qr_code", "base64", "image", "dataUrl", "code"):
            if k in data:
                r = extract_qr(data[k])
                if r:
                    return r
        for v in data.values():
            r = extract_qr(v)
            if r:
                return r
    if isinstance(data, list):
        for v in data:
            r = extract_qr(v)
            if r:
                return r
    return ""

