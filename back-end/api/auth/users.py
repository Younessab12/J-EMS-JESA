
from django.contrib.auth.models import AnonymousUser
from ..models import Users

class AzureADUser:
    def __init__(self, token_data):
        self.token_data = token_data
        self.is_authenticated = True
        self.username = token_data.get("name")
        self.oid = token_data.get("oid")
        print(f"Creating AzureADUser: username={self.username}, oid={self.oid}")

        # Attach user_cache object based on oid
        try:
            self.user = Users.objects.get(azure_user_id=self.oid)
        except Users.DoesNotExist:
            self.user = None

    def __str__(self):
        return self.username or "AzureAD User"
