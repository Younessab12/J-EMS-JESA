"use client"

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "./ui/button"
import { Eye, Pencil } from "lucide-react"

interface JobsTableProps {
  jobs: Job[]
  onViewClick: (job: Job) => void
  onEditClick: (job: Job) => void
}

export interface Job {
  id: number
  kind: string
  status: "pending" | "running" | "completed" | "failed"
  parameters: Record<string, any>
  result: Record<string, any>
  message: string | null
  idempotency_key: string | null
  created_at: string
  user:any
  updated_at: string
  project:string
}

const statusColors = {
  pending: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
  running: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
  completed: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
  failed: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
}

function formatDate(dateString: string) {
  const date = new Date(dateString)
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date)
}

export function JobsTable({ jobs, onViewClick, onEditClick }: JobsTableProps) {
  return (
    <Card>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Kind</TableHead>
                <TableHead>ProjectID</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Message</TableHead>
                <TableHead>Created</TableHead>
                <TableHead>CreatedBy</TableHead>
                <TableHead>Updated</TableHead>
                <TableHead>Duration</TableHead>
                <TableHead></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {jobs.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center text-muted-foreground">
                    No jobs found
                  </TableCell>
                </TableRow>
              ) : (
                jobs.map((job) => (
                  <TableRow key={job.id}>
                    <TableCell className="font-mono text-sm">{job.id}</TableCell>
                    <TableCell className="font-medium">{job.kind}</TableCell>
                    <TableCell className="font-mono text-sm">{job.project}</TableCell>
                    <TableCell>
                      <Badge variant="secondary" className={statusColors[job.status]}>
                        {job.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="max-w-xs truncate">{job.message || "-"}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{formatDate(job.created_at)}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{job.user?.first_name + " " + job.user?.last_name || "-"}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{formatDate(job.updated_at)}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {job.result && job.result["duration"]
                        ? (() => {
                            const totalSeconds = Math.round(job.result["duration"]);
                            const minutes = Math.floor(totalSeconds / 60);
                            const seconds = totalSeconds % 60;

                            if (minutes > 0) {
                              return `${minutes}m ${seconds}s`;
                            }
                            return `${seconds}s`;
                          })()
                        : "-"}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {
                        job.status === "completed" && (
                          <div className="flex flex-col gap-1">
                            <Button size="sm" variant="outline" onClick={() => onViewClick(job)}>
                              <Eye />
                              View
                            </Button>
                            <Button size="sm" variant="outline" onClick={() => {onEditClick(job)}}>
                              <Pencil />
                              Edit
                            </Button>
                          </div>
                        )
                      }

                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  )
}
