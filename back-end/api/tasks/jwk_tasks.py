from celery import shared_task
import requests
from django.conf import settings
import logging
import json
from j_ems.redis_client import r


logger = logging.getLogger(__name__)
import time

@shared_task
def get_jwks_task():
    try:
        start_time = time.time()
        jwks_uri = settings.AZURE_AD_JWKS_URI
        response = requests.get(jwks_uri)
        response.raise_for_status()
        jwks = response.json()
        r.set('azure_jwks', json.dumps(jwks), ex=24*60*60)  # cache 24 hours
        print(f"JWKS fetched and cached in {time.time() - start_time} seconds")
        return jwks
    except Exception as e:
        logger.error(f"Failed to fetch JWKS: {e}")
        return None