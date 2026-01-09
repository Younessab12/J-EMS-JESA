import { Job, JobsTable ,} from "@/components/jobs-table"
import { getJobs } from "@/api/api"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { useEffect } from "react"
import { useNavigate } from "react-router-dom"






export default function DesignJobsPage() {

  const navigate = useNavigate();
  const { data: jobsData, isLoading } = useQuery<any[]>({
    queryKey: ['design_jobs'],
    queryFn: getJobs,
    refetchInterval: (data) => {
      // ✅ Type-safe: 'data' here refers to the resolved query data
      console.log("Refetching jobs data...", data);
      return data && data.state && data.state.data?.some(job => job.status !== 'completed')
        ? 10000 // refetch every 10s if pending jobs exist
        : false // stop refetching otherwise
    },
    refetchIntervalInBackground: true,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  })


  useEffect(() => {
    if (jobsData) {
        console.log("Fetched jobs data:", jobsData);
    }
  }, [jobsData])



  const onViewClick = (job: Job) => {
    console.log("Job clicked:", job);
    navigate(`/design/${job.id}`);
  };

  const onEditClick = (job: Job) => {
    console.log("Edit job clicked:", job);
    navigate(`/design-parameters?jobID=${job.id}`);
  };

  return (
    <main className="container mx-auto py-4 px-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight">Inquire Design Generation Jobs</h1>
        <p className="text-muted-foreground mt-2">View and monitor all design generation jobs in the system</p>
      </div>
      {
        jobsData && <JobsTable jobs={jobsData} onViewClick={onViewClick} onEditClick={onEditClick} />
      }
    </main>
  )
}
