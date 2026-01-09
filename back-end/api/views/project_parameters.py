from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from django.shortcuts import get_object_or_404
from api.models import ProjectParameters
from api.serializers import ProjectParametersSerializer
from api.servicies.jobs import JobManager
from api.tasks.design_generation_task import design_generation_task
from api.utils.aps_utils import parse_parameters


class ProjectParametersView(APIView):
    def get_object(self, pk=None, project_id=None):
        """
        Retrieve a ProjectParameters instance either by PK or by project_id.
        Raises 404 if not found.
        """
        if pk is not None:
            return get_object_or_404(ProjectParameters, pk=pk)
        elif project_id is not None:
            return get_object_or_404(ProjectParameters, project_id=project_id)
        else:
            raise ValueError("Either pk or project_id must be provided")

    def get(self, request, pk=None, project_id=None):
        """Retrieve a single ProjectParameters instance"""
        instance = self.get_object(pk=pk, project_id=project_id)
        serializer = ProjectParametersSerializer(instance)
        return Response(serializer.data, status=status.HTTP_200_OK)

    def handle_update(self, request, instance, partial=False):
        serializer = ProjectParametersSerializer(
            instance, data=request.data, partial=partial
        )
        if serializer.is_valid():
            updated_instance = serializer.save(updated_by=request.user.user)
            return Response(serializer.data, status=status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def put(self, request, pk=None, project_id=None):
        instance = self.get_object(pk=pk, project_id=project_id)
        return self.handle_update(request, instance, partial=False)

    def patch(self, request, pk=None, project_id=None):
        instance = self.get_object(pk=pk, project_id=project_id)
        return self.handle_update(request, instance, partial=True)

    def delete(self, request, pk=None, project_id=None):
        instance = self.get_object(pk=pk, project_id=project_id)
        instance.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

    # def after_update(self, instance,user):
    #     # Your custom logic after update
    #     print(f"Custom function will run on: {instance}")
    #     parameters = parse_parameters(instance.parameters)
    #     print(f"Parsed parameters: {parameters}")
    #     manager = JobManager(kind="design_generation", user=user, project=instance.project, parameters=parameters)
    #     job = manager.create_job()
    #     manager.run_task(design_generation_task)