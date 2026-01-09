from django.utils import timezone
from api.models import JobEvent
import time

class JobManager:
    def __init__(self, kind,user,project, parameters=None,hashed_parameters=None, idempotency_key=None, starting_message="Job initialized"):
        self.kind = kind
        self.user = user
        self.project = project
        self.parameters = parameters or {}
        self.hashed_parameters = hashed_parameters
        self.idempotency_key = idempotency_key
        self.job = None
        self.starting_message = starting_message

    def create_job(self):
        """Create initial job record in DB"""
        from api.models import Job
        self.job , created = Job.objects.get_or_create(
            kind=self.kind,
            user=self.user,
            project=self.project,
            hashed_parameters=self.hashed_parameters,
            defaults={
                "status": "pending",
                "message": "Job created",
                # TODO: hash the user_azure_id project_id and parameters
                "idempotency_key": self.idempotency_key,
                "parameters": self.parameters,
            },
        )
        self._emit("pending", "Job created")
        return self.job

    def run_task(self, celery_task):
        """Run the Celery task and track status"""
        if not self.job:
            raise ValueError("Job must be created first with create_job()")

        # self.update_status("running", self.starting_message)
        start_time = time.time()    
        # Call the Celery task asynchronously
        result = celery_task.delay(self.job.id, self.parameters)
        end_time = time.time()
        duration = end_time - start_time
        
        return result


    def update_status(self, status, message=None, payload=None):
        """Update job status and create a JobEvent"""
        from api.models import JobEvent

        self.job.status = status
        if message:
            self.job.message = message
        if payload:
            self.job.result = payload
        self.job.save()

        JobEvent.objects.create(
            job=self.job,
            status=status,
            message=message,
            payload=payload or {},
        )
        if status in ["completed", "failed"]:
            self.push_notification(
                message=f"Job {self.job.id} has {status}.",
                notif_type="success" if status == "completed" else "failed"
            )

        # self._emit(status, message, payload)

    def _emit(self, status, message=None, payload=None):
        """
        Record a job event and optionally update job result.
        """
        payload = payload or {}

        if not self.job:
            raise ValueError("No job assigned to this manager")

        # Update job status and optionally store result
        self.job.status = status
        if message:
            self.job.message = message
        if payload:
            self.job.result = payload
        self.job.save()

        # Record the event in JobEvent table
        JobEvent.objects.create(
            job=self.job,
            status=status,
            message=message,
            payload=payload,
            created_at=timezone.now()
        )


    def push_notification(self,message, link=None, notif_type="info"):
        """Push a notification to the user about this job"""
        from api.models import Notification, NotificationUser

        notif = Notification.objects.create(
            content=message,
            link=link,
            type=notif_type
        )

        # Link notification to user
        NotificationUser.objects.create(
            notification=notif,
            user=self.user,
            read=False
        )