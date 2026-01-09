from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from django.shortcuts import get_object_or_404
from api.models import APSDesigns
from api.serializers import APSDesignSerializer
from api.utils.aps_token import get_access_token
from api.utils.aps_token import decode_base64
from api.utils.azure import generate_download_url
# from api.serializers import JobSerializer
# from api.servicies.jobs import JobManager
# from api.tasks.design_generation_task import design_generation_task
# from api.utils.aps_utils import parse_parameters

class APSConnection(APIView):
    def get(self, request):
        token = get_access_token()
        if not token:
            return Response({"error": "Failed to obtain access token"}, status=status.HTTP_401_UNAUTHORIZED)
        return Response({"access_token": token}, status=status.HTTP_200_OK)
    

class APSDesignsDownloadView(APIView):
    def getObject(self,urn_encoded=None):
        if urn_encoded is not None:
            urn = decode_base64(urn_encoded)
            design = get_object_or_404(APSDesigns, urn=urn)
            return design
        else:
            raise ValueError("urn must be provided")

    def get(self, request, urn_encoded):
        design = self.getObject(urn_encoded)
        print("Design file path:", design.file_path)
        url = generate_download_url(design.file_path.name)
        print("Generated download URL:", url)
        if not url:
            return Response({"error": "Failed to generate download URL"}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
        return Response({"download_url": url}, status=status.HTTP_200_OK)
    
    def handel_update(self,request,instance, partial=False):
        serializer = APSDesignSerializer(
            instance, data=request.data, partial=partial
        )
        if serializer.is_valid():
            updated_instance = serializer.save(updated_by=request.user.user)
            return Response(serializer.data, status=status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    def put(self,request,urn_encoded=None):
        instance = self.getObject(urn_encoded)
        return self.handel_update(request=request,instance=instance,partial=False)
        
    def patch(self,request,urn_encoded=None):
        instance = self.getObject(urn_encoded)
        return self.handel_update(request=request,instance=instance,partial=True)


