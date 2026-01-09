import React from 'react'



const Header=({ project }: { project: { name: string } })=> {
  return (
    <div className='sticky border-b-[1px] top-0 z-40 w-full bg-blue-600 dark:border-b-slate-700 dark:bg-background min-h-20 flex items-center justify-center'>
        <h1 className='text-2xl'>J-EMS {project!.name??""}</h1>
    </div>
  )
}

export default Header
