import { Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"

interface LoadingScreenProps {
  fullScreen?: boolean
  text?: string
  className?: string
  spinnerClassName?: string
  textClassName?: string
}

export function LoadingScreen({
  fullScreen = false,
  text = "Loading...",
  className,
  spinnerClassName,
  textClassName,
}: LoadingScreenProps) {
  const containerClasses = cn(
    "flex flex-col items-center justify-center gap-3",
    fullScreen && "fixed inset-0 bg-background/80 backdrop-blur-sm z-50",
    className,
  )

  return (
    <div className={containerClasses}>
      <Loader2 className={cn("size-10 animate-spin text-primary", spinnerClassName)} />
      {text && <p className={cn("text-sm text-muted-foreground", textClassName)}>{text}</p>}
    </div>
  )
}

