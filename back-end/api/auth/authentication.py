from rest_framework.authentication import BaseAuthentication
from rest_framework.exceptions import AuthenticationFailed
from api.auth.azure_jwt import validate_token
from api.auth.users import AzureADUser
import time


class AzureADJWTAuthentication(BaseAuthentication):
    def authenticate(self, request):
        start_time = time.time()
        auth_header = request.headers.get('Authorization', '')
        if not auth_header.startswith('Bearer '):
            return None  # Let other authenticators try

        token = auth_header.split(' ')[1]

        try:
            payload = validate_token(token)
        except Exception as e:
            raise AuthenticationFailed(f'Token validation failed: {str(e)}')
        

        elapsed_time = time.time() - start_time
        print(f"Token validation and user creation took {elapsed_time:.4f} seconds")
        user = AzureADUser(payload)
        return (user, None)