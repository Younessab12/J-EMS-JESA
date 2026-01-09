import requests
from j_ems.redis_client import r
import json
from dotenv import load_dotenv
from pathlib import Path
import os

env_path = Path(__file__).resolve().parents[2] / ".env"
load_dotenv(dotenv_path=env_path, override=True)

def get_access_token():
    token = r.get("aps_token")
    if token:
        return token
    # If token is not found in Redis, request a new one
    response = response = requests.post(
        "https://developer.api.autodesk.com/authentication/v2/token",
        data={
            "grant_type": "client_credentials",
            "client_id": os.getenv("APS_CLIENT_ID"),
            "client_secret": os.getenv("APS_CLIENT_SECRET"),
            "scope": 'code:all bucket:create bucket:read data:create data:write data:read'
        },
        headers={"Content-Type": "application/x-www-form-urlencoded"},
    )
    if response.status_code == 200:
        token_data = response.json()
        r.set("aps_token", token_data["access_token"], ex=token_data["expires_in"] - 60)  # buffer of 60 seconds
        return token_data["access_token"]
    else:
        return None


import base64

def decode_base64(encoded_str, as_text=True):
    """
    Decode a base64-encoded string (auto-fixes padding).
    """
    # Fix padding if necessary
    missing_padding = len(encoded_str) % 4
    if missing_padding:
        encoded_str += '=' * (4 - missing_padding)

    decoded_bytes = base64.b64decode(encoded_str)
    return decoded_bytes.decode('utf-8') if as_text else decoded_bytes
    