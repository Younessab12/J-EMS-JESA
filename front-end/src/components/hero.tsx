// import { Button } from "@/components/ui/button"
// import { Link } from "react-router-dom"
// import { ArrowRight, Zap } from "lucide-react"

// export function Hero() {
//   return (
//     <div className="relative overflow-hidden">
//       {/* Full gradient background with #1c3b72 as the base */}
//       <div
//         className="absolute inset-0"
//         style={{
//           background: "linear-gradient(135deg, #1c3b72 0%, #2a4a8a 50%, #3a5da3 100%)",
//         }}
//       ></div>

//       {/* Subtle pattern overlay */}
//       <div className="absolute inset-0 opacity-5">
//         <div
//           className="h-full w-full"
//           style={{
//             backgroundImage: "radial-gradient(circle, white 1px, transparent 1px)",
//             backgroundSize: "20px 20px",
//           }}
//         ></div>
//       </div>

//       <div className="relative mx-auto max-w-7xl px-6 py-24 sm:py-32 lg:px-8">
//         <div className="flex flex-col md:flex-row gap-16 items-center">
//           {/* Left content */}
//           <div className="md:w-1/2 space-y-8">
//             <div className="inline-flex items-center gap-2 px-3 py-1 text-sm font-medium rounded-md bg-white/20 backdrop-blur-sm text-white border border-white/20">
//               <Zap className="h-4 w-4" />
//               <span>J-EMS Platform</span>
//             </div>

//             <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
//               <div className="relative w-24 h-24 sm:w-32 sm:h-32 flex-shrink-0">
//                 <img
//                     src="/assets/j-ems-logo.png"
//                     alt="J-EMS Logo"
//                     className="w-32 h-32 object-contain !rounded-2xl"
//                   />

//                 {/* Glow effect */}
//                 <div className="absolute inset-0 rounded-full bg-cyan-500/20 blur-xl -z-10"></div>
//               </div>

//               <h1 className="text-5xl font-bold tracking-tight sm:text-6xl text-white">
//                 <span className="block">JESA</span>
//                 <span className="block text-blue-100"> Engineering Modular System</span>
//               </h1>
//             </div>

//             <p className="text-lg text-blue-50/90 max-w-xl">
//             JEMS is a smart tool revolutionizing the engineering industry by streamlining modular systems for industrial units. It reduces cost, shortens execution time, boosts quality, and enables early-phase construction. With one-click generation of engineering deliverables, JEMS drives efficiency and sharpens competitiveness in the market.
//             </p>

//             <div className="flex flex-wrap gap-4 pb-5">
//               <Link rel="noreferrer noopener" to="projects">
//                 <Button
//                   size="lg"
//                   className="rounded-md bg-white text-[#1c3b72] hover:bg-blue-50 hover:text-[#1c3b72] border-0 cursor-pointer"
//                 >
//                   Explore Projects
//                   <ArrowRight className="ml-2 h-4 w-4" />
//                 </Button>
//               </Link>

//               <Link rel="noreferrer noopener" to="about">
//                 <Button size="lg" variant="outline" className="rounded-md border-white/30 text-white hover:bg-white/10 bg-transparent cursor-pointer">
//                   Learn More
//                 </Button>
//               </Link>
//             </div>
//           </div>

//           {/* Right content - 3D-like cards stack */}
//           <div className="md:w-1/2">
//             <div className="relative h-[400px] w-full">
//               {/* Card 3 - Background */}
//               <div className="absolute right-0 top-0 w-[80%] h-[80%] bg-white/10 backdrop-blur-sm rounded-xl shadow-xl transform rotate-6 translate-x-4 translate-y-4 border border-white/20"></div>

//               {/* Card 2 - Middle */}
//               <div className="absolute right-4 top-4 w-[80%] h-[80%] bg-white/15 backdrop-blur-sm rounded-xl shadow-xl transform rotate-3 translate-x-2 translate-y-2 border border-white/20"></div>

//               {/* Card 1 - Foreground */}
//               <div className="absolute right-8 top-8 w-[80%] h-[85%] bg-white/20 backdrop-blur-sm rounded-xl shadow-xl p-6 border border-white/20">
//                 <div className="h-full w-full bg-white dark:bg-gray-800 rounded-lg p-4 shadow-inner">
//                   <div className="h-4 w-2/3 bg-[#1c3b72]/20 dark:bg-[#1c3b72]/50 rounded-full mb-4"></div>
//                   <div className="h-4 w-1/2 bg-[#3a5da3]/20 dark:bg-[#3a5da3]/50 rounded-full mb-8"></div>

//                   <div className="grid grid-cols-2 gap-4">
//                     <div className="h-20 bg-gray-100 dark:bg-gray-700 rounded-lg"></div>
//                     <div className="h-20 bg-gray-100 dark:bg-gray-700 rounded-lg"></div>
//                     <div className="h-20 bg-gray-100 dark:bg-gray-700 rounded-lg"></div>
//                     <div className="h-20 bg-gray-100 dark:bg-gray-700 rounded-lg"></div>
//                   </div>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* Bottom wave decoration */}
//       <div className="absolute bottom-0 left-0 right-0">
//         <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 120" className="w-full h-auto fill-background">
//           <path d="M0,96L60,80C120,64,240,32,360,32C480,32,600,64,720,69.3C840,75,960,53,1080,48C1200,43,1320,53,1380,58.7L1440,64L1440,120L1380,120C1320,120,1200,120,1080,120C960,120,840,120,720,120C600,120,480,120,360,120C240,120,120,120,60,120L0,120Z"></path>
//         </svg>
//       </div>
//     </div>
//   )
// }



"use client"

import { Button } from "@/components/ui/button"
import { Link } from "react-router-dom"
import { ArrowRight, Zap } from "lucide-react"

export function Hero() {
  return (
    <div className="relative overflow-hidden">
      {/* Full gradient background with #1c3b72 as the base */}
      <div
        className="absolute inset-0"
        style={{
          background: "linear-gradient(135deg, #1c3b72 0%, #2a4a8a 50%, #3a5da3 100%)",
        }}
      ></div>

      {/* Subtle pattern overlay */}
      <div className="absolute inset-0 opacity-5">
        <div
          className="h-full w-full"
          style={{
            backgroundImage: "radial-gradient(circle, white 1px, transparent 1px)",
            backgroundSize: "20px 20px",
          }}
        ></div>
      </div>

      <div className="relative mx-auto max-w-7xl px-6 py-24 sm:py-32 lg:px-8">
        <div className="flex flex-col md:flex-row gap-16 items-center">
          {/* Left content */}
          <div className="md:w-1/2 space-y-8">
            <div className="inline-flex items-center gap-2 px-3 py-1 text-sm font-medium rounded-md bg-white/20 backdrop-blur-sm text-white border border-white/20">
              <Zap className="h-4 w-4" />
              <span>J-EMS Platform</span>
            </div>

            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
              {/* <div className="relative w-24 h-24 sm:w-32 sm:h-32 flex-shrink-0">
                <img src="/assets/j-ems-logo.png" alt="J-EMS Logo" className="w-32 h-32 object-contain !rounded-2xl" />
                <div className="absolute inset-0 rounded-full bg-cyan-500/20 blur-xl -z-10"></div>
              </div> */}

              <h1 className="text-5xl font-bold tracking-tight sm:text-6xl text-white">
                <span className="block">JESA</span>
                <span className="block text-blue-100">Engineering Modular System</span>
              </h1>
            </div>


            <div className="flex flex-wrap gap-4 pb-5">
              <Link rel="noreferrer noopener" to="projects">
                <Button
                  size="lg"
                  className="rounded-md bg-white text-[#1c3b72] hover:bg-blue-50 hover:text-[#1c3b72] border-0 cursor-pointer"
                >
                  Explore Projects
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>

              <Link rel="noreferrer noopener" to="about">
                <Button
                  size="lg"
                  variant="outline"
                  className="rounded-md border-white/30 text-white hover:bg-white/10 bg-transparent cursor-pointer"
                >
                  Learn More
                </Button>
              </Link>
            </div>
          </div>

          {/* Right content - Animated PNG without border */}
          <div className="md:w-1/2">
            <div className="relative w-full aspect-video">
              {/* Decorative glow behind image */}
              {/* <div className="absolute -inset-4 bg-cyan-500/20 rounded-2xl blur-xl"></div> */}

              {/* Image container without border */}
              <div className="relative rounded-xl overflow-hidden  bg-transparent">
                <div className="relative w-full h-full flex items-center justify-center">
                  <img
                    src="/assets/animation_inf.png"
                    alt="Engineering Structure Animation"
                    className="max-w-full max-h-full object-contain"
                  />

                  {/* Subtle cyan glow effect */}
                  {/* <div className="absolute inset-0 bg-gradient-to-tr from-transparent to-cyan-500/5 pointer-events-none"></div> */}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom wave decoration */}
      <div className="absolute bottom-0 left-0 right-0">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 120" className="w-full h-auto fill-background">
          <path d="M0,96L60,80C120,64,240,32,360,32C480,32,600,64,720,69.3C840,75,960,53,1080,48C1200,43,1320,53,1380,58.7L1440,64L1440,120L1380,120C1320,120,1200,120,1080,120C960,120,840,120,720,120C600,120,480,120,360,120C240,120,120,120,60,120L0,120Z"></path>
        </svg>
      </div>
    </div>
  )
}
