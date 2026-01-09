'use client';

import ThreeScene from '@/components/threeComponents/ThreeScene';
import { SearchableSelect, type Option } from "@/components/searchable-select"
import { apiClient } from "@/api/api"
import { useQuery , useMutation, useQueryClient  } from "@tanstack/react-query"
import { useState } from 'react';
import { LoadingScreen } from '@/components/loading-screen';


export function getProjectOptions() {
  return apiClient.get("projects/")
}

export function getDeliverableOptions(project_id:number){
  return apiClient.get(`deliverables/${project_id}/2`)
}

export function getIfcFile(project_id:number, deliverable_id:number){
  return apiClient.get(`simulate_ifc/${project_id}/${deliverable_id}/`)
}

export default function ThreeDViewer() {
    const  ifc_file  = null;
    const [selectedProject, setSelectedProject] = useState<any>()
    const [selectedDeliverable, setSelectedDeliverable] = useState<any>()

    const { data: projectOptions,isLoading:isProjectOptionsLoading} = useQuery({
        queryKey: ["projects"],
        queryFn: async () => (await getProjectOptions()).data,
        staleTime: Infinity,  // Keeps data fresh indefinitely to prevent re-fetching
      })

    const { data: deliverableOptions,isLoading:isDeliverableOptionsLoading,refetch:getDeliv} = useQuery({
        queryKey: ["deliverables", selectedProject],
        queryFn: async () => (await getDeliverableOptions(Number(selectedProject))).data,
        enabled: !!selectedProject,  // Only fetch when selectedProject is not null
        staleTime: Infinity,  // Keeps data fresh indefinitely to prevent re-fetching
    })

    const { data: ifcFile, refetch: getIfcFileRefetch, isLoading:isIfcFileLoading } = useQuery({
        queryKey: ["ifc_file", selectedProject, selectedDeliverable],
        queryFn: async () => (await getIfcFile(Number(selectedProject), Number(selectedDeliverable))).data,
        enabled: !!selectedDeliverable && !!selectedProject,  // Only fetch when selectedDeliverable is not null
        staleTime: Infinity,  // Keeps data fresh indefinitely to prevent re-fetching
    })


  return (
    
    <div className='container mx-auto px-4'>
      {
        (isProjectOptionsLoading ) && <LoadingScreen text="Loading Projects..." fullScreen />
      }
      {
        (isIfcFileLoading)&& <LoadingScreen text="Loading IFC File..." fullScreen />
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

      <div className=" h-screen flex justify-center mb-[-5rem] ">
        {/* <ParametersProvider>
          <LeftPanel /> */}
            <ThreeScene ifc_file={(ifcFile && ifcFile.ifc_file)? ifcFile.ifc_file : null} />
        {/* </ParametersProvider> */}
      </div>
    </div>
  );
}
