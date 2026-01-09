"use client"
import { FileQuestion, Home } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Link } from "react-router-dom"

export function NotFoundPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] text-center px-4">
      <div className="relative mb-4">
        <div className="text-[180px] font-extrabold text-muted-foreground/20 leading-none select-none">404</div>
        <div className="absolute inset-0 flex items-center justify-center">
          <FileQuestion className="h-32 w-32 text-primary" />
        </div>
      </div>

      <h1 className="text-4xl font-bold tracking-tight mb-2">Page not found</h1>

      <p className="text-xl text-muted-foreground max-w-md mb-8">
        Sorry, we couldn't find the page you're looking for. It might have been moved or deleted.
      </p>

      <div className="flex flex-col sm:flex-row gap-4">
        <Link to="/" className="w-full sm:w-auto">
          <Button size="lg" className="gap-2">
            <Home className="h-4 w-4" />
            Back to Home
          </Button>
        </Link>

        <Button variant="outline" size="lg" onClick={() => window.history.back()}>
          Go Back
        </Button>
      </div>
    </div>
  )
}

