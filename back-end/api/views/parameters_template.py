from rest_framework import generics
from django.db.models import Q
from api.models import ParametersTemplates
from api.serializers import ParametersTemplatesSerializer


class ParametersTemplatesListView(generics.ListCreateAPIView):
    queryset = ParametersTemplates.objects.all()
    serializer_class = ParametersTemplatesSerializer

class ParametersTemplatesRetrieveUpdateDestroyView(generics.RetrieveUpdateDestroyAPIView):
    queryset = ParametersTemplates.objects.all()
    serializer_class = ParametersTemplatesSerializer