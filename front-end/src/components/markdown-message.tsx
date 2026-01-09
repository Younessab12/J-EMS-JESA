"use client"

import type React from "react"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"
import remarkMath from "remark-math"
import rehypeKatex from "rehype-katex"
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter"
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism"
import { cn } from "@/lib/utils"
import type { Components } from "react-markdown"
import "katex/dist/katex.min.css"

interface MarkdownMessageProps {
  content: string
  isUser: boolean
}

export function MarkdownMessage({ content, isUser }: MarkdownMessageProps) {
  const components: Components = {
    code({ node, inline, className, children, ...props }: any) {
      const match = /language-(\w+)/.exec(className || "")
      return !inline && match ? (
        <SyntaxHighlighter
          style={oneDark as { [key: string]: React.CSSProperties }}
          language={match[1]}
          PreTag="div"
          className="rounded-lg !mt-2 !mb-2"
          {...props}
        >
          {String(children).replace(/\n$/, "")}
        </SyntaxHighlighter>
      ) : (
        <code
          className={cn(
            "px-1.5 py-0.5 rounded text-xs font-mono",
            isUser ? "bg-white/20 text-white" : "bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200",
          )}
          {...props}
        >
          {children}
        </code>
      )
    },
    // Math components for LaTeX rendering
    div({ node, className, children, ...props }: any) {
      if (className === "math math-display") {
        return (
          <div
            className={cn(
              "my-4 p-4 rounded-lg overflow-x-auto text-center",
              isUser ? "bg-white/10" : "bg-gray-50 dark:bg-gray-800/50",
            )}
            {...props}
          >
            {children}
          </div>
        )
      }
      return (
        <div className={className} {...props}>
          {children}
        </div>
      )
    },
    span({ node, className, children, ...props }: any) {
      if (className === "math math-inline") {
        return (
          <span
            className={cn("inline-block px-1 rounded", isUser ? "bg-white/10" : "bg-gray-100 dark:bg-gray-800")}
            {...props}
          >
            {children}
          </span>
        )
      }
      return (
        <span className={className} {...props}>
          {children}
        </span>
      )
    },
    h1: ({ children }) => <h1 className="text-lg font-bold mb-2 mt-3 first:mt-0">{children}</h1>,
    h2: ({ children }) => <h2 className="text-base font-bold mb-2 mt-3 first:mt-0">{children}</h2>,
    h3: ({ children }) => <h3 className="text-sm font-bold mb-1 mt-2 first:mt-0">{children}</h3>,
    p: ({ children }) => <p className="mb-2 last:mb-0 leading-relaxed">{children}</p>,
    ul: ({ children }) => <ul className="list-disc list-inside mb-2 space-y-1">{children}</ul>,
    ol: ({ children }) => <ol className="list-decimal list-inside mb-2 space-y-1">{children}</ol>,
    li: ({ children }) => <li className="text-sm">{children}</li>,
    blockquote: ({ children }) => (
      <blockquote
        className={cn(
          "border-l-4 pl-4 py-2 my-2 italic",
          isUser
            ? "border-white/30 bg-white/10"
            : "border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800/50",
        )}
      >
        {children}
      </blockquote>
    ),
    a: ({ href, children }) => (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(
          "underline hover:no-underline transition-colors",
          isUser
            ? "text-white hover:text-white/80"
            : "text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300",
        )}
      >
        {children}
      </a>
    ),
    table: ({ children }) => (
      <div className="overflow-x-auto my-2">
        <table className="min-w-full border-collapse border border-gray-300 dark:border-gray-600 text-xs">
          {children}
        </table>
      </div>
    ),
    th: ({ children }) => (
      <th
        className={cn(
          "border border-gray-300 dark:border-gray-600 px-2 py-1 font-semibold text-left",
          isUser ? "bg-white/20" : "bg-gray-100 dark:bg-gray-800",
        )}
      >
        {children}
      </th>
    ),
    td: ({ children }) => <td className="border border-gray-300 dark:border-gray-600 px-2 py-1">{children}</td>,
  }

  return (
    <div
      className={cn(
        "prose prose-sm max-w-none",
        isUser
          ? "prose-invert prose-headings:text-white prose-p:text-white prose-strong:text-white prose-em:text-white prose-code:text-white prose-pre:bg-white/10 prose-blockquote:border-white/30 prose-blockquote:text-white/90"
          : "prose-gray dark:prose-invert prose-headings:text-gray-800 dark:prose-headings:text-gray-200 prose-p:text-gray-700 dark:prose-p:text-gray-300 prose-code:bg-gray-100 dark:prose-code:bg-gray-800 prose-code:text-gray-800 dark:prose-code:text-gray-200 prose-pre:bg-gray-50 dark:prose-pre:bg-gray-800",
      )}
    >
      <ReactMarkdown remarkPlugins={[remarkGfm, remarkMath]} rehypePlugins={[rehypeKatex]} components={components}>
        {content}
      </ReactMarkdown>
    </div>
  )
}
