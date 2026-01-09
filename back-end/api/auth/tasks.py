# from celery import shared_task
# import requests
# from django.conf import settings
# import logging
# import json
# from j_ems.redis_client import r


# logger = logging.getLogger(__name__)

# @shared_task
# def get_jwks_task():
#     try:
#         jwks_uri = settings.AZURE_AD_JWKS_URI
#         response = requests.get(jwks_uri)
#         response.raise_for_status()
#         jwks = response.json()
#         r.set('azure_jwks', json.dumps(jwks), ex=1800)  # cache 30 min
#         return jwks
#     except Exception as e:
#         logger.error(f"Failed to fetch JWKS: {e}")
#         return None