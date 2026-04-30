"use client"

import { useState, useRef, useEffect } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { LockIcon, Plus, Trash2 } from "lucide-react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import { ChevronDown } from "lucide-react"

interface ContentItem {
  name: string
  type: "input" | "select" | "table" | "number" | "string"
  value: any
  options?: string[]
  disabled?: boolean
  code?: string
  unit?: string
  visible_if?: Record<string, any>
}

interface TabData {
  tabName: string
  content: ContentItem[]
}

interface DynamicTabsProps {
  data: TabData[]
  onChange: (tabName: string, itemName: string, newValue: any) => void
  defaultTab?: string
}

const isVisible = (item: ContentItem, values: Record<string, any>) => {
  if (!item.visible_if) return true
  const result = Object.entries(item.visible_if).every(([depCode, depValue]) => {
    const currentValue = values[depCode]
    console.log("[v0] Checking visibility:", {
      itemName: item.name,
      depCode,
      depValue,
      currentValue,
      matches: currentValue === depValue,
    })
    return currentValue === depValue
  })
  return result
}

export default function DynamicTabs({ data, onChange, defaultTab }: DynamicTabsProps) {
  const [activeTab, setActiveTab] = useState(defaultTab || "")
  const [values, setValues] = useState<Record<string, any>>({})
  const scrollContainerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (data.length > 0 && !defaultTab) {
      setActiveTab(data[0].tabName)
    }
    const initialValues: Record<string, any> = {}
    data.forEach((tab) => {
      tab.content.forEach((item) => {
        if (item.code) {
          initialValues[item.code] = item.value
        }
      })
    })
    console.log("[v0] Initial values:", initialValues)
    setValues(initialValues)
  }, [data, defaultTab])

  const handleValueChange = (tabName: string, itemName: string, newValue: any, itemCode?: string) => {
    console.log("[v0] handleValueChange called:", { tabName, itemName, newValue, itemCode })
    if (itemCode) {
      setValues((prev) => {
        const updated = {
          ...prev,
          [itemCode]: newValue,
        }
        console.log("[v0] Updated values:", updated)
        return updated
      })
    }
    onChange(tabName, itemName, newValue)
  }

  const handleAddRow = (tabName: string, item: ContentItem) => {
    if (item.disabled) return
    
    const newRow = item.value.columns.map((col: string, index: number) => {
      if (index === 0) {
        // First column - generate a default label
        return `Row ${item.value.rows.length + 1}`
      }
      // Other columns - empty value with unit if applicable
      const sampleCell = item.value.rows[0]?.[index]
      if (typeof sampleCell === "object" && sampleCell?.unit) {
        return { value: "", unit: sampleCell.unit }
      }
      return ""
    })
    
    const newRows = [...item.value.rows, newRow]
    handleValueChange(tabName, item.name, { ...item.value, rows: newRows }, item.code)
  }

  const handleDeleteRow = (tabName: string, item: ContentItem, rowIndex: number) => {
    if (item.disabled || item.value.rows.length <= 1) return
    
    const newRows = item.value.rows.filter((_: any, index: number) => index !== rowIndex)
    handleValueChange(tabName, item.name, { ...item.value, rows: newRows }, item.code)
  }

  const renderContent = (item: ContentItem, tabName: string) => {
    switch (item.type) {
      case "input":
        return (
          <div className="grid w-full items-center gap-1.5">
            <Label htmlFor={item.name} className="flex items-center gap-1.5">
              {item.name}
              {item.unit && <span className="ml-2 text-sm text-muted-foreground whitespace-nowrap">({item.unit})</span>}
              {item.disabled && <LockIcon className="h-3.5 w-3.5 text-muted-foreground" />}
            </Label>
            <div className="flex items-center">
              <Input
                id={item.name}
                value={item.code ? (values[item.code] ?? item.value) : item.value}
                disabled={item.disabled}
                onChange={(e) => handleValueChange(tabName, item.name, e.target.value, item.code)}
                className={item.disabled ? "bg-muted text-muted-foreground border-muted cursor-not-allowed" : ""}
              />
            </div>
          </div>
        )
      case "select":
        return (
          <div className="grid w-full items-center gap-1.5">
            <Label htmlFor={item.name} className="flex items-center gap-1.5">
              {item.name}
              {item.unit && <span className="ml-2 text-sm text-muted-foreground whitespace-nowrap">({item.unit})</span>}
              {item.disabled && <LockIcon className="h-3.5 w-3.5 text-muted-foreground" />}
            </Label>
            <div className="flex items-center">
              <Select
                value={item.code ? (values[item.code] ?? item.value) : item.value}
                disabled={item.disabled}
                onValueChange={(value) => handleValueChange(tabName, item.name, value, item.code)}
              >
                <SelectTrigger
                  id={item.name}
                  className={item.disabled ? "bg-muted text-muted-foreground border-muted cursor-not-allowed" : ""}
                >
                  <SelectValue placeholder="Select an option" />
                </SelectTrigger>
                <SelectContent>
                  {item.options?.map((option) => (
                    <SelectItem key={option} value={option}>
                      {option}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        )
      case "table":
        if (!item.value || !item.value.columns || !item.value.rows) {
          return <p>Invalid table data</p>
        }

        return (
          <div className="w-full">
            <div className="mb-2 flex items-center justify-between">
              <Label className="flex items-center gap-1.5">
                {item.name}
                {item.disabled && <LockIcon className="h-3.5 w-3.5 text-muted-foreground" />}
              </Label>
              {!item.disabled && (
                <Button
                  onClick={() => handleAddRow(tabName, item)}
                  size="sm"
                  variant="outline"
                  className="gap-1.5"
                >
                  <Plus className="h-4 w-4" />
                  Add Row
                </Button>
              )}
            </div>
            <div className={item.disabled ? "relative" : ""}>
              {item.disabled && (
                <div className="absolute -top-2 -right-2 z-10 rounded-full bg-muted-foreground/10 p-1.5">
                  <LockIcon className="h-4 w-4 text-muted-foreground" />
                </div>
              )}
              <Table className={item.disabled ? "opacity-90" : ""}>
                <TableHeader>
                  <TableRow className={item.disabled ? "bg-muted/50" : ""}>
                    {item.value.columns.map((column: string, colIndex: number) => (
                      <TableHead key={colIndex}>{column}</TableHead>
                    ))}
                    {!item.disabled && <TableHead className="w-[60px]">Actions</TableHead>}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {item.value.rows.map((row: any[], rowIndex: number) => (
                    <TableRow key={rowIndex} className={item.disabled ? "bg-muted/30" : ""}>
                      {row.map((cell: any, cellIndex: number) => {
                        const isFirstColumn = cellIndex === 0
                        const cellValue = typeof cell === "object" ? cell?.value : cell
                        const cellUnit = typeof cell === "object" ? cell?.unit : null

                        return (
                          <TableCell key={cellIndex}>
                            <div className="flex items-center gap-2">
                              <Input
                                value={cellValue || ""}
                                disabled={item.disabled || isFirstColumn}
                                onChange={(e) => {
                                  const newRows = [...item.value.rows]
                                  if (typeof cell === "object") {
                                    newRows[rowIndex][cellIndex] = {
                                      ...cell,
                                      value: e.target.value,
                                    }
                                  } else {
                                    newRows[rowIndex][cellIndex] = e.target.value
                                  }
                                  handleValueChange(tabName, item.name, { ...item.value, rows: newRows }, item.code)
                                }}
                                className={`min-w-[100px] ${
                                  item.disabled || isFirstColumn
                                    ? "bg-muted/70 text-muted-foreground border-muted cursor-not-allowed"
                                    : ""
                                }`}
                              />
                              {cellUnit && (
                                <span className="text-sm text-muted-foreground whitespace-nowrap">{cellUnit}</span>
                              )}
                            </div>
                          </TableCell>
                        )
                      })}
                      {!item.disabled && (
                        <TableCell>
                          <Button
                            onClick={() => handleDeleteRow(tabName, item, rowIndex)}
                            size="sm"
                            variant="ghost"
                            className="h-8 w-8 p-0 hover:bg-destructive/10 hover:text-destructive"
                            disabled={item.value.rows.length <= 1}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      )}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        )
      case "number":
        return (
          <div className="grid w-full items-center gap-1.5">
            <Label htmlFor={item.name} className="flex items-center gap-1.5">
              {item.name}
              {item.unit && <span className="ml-2 text-sm text-muted-foreground whitespace-nowrap">({item.unit})</span>}
              {item.disabled && <LockIcon className="h-3.5 w-3.5 text-muted-foreground" />}
            </Label>
            <div className="flex items-center">
              <Input
                id={item.name}
                type="number"
                value={item.code ? (values[item.code] ?? item.value) : item.value}
                disabled={item.disabled}
                onChange={(e) => handleValueChange(tabName, item.name, e.target.value, item.code)}
                className={item.disabled ? "bg-muted text-muted-foreground border-muted cursor-not-allowed" : ""}
              />
            </div>
          </div>
        )
      case "string":
        return (
          <div className="grid w-full items-center gap-1.5">
            <Label htmlFor={item.name} className="flex items-center gap-1.5">
              {item.name}
              {item.unit && <span className="ml-2 text-sm text-muted-foreground whitespace-nowrap">({item.unit})</span>}
              {item.disabled && <LockIcon className="h-3.5 w-3.5 text-muted-foreground" />}
            </Label>
            <div className="flex items-center">
              <Input
                id={item.name}
                type="text"
                value={item.code ? (values[item.code] ?? item.value) : item.value}
                disabled={item.disabled}
                onChange={(e) => handleValueChange(tabName, item.name, e.target.value, item.code)}
                className={item.disabled ? "bg-muted text-muted-foreground border-muted cursor-not-allowed" : ""}
              />
            </div>
          </div>
        )
      default:
        return <p>Unknown content type: {item.type}</p>
    }
  }

  const handleTabChange = (value: string) => {
    setActiveTab(value)
  }

  return (
    <div className="w-full">
      {/* Mobile tab selector (dropdown) */}
      <div className="block md:hidden mb-4">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" className="w-full justify-between bg-transparent">
              {activeTab}
              <ChevronDown className="ml-2 h-4 w-4 opacity-50" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-[200px]">
            {data.map((tab) => (
              <DropdownMenuItem
                key={tab.tabName}
                onClick={() => handleTabChange(tab.tabName)}
                className={activeTab === tab.tabName ? "bg-muted" : ""}
              >
                {tab.tabName}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
        <div className="hidden md:block mb-4">
          <div
            ref={scrollContainerRef}
            className="overflow-x-auto pb-2"
            style={{
              scrollbarWidth: "thin",
              scrollbarColor: "rgb(203 213 225) transparent",
            }}
          >
            <TabsList className="inline-flex w-auto min-w-full gap-2 bg-transparent p-1">
              {data.map((tab) => (
                <TabsTrigger
                  key={tab.tabName}
                  value={tab.tabName}
                  className="whitespace-nowrap flex-shrink-0 px-4 py-2 data-[state=active]:bg-background data-[state=active]:shadow-sm"
                >
                  {tab.tabName}
                </TabsTrigger>
              ))}
            </TabsList>
          </div>
        </div>

        <style>{`
          .overflow-x-auto::-webkit-scrollbar {
            height: 6px;
          }
          .overflow-x-auto::-webkit-scrollbar-track {
            background: rgb(248 250 252);
            border-radius: 3px;
          }
          .overflow-x-auto::-webkit-scrollbar-thumb {
            background: rgb(203 213 225);
            border-radius: 3px;
          }
          .overflow-x-auto::-webkit-scrollbar-thumb:hover {
            background: rgb(148 163 184);
          }
        `}</style>

        {data.map((tab) => (
          <TabsContent key={tab.tabName} value={tab.tabName}>
            <Card>
              <CardHeader>
                <CardTitle>{tab.tabName}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {tab.content
                    .filter((item) => isVisible(item, values))
                    .map((item, index) => (
                      <div key={index} className={item.type === "table" ? "col-span-full" : ""}>
                        {renderContent(item, tab.tabName)}
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  )
}

export type { TabData, ContentItem }