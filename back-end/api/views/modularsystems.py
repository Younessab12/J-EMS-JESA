from rest_framework import generics
from api.models import ModularSystems
from api.serializers import ModularSystemsSerializer


class ModularSystemsListCreateView(generics.ListCreateAPIView):
    queryset = ModularSystems.objects.all()
    serializer_class = ModularSystemsSerializer
    pagination_class = None 