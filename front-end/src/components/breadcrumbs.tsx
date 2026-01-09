"use client"

import React from "react"
import { ChevronRight, Home } from "lucide-react"

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import type { NavItem } from "./multi-level-navbar"
import { Link } from "react-router-dom";

interface BreadcrumbsProps {
  navItems: NavItem[]
  currentPath: string
  homeHref?: string
}

export function Breadcrumbs({ navItems, currentPath, homeHref = "/"}: BreadcrumbsProps) {
  // Function to find the current path in the navigation structure
  const findPath = (
    items: NavItem[],
    currentPath: string,
    breadcrumbs: { title: string; href?: string }[] = [],
  ): { title: string; href?: string }[] | null => {
    for (const item of items) {
      // Create a new breadcrumb trail including this item
      const newBreadcrumbs = [...breadcrumbs, { title: item.title, href: item.href }];
      // console.log('newBreadcrumbs',newBreadcrumbs,item.href,currentPath)
      // Direct match found
      if (item.href === currentPath) {
        // console.log('item.href === currentPath',item.href,currentPath)
        return newBreadcrumbs;
      }

      // Check in children if any
      if (item.children && item.children.length > 0) {
        const found = findPath(item.children, currentPath, newBreadcrumbs);
        if (found) return found;
      }
    }

    return null;
  }

  let breadcrumbItems = findPath(navItems, currentPath) || []

  // console.log('breadcrumbItems',breadcrumbItems,currentPath,navItems)
  if (breadcrumbItems.length === 0) {
    // If no breadcrumbs are found, at least show Home
    breadcrumbItems = [{ title: "Home", href: homeHref }]
  }


  return (
    <>
      {
        currentPath ==='/'?(<div></div>):(
          <div className="w-full bg-transparent py-3 px-4 rounded-md mb-4">
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <Link to={homeHref} className="flex items-center gap-1 text-primary" >
                    <Home className="h-4 w-4" />
                    <span>Home</span>
                  </Link>
                </BreadcrumbItem>

                {breadcrumbItems.length >= 1 && (
                  <>
                    <BreadcrumbSeparator>
                      <ChevronRight className="h-4 w-4" />
                    </BreadcrumbSeparator>

                    {breadcrumbItems.map((item, index, arr) => {
                      const isLast = index === arr.length - 1

                      return (
                        <React.Fragment key={index}>
                          <BreadcrumbItem>
                            {isLast ? (
                              <BreadcrumbPage className="font-medium">{item.title}</BreadcrumbPage>
                            ) : item.href ?  (
                              <Link to={item.href} className="flex items-center gap-1 text-primary" >      
                                    {item.title}
                              </Link>
                            ):
                            <div>
                              {item.title}
                            </div>
                            }
                          </BreadcrumbItem>

                          {!isLast && (
                            <BreadcrumbSeparator>
                              <ChevronRight className="h-4 w-4" />
                            </BreadcrumbSeparator>
                          )}
                        </React.Fragment>
                      )
                    })}
                  </>
                )}
              </BreadcrumbList>
            </Breadcrumb>
          </div>
        )
      }
    </>
   
  )
}

