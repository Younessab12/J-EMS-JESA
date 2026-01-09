import { useEffect, useState } from "react"
import DynamicTabs, { type TabData } from "@/components/dynamic-tabs"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { getProjects, getProjectParameters, updateProjectParameters, createJob,getJobDetails } from "@/api/api"
import { useQuery, useMutation } from "@tanstack/react-query"
import { toast } from "sonner"
import { LoadingScreen } from "@/components/loading-screen"

export default function DesignParametersPage() {
  const [tabsData, setTabsData] = useState<TabData[] | null>(null)
  const [selectedProjectId, setSelectedProjectId] = useState<number | null>(null)
  const [unsavedData, setUnsavedData] = useState<TabData[] | null>(null)
  // get project Id from URL query parameters
  const searchParams = new URLSearchParams(window.location.search)
  const JobID = searchParams.get("jobID")
  const [fetchProjectParameters, setFetchProjectParameters] = useState(true)

  useEffect(() => {
    if (JobID) {
      console.log("JobID from URL:", JobID)
      setFetchProjectParameters(false)
    }
  }, [JobID])


  const { data: projects, isLoading: loadingProjects } = useQuery({
    queryKey: ["projects"],
    queryFn: getProjects,
  })

  const {
    data: projectParameters,
    isLoading: loadingParameters,
    isError,
  } = useQuery({
    queryKey: ["projectParameters", selectedProjectId],
    queryFn: () => getProjectParameters(selectedProjectId!),
    enabled: selectedProjectId !== null && fetchProjectParameters,
  })

  const {
    data: jobDetails,
    isLoading: loadingJobDetails,
  } = useQuery({
    queryKey: ["jobDetails", JobID],
    queryFn: () => getJobDetails(JobID!),
    enabled: !fetchProjectParameters,
  })

  useEffect(()=>{
    if (jobDetails) {
      console.log("Fetched Job Details:", jobDetails)
       const parsedParameters =
        typeof jobDetails.parameters === "string"
          ? JSON.parse(jobDetails.parameters)
          : jobDetails.parameters

      setSelectedProjectId(jobDetails.project)
      setTabsData(parsedParameters)
      setUnsavedData(parsedParameters)
    }
  },[jobDetails])



  useEffect(() => {
    if (projectParameters) {
      console.log("Fetched Project Parameters:", projectParameters)
      const parsedParameters =
        typeof projectParameters.parameters === "string"
          ? JSON.parse(projectParameters.parameters)
          : projectParameters.parameters

      setTabsData(parsedParameters)
      setUnsavedData(parsedParameters)
    }
  }, [projectParameters])

  const { mutate: updateProjectParametersMutation, isPending: updatingParameters } = useMutation({
    mutationFn: updateProjectParameters,
    onSuccess: (data) => {
      toast.success("Parameters updated successfully", {
        duration: 2000,
        closeButton: true,
        richColors: true,
        position: "top-right",
      })
      setTabsData(data.parameters)
      setUnsavedData(data.parameters)
    },
    onError: () => {
      toast.error("An error occurred. Please try again.", {
        duration: 2000,
        closeButton: true,
        richColors: true,
        position: "top-right",
      })
    },
  })

  const { mutate: createJobMutation, isPending: creatingJob } = useMutation({
    mutationFn: createJob,
    onSuccess: (data) => {
      toast.success(data.message, {
        duration: 2000,
        closeButton: true,
        richColors: true,
        position: "top-right",
      })
      console.log("Created Job:", data)
    },
    onError: () => {
      toast.error("Failed to create job. Please try again.", {
        duration: 2000,
        closeButton: true,
        richColors: true,
        position: "top-right",
      })
    },
  })

  const handleChange = (tabName: string, itemName: string, newValue: any) => {
    console.log(`Tab: ${tabName}, Item: ${itemName}, New Value:`, newValue)

    setTabsData((prevData) =>
      (prevData || []).map((tab) =>
        tab.tabName === tabName
          ? {
              ...tab,
              content: tab.content.map((item) => (item.name === itemName ? { ...item, value: newValue } : item)),
            }
          : tab,
      ),
    )
  }

  const handleSaveAll = async (allData: TabData[]) => {
    // TODO: fix this 
    if (!projectParameters) {
      toast.error("Project parameters not loaded.", {
        duration: 2000,
        closeButton: true,
        richColors: true,
        position: "top-right",
      })
      return
    }
    const updatedData = {
      ...projectParameters,
      parameters: allData,
    }
    console.log("Saving all data:", updatedData)
    updateProjectParametersMutation({ parameterId: projectParameters.id, data: updatedData })
  }

  const handleCreateJob = () => {
    // TODO: fix this
    if (!selectedProjectId) {
      toast.error("Please select a project first.", {
        duration: 2000,
        closeButton: true,
        richColors: true,
        position: "top-right",
      })
      return
    }
   const parsedParameters =
    typeof projectParameters.parameters === "string"
      ? JSON.parse(projectParameters.parameters)
      : projectParameters.parameters

    // Compare deeply using JSON.stringify (simple and effective)
    if (JSON.stringify(tabsData) !== JSON.stringify(unsavedData)) {
      toast.warning("You have unsaved changes, please save them before creating a job.", {
        duration: 2000,
        closeButton: true,
        richColors: true,
        position: "top-right",
      })
      return
    }

    const jobData = {
      project: selectedProjectId,
      kind: "design_generation",
      parameters: tabsData,
    }
    createJobMutation(jobData)
  }

  const handleProjectChange = (projectId: string) => {
    setFetchProjectParameters(true)
    // clear the url from parameters
    const url = new URL(window.location.href);
    window.history.replaceState({}, document.title, url.pathname);

    setSelectedProjectId(Number(projectId))
    setTabsData(null)
  }

  return (
    <div className="container mx-auto py-8 lg:px-16 px-4">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-balance mb-2">Dynamic Configuration Panel</h1>
        <p className="text-muted-foreground text-pretty">
          Manage your application settings across different categories. Some fields are locked for security reasons.
        </p>
      </div>

      <div className="mb-6 p-6 bg-card rounded-lg border">
        <label htmlFor="project-select" className="block text-sm font-medium mb-2">
          Select Project
        </label>
        <Select value={selectedProjectId?.toString()} onValueChange={handleProjectChange} disabled={loadingProjects}>
          <SelectTrigger id="project-select" className="w-full max-w-md">
            <SelectValue placeholder={loadingProjects ? "Loading projects..." : "Choose a project"} />
          </SelectTrigger>
          <SelectContent>
            {projects?.results.map((project) => (
              <SelectItem key={project.id} value={project.id.toString()}>
                {project.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {projects && projects.length === 0 && (
          <p className="text-sm text-muted-foreground mt-2">No projects available</p>
        )}
      </div>

      {(loadingParameters || updatingParameters || loadingJobDetails) && (
        <LoadingScreen fullScreen text={updatingParameters ? "Saving changes..." : "Loading parameters..."} />
      )}

      {!selectedProjectId && !loadingProjects && (
        <div className="p-8 bg-muted rounded-lg text-center">
          <p className="text-muted-foreground">Please select a project to view and edit its parameters.</p>
        </div>
      )}

      {!loadingParameters && !updatingParameters && tabsData && selectedProjectId && (
        <>
          <DynamicTabs data={tabsData} onChange={handleChange} defaultTab={tabsData[0]?.tabName} />

          <div className="mt-8 p-4 bg-muted rounded-lg flex gap-4">
            <Button onClick={() => handleSaveAll(tabsData)}>Save All Changes</Button>
            <Button onClick={handleCreateJob} disabled={creatingJob}>
              {creatingJob ? "Creating Job..." : "Create Design Job"}
            </Button>
          </div>
        </>
      )}
    </div>
  )
}
