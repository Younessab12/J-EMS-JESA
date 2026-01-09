"use client"

import { useEffect, useState } from "react"
import {
  Bell,
  CheckCheck,
  Package,
  MessageSquare,
  CreditCard,
  AlertCircle,
  Sparkles,
  CheckCircle,
  XCircle,
  Info,
  AlertTriangle,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"
import { getNotifications,updateAllNotificationStatus,updateNotificationStatus } from "@/api/api"
import { useQuery, useMutation } from "@tanstack/react-query"

export interface Notification {
  id: number
  content: string
  link?: string
  assigned_to: number
  read: boolean
  created_at: string
  type: string
}

// Mock notifications data
const MOCK_NOTIFICATIONS: Notification[] = [
  {
    id: 1,
    content: "Your order #12345 has been shipped!",
    link: "/orders/12345",
    assigned_to: 1,
    read: false,
    created_at: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
    type: "order_shipped",
  },
  {
    id: 2,
    content: "New message from support team",
    link: "/messages",
    assigned_to: 1,
    read: false,
    created_at: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
    type: "message",
  },
  {
    id: 3,
    content: "Your payment has been processed successfully",
    link: "/payments",
    assigned_to: 1,
    read: false,
    created_at: new Date(Date.now() - 1000 * 60 * 60).toISOString(),
    type: "payment_success",
  },
  {
    id: 4,
    content: "Reminder: Your subscription expires in 7 days",
    link: "/subscription",
    assigned_to: 1,
    read: true,
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
    type: "subscription_reminder",
  },
  {
    id: 5,
    content: "Welcome to our platform! Check out the getting started guide.",
    link: "/docs/getting-started",
    assigned_to: 1,
    read: true,
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    type: "Job",
  },
]

function getNotificationIcon(type: string) {
  switch (type) {
    // Generic status types
    case "success":
      return {
        icon: CheckCircle,
        color: "text-green-600 dark:text-green-400",
        bgColor: "bg-green-100 dark:bg-green-900/30",
      }
    case "failed":
      return { icon: XCircle, color: "text-red-600 dark:text-red-400", bgColor: "bg-red-100 dark:bg-red-900/30" }
    case "warning":
      return {
        icon: AlertTriangle,
        color: "text-amber-600 dark:text-amber-400",
        bgColor: "bg-amber-100 dark:bg-amber-900/30",
      }
    case "info":
      return { icon: Info, color: "text-blue-600 dark:text-blue-400", bgColor: "bg-blue-100 dark:bg-blue-900/30" }

    // Specific notification types (backward compatibility)
    case "order_shipped":
      return { icon: Package, color: "text-blue-600 dark:text-blue-400", bgColor: "bg-blue-100 dark:bg-blue-900/30" }
    case "message":
      return {
        icon: MessageSquare,
        color: "text-purple-600 dark:text-purple-400",
        bgColor: "bg-purple-100 dark:bg-purple-900/30",
      }
    case "payment_success":
      return {
        icon: CreditCard,
        color: "text-green-600 dark:text-green-400",
        bgColor: "bg-green-100 dark:bg-green-900/30",
      }
    case "subscription_reminder":
      return {
        icon: AlertCircle,
        color: "text-amber-600 dark:text-amber-400",
        bgColor: "bg-amber-100 dark:bg-amber-900/30",
      }
    case "welcome":
      return { icon: Sparkles, color: "text-pink-600 dark:text-pink-400", bgColor: "bg-pink-100 dark:bg-pink-900/30" }

    // Default fallback
    default:
      return { icon: Bell, color: "text-gray-600 dark:text-gray-400", bgColor: "bg-gray-100 dark:bg-gray-900/30" }
  }
}
export function NotificationsDropdown() {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [isOpen, setIsOpen] = useState(false)

  const {data:notifs,isLoading: loadingNotifs} = useQuery({
     queryKey: ["notifications"],
     queryFn: getNotifications,
     refetchInterval:30000,
     refetchIntervalInBackground: true,
     refetchOnWindowFocus: false,
     refetchOnReconnect: false,
  })

  useEffect(()=>{
    if(notifs){
      console.log(`notificatons,${notifs}`)
      setNotifications(notifs)
    }
  },[notifs])


  const markAllAsReadMutation = useMutation({
    mutationFn: async () => {
      return await updateAllNotificationStatus()
    },
    onSuccess: () => {
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
    },
  })

  const markAsReadMutation = useMutation({
    mutationFn: async (id: number) => {
      return await updateNotificationStatus(id)
    },
    onSuccess: (_, id) => {
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, read: true } : n)),
      )
    }
  })

  const handleNotificationClick = (notification: Notification) => {
    if (!notification.read) {
      markAsReadMutation.mutate(notification.id)
    }

    if (notification.link) {
      console.log(`Navigating to: ${notification.link}`)
    }
  }

  const handleMarkAllAsRead = () => {
    markAllAsReadMutation.mutate()
  }

  const unreadCount = notifications.filter((n) => !n.read).length

  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative h-10 w-10 hover:bg-accent transition-colors duration-200"
        >
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white transform translate-x-1/2 -translate-y-1/2 bg-gradient-to-r from-red-500 to-red-600 rounded-full shadow-lg animate-pulse">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
          <span className="sr-only">Notifications</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-96 p-0 shadow-xl border border-border/50">
        {/* Header section */}
        <div className="bg-gradient-to-r from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 px-6 py-4 border-b border-border/50">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-foreground">Notifications</h2>
              <p className="text-xs text-muted-foreground mt-1">{unreadCount} unread</p>
            </div>
            {unreadCount > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleMarkAllAsRead}
                className="h-auto px-3 py-1.5 text-xs font-medium text-primary hover:bg-primary/10 transition-colors duration-200"
              >
                Mark all as read
              </Button>
            )}
          </div>
        </div>

        {/* Notifications list */}
        {notifications.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <Bell className="h-12 w-12 text-muted-foreground/30 mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">No notifications yet</p>
          </div>
        ) : (
          <div className="max-h-96 overflow-y-auto divide-y divide-border/50">
            {notifications.map((notification) => {
              const { icon: IconComponent, color, bgColor } = getNotificationIcon(notification.type)
              return (
                <button
                  key={notification.id}
                  onClick={() => handleNotificationClick(notification)}
                  className={cn(
                    "w-full px-6 py-4 text-left transition-all duration-200 hover:bg-accent/50",
                    !notification.read &&
                      "bg-blue-50/50 dark:bg-blue-950/20 hover:bg-blue-100/50 dark:hover:bg-blue-900/30",
                  )}
                >
                  <div className="flex gap-3">
                    <div className={cn("flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center", bgColor)}>
                      <IconComponent className={cn("h-5 w-5", color)} />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <p
                          className={cn(
                            "text-sm leading-snug",
                            !notification.read ? "font-semibold text-foreground" : "font-medium text-foreground/80",
                          )}
                        >
                          {notification.content}
                        </p>
                        {notification.read ? (
                          <CheckCheck className="h-4 w-4 text-muted-foreground/60 flex-shrink-0 mt-0.5" />
                        ) : (
                          <div className="h-2 w-2 rounded-full bg-blue-600 dark:bg-blue-400 flex-shrink-0 mt-1.5" />
                        )}
                      </div>

                      <div className="flex items-center justify-between mt-2 gap-2">
                        <span className="text-xs text-muted-foreground/70 capitalize font-medium">
                          {notification.type.replace(/_/g, " ")}
                        </span>
                        <span className="text-xs text-muted-foreground/60">
                          {formatTimeAgo(new Date(notification.created_at))}
                        </span>
                      </div>
                    </div>
                  </div>
                </button>
              )
            })}
          </div>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function formatTimeAgo(date: Date): string {
  const now = new Date()
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000)

  if (seconds < 60) return "just now"
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`
  return `${Math.floor(seconds / 86400)}d ago`
}
