import DynamicTabs, {TabData} from "@/components/dynamic-tabs"
import { Button } from "@/components/ui/button"
import React,{ useState,useEffect} from 'react'
import { LockIcon,Download, Save,AlertCircle, ChevronDown, ChevronUp, Info, } from "lucide-react"

import { apiClient } from "@/api/api"
import { useQuery , useMutation, useQueryClient  } from "@tanstack/react-query"
import { LoadingScreen } from "@/components/loading-screen"
import { SearchableSelect, type Option } from "@/components/searchable-select"
import env from "@/env"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import axios from "axios"

interface CalculationFormType {
    name: string,
    data: TabData[],
}

interface CalculationFormProps {
    calculations: CalculationFormType
}

export function getCalculations(project_id?:number,deliverableId?: number) {
  return apiClient.get<CalculationFormProps>(`calculations/${project_id}/${deliverableId}/`);
}

export function updateCalculations({ id, data }:any) {
    return apiClient.post(`update_calculation/${id}/`, data);
  }

export function getProjectOptions() {
    return apiClient.get("projects/")
}

export function getDeliverableOptions(project_id:number,discipline_id:number){
    return apiClient.get(`deliverables/${project_id}/${discipline_id}`)
}

const CalculationForm = ({disciplineId}:{disciplineId:number}) => {
    const [selectedProject, setSelectedProject] = useState<any>()
    const [selectedDeliverable, setSelectedDeliverable] = useState<any>()

    const [isLoading, setIsLoading] = useState(false)
    const [isOpen, setIsOpen] = useState(true)

    const toggleNotes = () => {
        console.log("Current state:", isOpen)
        setIsOpen(!isOpen)
        console.log("New state:", !isOpen)
    }

    const { data: calculationData, isLoading: isLoadingCalculation, refetch:getCalc, isFetching:isFetchingCalculation } = useQuery<CalculationFormProps>({
        queryKey: ["calculations",selectedProject, selectedDeliverable],
        queryFn: async () => (await getCalculations(Number(selectedProject),Number(selectedDeliverable))).data,
        enabled: !!selectedProject && !!selectedDeliverable,  // Only fetch when selectedProject and selectedDeliverable are not null
        staleTime: Infinity,  // Keeps data fresh indefinitely to prevent re-fetching
        // gcTime: 0,        // No caching
      })

    const { data: projectOptions,isLoading:isProjectOptionsLoading} = useQuery({
        queryKey: ["projects"],
        queryFn: async () => (await getProjectOptions()).data,
        staleTime: Infinity,  // Keeps data fresh indefinitely to prevent re-fetching
      })

    const { data: deliverableOptions,isLoading:isDeliverableOptionsLoading,refetch:getDeliv} = useQuery({
        queryKey: ["deliverables", selectedProject,disciplineId],
        queryFn: async () => (await getDeliverableOptions(Number(selectedProject),Number(disciplineId))).data,
        enabled: !!selectedProject,  // Only fetch when selectedProject is not null
        staleTime: Infinity,  // Keeps data fresh indefinitely to prevent re-fetching
    })

    



    
    const handleChange = (tabName: string, itemName: string, newValue: any) => {
        setTabsData((prevData) =>
            prevData ? {
                ...prevData,
                data: prevData.data.map((tab) =>
                    tab.tabName === tabName
                        ? {
                            ...tab,
                            content: tab.content.map((item) =>
                                item.name === itemName ? { ...item, value: newValue } : item
                            ),
                        }
                        : tab
                )
            } : undefined
        )
    }

    const [tabsData, setTabsData] = useState<CalculationFormType | undefined>(calculationData?.calculations)
    const queryClient = useQueryClient();
    //  TODO: find a fix for the rerandring or data
    const mutation = useMutation({
      mutationFn: updateCalculations,
      onSuccess: (responseData) => {
            // Invalidate and refetch
            queryClient.invalidateQueries({
                queryKey: ['calculations'],
                refetchType: 'none',
              });
            // getCalc()
          console.log('responseData', responseData.data.data)
          setTabsData(prev => {
            const updatedData = prev ? { ...prev, data: responseData.data.data } : undefined;
            console.log('Updated TabsData:', updatedData?.data);  // Log the updated data
            return updatedData;
          });
            setIsLoading(false)
        },
        onError: () => {
        setIsLoading(false)
      },
    });


    const downloadPDF = async(projectId:number,deliverableId:number)=>{
        const response = await axios.get(`${env.API_URL}/deliverables/${projectId}/${deliverableId}/pdf/`, {
            responseType: 'blob', // Set the response type to 'blob'
        });
        const file = new Blob([response.data], { type: 'application/pdf' });
        const fileURL = URL.createObjectURL(file);
    
        const link = document.createElement('a');
        link.href = fileURL;
        link.download = `deliverable-${deliverableId}.pdf`;
        document.body.appendChild(link);
        link.click();
        link.remove();
    };

    const { mutate: handleDownload, isPending:isDownloading } = useMutation({
        mutationFn: ({ projectId, deliverableId }: { projectId: number, deliverableId: number }) => 
            downloadPDF(projectId, deliverableId)
    });

    useEffect(() => {   
        if (calculationData?.calculations) {
            setTabsData(calculationData.calculations);
            console.log("calculationData", calculationData.calculations.data);
          }
    }
    , [calculationData])


    const onSave = () => {
        // call update api
        setIsLoading(true)
        console.log('tabsData',selectedDeliverable, tabsData?.data)
        mutation.mutate({id: selectedDeliverable, data: {"data":tabsData?.data}})
    }


  return (
    
    <main className="container mx-auto py-2 px-4">
        {
            isLoading && <LoadingScreen fullScreen text="updating calculation Please wait..."/>
        }
        
            
        <div
        className="rounded-2xl mb-4"
        style={{
          background: "linear-gradient(135deg, #1c3b72 0%, #2a4a8a 50%, #3a5da3 100%)",
        }}
      >
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 p-8">
          <div className="flex flex-col gap-3">
            <h1 className="text-white text-lg font-semibold">Project</h1>
            <SearchableSelect
              options={
                isProjectOptionsLoading
                  ? []
                  : projectOptions?.projects.map((project: any) => {
                      return { value: project.id.toString(), label: project.name } as Option
                    })
              }
              className="min-w-[200px]"
              value={selectedProject ? selectedProject.toString() : undefined}
              onValueChange={(value) => {
                console.log("value", value)
                setSelectedProject(Number(value))
                setSelectedDeliverable(undefined)
              }}
              placeholder="Select a project"
            />
          </div>

          <div className="flex flex-col gap-3">
            <h1 className="text-white text-lg font-semibold">Deliverable</h1>
            <SearchableSelect
              options={
                selectedProject
                  ? isDeliverableOptionsLoading
                    ? []
                    : deliverableOptions?.deliverables.map((deliverable: any) => {
                        return { value: deliverable.id.toString(), label: deliverable.name } as Option
                      })
                  : []
              }
              value={selectedDeliverable ? selectedDeliverable.toString() : undefined}
              className="min-w-[200px]"
              onValueChange={(value) => {
                console.log("value", value)
                setSelectedDeliverable(Number(value))
              }}
              placeholder="Select a deliverable"
              disabled={!selectedProject}
            />
          </div>
        </div>
      </div>

      {
        (selectedProject&&selectedDeliverable)? isLoadingCalculation||isFetchingCalculation ? <LoadingScreen fullScreen text="getting delivrable data please wait..."/> :
        (
            <div className="flex flex-col gap-4 ">
                <div>
                    <h1 className="text-3xl font-bold mb-6">
                        {calculationData?.calculations?.name || "Calculation Form"}
                    </h1>
                    <DynamicTabs data={calculationData?.calculations?.data || []} onChange={handleChange}  />
                    <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 mt-6">
                        <Button onClick={onSave} className="w-full sm:w-auto" size="lg">
                            <Save className="mr-2 h-4 w-4" />
                            Save Changes
                        </Button>

                        <Button
                            onClick={()=>handleDownload({projectId:selectedProject,deliverableId:selectedDeliverable})}
                            variant="outline"
                            className="w-full sm:w-auto"
                            size="lg"
                            disabled={isDownloading}
                        >
                            <Download className="mr-2 h-4 w-4" />
                            {isDownloading ? "Downloading..." : "Download Calculation"}
                        </Button>
                    </div>
                </div>
                <div className="mb-6 border rounded-lg overflow-hidden">
                    <div className="flex items-center justify-between p-4 bg-muted/30">
                        <h2 className="text-lg font-medium flex items-center">
                            <Info className="h-5 w-5 mr-2 text-muted-foreground" />
                            Important Notes
                        </h2>
                        <Button variant="ghost" size="sm" onClick={toggleNotes} className="flex items-center gap-1">
                            {isOpen ? "Hide notes" : "Show notes"}
                            {isOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                        </Button>
                    </div>

                    <div className={isOpen ? "block p-4" : "hidden"}>
                        <Alert className="bg-muted/50">
                            <AlertCircle className="h-4 w-4" />
                            <AlertTitle>Usage Instructions</AlertTitle>
                            <AlertDescription>
                                <ul className="mt-2 space-y-2 text-sm">
                                    <li className="flex items-center">
                                        <span className="flex items-center">
                                        <LockIcon className="h-3.5 w-3.5 mr-2 text-muted-foreground" />
                                        Locked fields need to be saved in order to update. Click the Save button to apply the changes.
                                        </span>
                                    </li>
                                    <li className="flex items-center">
                                        <span className="flex items-center">
                                        <span className="h-3.5 w-3.5 mr-2 flex items-center justify-center rounded-full bg-primary/10 text-primary text-xs">
                                            i
                                        </span>
                                        To view the changes, please click 'Save Changes'.
                                        </span>
                                    </li>
                                    <li className="flex items-center">
                                        <span className="flex items-center">
                                        <span className="h-3.5 w-3.5 mr-2 flex items-center justify-center rounded-full bg-primary/10 text-primary text-xs">
                                            i
                                        </span>
                                        Click the Download button to save the deliverable report as a PDF
                                        </span>
                                    </li>
                                </ul>
                            </AlertDescription>
                        </Alert>
                    </div>
                </div>
            </div>
        ):<></>
      }
    </main>
  )
}

export default CalculationForm
export type { CalculationFormType }



