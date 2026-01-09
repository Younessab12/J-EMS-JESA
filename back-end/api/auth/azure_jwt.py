import requests
import jwt
from jwt.algorithms import RSAAlgorithm
from django.conf import settings
from j_ems.redis_client import r
import json
import logging
import time

logger = logging.getLogger(__name__)

def get_jwks():
    """Fetch JWKS directly from Azure AD."""
    try:
        start_time = time.time()
        jwks_uri = settings.AZURE_AD_JWKS_URI
        response = requests.get(jwks_uri)
        response.raise_for_status()
        jwks = response.json()
        # Cache it in Redis for 24 hours
        try:
            r.set("azure_jwks", json.dumps(jwks), ex=60*60*24)
        except Exception as e:
            logger.warning(f"Failed to cache JWKS in Redis: {e}")
        print(f"JWKS fetched from Azure in {time.time() - start_time} seconds")
        return jwks
    except Exception as e:
        logger.error(f"Failed to fetch JWKS from Azure: {e}")
        return None

def get_jwks_from_cache():
    """Get JWKS from Redis cache, fallback to API if missing."""
    try:
        start_time = time.time()
        cached_jwks = r.get("azure_jwks")
        if cached_jwks:
            print(f"JWKS fetched from cache in {time.time() - start_time} seconds")
            return json.loads(cached_jwks)
        else:
            logger.info("JWKS not found in cache, fetching from Azure")
            return get_jwks()
    except Exception as e:
        logger.error(f"Failed to read JWKS from cache: {e}")
        return get_jwks()


def validate_token(token):
    jwks = get_jwks_from_cache()
    unverified_header = jwt.get_unverified_header(token)
    key = None

    for k in jwks["keys"]:
        if k["kid"] == unverified_header["kid"]:
            key = RSAAlgorithm.from_jwk(k)
            break
    if not key:
        jwks = get_jwks()
        for k in jwks["keys"]:
            if k["kid"] == unverified_header["kid"]:
                key = RSAAlgorithm.from_jwk(k)
                break
        if not key:
            raise Exception("Public key not found in JWKS")
    decoded = jwt.decode(
        token,
        key=key,
        algorithms=["RS256"],
        audience=settings.AZURE_AD_CLIENT_ID,
        issuer=settings.AZURE_AD_ISSUER
    )

    return decoded

