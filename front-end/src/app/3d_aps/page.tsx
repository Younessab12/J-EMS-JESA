"use client"

import { useState, useEffect } from "react"
import ForgeViewer from "@/components/autodesk-viewer"
import { useQuery } from "@tanstack/react-query"
import { getAPSAccessToken, getDownloadUrl, getJobDetails } from "@/api/api"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { toast } from "sonner"
import { Download, Send, CheckCircle2 } from "lucide-react"
import { useAuth } from "@/contexts/authContext"
import { useParams } from "react-router-dom"

interface UrnData {
  urn: string
  root_filename: string
}

export default function ThreeDAPS() {
  const { jobId } = useParams()
  const { user } = useAuth()

  const [token, setToken] = useState<string>("")
  const [urns, setUrns] = useState<UrnData[]>([])
  const [selectedUrn, setSelectedUrn] = useState<string>("")
  const [isDownloading, setIsDownloading] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)

  const { data: tokenData, isLoading: isLoadingToken } = useQuery({
    queryKey: ["aps_token"],
    queryFn: getAPSAccessToken,
    enabled: !!jobId,
  })

  const { data: jobData, isLoading: isLoadingJob } = useQuery({
    queryKey: ["design_job", jobId],
    queryFn: () => getJobDetails(jobId!),
    enabled: !!jobId,
  })

  function codeUrnToBase64(urn: string): string {
      const urnBytes = new TextEncoder().encode(urn);
      let base64String: string;
      if (typeof btoa === 'function') {
        let binaryString = '';
        urnBytes.forEach((byte) => {
          binaryString += String.fromCharCode(byte);
        });
        base64String = btoa(binaryString);
      } else if (typeof Buffer === 'function') {
        base64String = Buffer.from(urnBytes).toString('base64');
      } else {
        throw new Error("Base64 encoding not supported in this environment.");
      }
      base64String = base64String.replace(/\+/g, "-").replace(/\//g, "_");
      return base64String.replace(/=+$/, "");
    }

  useEffect(() => {
    if (jobData?.result?.results) {
      const urnData = jobData.result.results as UrnData[]
      setUrns(urnData)
      console.log("Available URNs:", urnData)
      if (urnData.length > 0 && !selectedUrn) {
        console.log("Setting default URN:", urnData[0].urn)
        setSelectedUrn(urnData[0].urn)
      }
    }
  }, [jobData])

  useEffect(() => {
    if (selectedUrn) {
      console.log("Selected URN changed:", selectedUrn)
    }
  }, [selectedUrn])

  useEffect(() => {
    if (tokenData?.access_token) {
      setToken(tokenData.access_token)
    }
  }, [tokenData])

  const handleDownload = async () => {
    if (!selectedUrn) {
      toast.error("No URN selected for download", {
        duration: 3000,
        closeButton: true,
        richColors: true,
        position: "top-right",
      })
      return
    }

    setIsDownloading(true)
    try {
      const response = await getDownloadUrl(codeUrnToBase64(selectedUrn))
      if (response.download_url) {
        const link = document.createElement("a")
        link.href = response.download_url
        link.download = response.filename || `model_${selectedUrn}.zip`
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        toast.success("Download started successfully", {
          duration: 2000,
          closeButton: true,
          richColors: true,
          position: "top-right",
        })
      } else {
        toast.error("Download URL not available")
      }
    } catch (error) {
      console.error("Download error:", error)
      toast.error(error.message || "An error occurred during download", {
        duration: 2000,
        closeButton: true,
        richColors: true,
        position: "top-right",
      })
    } finally {
      setIsDownloading(false)
    }
  }

  const handleSubmit = async () => {
    if (!selectedUrn) {
      toast.error("No design available to submit", {
        duration: 3000,
        closeButton: true,
        richColors: true,
        position: "top-right",
      })
      return
    }

    setIsSubmitting(true)
    try {
      const data = {
        status_updated_by: user.id,
        status: "In Review",
      }
      // TODO: Replace with actual API call
      await new Promise((resolve) => setTimeout(resolve, 1500))
      setIsSubmitted(true)
      toast.success("Design submitted successfully!", {
        duration: 3000,
        closeButton: true,
        richColors: true,
        position: "top-right",
      })
    } catch (error) {
      console.error("Submission error:", error)
      toast.error("Failed to submit design", {
        duration: 2000,
        closeButton: true,
        richColors: true,
        position: "top-right",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const isLoading = isLoadingToken || isLoadingJob
  const hasViewer = selectedUrn && token


  return (
    <main className="flex min-h-screen flex-col bg-gradient-to-br from-background via-background to-muted/20 p-4 md:p-8">
      <div className="mx-auto w-full max-w-7xl space-y-6">
        <div className="flex flex-col gap-4 rounded-xl border border-border/50 bg-card/80 p-6 shadow-lg backdrop-blur-sm md:flex-row md:items-center md:justify-between">
          <div className="space-y-1">
            <h1 className="bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-3xl font-bold tracking-tight text-transparent md:text-4xl">
              APS Design Viewer
            </h1>
            <p className="text-sm text-muted-foreground">View and manage your 3D designs</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {urns.length > 1 && (
              <Select value={selectedUrn} onValueChange={setSelectedUrn}>
                <SelectTrigger className="w-[200px] bg-background">
                  <SelectValue placeholder="Select a design" />
                </SelectTrigger>
                <SelectContent>
                  {urns.map((urnData, index) => (
                    <SelectItem key={urnData.urn} value={urnData.urn}>
                      {urnData.root_filename}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}

            {selectedUrn && (
              <>
                <Button
                  onClick={handleDownload}
                  disabled={isDownloading}
                  variant="outline"
                  className="gap-2 bg-transparent shadow-sm transition-all hover:shadow-md"
                >
                  <Download className="h-4 w-4" />
                  {isDownloading ? "Downloading..." : "Download"}
                </Button>
                {/* <Button
                  onClick={handleSubmit}
                  disabled={isSubmitting || isSubmitted}
                  className="gap-2 shadow-sm transition-all hover:shadow-md"
                >
                  {isSubmitted ? (
                    <>
                      <CheckCircle2 className="h-4 w-4" />
                      Submitted
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      {isSubmitting ? "Submitting..." : "Submit Design"}
                    </>
                  )}
                </Button> */}
              </>
            )}
          </div>
        </div>

        {hasViewer ? (
          <div className="overflow-hidden rounded-xl border border-border/50 shadow-2xl ring-1 ring-black/5">
            <ForgeViewer urn={codeUrnToBase64(selectedUrn)} accessToken={token} />
          </div>
        ) : (
          <div className="flex h-[600px] items-center justify-center rounded-xl border-2 border-dashed border-border/50 bg-muted/30 backdrop-blur-sm">
            <div className="space-y-3 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-muted">
                <svg className="h-6 w-6 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
                  />
                </svg>
              </div>
              <p className="text-sm font-medium text-muted-foreground">
                {isLoading ? "Loading viewer..." : "No design available"}
              </p>
              {!isLoading && (
                <p className="text-xs text-muted-foreground/70">
                  {urns.length === 0 ? "No designs found for this job" : "Select a design to view"}
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </main>
  )
}
