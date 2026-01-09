from celery import shared_task
import requests
from j_ems.redis_client import r
from dotenv import load_dotenv
from pathlib import Path
import os

env_path = Path(__file__).resolve().parents[2] / ".env"
load_dotenv(dotenv_path=env_path, override=True)

@shared_task
def fetch_and_cache_aps_token():
    response = requests.post(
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
        raise Exception(f"Failed to fetch APS token: {response.text}")