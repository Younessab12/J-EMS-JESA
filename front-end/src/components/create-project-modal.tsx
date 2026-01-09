"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { UserMultiSelect } from "@/components/user-multi-select"
import { X } from "lucide-react"
// import getModularSystems from "@/app/projects/page"
import { useQuery , useMutation, useQueryClient  } from "@tanstack/react-query"
import { getModularSystems } from "@/api/api"


interface ModularSystems  { id: number; name: string, code: string, description: string }

interface CreateProjectModalProps {
  isOpen: boolean
  onClose: () => void
  onSubmitProject?: (data: any) => void
  loading?: boolean
  projectData?: any
  edit?: boolean
}

export function CreateProjectModal({ isOpen, onClose,onSubmitProject,loading, projectData, edit }: CreateProjectModalProps) {
  const [formData, setFormData] = useState({
    name: "",
    code: "",
    description: "",
    modular_system: "",
    assigned_to_ids: [] as number[],
  })

  const [assignedUsers, setAssignedUsers] = useState<any[]>([])

  const { data: modularOptions, isLoading: isLoadingModularOptions } = useQuery<ModularSystems[]>({
      queryKey: ["modular_systems"],
      queryFn: getModularSystems,
      refetchOnWindowFocus: false, 
      enabled: isOpen,
  })

  useEffect(() => {
    if (edit && projectData) {
      setFormData({
        name: projectData.name || "",
        code: projectData.code || "",
        description: projectData.description || "",
        modular_system: projectData.modular_system ? projectData.modular_system.toString():"",
        assigned_to_ids: projectData.assigned_to ? projectData.assigned_to.map((user: any) => user.id) : [],
      })
      setAssignedUsers(projectData.assigned_to || [])
      console.log("Project data in modal:", projectData)
    }
  }, [edit, projectData])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    console.log("Project data:", formData)
    // Handle form submission here
    setFormData({ ...formData, modular_system: parseInt(formData.modular_system) })
    if(onSubmitProject && edit){
      console.log("Editing project:", projectData.id, formData)
      onSubmitProject({id: projectData.id, data: formData})
    }
    else if(onSubmitProject){
      onSubmitProject(formData)
    }
    // Reset form
    setFormData({
      name: "",
      code: "",
      description: "",
      modular_system: "",
      assigned_to_ids: [],
    })
  }

  useEffect(() => {
    if (loading === false && isOpen) {
      onClose()
    }
  }, [loading])

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px] max-h-[95vh] bg-card border-border dark:bg-card dark:border-border overflow-hidden flex flex-col">
        <DialogHeader className="flex flex-row items-center justify-between space-y-0 pb-4 flex-shrink-0">
          <DialogTitle className="text-xl font-semibold text-card-foreground dark:text-card-foreground">
            {edit ? "Edit Project" : "Create New Project"}
          </DialogTitle>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto p-2">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-sm font-medium text-card-foreground dark:text-card-foreground">
                  Project Name *
                </Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Enter project name"
                  required
                  className="bg-input border-border text-foreground placeholder:text-muted-foreground dark:bg-input dark:border-border dark:text-foreground"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="code" className="text-sm font-medium text-card-foreground dark:text-card-foreground">
                  Project Code *
                </Label>
                <Input
                  id="code"
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                  placeholder="e.g., PROJ-001"
                  required
                  className="bg-input border-border text-foreground placeholder:text-muted-foreground dark:bg-input dark:border-border dark:text-foreground"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="description"
                className="text-sm font-medium text-card-foreground dark:text-card-foreground"
              >
                Description
              </Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Describe your project..."
                rows={3}
                className="bg-input border-border text-foreground placeholder:text-muted-foreground resize-none dark:bg-input dark:border-border dark:text-foreground"
              />
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="modular_system"
                className="text-sm font-medium text-card-foreground dark:text-card-foreground"
              >
                Modular System *
              </Label>
              <Select
                value={formData.modular_system}
                onValueChange={(value) => setFormData({ ...formData, modular_system: value })}
                required
              >
                <SelectTrigger className="bg-input border-border text-foreground dark:bg-input dark:border-border dark:text-foreground">
                  <SelectValue placeholder="Select modular system" />
                </SelectTrigger>
                <SelectContent className="bg-popover border-border dark:bg-popover dark:border-border">
                  {
                        isLoadingModularOptions ? (
                          <></>
                        ) : (
                          modularOptions?.map((option) => (
                              <SelectItem key={option.id} value={option.id.toString()}>
                                  {option.name}
                              </SelectItem>
                          ))
                        )
                      }
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium text-card-foreground dark:text-card-foreground">
                Assigned Users
              </Label>
              <UserMultiSelect
                selectedUsers={formData.assigned_to_ids}
                onSelectionChange={(users) => setFormData({ ...formData, assigned_to_ids: users })}
                assignedUsers={assignedUsers}
              />
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-border dark:border-border">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                disabled={loading}
                className="border-border text-foreground hover:bg-accent bg-transparent dark:border-border dark:text-foreground dark:hover:bg-accent"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={loading}
                className="bg-primary hover:bg-primary/90 text-primary-foreground dark:bg-primary dark:hover:bg-primary/90 dark:text-primary-foreground"
              >
                {loading ? (edit ? "Updating..." : "Creating...") : (edit ? "Update Project" : "Create Project")}
              </Button>
            </div>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  )
}
