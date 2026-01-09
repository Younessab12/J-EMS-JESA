from celery.schedules import crontab

CELERY_BEAT_SCHEDULE = {
    'fetch-jwks-every-hour': {
        'task': 'api.tasks.jwk_tasks.get_jwks_task',
        'schedule': crontab(minute=0),  # every hour
        'args': (),
    },
    'fetch-aps-token-every-30-minutes': {
        'task': 'api.tasks.aps_token.fetch_and_cache_aps_token',
        'schedule': crontab(minute='*/30'),  # every 30 minutes
        'args': (),
    },  

}