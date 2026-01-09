from celery import shared_task
from api.models import Job
from api.servicies.jobs import JobManager
from api.utils.aps_utils import APSDesignGenerator
from api.utils.aps_utils import parse_parameters
import time

@shared_task
def design_generation_task(job_id, parameters):
    start_time = time.time()
    job = Job.objects.get(id=job_id)
    manager = JobManager(kind=job.kind, user=job.user, project=job.project)
    manager.job = job
    parameters = parse_parameters(parameters)
    design_generator = APSDesignGenerator(params=parameters, manager=manager)
    try:
        # Do your processing
        results = design_generator.run()
        end_time = time.time()
        duration = end_time - start_time
        return {
            "results": results,
            "duration": duration
        }
        
    except Exception as e:
        manager.update_status("failed", str(e))
        raise
