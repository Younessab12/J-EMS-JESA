"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { motion } from "framer-motion"
import { CheckCircle2, ChevronRight, Folder,Cloud, Paintbrush, Globe, Moon, Sun, XCircle, RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Textarea } from "@/components/ui/textarea"
import { useTheme } from "next-themes"
import { SearchableSelect } from "@/components/searchable-select"
import { Option } from "@/components/searchable-select"
import  ForgeViewer  from "@/components/autodesk-viewer"
import { apiClient } from "@/api/api"
import { useQuery , useMutation, useQueryClient  } from "@tanstack/react-query"
import { Checkbox } from "./ui/checkbox"


export function getDesignAPS(projectId: number, deliverableId: number,update:boolean) {
  console.log("getDesignAPS called with projectId:", projectId, "deliverableId:", deliverableId, "update:", update)
  // This function should return a promise that resolves to the design data
  return apiClient.get(`/APSDesign/get_design_aps/${projectId}/${deliverableId}/?update=${update}`)
}

export function getProjectOptions() {
    return apiClient.get("projects/")
}

export function getDeliverableOptions(project_id:number,discipline_id:number){
    return apiClient.get(`deliverables/${project_id}/${discipline_id}/`)
}

function codeUrnToBase64(urn: string): string {
  // Encode the URN to a Uint8Array (equivalent to Python's bytes)
  const urnBytes = new TextEncoder().encode(urn);

  // Encode the bytes to base64
  // In browsers, we can use btoa. For Node.js, Buffer is preferred.
  let base64String: string;
  if (typeof btoa === 'function') {
    // Browser environment
    let binaryString = '';
    urnBytes.forEach((byte) => {
      binaryString += String.fromCharCode(byte);
    });
    base64String = btoa(binaryString);
  } else if (typeof Buffer === 'function') {
    // Node.js environment
    base64String = Buffer.from(urnBytes).toString('base64');
  } else {
    throw new Error("Base64 encoding not supported in this environment.");
  }

  // Replace any '+' with '-' and '/' with '_' to make it URL-safe
  base64String = base64String.replace(/\+/g, "-").replace(/\//g, "_");

  // Remove padding
  return base64String.replace(/=+$/, "");
}

export function MultiStepForm() {
  const [currentStep, setCurrentStep] = useState(0)
  const [hasError, setHasError] = useState(false)
  const [runGetDesign, setRunGetDesign] = useState(false)
  const [updateDesign, setUpdateDesign] = useState(false)
  const [token, setToken] = useState<string>("")  
  const [urn,setUrn] = useState<string>("")
  const [selectedProject, setSelectedProject] = useState<any>()
  const [selectedDeliverable, setSelectedDeliverable] = useState<any>()
  const [refetch,setRefetch] = useState(false)
  const [testurn,setTesturn] = useState<string>("dXJuOmFkc2sub2JqZWN0czpvcy5vYmplY3Q6d2lwLmRtLnByb2QvOGMwN2VjMTQtOWE5NC00NTg1LTg1M2EtYTgwZDUxYjE0YmUwLm53ZA")
  const [testToken, setTestToken] = useState<string>("eyJhbGciOiJSUzI1NiIsImtpZCI6IlZiakZvUzhQU3lYODQyMV95dndvRUdRdFJEa19SUzI1NiIsInBpLmF0bSI6ImFzc2MifQ.eyJzY29wZSI6WyJ2aWV3YWJsZXM6cmVhZCJdLCJjbGllbnRfaWQiOiJuTjFuSG5vQnJBR1AxNE9RYWN4QVA2TUE0blpvOXNyanBPclV0eEs0RXJMenA3UkciLCJpc3MiOiJodHRwczovL2RldmVsb3Blci5hcGkuYXV0b2Rlc2suY29tIiwiYXVkIjoiaHR0cHM6Ly9hdXRvZGVzay5jb20iLCJqdGkiOiIxSzVRNDZkREJ4UkdSRFZJVUdxajN3d0dGVW8zNmo1Skg0QWs0RGRtMk5pQ1VWenF4SWxWWHJyelZwUUZBUkxjIiwiZXhwIjoxNzU4MTE3OTEzfQ.knVoXlV7y69RisyWKg3Q5McLUONQV3FUf1YTe5M2ItMPj8n1_22wQ9tjR6mNLqkLTypDXu0GhVw_L0wIE3IByBjiylcuSHymM_OSPvu0c0soOfrmts5RRugcDYeRKGdrT3pe1OFlOYd9NIwJK8OOfGQ1SkQX5km67ISqxyzXr228leMrY0miGoJW7KQ52oElcMHWK9NyA6mMoWq6jDhCAv3fMz_IGlS1QCUA6nuPjHrTD6DR4khJeybWftb4ji-D8O5DhcyXaOvd24WD4WpPCX_rEd7mqm1cBTwCCwnAKi2XgAY3rvfERgNbBDykCURioEpYDmBxY3VQOk6h2bJtVg")
  // const projectId = 41;
  // const deliverableId = 33;
  const disciplineId = 2;


  const steps = [
    {
      title: "Project Information",
      description: "Tell us about your project",
      icon: <Folder className="h-6 w-6" />,
    },
    {
      title: "API Design Generation",
      description: "Pushing Design to the cloud",
      icon: <Globe className="h-6 w-6" />,
    },
    {
      title: "Design Generation in APS Cloud",
      description: "We're generating your design",
      icon: <Cloud className="h-6 w-6" />,
    },
    {
      title: "Design Translation",
      description: "Translating your design ",
      icon: <Paintbrush className="h-6 w-6" />,
    },
    {
      title: "Success",
      description: "Your Design is ready",
      icon: <CheckCircle2 className="h-6 w-6" />,
    },
  ]
  const { data: designData, isLoading: isLoadingModularOptions } = useQuery({
    queryKey: ["getDesignAPS", selectedProject, selectedDeliverable,updateDesign],
    queryFn: () => getDesignAPS(selectedProject, selectedDeliverable,updateDesign),
    enabled: runGetDesign && !!selectedProject && !!selectedDeliverable, // Query will only run if runGetDesign is true
    refetchInterval: refetch ? 1500 : false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    gcTime: 0, // Don't keep the data in cache
    staleTime: 0, // Always consider the data stale, so it will refetch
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
  

  // useEffect(() => {
  //   console.log("selectedProject", selectedProject)
  //   if (currentStep>=1&&updateDesign){
  //     setUpdateDesign(false)
  //   }
  // },[currentStep,runGetDesign])


  useEffect(() => {
    console.log("designData", designData)
    console.log("status", designData?.statusText)
    // setUpdateDesign(false)
    if (designData?.status=== 200 || designData?.status=== 201 || designData?.status=== 202) {
      // setUpdateDesign(false)
      const ddata = designData.data
      console.log("ddata", ddata.status)
      if (ddata?.status === "completed" && currentStep !==4) {
        setToken(ddata.token)
        setUrn(codeUrnToBase64(ddata.result_urn))
        setCurrentStep(4)
        setRunGetDesign(false)
        setRefetch(false)
      } else if (ddata?.status === "translating"&&currentStep !==3) {
        setCurrentStep(3)
        setRefetch(true)
      }
      else if (ddata?.status === "generating" && currentStep !==2) {
        setCurrentStep(2)
        setUpdateDesign(false)
        setRefetch(true)
      } else if (ddata?.status === "failed") {
        setHasError(true)
      }
    }
    else if (designData?.status === 400 || designData?.status === 500) {
      setHasError(true)
    }
  }, [designData])

  const handleNext = () => {
    setRunGetDesign(true)
    setCurrentStep(1)
  }

  // const handleRetry = () => {
  //   setHasError(false)
  //   // Restart from the design generation step
  //   setCurrentStep(1)

  //   // Retry the process
  //   setTimeout(() => {
  //     // Simulate a lower chance of failure on retry (15%)
  //     const shouldFail = Math.random() < 0.15

  //     if (shouldFail) {
  //       setHasError(true)
  //       return
  //     }

  //     setCurrentStep(2)

  //     setTimeout(() => {
  //       const shouldFailTranslation = Math.random() < 0.1

  //       if (shouldFailTranslation) {
  //         setHasError(true)
  //         return
  //       }

  //       setCurrentStep(3)
  //       setTimeout(() => {
  //         const shouldFailSuccess = Math.random() < 0.05

  //         if (shouldFailSuccess) {
  //           setHasError(true)
  //           return
  //         }

  //         setCurrentStep(4)
  //       }, 1500)
  //     }, 1500)
  //   }, 2000)
  // }

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep((prev) => prev - 1)
      setHasError(false)
    }
  }

  const isFormValid = () => {
    if (currentStep === 0) {
      // TODO: add validation logic for project information
      return selectedProject && selectedDeliverable
    }
    return true
  }



  const getErrorMessage = () => {
    if (currentStep === 1) {
      return "Failed to generate design. This could be due to high server load or an issue with your project requirements."
    } else if (currentStep === 2) {
      return "Failed to translate design into code. The design complexity might be too high for automatic translation."
    }
    return "An unexpected error occurred. Please try again."
  }

  return (
    <div className="space-y-8">
      {/* Progress bar */}
      <div className="relative mb-8">
        <div className="absolute left-0 top-1/2 h-0.5 w-full -translate-y-1/2 bg-muted"></div>
        <ol className="relative flex w-full justify-between">
          {steps.map((step, index) => (
            <li key={index} className="flex items-center justify-center">
              <div
                className={`relative flex h-10 w-10 items-center justify-center rounded-full border-2 bg-background text-sm font-semibold ${
                  index < currentStep
                    ? "border-primary text-primary"
                    : index === currentStep
                      ? hasError
                        ? "border-destructive text-destructive"
                        : "border-primary text-primary"
                      : "border-muted-foreground text-muted-foreground"
                }`}
              >
                {index < currentStep ? (
                  <CheckCircle2 className="h-6 w-6 text-primary" />
                ) : index === currentStep && hasError ? (
                  <XCircle className="h-6 w-6 text-destructive" />
                ) : (
                  <span className="flex items-center justify-center">{step.icon}</span>
                )}
              </div>
            </li>
          ))}
        </ol>
      </div>

      <Card className="border-2 shadow-lg">
        <CardHeader>
          <div className="flex items-center gap-2">
            <span
              className={`flex h-8 w-8 items-center justify-center rounded-full ${
                hasError ? "bg-destructive/10 text-destructive" : "bg-primary/10 text-primary"
              }`}
            >
              {hasError ? <XCircle className="h-6 w-6" /> : steps[currentStep].icon}
            </span>
            <CardTitle>{hasError ? "Process Failed" : steps[currentStep].title}</CardTitle>
          </div>
          <CardDescription>
            {hasError ? "Something went wrong during processing" : steps[currentStep].description}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {currentStep === 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className="space-y-4"
            >
              <div className="space-y-2">
                <Label htmlFor="projectName">Project</Label>
                <SearchableSelect
                  options={
                    isProjectOptionsLoading
                      ? []
                      : projectOptions?.projects.map((project: any) => {
                          return { value: project.id.toString(), label: project.name } as Option
                        })
                  }
                  className="min-w-[200px] dark:text-white text-black hover:bg-gray-100 dark:hover:bg-white/10 hover:text-black border-2 border-muted-foreground"
                  value={selectedProject ? selectedProject.toString() : undefined}
                  onValueChange={(value) => {
                    console.log("value", value)
                    setSelectedProject(Number(value))
                    setSelectedDeliverable(undefined)
                  }}
                  placeholder="Select a project"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="delivrable">Deliverable</Label>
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
                  className="min-w-[200px] dark:text-white text-black hover:bg-gray-100 dark:hover:bg-white/10 hover:text-black border-2 border-muted-foreground"
                  onValueChange={(value) => {
                    console.log("value", value)
                    setSelectedDeliverable(Number(value))
                  }}
                  placeholder="Select a deliverable"
                  disabled={!selectedProject}
                />
              </div>
              <div className="items-top flex space-x-2 space-y-2 ">
                <Checkbox id="regenerate design"
                  checked={updateDesign}
                  onCheckedChange={(checked) => setUpdateDesign(checked === true)}
                />
                <div className="grid gap-1.5 leading-none">
                  <label
                    htmlFor="terms1"
                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                  >
                    Update Design
                  </label>
                  <p className="text-sm text-muted-foreground">
                    update the design if it already exists.
                  </p>
                </div>
              </div>
            </motion.div>
          )}

          {hasError ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3 }}
              className="flex flex-col items-center justify-center py-8 text-center"
            >
              <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-destructive/20">
                <XCircle className="h-12 w-12 text-destructive" />
              </div>
              <h3 className="mb-2 text-xl font-bold text-destructive">Oops! Something went wrong</h3>
              <p className="mb-4 max-w-md text-muted-foreground">{getErrorMessage()}</p>
              <div className="flex gap-2">
                {/* <Button onClick={handleRetry} className="gap-1">
                  <RefreshCw className="h-4 w-4" />
                  Try Again
                </Button> */}
                <Button variant="outline" onClick={() => {setCurrentStep(0);setHasError(false);setRunGetDesign(false);setUpdateDesign(false);setRefetch(false)}}>
                  Start Over
                </Button>
              </div>
            </motion.div>
          ) : (
            <>
              {currentStep === 1 && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.3 }}
                  className="flex flex-col items-center justify-center py-8"
                >
                  <div className="relative h-20 w-20">
                    <motion.div
                      className="absolute h-20 w-20 rounded-full border-4 border-muted"
                      animate={{ scale: [1, 1.1, 1] }}
                      transition={{ duration: 2, repeat: Number.POSITIVE_INFINITY, ease: "easeInOut" }}
                    />
                    <motion.div
                      className="absolute h-20 w-20 rounded-full border-4 border-transparent border-t-primary"
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1.5, repeat: Number.POSITIVE_INFINITY, ease: "linear" }}
                    />
                    <Globe className="absolute left-1/2 top-1/2 h-8 w-8 -translate-x-1/2 -translate-y-1/2 text-primary" />
                  </div>
                  <p className="mt-6 text-center text-muted-foreground">
                    Pushing the design requirements to the APS cloud for processing...
                  </p>
                  <div className="mt-4 flex space-x-1">
                    <motion.div
                      className="h-2 w-2 rounded-full bg-primary"
                      animate={{ scale: [1, 1.5, 1], opacity: [0.5, 1, 0.5] }}
                      transition={{ duration: 1, repeat: Number.POSITIVE_INFINITY, delay: 0 }}
                    />
                    <motion.div
                      className="h-2 w-2 rounded-full bg-primary"
                      animate={{ scale: [1, 1.5, 1], opacity: [0.5, 1, 0.5] }}
                      transition={{ duration: 1, repeat: Number.POSITIVE_INFINITY, delay: 0.2 }}
                    />
                    <motion.div
                      className="h-2 w-2 rounded-full bg-primary"
                      animate={{ scale: [1, 1.5, 1], opacity: [0.5, 1, 0.5] }}
                      transition={{ duration: 1, repeat: Number.POSITIVE_INFINITY, delay: 0.4 }}
                    />
                  </div>
                </motion.div>
              )}

              {currentStep === 2 && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.3 }}
                  className="flex flex-col items-center justify-center py-8"
                >
                  <div className="relative h-20 w-20">
                    <motion.div
                      className="absolute h-20 w-20 rounded-full border-4 border-muted"
                      animate={{ scale: [1, 1.05, 1] }}
                      transition={{ duration: 1.5, repeat: Number.POSITIVE_INFINITY, ease: "easeInOut" }}
                    />
                    <motion.div
                      className="absolute h-20 w-20 rounded-full border-4 border-transparent border-t-primary border-r-primary"
                      animate={{ rotate: 360 }}
                      transition={{ duration: 2, repeat: Number.POSITIVE_INFINITY, ease: "linear" }}
                    />
                    <Cloud className="absolute left-1/2 top-1/2 h-8 w-8 -translate-x-1/2 -translate-y-1/2 text-primary animate-pulse" />
                  </div>
                  <p className="mt-6 text-center text-muted-foreground">
                    Generating design in APS Cloud Please wait....
                  </p>
                  <div className="mt-4 flex items-center space-x-2">
                    <motion.div
                      className="h-1 w-8 rounded-full bg-primary"
                      animate={{ scaleX: [1, 0.5, 1] }}
                      transition={{ duration: 0.8, repeat: Number.POSITIVE_INFINITY, delay: 0 }}
                    />
                    <motion.div
                      className="h-1 w-8 rounded-full bg-primary"
                      animate={{ scaleX: [1, 0.5, 1] }}
                      transition={{ duration: 0.8, repeat: Number.POSITIVE_INFINITY, delay: 0.2 }}
                    />
                    <motion.div
                      className="h-1 w-8 rounded-full bg-primary"
                      animate={{ scaleX: [1, 0.5, 1] }}
                      transition={{ duration: 0.8, repeat: Number.POSITIVE_INFINITY, delay: 0.4 }}
                    />
                  </div>
                </motion.div>
              )}
              {currentStep === 3 && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.3 }}
                  className="flex flex-col items-center justify-center py-8"
                >
                  <div className="relative h-20 w-20">
                    <motion.div
                      className="absolute h-20 w-20 rounded-full border-4 border-muted"
                      animate={{ scale: [1, 1.05, 1] }}
                      transition={{ duration: 1.5, repeat: Number.POSITIVE_INFINITY, ease: "easeInOut" }}
                    />
                    <motion.div
                      className="absolute h-20 w-20 rounded-full border-4 border-transparent border-t-primary border-r-primary"
                      animate={{ rotate: 360 }}
                      transition={{ duration: 2, repeat: Number.POSITIVE_INFINITY, ease: "linear" }}
                    />
                    <Paintbrush className="absolute left-1/2 top-1/2 h-8 w-8 -translate-x-1/2 -translate-y-1/2 text-primary animate-pulse" />
                  </div>
                  <p className="mt-6 text-center text-muted-foreground">
                    Translating your design into supported format. Almost there...
                  </p>
                  <div className="mt-4 flex items-center space-x-2">
                    <motion.div
                      className="h-6 w-2 rounded-full bg-primary"
                      animate={{ scale: [1, 1.5, 1], opacity: [0.5, 1, 0.5] }}
                      transition={{ duration: 0.8, repeat: Number.POSITIVE_INFINITY, delay: 0 }}
                    />
                    <motion.div
                      className="h-6 w-2 rounded-full bg-primary"
                      animate={{ scale: [1, 1.5, 1], opacity: [0.5, 1, 0.5] }}
                      transition={{ duration: 0.8, repeat: Number.POSITIVE_INFINITY, delay: 0.2 }}
                    />
                    <motion.div
                      className="h-6 w-2 rounded-full bg-primary"
                      animate={{ scale: [1, 1.5, 1], opacity: [0.5, 1, 0.5] }}
                      transition={{ duration: 0.8, repeat: Number.POSITIVE_INFINITY, delay: 0.4 }}
                    />
                  </div>
                </motion.div>
              )}
              {currentStep === 4 && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.5 }}
                  className="flex flex-col items-center justify-center py-8 text-center"
                >
                  {
                    testurn && testToken ? (
                      <ForgeViewer urn={testurn} accessToken={testToken} />
                    ) : (
                      <div className="flex items-center justify-center h-64">
                        <p className="text-muted-foreground">No design available yet.</p>
                      </div>
                    )
                  }
                </motion.div>
              )}
            </>
          )}
        </CardContent>
        <CardFooter className="flex justify-between">
          {currentStep === 0 ? (
            <Button variant="outline" disabled>
              Previous
            </Button>
          ) : currentStep === 4 || hasError ? (
            <Button variant="outline" onClick={() => setCurrentStep(0)}>
              Start New Design
            </Button>
          ) : (
            <Button variant="outline" onClick={handlePrevious} disabled={currentStep === 1 || currentStep === 2||currentStep === 3}>
              Previous
            </Button>
          )}

          {currentStep === 0 ? (
            <Button onClick={handleNext} disabled={!isFormValid()} className="gap-1">
              Next <ChevronRight className="h-4 w-4" />
            </Button>
          ) : currentStep === 4 ? (
            // <Button variant="outline" onClick={() => window.location.reload()}>
            //   New Design
            // </Button>
            <></>
          ) : hasError ? (
            // <Button onClick={handleRetry} className="gap-1">
            //   <RefreshCw className="h-4 w-4" />
            //   Try Again
            // </Button>
            <></>
          ) : null
          }
        </CardFooter>
      </Card>
    </div>
  )
}
