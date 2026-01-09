import './App.css'
import {
  BrowserRouter as Router,
  Route,
  Routes,
  Outlet,
} from "react-router-dom";
import { useEffect,useState } from 'react';
import HomePage from '@/app/home/page';

import Layout from "@/routes/layout";
import { ThemeProvider } from '@/routes/theme-provider';
import ProjectsPage from '@/app/projects/page';
import { Toaster } from "@/components/ui/sonner"
import { NotFoundPage } from '@/app/not-found/page';
import DesignJobsPage from '@/app/design_jobs/page'
import DesignParametersPage from '@/app/design_paramters/page'
import ThreeDAPS from '@/app/3d_aps/page';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import ProtectedRoute from '@/ProtectedRoute'
import LoginPage from '@/app/auth/login';

function App() {
  useEffect(() => {
      // Get the stored theme or default to system
    const storedTheme = localStorage.getItem("ui-theme") || "system"

    // Apply the theme
    const root = window.document.documentElement
    root.classList.remove("light", "dark")

    if (storedTheme === "system") {
      const systemTheme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"
      root.classList.add(systemTheme)
    } else {
      root.classList.add(storedTheme)
    }
  }, [])


  return (
    <div className='app' >
      <ThemeProvider defaultTheme="system" storageKey="ui-theme">
        <Toaster />
        <QueryClientProvider client={new QueryClient(
          {
            defaultOptions: {
              queries: {
                refetchOnWindowFocus: false, // disable refetch on window focus globally
              },
            },
          }
        )}>
            <Router basename={"/"}>
              <Routes>
                <Route path="/login" element={<LoginPage />} />
                <Route element={<ProtectedRoute/>}>
                  <Route path="/" element={<Layout />}>
                    <Route index element={<HomePage />} />
                    <Route path="projects" element={<ProjectsPage />} />
                    <Route path="design-parameters" element={<DesignParametersPage />} />
                    <Route path="design/jobs" element={<DesignJobsPage />} />
                    <Route path="design/:jobId" element={<ThreeDAPS />} />
                  </Route>
                </Route>
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </Router>
        </QueryClientProvider>
      </ThemeProvider>
    </div>
  )
}

export default App
