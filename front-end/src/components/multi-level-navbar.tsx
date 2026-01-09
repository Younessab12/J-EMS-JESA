"use client"

import type React from "react"
import { useState } from "react"
import { ChevronDown, Menu, X } from "lucide-react"
import { Link } from "react-router-dom"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuPortal,
} from "@/components/ui/dropdown-menu"
import { ThemeToggle } from "@/components/theme-toggle"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger, SheetClose } from "@/components/ui/sheet"
import { cn } from "@/lib/utils"
import { useAuth } from "@/contexts/authContext"
import { UserAvatar } from "@/components/avatar-compnenet"
import { NotificationsDropdown } from "@/components/notifications-dropdown" // import notifications component

// Define the types for our navigation items
export interface NavItem {
  title: string
  href?: string
  description?: string
  children?: NavItem[]
}

interface MultiLevelNavbarProps {
  navItems: NavItem[]
  logo?: React.ReactNode
  currentPath?: string
}

export function MultiLevelNavbar({ navItems, logo, currentPath = "/" }: MultiLevelNavbarProps) {
  const [activePath, setActivePath] = useState<string[]>([])
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [expandedMobileItems, setExpandedMobileItems] = useState<string[]>([])
  const { user, logout } = useAuth()

  // Function to check if a link is active
  const isActive = (href?: string) => {
    return currentPath === href
  }

  // Function to handle navigation and update breadcrumbs
  const handleNavigation = (item: NavItem, parentPaths: string[] = [], e?: React.MouseEvent) => {
    // e?.preventDefault()
    const newPath = [...parentPaths, item.title]
    setActivePath(newPath)
    setMobileMenuOpen(false)
  }

  // Function to toggle mobile item expansion
  const toggleMobileItem = (title: string) => {
    setExpandedMobileItems((prev) => (prev.includes(title) ? prev.filter((item) => item !== title) : [...prev, title]))
  }

  // Check if a mobile item is expanded
  const isMobileItemExpanded = (title: string) => {
    return expandedMobileItems.includes(title)
  }

  // Recursive function to render desktop nav items with multiple levels
  const renderNavItems = (items: NavItem[], parentPaths: string[] = []) => {
    return items.map((item) => {
      const hasChildren = item.children && item.children.length > 0

      if (hasChildren) {
        return (
          <DropdownMenu key={item.href}>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                className={cn("flex items-center gap-1", isActive(item.href) && "bg-accent text-accent-foreground")}
              >
                {item.title}
                <ChevronDown className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-48">
              {item.children && renderDropdownItems(item.children, [...parentPaths, item.title])}
            </DropdownMenuContent>
          </DropdownMenu>
        )
      }

      return (
        <>
          {item.href ? (
            <Link
              to={item.href}
              key={item.href}
              onClick={(e) => {
                handleNavigation(item, parentPaths, e)
              }}
            >
              <Button variant="ghost" className={cn(isActive(item.href) && "bg-accent text-accent-foreground")}>
                {item.title}
              </Button>
            </Link>
          ) : (
            <div key={item.title} className={cn(isActive(item.href) && "bg-accent text-accent-foreground")}>
              {item.title}
            </div>
          )}
        </>
      )
    })
  }
  const renderDropdownItems = (items: NavItem[], parentPaths: string[]) => {
    return items.map((item) => {
      const hasChildren = item.children && item.children.length > 0

      if (hasChildren) {
        return (
          <DropdownMenuSub key={item.href}>
            <DropdownMenuSubTrigger className={cn(isActive(item.href) && "bg-accent text-accent-foreground")}>
              {item.title}
            </DropdownMenuSubTrigger>
            <DropdownMenuPortal>
              <DropdownMenuSubContent>
                {item.children && renderDropdownItems(item.children, [...parentPaths, item.title])}
              </DropdownMenuSubContent>
            </DropdownMenuPortal>
          </DropdownMenuSub>
        )
      }

      return (
        <DropdownMenuItem key={item.href}>
          {item.href ? (
            <Link
              rel="noreferrer noopener"
              key={item.href}
              to={item.href}
              // onClick={() => setIsOpen(false)}
              onClick={(e) => {
                handleNavigation(item, parentPaths, e)
              }}
              className={cn("block w-full", isActive(item.href) && "font-medium")}
            >
              {item.title}
            </Link>
          ) : (
            <div key={item.title} className={cn("block w-full", isActive(item.href) && "font-medium")}>
              {item.title}
            </div>
          )}
        </DropdownMenuItem>
      )
    })
  }

  // Recursive function to render mobile nav items
  const renderMobileNavItems = (items: NavItem[], level = 0, parentPaths: string[] = []) => {
    return items.map((item) => {
      const hasChildren = item.children && item.children.length > 0
      const isExpanded = isMobileItemExpanded(item.title)
      const isItemActive = isActive(item.href)

      return (
        <div key={item.href} className={cn("py-1", level > 0 && "ml-3 border-l pl-3 border-border")}>
          <div className="flex items-center justify-between">
            {hasChildren ? (
              <div className="flex w-full items-center justify-between">
                <div
                  // rel="noreferrer noopener"
                  // key={item.title}
                  // to={item.href}
                  onClick={(e) => {
                    e.preventDefault()
                    toggleMobileItem(item.title)
                  }}
                  className={cn(
                    "flex-1 py-2 text-base hover:text-primary cursor-pointer",
                    isItemActive && "font-medium text-primary",
                  )}
                >
                  {item.title}
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 w-8 p-0 cursor-pointer"
                  onClick={(e) => {
                    e.preventDefault()
                    toggleMobileItem(item.title)
                  }}
                >
                  <ChevronDown className={cn("h-4 w-4 transition-transform", isExpanded && "rotate-180")} />
                  <span className="sr-only">Toggle</span>
                </Button>
              </div>
            ) : item.href ? (
              <Link
                rel="noreferrer noopener"
                key={item.href}
                to={item.href}
                onClick={(e) => {
                  handleNavigation(item, parentPaths, e)
                }}
                className={cn(
                  "block w-full py-2 text-base hover:text-primary",
                  isItemActive && "font-medium text-primary",
                )}
              >
                {item.title}
              </Link>
            ) : (
              <div
                key={item.title}
                className={cn(
                  "block w-full py-2 text-base hover:text-primary",
                  isItemActive && "font-medium text-primary",
                )}
              >
                {item.href}
              </div>
            )}
          </div>

          {hasChildren && isExpanded && (
            <div className="mt-1">
              {item.children && renderMobileNavItems(item.children, level + 1, [...parentPaths, item.title])}
            </div>
          )}
        </div>
      )
    })
  }

  return (
    <div className="border-b">
      <div className="flex h-16 items-center px-4">
        {/* <div className="mr-4 flex">{logo}</div> */}
        <Link to="/" className="mr-4 flex">
          {logo}
        </Link>

        {/* Mobile Navigation - Hamburger Sidebar */}
        <div className="xl:hidden flex-1 justify-end flex gap-2">
          <ThemeToggle />
          <NotificationsDropdown /> {/* added notifications dropdown */}
          <UserAvatar />
          <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="h-10 w-10">
                <Menu className="h-6 w-6" />
                <span className="sr-only">Toggle navigation menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-[280px] sm:w-[350px] p-0">
              <SheetHeader className="border-b p-4">
                <SheetTitle className="text-left">Menu</SheetTitle>
                <SheetClose className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-secondary">
                  <X className="h-4 w-4" />
                  <span className="sr-only">Close</span>
                </SheetClose>
              </SheetHeader>
              <div className="flex flex-col overflow-y-auto p-4">{renderMobileNavItems(navItems)}</div>
            </SheetContent>
          </Sheet>
        </div>

        {/* Desktop Navigation */}
        {/* <div className="hidden md:flex gap-2">{renderNavItems(navItems)}</div> */}
        <div className="hidden xl:flex justify-between flex-1 gap-2">
          <div className="hidden xl:flex gap-2">{renderNavItems(navItems)}</div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <NotificationsDropdown /> {/* added notifications dropdown */}
            <UserAvatar />
          </div>
        </div>
      </div>
    </div>
  )
}
