import { ChevronLeft, ChevronRight } from "lucide-react"

import { Button } from "@/components/ui/button"

type PaginationNavProps = {
  page: number
  pages: number
  onPageChange: (page: number) => void
  label?: string
}

export default function PaginationNav({
  page,
  pages,
  onPageChange,
  label = "Pages",
}: PaginationNavProps) {
  if (pages <= 1) return null

  return (
    <nav
      className="mt-8 flex items-center justify-center gap-4"
      aria-label={label}
    >
      <Button
        type="button"
        variant="outline"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
      >
        <ChevronLeft className="h-4 w-4" />
        Previous
      </Button>

      <span className="font-['Inter'] text-sm text-[#3A3229]/70">
        Page {page} of {pages}
      </span>

      <Button
        type="button"
        variant="outline"
        disabled={page >= pages}
        onClick={() => onPageChange(page + 1)}
      >
        Next
        <ChevronRight className="h-4 w-4" />
      </Button>
    </nav>
  )
}