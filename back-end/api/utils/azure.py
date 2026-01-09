from datetime import datetime, timedelta
from azure.storage.blob import (
    BlobServiceClient,
    generate_blob_sas,
    BlobSasPermissions
)
from django.conf import settings

# Your connection string
CONNECTION_STRING = settings.AZURE_CONNECTION_STRING
CONTAINER_NAME = settings.AZURE_MEDIA_CONTAINER

# Create a BlobServiceClient using the connection string
blob_service_client = BlobServiceClient.from_connection_string(CONNECTION_STRING)

# Extract account info from the client
account_name = blob_service_client.account_name
account_key = blob_service_client.credential.account_key  # works if you used connection string

def generate_upload_url(blob_name: str, expiry_minutes: int = 30) -> str:
    sas_token = generate_blob_sas(
        account_name=account_name,
        container_name=CONTAINER_NAME,
        blob_name=blob_name,
        account_key=account_key,
        permission=BlobSasPermissions(write=True, create=True),
        expiry=datetime.utcnow() + timedelta(minutes=expiry_minutes)
    )
    return f"https://{account_name}.blob.core.windows.net/{CONTAINER_NAME}/{blob_name}?{sas_token}"

def generate_download_url(blob_name: str, expiry_minutes: int = 60) -> str:
    sas_token = generate_blob_sas(
        account_name=account_name,
        container_name=CONTAINER_NAME,
        blob_name=blob_name,
        account_key=account_key,
        permission=BlobSasPermissions(read=True),
        expiry=datetime.utcnow() + timedelta(minutes=expiry_minutes)
    )
    return f"https://{account_name}.blob.core.windows.net/{CONTAINER_NAME}/{blob_name}?{sas_token}"
