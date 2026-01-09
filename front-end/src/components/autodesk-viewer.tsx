"use client"
import { useEffect, useRef, useState } from "react"

declare global {
  interface Window {
    Autodesk: any
    THREE: any
  }
}

interface ForgeViewerProps {
  urn: string
  accessToken: string
}

export default function ForgeViewer({ urn, accessToken }: ForgeViewerProps) {
  const [isViewerReady, setIsViewerReady] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const viewerRef = useRef<any>(null)
  const viewerContainerRef = useRef<HTMLDivElement>(null)

  const MAX_RETRIES = 3

  // Load Autodesk Viewer scripts and styles
  useEffect(() => {
    let scriptEl: HTMLScriptElement | null = null
    let styleEl: HTMLLinkElement | null = null

    const loadViewerDependencies = async () => {
      try {
        // Load stylesheet
        styleEl = document.createElement("link")
        styleEl.rel = "stylesheet"
        styleEl.href =
          "https://developer.api.autodesk.com/modelderivative/v2/viewers/7.*/style.min.css"
        document.head.appendChild(styleEl)

        // Load viewer script
        await new Promise<void>((resolve, reject) => {
          scriptEl = document.createElement("script")
          scriptEl.src =
            "https://developer.api.autodesk.com/modelderivative/v2/viewers/7.*/viewer3D.min.js"
          scriptEl.async = true
          scriptEl.onload = () => resolve()
          scriptEl.onerror = () =>
            reject("Failed to load Autodesk Viewer script")
          document.body.appendChild(scriptEl)
        })

        setIsViewerReady(true)
      } catch (err) {
        console.error("Viewer dependency load error:", err)
        setError("Failed to load Autodesk Viewer resources.")
      }
    }

    loadViewerDependencies()

    return () => {
      if (scriptEl?.parentNode) document.body.removeChild(scriptEl)
      if (styleEl?.parentNode) document.head.removeChild(styleEl)
      if (viewerRef.current) {
        viewerRef.current.finish()
        viewerRef.current = null
      }
    }
  }, [])

  // Initialize and load model
  useEffect(() => {
    if (!isViewerReady || !viewerContainerRef.current) return

    const { Autodesk } = window
    if (!Autodesk) {
      setError("Autodesk Viewer not found on window object.")
      return
    }

    try {
      const options = {
        env: "AutodeskProduction", // Use AutodeskProduction2 if your bucket is EU region
        api: "derivativeV2",
        getAccessToken: (onTokenReady: (token: string, timeInSeconds: number) => void) => {
          onTokenReady(accessToken, 3600)
        },
      }

      Autodesk.Viewing.Initializer(options, () => {
        const documentId = urn.startsWith("urn:") ? urn : `urn:${urn}`

        // Create and start viewer
        viewerRef.current = new Autodesk.Viewing.GuiViewer3D(viewerContainerRef.current, {
          extensions: ["Autodesk.DefaultTools.NavTools"],
        })
        const startedCode = viewerRef.current.start()
        if (startedCode > 0)
          throw new Error("WebGL not supported or viewer failed to start.")

        const loadDocument = (retry = 0) => {
          Autodesk.Viewing.Document.load(
            documentId,
            (doc: any) => {
              const defaultViewable = doc.getRoot().getDefaultGeometry()
              if (!defaultViewable) {
                if (retry < MAX_RETRIES) {
                  console.warn(
                    `⚠️ Retry ${retry + 1}/${MAX_RETRIES}: no default geometry yet`
                  )
                  setTimeout(() => loadDocument(retry + 1), 1500)
                  return
                }
                setError("Model manifest missing default geometry.")
                return
              }

              viewerRef.current
                .loadDocumentNode(doc, defaultViewable)
                .then(() => {
                  viewerRef.current.addEventListener(
                    Autodesk.Viewing.GEOMETRY_LOADED_EVENT,
                    () => {
                      const viewer = viewerRef.current
                      viewer.navigation.setRequestHomeView(true)
                      viewer.fitToView()
                      viewer.setLightPreset(7)
                      viewer.setBackgroundColor(255, 255, 255, 255, 255, 255)
                      console.log("✅ Model loaded successfully.")
                    },
                    { once: true }
                  )
                })
                .catch((e: any) => {
                  console.error("loadDocumentNode failed:", e)
                  if (retry < MAX_RETRIES)
                    setTimeout(() => loadDocument(retry + 1), 2000)
                  else setError("Failed to load model after retries.")
                })
            },
            (errCode: any, msg: string) => {
              console.error("Document load failed:", errCode, msg)
              if (retry < MAX_RETRIES)
                setTimeout(() => loadDocument(retry + 1), 2000)
              else setError(`Failed fetching manifest: ${errCode} - ${msg}`)
            }
          )
        }

        loadDocument()
      })
    } catch (err: any) {
      console.error("Viewer initialization failed:", err)
      setError(`Viewer initialization failed: ${err.message}`)
    }
  }, [isViewerReady, urn, accessToken])

  return (
    <div className="relative w-full h-[70vh]">
      <div
        ref={viewerContainerRef}
        className="w-full h-full bg-gray-100 rounded-md"
      />
      {!isViewerReady && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/5 backdrop-blur-sm rounded-md">
          <p className="text-blue-500 font-semibold animate-pulse">
            Loading Autodesk Viewer...
          </p>
        </div>
      )}
      {error && (
        <div className="absolute inset-x-0 bottom-0 bg-red-100 text-red-700 text-sm p-2 text-center rounded-b-md">
          {error}
        </div>
      )}
    </div>
  )
}
