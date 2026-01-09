# app/redis_client.py
import redis
from django.conf import settings

r = redis.Redis(
    host=getattr(settings, "REDIS_HOST", "localhost"),
    port=getattr(settings, "REDIS_PORT", 6379),
    password=getattr(settings, "REDIS_PASSWORD", None),
    db=2,
)
