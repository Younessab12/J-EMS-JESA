import { Hero } from "@/components/hero"
import { ProjectCarousel } from "@/components/project-carousel"
import { getProjects } from "@/api/api"
import { useQuery } from "@tanstack/react-query"
import { ArrowRight, Briefcase, CheckCircle, Clock, Users } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Link } from "react-router-dom"



const HomePage = () => {
  const { data: projectsData, isLoading: isLoadingProjects } = useQuery({
    queryKey: ["projects"],
    queryFn: () => getProjects(),
    refetchOnWindowFocus: false, 
  })

  return (
    <div className="min-h-screen flex flex-col">
      <main className="flex-1">
        <Hero />


        {/* Projects section */}
        <section className="py-10 px-4 sm:px-6 lg:px-8 bg-white dark:bg-background">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-col md:flex-row md:items-end md:justify-between mb-12">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 mb-4 text-sm font-medium rounded-md bg-sky-100 dark:bg-sky-900/40 text-sky-800 dark:text-sky-200 border border-sky-200 dark:border-sky-800/30">
                  <Briefcase className="h-4 w-4" />
                  <span>Featured Work</span>
                </div>
                <h2 className="text-3xl md:text-4xl font-bold">Recent Projects</h2>
                <p className="mt-2 text-muted-foreground max-w-2xl">
                  Explore our latest engineering achievements and innovations
                </p>
              </div>

              <Link to="/projects" className="mt-4 md:mt-0">
                <Button
                  variant="outline"
                  className="group border-sky-200 dark:border-sky-800/50 hover:bg-sky-50 dark:hover:bg-sky-900/20"
                >
                  View All
                  <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Button>
              </Link>
            </div>

            <div className="bg-blue-50 dark:bg-blue-950/30 p-6 rounded-2xl flex justify-center">
              <ProjectCarousel loading={isLoadingProjects} projects={projectsData?.results || []} />
            </div>
          </div>
        </section>

        {/* CTA section */}
        {/* <section className="relative py-20 px-4 sm:px-6 lg:px-8 overflow-hidden"> */}
          {/* Background gradient */}
          {/* <div className="absolute inset-0 bg-gradient-to-br from-blue-700/90 to-sky-500/90 dark:from-blue-900/90 dark:to-sky-800/90"></div> */}

          {/* Decorative pattern */}
          {/* <div className="absolute inset-0 opacity-10">
            <div
              className="absolute inset-0"
              style={{
                backgroundImage: "radial-gradient(circle, white 1px, transparent 1px)",
                backgroundSize: "30px 30px",
              }}
            ></div>
          </div> */}

          {/* <div className="relative max-w-5xl mx-auto text-center">
            <h3 className="text-3xl font-bold text-white mb-6">Ready to Transform Your Engineering Process?</h3>
            <p className="text-white/80 max-w-2xl mx-auto mb-8 text-lg">
              Join hundreds of engineering teams who have improved their productivity and project outcomes with J-EMS.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Button size="lg" className="bg-white text-blue-700 hover:bg-gray-100 hover:text-blue-800">
                Get Started Today
              </Button>
              <Button size="lg" variant="outline" className="border-white text-white hover:bg-white/10">
                Schedule a Demo
              </Button>
            </div>
          </div> */}
        {/* </section> */}
      </main>
    </div>
  )
}

export default HomePage
