"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { MessageSquare, X, Send, Bot, User, Plus, ChevronLeft, Trash2, Menu, Maximize, Minimize } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { MarkdownMessage } from "@/components/markdown-message"
import { cn } from "@/lib/utils"
import { apiClient } from "@/api/api"
import { useMutation, useQueryClient } from "@tanstack/react-query"

interface Message {
  id: string
  content: string
  isUser: boolean
  timestamp: Date
  isMarkdown?: boolean
}

interface Conversation {
  id: string
  title: string
  messages: Message[]
  lastUpdated: Date
}

type ResizeDirection = "n" | "s" | "e" | "w" | "nw" | "ne" | "sw" | "se"

interface WidgetDimensions {
  width: number
  height: number
}

export function getAnswer(data: any) {
  return apiClient.post("chatbot/get_response/", data)
}

export function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false)
  const [isHistoryOpen, setIsHistoryOpen] = useState(false)
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [activeConversationId, setActiveConversationId] = useState<string>("")
  const [inputValue, setInputValue] = useState("")
  const [isTyping, setIsTyping] = useState(false)
  const [isResizing, setIsResizing] = useState(false)
  const [resizeDirection, setResizeDirection] = useState<ResizeDirection | null>(null)
  const [dimensions, setDimensions] = useState<WidgetDimensions>({ width: 384, height: 500 })
  const [isFullscreen, setIsFullscreen] = useState(false)

  // Minimum dimensions
  const MIN_WIDTH = 320
  const MIN_HEIGHT = 400

  const queryClient = useQueryClient()
  const { mutate: getResponseMutation, isPending: getingResponse } = useMutation({
    mutationFn: getAnswer,
    onSuccess: (data) => {
      setIsTyping(false)
      console.log("Response received:", data)
      const responseContent = data.data.response || "No response available"
      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: responseContent,
        isUser: false,
        timestamp: new Date(),
        isMarkdown: true,
      }

      setConversations((prev) =>
        prev.map((conv) =>
          conv.id === activeConversationId
            ? {
                ...conv,
                messages: [...conv.messages, botMessage],
                lastUpdated: new Date(),
              }
            : conv,
        ),
      )
    },
  })



  // Initialize or load conversations from localStorage
  useEffect(() => {
    // const savedConversations = localStorage.getItem("chatConversations")
    // const savedActiveId = localStorage.getItem("activeChatId")

    // if (savedConversations) {
    //   try {
    //     // Parse the saved conversations and convert string dates back to Date objects
    //     const parsed = JSON.parse(savedConversations, (key, value) => {
    //       if (key === "timestamp" || key === "lastUpdated") {
    //         return new Date(value)
    //       }
    //       return value
    //     })
    //     setConversations(parsed)

    //     // Set active conversation to the saved one or the most recent
    //     if (savedActiveId && parsed.some((conv: Conversation) => conv.id === savedActiveId)) {
    //       setActiveConversationId(savedActiveId)
    //     } else if (parsed.length > 0) {
    //       setActiveConversationId(parsed[0].id)
    //     } else {
    //       createNewChat()
    //     }
    //   } catch (error) {
    //     console.error("Error parsing saved conversations:", error)
    //     createNewChat()
    //   }
    // } else {
    // createNewChat()
    // }
    createNewChat()
  }, [])

  // // Save conversations to localStorage whenever they change
  // useEffect(() => {
  //   if (conversations.length > 0) {
  //     localStorage.setItem("chatConversations", JSON.stringify(conversations))
  //     localStorage.setItem("activeChatId", activeConversationId)
  //   }
  // }, [conversations, activeConversationId])

  // Resize functionality
  // const handleMouseDown = useCallback(
  //   (e: React.MouseEvent, direction: ResizeDirection) => {
  //     e.preventDefault()
  //     e.stopPropagation()
  //     setIsResizing(true)
  //     setResizeDirection(direction)

  //     const startX = e.clientX
  //     const startY = e.clientY
  //     const startWidth = dimensions.width
  //     const startHeight = dimensions.height

  //     const handleMouseMove = (e: MouseEvent) => {
  //       const deltaX = e.clientX - startX
  //       const deltaY = e.clientY - startY

  //       let newWidth = startWidth
  //       let newHeight = startHeight

  //       // Handle horizontal resizing
  //       if (direction.includes("w")) {
  //         newWidth = Math.max(startWidth - deltaX, MIN_WIDTH)
  //       } else if (direction.includes("e")) {
  //         newWidth = Math.max(startWidth + deltaX, MIN_WIDTH)
  //       }

  //       // Handle vertical resizing
  //       if (direction.includes("n")) {
  //         newHeight = Math.max(startHeight - deltaY, MIN_HEIGHT)
  //       } else if (direction.includes("s")) {
  //         newHeight = Math.max(startHeight + deltaY, MIN_HEIGHT)
  //       }

  //       // Ensure widget doesn't go off screen
  //       const maxWidth = document.documentElement.clientWidth - 100
  //       const maxHeight = document.documentElement.clientHeight - 200

  //       newWidth = Math.min(newWidth, maxWidth)
  //       newHeight = Math.min(newHeight, maxHeight)

  //       setDimensions({ width: newWidth, height: newHeight })
  //     }

  //     const handleMouseUp = () => {
  //       setIsResizing(false)
  //       setResizeDirection(null)
  //       document.removeEventListener("mousemove", handleMouseMove)
  //       document.removeEventListener("mouseup", handleMouseUp)
  //     }

  //     document.addEventListener("mousemove", handleMouseMove)
  //     document.addEventListener("mouseup", handleMouseUp)
  //   },
  //   [dimensions],
  // )

  const createNewChat = () => {
    const newId = Date.now().toString()
    const newConversation: Conversation = {
      id: newId,
      title: "New Conversation",
      messages: [
        {
          id: "welcome",
          content: "Hello! I am your API 650 Engineering Specialist Assistant. 👋\n \n How can i help you today?",
          isUser: false,
          timestamp: new Date(),
          isMarkdown: true,
        },
      ],
      lastUpdated: new Date(),
    }

    setConversations((prev) => [newConversation, ...prev])
    setActiveConversationId(newId)
    setIsHistoryOpen(false)
    setInputValue("")
  }

  const deleteConversation = (id: string, e: React.MouseEvent) => {
    e.stopPropagation()

    setConversations((prev) => prev.filter((conv) => conv.id !== id))

    // If we're deleting the active conversation, switch to another one
    if (id === activeConversationId) {
      if (conversations.length > 1) {
        const nextConv = conversations.find((conv) => conv.id !== id)
        if (nextConv) {
          setActiveConversationId(nextConv.id)
        } else {
          createNewChat()
        }
      } else {
        createNewChat()
      }
    }
  }

  const toggleChat = () => {
    setIsOpen(!isOpen)
    setIsHistoryOpen(false)
    // Reset fullscreen state when closing the chat
    if (isOpen) {
      setIsFullscreen(false)
    }
  }

  const toggleHistory = () => {
    setIsHistoryOpen(!isHistoryOpen)
  }

  const switchConversation = (id: string) => {
    setActiveConversationId(id)
    setIsHistoryOpen(false)
  }

  const updateConversationTitle = (message: string) => {
    // Update the conversation title based on the first user message
    setConversations((prev) =>
      prev.map((conv) =>
        conv.id === activeConversationId
          ? {
              ...conv,
              title: message.length > 25 ? message.substring(0, 25) + "..." : message,
            }
          : conv,
      ),
    )
  }

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault()
    console.log("Sending message:", inputValue)
    console.log("Active conversation ID:", conversations)
    if (!inputValue.trim() || !activeConversationId) return

    const userMessage: Message = {
      id: Date.now().toString(),
      content: inputValue,
      isUser: true,
      timestamp: new Date(),
      isMarkdown: true, // Enable math rendering for user messages too
    }

    // Update the active conversation with the new message
    setConversations((prev) =>
      prev.map((conv) =>
        conv.id === activeConversationId
          ? {
              ...conv,
              messages: [...conv.messages, userMessage],
              lastUpdated: new Date(),
            }
          : conv,
      ),
    )

    // If this is the first user message, use it to update the conversation title
    const activeConversation = conversations.find((c) => c.id === activeConversationId)
    if (activeConversation && activeConversation.messages.filter((m) => m.isUser).length === 0) {
      updateConversationTitle(inputValue)
    }

    setInputValue("")
    setIsTyping(true)

    getResponseMutation({ query: inputValue })

    // Simulate bot response with markdown
    // setTimeout(() => {
    //   setIsTyping(false)
    //   const randomResponse = sampleResponses[Math.floor(Math.random() * sampleResponses.length)]

    //   const botMessage: Message = {
    //     id: (Date.now() + 1).toString(),
    //     content: randomResponse,
    //     isUser: false,
    //     timestamp: new Date(),
    //     isMarkdown: true,
    //   }

    //   setConversations((prev) =>
    //     prev.map((conv) =>
    //       conv.id === activeConversationId
    //         ? {
    //             ...conv,
    //             messages: [...conv.messages, botMessage],
    //             lastUpdated: new Date(),
    //           }
    //         : conv,
    //     ),
    //   )
    // }, 1500)
  }

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
  }

  const formatDate = (date: Date) => {
    const now = new Date()
    const yesterday = new Date(now)
    yesterday.setDate(yesterday.getDate() - 1)

    if (date.toDateString() === now.toDateString()) {
      return "Today"
    } else if (date.toDateString() === yesterday.toDateString()) {
      return "Yesterday"
    } else {
      return date.toLocaleDateString(undefined, { month: "short", day: "numeric" })
    }
  }

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen)
  }

  // Get the active conversation
  const activeConversation = conversations.find((c) => c.id === activeConversationId)
  const messages = activeConversation?.messages || []

  return (
    <>
      {/* Chat Icon Button */}
      <button
        onClick={toggleChat}
        className={cn(
          "fixed bottom-6 right-6 z-50 flex h-16 w-16 items-center justify-center rounded-full shadow-2xl transition-all duration-300 hover:scale-110 focus:outline-none cursor-pointer",
          isOpen ? "bg-gradient-to-r from-rose-500 to-pink-500 text-white rotate-90" : "text-white hover:opacity-90",
        )}
        style={isOpen ? {} : { background: "linear-gradient(135deg, #1c3b72 0%, #2a4a8a 50%, #3a5da3 100%)" }}
        aria-label={isOpen ? "Close chat" : "Open chat"}
      >
        {isOpen ? <X size={28} /> : <MessageSquare size={28} />}
      </button>

      {/* Chat Window */}
      <div
        className={cn(
          "fixed z-50 rounded-2xl shadow-2xl transition-all duration-300",
          "bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700",
          isOpen ? "scale-100 opacity-100" : "scale-95 opacity-0 pointer-events-none",
          isFullscreen ? "inset-4 w-auto h-auto rounded-lg" : "bottom-28 right-6 w-80 sm:w-96",
        )}
      >
        {/* Chat History Sidebar */}
        <div
          className={cn(
            "absolute inset-0 z-10 rounded-2xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 transition-all duration-300 overflow-hidden",
            isHistoryOpen ? "translate-x-0 opacity-100" : "-translate-x-full opacity-0 pointer-events-none",
          )}
        >
          <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
            <h3 className="font-semibold text-gray-800 dark:text-gray-200">Chat History</h3>
            <button
              onClick={toggleHistory}
              className="rounded-full p-1 text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-700"
              aria-label="Close history"
            >
              <ChevronLeft size={20} />
            </button>
          </div>

          <div className="p-2">
            <Button
              onClick={createNewChat}
              className="w-full mb-3 gap-2 text-white hover:opacity-90"
              style={{ background: "linear-gradient(135deg, #1c3b72 0%, #2a4a8a 50%, #3a5da3 100%)" }}
            >
              <Plus size={16} />
              New Chat
            </Button>
          </div>

          <div className="overflow-y-auto max-h-[calc(100%-120px)] p-2">
            {conversations.map((conv) => (
              <div
                key={conv.id}
                onClick={() => switchConversation(conv.id)}
                className={cn(
                  "flex items-center justify-between p-3 mb-1 rounded-lg cursor-pointer transition-colors",
                  "hover:bg-gray-200 dark:hover:bg-gray-700",
                  activeConversationId === conv.id ? "bg-gray-200 dark:bg-gray-700" : "",
                )}
              >
                <div className="flex items-center gap-3 overflow-hidden">
                  <MessageSquare size={18} className="text-[#3a5da3] shrink-0" />
                  <div className="overflow-hidden">
                    <p className="font-medium text-sm text-gray-800 dark:text-gray-200 truncate">{conv.title}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{formatDate(conv.lastUpdated)}</p>
                  </div>
                </div>
                <button
                  onClick={(e) => deleteConversation(conv.id, e)}
                  className="p-1 text-gray-400 hover:text-red-500 rounded-full hover:bg-gray-300 dark:hover:bg-gray-600"
                  aria-label="Delete conversation"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Chat Header */}
        <div
          className="flex items-center justify-between rounded-t-2xl p-4 text-white"
          style={{ background: "linear-gradient(135deg, #1c3b72 0%, #2a4a8a 50%, #3a5da3 100%)" }}
        >
          <div className="flex items-center gap-3">
            <button
              onClick={toggleHistory}
              className="rounded-full p-1 hover:bg-white/20"
              aria-label="Show chat history"
            >
              <Menu size={20} />
            </button>
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/20 backdrop-blur-sm">
              <Bot size={20} />
            </div>
            <div className="overflow-hidden">
              <h3 className="font-semibold max-w-[150px] truncate">{activeConversation?.title || "AI Assistant"}</h3>
              <div className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-green-400"></span>
                <p className="text-xs text-blue-100">Online now</p>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={toggleFullscreen}
              className="rounded-full p-1 hover:bg-white/20"
              aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
            >
              {isFullscreen ? <Minimize size={20} /> : <Maximize size={20} />}
            </button>
            <button onClick={createNewChat} className="rounded-full p-1 hover:bg-white/20" aria-label="New chat">
              <Plus size={20} />
            </button>
            <button onClick={toggleChat} aria-label="Close chat" className="rounded-full p-1 hover:bg-white/20">
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Chat Messages */}
        <div
          className={cn(
            "overflow-y-auto p-4 bg-gray-50 dark:bg-gray-800/50",
            isFullscreen ? "h-[calc(100vh-200px)]" : "h-80",
          )}
        >
          {messages.map((message) => (
            <div
              key={message.id}
              className={cn(
                "mb-4 flex items-start gap-3 animate-in slide-in-from-bottom-2 duration-300",
                message.isUser ? "flex-row-reverse" : "flex-row",
              )}
            >
              <Avatar className="h-8 w-8 border-2 border-white dark:border-gray-700 shadow-sm">
                <AvatarImage
                  src={
                    message.isUser
                      ? "/placeholder.svg?height=32&width=32&text=👤"
                      : "/placeholder.svg?height=32&width=32&text=🤖"
                  }
                  alt={message.isUser ? "User" : "AI Assistant"}
                />
                <AvatarFallback
                  className={cn(
                    message.isUser ? "text-white" : "bg-gradient-to-r from-gray-500 to-gray-600 text-white",
                  )}
                  style={
                    message.isUser
                      ? { background: "linear-gradient(135deg, #1c3b72 0%, #2a4a8a 50%, #3a5da3 100%)" }
                      : {}
                  }
                >
                  {message.isUser ? <User size={16} /> : <Bot size={16} />}
                </AvatarFallback>
              </Avatar>
              <div className={cn("max-w-[75%] space-y-1", message.isUser ? "items-end" : "items-start")}>
                <div
                  className={cn(
                    "rounded-2xl px-4 py-2 shadow-sm",
                    message.isUser
                      ? "text-white"
                      : "bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 border border-gray-200 dark:border-gray-600",
                  )}
                  style={
                    message.isUser
                      ? { background: "linear-gradient(135deg, #1c3b72 0%, #2a4a8a 50%, #3a5da3 100%)" }
                      : {}
                  }
                >
                  {message.isMarkdown ? (
                    <MarkdownMessage content={message.content} isUser={message.isUser} />
                  ) : (
                    <p className="text-sm leading-relaxed">{message.content}</p>
                  )}
                </div>
                <p
                  className={cn(
                    "text-xs text-gray-500 dark:text-gray-400 px-2",
                    message.isUser ? "text-right" : "text-left",
                  )}
                >
                  {formatTime(message.timestamp)}
                </p>
              </div>
            </div>
          ))}

          {/* Typing Indicator */}
          {isTyping && (
            <div className="mb-4 flex items-start gap-3 animate-in slide-in-from-bottom-2 duration-300">
              <Avatar className="h-8 w-8 border-2 border-white dark:border-gray-700 shadow-sm">
                <AvatarImage src="/placeholder.svg?height=32&width=32&text=🤖" alt="AI Assistant" />
                <AvatarFallback className="bg-gradient-to-r from-gray-500 to-gray-600 text-white">
                  <Bot size={16} />
                </AvatarFallback>
              </Avatar>
              <div className="bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-2xl px-4 py-3 shadow-sm">
                <div className="flex space-x-1">
                  <div className="h-2 w-2 bg-gray-400 rounded-full animate-bounce"></div>
                  <div
                    className="h-2 w-2 bg-gray-400 rounded-full animate-bounce"
                    style={{ animationDelay: "0.1s" }}
                  ></div>
                  <div
                    className="h-2 w-2 bg-gray-400 rounded-full animate-bounce"
                    style={{ animationDelay: "0.2s" }}
                  ></div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Chat Input */}
        <div className="border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 rounded-b-2xl p-4">
          <form onSubmit={handleSendMessage} className="flex gap-2">
            <Input
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Type your message..."
              className="flex-1 rounded-xl border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 focus:ring-2 focus:ring-[#3a5da3] focus:border-transparent"
              disabled={isTyping}
            />
            <Button
              type="submit"
              size="sm"
              disabled={!inputValue.trim() || isTyping}
              className="rounded-xl text-white hover:opacity-90 transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-50"
              style={{ background: "linear-gradient(135deg, #1c3b72 0%, #2a4a8a 50%, #3a5da3 100%)" }}
            >
              <Send size={18} />
            </Button>
          </form>
        </div>
      </div>
    </>
  )
}
