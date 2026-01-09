import * as React from "react"

import { Card, CardContent } from "@/components/ui/card"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel"
import { ProjectData } from "@/components/project-card"
import { SkeletonCard } from "@/components/skeleton-card"
import ProjectCard from "@/components/project-card"

export function ProjectCarousel({ loading, projects }: { loading?: boolean | undefined; projects: ProjectData[]; }) {
  return (
    <Carousel
      opts={{
        align: "start",
        loop: true,
      }}
      className="w-full max-w-[80%]"
    >
      <CarouselContent>
        {
            loading&&projects ? (
                <>
                    {
                        Array.from({length: 5}).map((_, index) => (
                            <CarouselItem key={index} className="md:basis-1/2 lg:basis-1/3">
                                <SkeletonCard />
                            </CarouselItem>
                        ))
                    }
                </>
            ):(
                <>
                    {
                        projects.map((project) => (
                            <CarouselItem key={project.id} className="md:basis-1/2 lg:basis-1/3">
                                <ProjectCard project={project} />
                            </CarouselItem>
                        ))
                    }
                </>
            )
        }
      </CarouselContent>
      <CarouselPrevious />
      <CarouselNext />
    </Carousel>
  )
}
