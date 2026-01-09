from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from django.shortcuts import get_object_or_404
from api.models import Job, Projects
from api.serializers import JobSerializer
from api.servicies.jobs import JobManager
from api.tasks.design_generation_task import design_generation_task
from api.utils.aps_utils import parse_parameters
import json
import hashlib


class DesignJobsView(APIView):
    # GET /design-jobs/              -> list
    # GET /design-jobs/<int:pk>/     -> retrieve one (only for GET)
    def get(self, request, pk=None):
        try:
            if pk is not None:
                job = get_object_or_404(
                    Job,
                    id=pk,
                    user=request.user.user,
                    kind="design_generation",
                )
                serializer = JobSerializer(job)
                return Response(serializer.data, status=status.HTTP_200_OK)

            jobs = Job.objects.filter(
                user=request.user.user,
                kind="design_generation"
            ).order_by("-updated_at")

            serializer = JobSerializer(jobs, many=True)
            return Response(serializer.data, status=status.HTTP_200_OK)
        except Exception as e:
            return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)

    # POST stays exactly as your original (no pk in URL)
    def post(self, request):
        data = request.data
        print(f"Received data: {data}")
        project_id = data.get("project")
        parameters = data.get("parameters")
        try:
            project = get_object_or_404(Projects, id=project_id)
            parameters_str = json.dumps(parameters, sort_keys=True)
            hashed_parameters = hashlib.sha256(parameters_str.encode('utf-8')).hexdigest()

            existing_job = Job.objects.filter(
                user=request.user.user,
                project=project,
                kind="design_generation",
                hashed_parameters=hashed_parameters
            ).first()

            if existing_job and existing_job.status in ["pending", "running"]:
                return Response(
                    {"message": "A similar job is already in progress.", "job_id": existing_job.id},
                    status=status.HTTP_200_OK
                )

            manager = JobManager(
                kind="design_generation",
                user=request.user.user,
                project=project,
                parameters=parameters,
                hashed_parameters=hashed_parameters
            )

            if existing_job and existing_job.status == "completed":
                manager.job = existing_job
                manager.update_status("completed")
                return Response(
                    {"message": "A similar job has already been completed.", "job_id": existing_job.id},
                    status=status.HTTP_200_OK
                )

            job = manager.create_job()
            manager.run_task(design_generation_task)
            return Response({"message": "Job created successfully", "job_id": job.id}, status=status.HTTP_201_CREATED)
        except Exception as e:
            return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)