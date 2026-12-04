"""Call only after ticket_detail has authorized and loaded the exact record."""
import base64
import hashlib
import hmac
import json
import time


def source_receipt(key, subject, tenant, ticket_no, notification_id):
    if not key or len(key) < 32 or not tenant or not notification_id:
        return None
    claims = dict(sub=subject, tenant=tenant, source="nextsupport", target=ticket_no,
                  notification=notification_id, exp=int(time.time()) + 120)
    payload = base64.urlsafe_b64encode(json.dumps(claims, separators=(",", ":")).encode()).rstrip(b"=")
    signature = base64.urlsafe_b64encode(hmac.new(key.encode(), payload, hashlib.sha256).digest()).rstrip(b"=")
    return (payload + b"." + signature).decode()
