import React from 'react'
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {User} from '@/components/user-multi-select'
import { useAuth } from '@/contexts/authContext'
import { Pencil } from 'lucide-react'
import { updateProject } from '@/api/api'
import { useState, useEffect } from 'react'
import { useQuery , useMutation, useQueryClient  } from "@tanstack/react-query"
import { CreateProjectModal } from "@/components/create-project-modal"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { toast } from "sonner"





interface ProjectData {
    id: number
    name: string
    templateName: string
    created_by: User
    status: string
    description: string
    code:string
    assigned_to: User[]
}



const ProjectCard = ({ project }: { project: ProjectData}) => {
    const {user} = useAuth();
    const [isModalOpen, setIsModalOpen] = useState(false)

    const queryClient = useQueryClient();
    const { mutate: updateProjectMutation, isPending: updatingProject } = useMutation({
      mutationFn: updateProject,
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['projects'], refetchType: 'active' });
        toast.success("Project updated successfully", {
          duration: 2000,
          closeButton: true,
          richColors: true,
          position: "top-right",
        });
        setIsModalOpen(false);
      },
      onError: () => {
        toast.error("An error occurred. Please try again.", {
          duration: 2000,
          closeButton: true,
          richColors: true,
          position: "top-right",
        });
      },
    });
    
    return (
        <>
        <Card key={project.id} className="flex flex-col">
            <CardHeader>
                <CardTitle className="flex justify-between items-start gap-2">
                <span>{project.name}</span>
                <Badge variant="secondary">{project.code}</Badge>
                </CardTitle>
                <p className="text-sm text-muted-foreground">{project.description}</p>
            </CardHeader>
            <CardContent className="flex-1">
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground mt-2">Created by: {project.created_by.last_name+" "+project.created_by.first_name}</p>
                {project.assigned_to && project.assigned_to.length > 0 && (
                  <div>
                    <p className="text-xs text-muted-foreground mb-2">Assigned Users</p>
                    <div className="flex items-center gap-2">
                      {project.assigned_to.slice(0, 3).map((user) => (
                        <Avatar key={user.id} className="h-6 w-6">
                          <AvatarImage src={user.avatar || "/placeholder.svg"} alt={user.first_name+" "+user.last_name} />
                          <AvatarFallback className="text-xs">
                            {(user.first_name+" "+user.last_name)
                              .split(" ")
                              .map((n) => n[0])
                              .join("")}
                          </AvatarFallback>
                        </Avatar>
                      ))}
                      {project.assigned_to && project.assigned_to.length > 3 && (
                        <span className="text-xs text-muted-foreground">+{project.assigned_to.length - 3} more</span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </CardContent>


            {
              (user.role.role === "admin" || user.role.role === "project_manager") && (
                <CardFooter className="flex justify-end">
                    {user?.id === project.created_by.id && (
                    <Button onClick={() => setIsModalOpen(true)}  size="sm">
                        Edit
                        <Pencil className="ml-2 h-4 w-4" />
                    </Button>)
                    }
                </CardFooter>
              )
            }

            <CreateProjectModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} 
            onSubmitProject={updateProjectMutation} loading={updatingProject} 
            projectData={project} edit
            />
            
        </Card>

        </>
    );
    };
    
    export default ProjectCard;
    export type { ProjectData };