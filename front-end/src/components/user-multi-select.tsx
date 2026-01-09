"use client"

import { useState, useRef, useEffect, useMemo } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { ChevronDown, Search, X, Users, Loader2, Type } from "lucide-react"
import { cn } from "@/lib/utils"
import { apiClient } from "@/api/api"
import { useQuery } from "@tanstack/react-query"

interface User {
  id: string
  first_name: string
  last_name: string
  mail: string
  avatar?: string
}

interface UserMultiSelectProps {
  selectedUsers: string[]
  onSelectionChange: (userIds: string[]) => void
  assignedUsers?: User[]
}

export const fetchUsers = async (debouncedSearch: string) => {
  try {
    const response = await apiClient.get("/users", {
      params: {
        search: debouncedSearch,
      },
    })
    return response.data.results
  } catch (error) {
    console.error("Error fetching users:", error)
    return []
  }
}

export function UserMultiSelect({ selectedUsers, onSelectionChange, assignedUsers }: UserMultiSelectProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [debouncedSearch, setDebouncedSearch] = useState("")
  const dropdownRef = useRef<HTMLDivElement>(null)
  const prevSelectedUserObjects = useRef<User[]>([]);
  const firstMount = useRef(true);
  
  // Memoized user objects for selected users
  const { data: users = [], isLoading } = useQuery<User[]>({
    queryKey: ["users", debouncedSearch],
    queryFn: () => fetchUsers(debouncedSearch),
    enabled: !!debouncedSearch,
    staleTime: 5 * 60 * 1000,
  })

  useEffect(() => {
    const handler = setTimeout(() => setDebouncedSearch(searchQuery), 500)
    return () => clearTimeout(handler)
  }, [searchQuery])


  useEffect(() => {
    if (assignedUsers && assignedUsers.length) {
      prevSelectedUserObjects.current = assignedUsers;
    }
    firstMount.current = false;
  }, []); // empty deps → runs once on mount


  
  const selectedUserObjects = useMemo(() => {
    if (!users) return [];

    if (assignedUsers && assignedUsers.length && firstMount.current) {
      return assignedUsers;
    }

    // Get newly selected users
    const newSelected = users.filter(user => selectedUsers.includes(user.id));

    // Keep previous objects that are still selected
    const existing = prevSelectedUserObjects.current.filter(user =>
      selectedUsers.includes(user.id)
    );

    // Merge, prioritizing existing objects
    const merged = [
      ...existing,
      ...newSelected.filter(u => !existing.some(e => e.id === u.id))
    ];

    // Update ref
    prevSelectedUserObjects.current = merged;

    return merged;
  }, [users, selectedUsers]);

  const toggleUser = (userId: string) => {
    if (selectedUsers.includes(userId)) {
      onSelectionChange(selectedUsers.filter((id) => id !== userId))
    } else {
      onSelectionChange([...selectedUsers, userId])
    }
  }

  const removeUser = (userId: string) => {
    console.log("Removing user:", userId, selectedUsers);
    onSelectionChange(selectedUsers.filter((id) => id !== userId))
  }

  const selectAll = () => {
    const allUserIds = users.map((user) => user.id)
    const newSelection = [...new Set([...selectedUsers, ...allUserIds])]
    onSelectionChange(newSelection)
  }

  const deselectAll = () => {
    onSelectionChange([])
  }

  const isAllSelected = users.length > 0 && users.every((user) => selectedUsers.includes(user.id))

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  return (
    <div className="relative" ref={dropdownRef}>
      <div className="min-h-[40px] bg-input border border-border rounded-md p-2 cursor-pointer dark:bg-input dark:border-border">
        <div className="flex flex-wrap gap-2 mb-2">
          {selectedUserObjects.map((user) => (
            <Badge
              key={user.id}
              variant="secondary"
              className="flex items-center gap-2 bg-secondary text-secondary-foreground hover:bg-secondary/80 dark:bg-secondary dark:text-secondary-foreground"
            >
              <Avatar className="w-4 h-4">
                <AvatarImage src={user.avatar || "/placeholder.svg"} alt={user.first_name + " " + user.last_name} />
                <AvatarFallback className="text-xs">
                  {(user.first_name + " " + user.last_name)
                    .split(" ")
                    .map((n:string) => n[0])
                    .join("")}
                </AvatarFallback>
              </Avatar>
              <span className="text-xs">{user.first_name + " " + user.last_name}</span>
              <Button
                variant="ghost"
                size="sm"
                className="h-4 w-4 p-0 hover:bg-transparent"
                onClick={(e) => {
                  e.stopPropagation()
                  removeUser(user.id)
                }}
              >
                <X className="h-3 w-3" />
              </Button>
            </Badge>
          ))}
        </div>

        <Button
          type="button"
          variant="ghost"
          className="w-full justify-between h-8 p-0 hover:bg-transparent text-muted-foreground dark:text-muted-foreground"
          onClick={() => setIsOpen(!isOpen)}
        >
          <span className="text-sm">
            {selectedUsers.length === 0 ? "Select users..." : `${selectedUsers.length} user(s) selected`}
          </span>
          <ChevronDown className={cn("h-4 w-4 transition-transform", isOpen && "rotate-180")} />
        </Button>
      </div>

      {isOpen && (
        <div className="absolute z-50 w-full mt-1 bg-popover border border-border rounded-md shadow-lg max-h-60 overflow-hidden dark:bg-popover dark:border-border">
          <div className="p-2 border-b border-border dark:border-border">
            <div className="relative mb-2">
              <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search users..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8 h-8 bg-input border-border text-foreground placeholder:text-muted-foreground dark:bg-input dark:border-border dark:text-foreground"
                disabled={isLoading}
              />
            </div>

            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={selectAll}
                disabled={isAllSelected || isLoading}
                className="flex-1 h-7 text-xs bg-transparent border-border hover:bg-accent dark:border-border dark:hover:bg-accent"
              >
                <Users className="h-3 w-3 mr-1" />
                Select All
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={deselectAll}
                disabled={selectedUsers.length === 0 || isLoading}
                className="flex-1 h-7 text-xs bg-transparent border-border hover:bg-accent dark:border-border dark:hover:bg-accent"
              >
                <X className="h-3 w-3 mr-1" />
                Clear All
              </Button>
            </div>
          </div>

          <div className="max-h-30 overflow-y-auto">
            {isLoading ? (
              <div className="p-4 text-center">
                <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2 text-muted-foreground" />
                <div className="text-sm text-muted-foreground">Loading users...</div>
              </div>
            ) : users.length === 0 ? (
              <div className="p-4 text-center text-muted-foreground text-sm">No users found</div>
            ) : (
              users.map((user) => (
                <div
                  key={user.id}
                  className={cn(
                    "flex items-center gap-3 p-3 cursor-pointer hover:bg-accent transition-colors dark:hover:bg-accent",
                    selectedUsers.includes(user.id) && "bg-accent dark:bg-accent",
                  )}
                  onClick={() => toggleUser(user.id)}
                >
                  <Avatar className="w-8 h-8">
                    <AvatarImage src={user.avatar || "/placeholder.svg"} alt={user.first_name + " " + user.last_name} />
                    <AvatarFallback className="text-xs">
                      {(user.first_name + " " + user.last_name)
                        .split(" ")
                        .map((n) => n[0])
                        .join("")}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-popover-foreground truncate dark:text-popover-foreground">
                      {(user.first_name + " " + user.last_name)}
                    </div>
                    <div className="text-xs text-muted-foreground truncate">{user.mail}</div>
                  </div>
                  {selectedUsers.includes(user.id) && (
                    <div className="w-4 h-4 bg-primary rounded-full flex items-center justify-center">
                      <div className="w-2 h-2 bg-primary-foreground rounded-full" />
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export type { User };