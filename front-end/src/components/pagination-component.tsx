import React, { useEffect } from 'react'
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
  PaginationEllipsis,
} from "@/components/ui/pagination"

export interface PaginationInfo {
  currentPage: number
  totalPages: number
  totalItems: number
  itemsPerPage: number
  hasNextPage: boolean
  hasPreviousPage: boolean
}

interface PaginationComponentProps {
  paginationData: PaginationInfo
  onNextPage?: () => void
  onPreviousPage?: () => void
}
function PaginationComponent({paginationData, onNextPage, onPreviousPage}: PaginationComponentProps) {
  useEffect(() => {
    console.log("Pagination data changed:", paginationData);
  }, [paginationData]);
  return (
    <div>
        {paginationData.totalPages > 1 && (
              <div className="flex flex-col items-center gap-4">
                <Pagination>
                  <PaginationContent>
                    <PaginationItem>
                      <PaginationPrevious
                        onClick={(e) => {
                          e.preventDefault()
                          onPreviousPage?.()
                        }}
                        className={!paginationData.hasPreviousPage ? "pointer-events-none opacity-50" : "cursor-pointer"}
                      />
                    </PaginationItem>

                    <PaginationItem >
                        <PaginationLink
                            onClick={(e) => {
                              e.preventDefault()
                            }}
                            isActive={true}
                            className="cursor-pointer"
                          >
                            {paginationData.currentPage}
                          </PaginationLink>
                      </PaginationItem>

                    <PaginationItem>
                      <PaginationNext
                        onClick={(e) => {
                          e.preventDefault()
                          onNextPage?.()
                        }}
                        className={!paginationData.hasNextPage ? "pointer-events-none opacity-50" : "cursor-pointer"}
                      />
                    </PaginationItem>
                  </PaginationContent>
                </Pagination>
              </div>
            )}
    </div>
  )
}

export default PaginationComponent