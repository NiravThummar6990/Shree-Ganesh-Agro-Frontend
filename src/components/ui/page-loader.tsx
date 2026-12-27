import { Sprout } from "lucide-react"

import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { TableCell, TableRow } from "@/components/ui/table"
import { cn } from "@/lib/utils"

type BrandLoaderProps = {
  label?: string
  hint?: string
  className?: string
  compact?: boolean
}

/** Branded Shree Ganesh Agro spinner for route transitions and auth checks. */
export function BrandLoader({
  label = "Loading...",
  hint,
  className,
  compact = false,
}: BrandLoaderProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "flex flex-col items-center justify-center gap-3 text-center",
        compact ? "min-h-[220px] py-8" : "min-h-[55vh] px-4 py-12",
        className
      )}
    >
      <div className="relative flex h-14 w-14 items-center justify-center">
        <span
          className="absolute inset-0 animate-spin rounded-full border-[3px] border-[#276132]/20 border-t-[#163B22]"
          aria-hidden="true"
        />
        <span
          className="absolute inset-1.5 animate-spin rounded-full border-2 border-transparent border-b-[#D9A404] [animation-direction:reverse] [animation-duration:1.4s]"
          aria-hidden="true"
        />
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#EAF7DD] text-[#163B22]">
          <Sprout className="h-4 w-4" aria-hidden="true" />
        </span>
      </div>

      <div className="space-y-0.5">
        <p className="font-['Inter'] text-sm font-semibold text-[#163B22]">
          {label}
        </p>
        {hint && (
          <p className="font-['Inter'] text-xs text-[#3A3229]/65">{hint}</p>
        )}
      </div>
      <span className="sr-only">{label}</span>
    </div>
  )
}

type TableRowsSkeletonProps = {
  rows?: number
  columns?: number
  hasMedia?: boolean
}

/** Realistic multi-column shadcn Skeleton rows for admin data tables. */
export function TableRowsSkeleton({
  rows = 5,
  columns = 5,
  hasMedia = false,
}: TableRowsSkeletonProps) {
  return (
    <>
      {Array.from({ length: rows }, (_, rowIndex) => (
        <TableRow key={rowIndex} aria-hidden="true">
          {Array.from({ length: columns }, (_, colIndex) => (
            <TableCell key={colIndex} className="py-3.5">
              {colIndex === 0 && hasMedia ? (
                <div className="flex items-center gap-3">
                  <Skeleton className="h-10 w-10 shrink-0 rounded-md bg-[#EAF2E7]" />
                  <div className="space-y-1.5">
                    <Skeleton className="h-4 w-32 bg-[#EAF2E7]" />
                    <Skeleton className="h-3 w-20 bg-[#F3F7F2]" />
                  </div>
                </div>
              ) : colIndex === columns - 1 ? (
                <div className="flex justify-end gap-2">
                  <Skeleton className="h-8 w-16 rounded-md bg-[#EAF2E7]" />
                  <Skeleton className="h-8 w-8 rounded-md bg-[#F3F7F2]" />
                </div>
              ) : (
                <Skeleton
                  className={cn(
                    "h-4 bg-[#EAF2E7]",
                    colIndex === 0 ? "w-28" : "w-20"
                  )}
                />
              )}
            </TableCell>
          ))}
        </TableRow>
      ))}
    </>
  )
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2">
          <Skeleton className="h-8 w-52 bg-white" />
          <Skeleton className="h-4 w-72 bg-white/80" />
        </div>
        <div className="flex gap-2">
          <Skeleton className="h-9 w-40 rounded-md bg-white" />
          <Skeleton className="h-9 w-32 rounded-md bg-white" />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {Array.from({ length: 8 }, (_, index) => (
          <div
            key={index}
            className="flex items-center gap-2.5 rounded-lg border border-[#276132]/10 border-l-4 border-l-[#276132]/30 bg-white p-3 shadow-xs sm:gap-4 sm:p-4"
          >
            <Skeleton className="h-9 w-9 shrink-0 rounded-md bg-[#EAF2E7] sm:h-12 sm:w-12" />
            <div className="min-w-0 flex-1 space-y-2">
              <Skeleton className="h-3 w-full max-w-24 bg-[#EAF2E7]" />
              <Skeleton className="h-6 w-16 bg-[#D9E7D5]" />
              <Skeleton className="h-3 w-full max-w-28 bg-[#F3F7F2]" />
            </div>
          </div>
        ))}
      </div>

      <Card className="border-[#276132]/15 bg-white">
        <CardHeader className="space-y-2">
          <Skeleton className="h-5 w-48 bg-[#EAF2E7]" />
          <Skeleton className="h-3.5 w-64 bg-[#F3F7F2]" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-64 w-full rounded-xl bg-[#F3F7F2]" />
        </CardContent>
      </Card>
    </div>
  )
}

export function InquiriesSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="grid gap-4" aria-busy="true">
      {Array.from({ length: count }, (_, idx) => (
        <Card key={idx} className="border-[#276132]/15 bg-white shadow-sm">
          <CardHeader className="flex flex-row items-start justify-between gap-3 pb-2">
            <div className="space-y-2">
              <Skeleton className="h-5 w-40 bg-[#EAF2E7]" />
              <Skeleton className="h-3.5 w-56 bg-[#F3F7F2]" />
            </div>
            <div className="flex gap-2">
              <Skeleton className="h-6 w-16 rounded-full bg-[#EAF2E7]" />
              <Skeleton className="h-8 w-28 rounded-md bg-[#EAF2E7]" />
            </div>
          </CardHeader>
          <CardContent>
            <Skeleton className="h-14 w-full rounded-lg bg-[#F3F7F2]" />
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

export function ProfileSkeleton() {
  return (
    <div className="mx-auto max-w-4xl space-y-6" aria-busy="true">
      <div className="space-y-2">
        <Skeleton className="h-8 w-56 bg-white" />
        <Skeleton className="h-4 w-80 bg-white/80" />
      </div>

      <Card className="border-[#194023]/15 bg-white p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <Skeleton className="h-24 w-24 shrink-0 rounded-full bg-[#EAF2E7]" />
            <div className="space-y-2.5">
              <Skeleton className="h-6 w-48 bg-[#EAF2E7]" />
              <Skeleton className="h-4 w-64 bg-[#F3F7F2]" />
            </div>
          </div>
          <div className="flex gap-2.5">
            <Skeleton className="h-10 w-32 rounded-md bg-[#EAF2E7]" />
            <Skeleton className="h-10 w-28 rounded-md bg-[#F3F7F2]" />
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
        {Array.from({ length: 3 }, (_, idx) => (
          <Card key={idx} className="border-[#194023]/15 bg-white p-4">
            <div className="flex items-start gap-3.5">
              <Skeleton className="h-12 w-12 shrink-0 rounded-xl bg-[#EAF2E7]" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-28 bg-[#EAF2E7]" />
                <Skeleton className="h-3 w-full bg-[#F3F7F2]" />
              </div>
            </div>
          </Card>
        ))}
      </div>

      <Card className="border-[#194023]/15 bg-white p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <Skeleton className="h-11 w-full bg-[#F3F7F2]" />
          <Skeleton className="h-11 w-full bg-[#F3F7F2]" />
        </div>
      </Card>
    </div>
  )
}

export function ChatMessagesSkeleton() {
  return (
    <div className="flex flex-1 flex-col gap-4 px-4 py-5" aria-busy="true">
      <div className="flex justify-end">
        <Skeleton className="h-11 w-56 rounded-2xl bg-[#D9E7D5]" />
      </div>
      <div className="flex items-start gap-3">
        <Skeleton className="h-8 w-8 shrink-0 rounded-full bg-[#EAF2E7]" />
        <Skeleton className="h-24 w-3/4 max-w-md rounded-2xl bg-white" />
      </div>
      <div className="flex justify-end">
        <Skeleton className="h-10 w-44 rounded-2xl bg-[#D9E7D5]" />
      </div>
    </div>
  )
}
