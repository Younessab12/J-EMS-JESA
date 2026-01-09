from rest_framework import generics
from django.db.models import Q
from api.models import Projects,ParametersTemplates,ProjectParameters
from api.serializers import ProjectsSerializer 

class ProjectListView(generics.ListCreateAPIView):
    serializer_class = ProjectsSerializer

    def get_queryset(self):
        user = self.request.user.user 
        queryset = Projects.objects.all()
        queryset = queryset.filter(
            Q(created_by=user) | Q(assigned_to=user)
        ).distinct()

        # Optional filtering by query params
        modular_system_id = self.request.query_params.get("modular_system_id", None)
        if modular_system_id:
            queryset = queryset.filter(modular_system_id=modular_system_id)

        return queryset

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user.user)
        # Create default project parameters
        parameters_templates = ParametersTemplates.objects.filter(
            modular_system=serializer.validated_data['modular_system']
        ).first()
        if parameters_templates:
            ProjectParameters.objects.create(
                project=serializer.instance,
                created_by=self.request.user.user,
                parameters=parameters_templates.parameters,
                updated_by=self.request.user.user
            )
        
        


class ProjectDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Projects.objects.all()
    serializer_class = ProjectsSerializer

    def perform_update(self, serializer):
        serializer.save(updated_by=self.request.user.user)
        
        

    