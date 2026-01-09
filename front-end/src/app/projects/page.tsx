"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Filter } from "lucide-react"
import { useEffect, useState } from "react"
import { CreateProjectModal } from "@/components/create-project-modal"
import { toast } from "sonner"
import { SkeletonCard } from "@/components/skeleton-card"
import ProjectCard from "@/components/project-card"
import type { ProjectData } from "@/components/project-card"
import { getModularSystems, getProjects, createProject } from "@/api/api"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import PaginationComponent from '@/components/pagination-component'
import { useAuth } from "@/contexts/authContext"

interface ProjectFilters {
  modular_system_id?: number
  page?: number
}

interface ModularSystems {
  id: number
  name: string
  code: string
  description: string
}

interface PaginationInfo {
  currentPage: number
  totalPages: number
  totalItems: number
  itemsPerPage: number
  hasNextPage: boolean
  hasPreviousPage: boolean
}

export default function ProjectsPage() {
  const [filters, setFilters] = useState<ProjectFilters>({
    modular_system_id: undefined,
    page: 1, // Initialize page in filters
  })
  const { user } = useAuth();
  const {
    data: modularOptions,
    isLoading: isLoadingModularOptions,
    refetch: refetchModularOptions,
  } = useQuery<ModularSystems[]>({
    queryKey: ["modular_systems"],
    queryFn: getModularSystems,
    refetchOnWindowFocus: false,
  })

  const {
    data: projectData,
    isLoading: isLoadingProjects,
    isFetching: isFetchingProjects,
  } = useQuery<ProjectData[]>({
    queryKey: ["projects", filters],
    queryFn: () => getProjects({ ...filters }),
    refetchOnWindowFocus: false,
  })

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [pagination, setPagination] = useState<PaginationInfo>({
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
    itemsPerPage: 6,
    hasNextPage: false,
    hasPreviousPage: false,
  })

  const queryClient = useQueryClient();
  
  const { mutate: createProjectMutation, isPending: creatingProject } = useMutation({
    mutationFn: createProject,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["projects", filters], refetchType: "active" })
      toast.success("Project created successfully", {
        duration: 2000,
        closeButton: true,
        richColors: true,
        position: "top-right",
      }) // Refresh data
      setIsModalOpen(false)
    },
    onError: (data) => {
      toast.error("An error occurred. Please try again.", {
        duration: 2000,
        closeButton: true,
        richColors: true,
        position: "top-right",
      })
    },
  })

  useEffect(() => {
    if (projectData) {
      const currentPage = filters.page || 1
      const totalItems = projectData.count || 0
      const itemsPerPage = 6
      const totalPages = Math.ceil(totalItems / itemsPerPage)

      setPagination({
        currentPage,
        totalPages,
        totalItems,
        itemsPerPage,
        hasNextPage: projectData.next ? true : false,
        hasPreviousPage: projectData.previous ? true : false,
      })
    }
  }, [projectData, filters.page])

  const onNextPage = () => {
    if (pagination.hasNextPage) {
      setFilters((prev) => ({
        ...prev,
        page: (prev.page || 1) + 1,
      }))
    }
  }

  const onPreviousPage = () => {
    if (pagination.hasPreviousPage) {
      setFilters((prev) => ({
        ...prev,
        page: Math.max((prev.page || 1) - 1, 1),
      }))
    }
  }

  const goToPage = (page: number) => {
    if (page >= 1 && page <= pagination.totalPages) {
      setFilters((prev) => ({
        ...prev,
        page,
      }))
    }
  }

  const getPageNumbers = () => {
    const pages = []
    const { currentPage, totalPages } = pagination

    if (totalPages <= 7) {
      // Show all pages if 7 or fewer
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i)
      }
    } else {
      // Show first page, ellipsis, current page range, ellipsis, last page
      if (currentPage <= 4) {
        for (let i = 1; i <= 5; i++) {
          pages.push(i)
        }
        pages.push("ellipsis")
        pages.push(totalPages)
      } else if (currentPage >= totalPages - 3) {
        pages.push(1)
        pages.push("ellipsis")
        for (let i = totalPages - 4; i <= totalPages; i++) {
          pages.push(i)
        }
      } else {
        pages.push(1)
        pages.push("ellipsis")
        for (let i = currentPage - 1; i <= currentPage + 1; i++) {
          pages.push(i)
        }
        pages.push("ellipsis")
        pages.push(totalPages)
      }
    }

    return pages
  }

  return (
    <div className="min-h-screen flex flex-col md:mx-6  ">
      <main className="flex-1 w-[100%] p-4">
        <div className="flex flex-col md:flex-row gap-8">
          {/* Filters Sidebar */}
          <aside className="w-full md:w-64 space-y-6">
            <div className="space-y-4">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <Filter className="h-5 w-5" />
                Filters
              </h2>
              <div className="space-y-2 gap-1 flex flex-col">
                <label className="text-sm font-medium">Modelar System</label>
                <Select
                  onValueChange={(value) =>
                    setFilters({ ...filters, modular_system_id: Number.parseInt(value), page: 1 })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select modelar system" />
                  </SelectTrigger>
                  <SelectContent>
                    {isLoadingModularOptions ? (
                      <SkeletonCard />
                    ) : (
                      modularOptions?.map((option) => (
                        <SelectItem key={option.id} value={option.id.toString()}>
                          {option.name}
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </aside>

          {/* Prompts Grid */}
          <div className="flex-1 space-y-6">
            <div className="md:flex justify-between items-center gap-6">
              <div className="flex items-center gap-4 w-md">
                <Input placeholder="Search prompts..." className="max-w-md " />
                <Button>Search</Button>
              </div>
              <div className="mt-2">
                {
                  (user.role.role === "admin" || user.role.role === "project_manager") &&
                  <Button
                    onClick={() => setIsModalOpen(true)}
                    className="bg-primary hover:bg-primary/90 text-primary-foreground"
                  >
                    Create Project
                  </Button>
                }
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {isLoadingProjects || isFetchingProjects ? (
                new Array(6).fill(null).map((_, i) => <SkeletonCard key={i} />)
              ) : (
                <>{projectData?.results.map((project) => <ProjectCard key={project.id} project={project} />) || []}</>
              )}
            </div>
            <PaginationComponent paginationData={pagination} onNextPage={onNextPage} onPreviousPage={onPreviousPage} />
          </div>
        </div>
        <CreateProjectModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSubmitProject={createProjectMutation}
          loading={creatingProject}
        />
      </main>
    </div>
  )
}
