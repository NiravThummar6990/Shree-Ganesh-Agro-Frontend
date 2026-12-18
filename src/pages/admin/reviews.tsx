import { useState } from "react"
import { Link } from "react-router-dom"
import {
  AlertTriangle,
  ExternalLink,
  MessageSquareHeart,
  Search,
  ShieldCheck,
  Star,
  ThumbsUp,
  Trash2,
} from "lucide-react"
import { toast } from "sonner"

import PaginationNav from "@/components/pagination-nav"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { TableRowsSkeleton } from "@/components/ui/page-loader"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import type { AdminReview, AdminReviewSort } from "@/features/admin/admin.types"
import {
  useAdminReviews,
  useDeleteAdminReview,
} from "@/features/admin/use-admin"
import { useDebouncedValue } from "@/hooks/use-debounced-value"
import { getErrorMessage } from "@/lib/errors"
import { formatDateTime } from "@/lib/format"

const PAGE_SIZE = 15

const SORT_OPTIONS: { value: AdminReviewSort; label: string }[] = [
  { value: "newest", label: "Newest First" },
  { value: "oldest", label: "Oldest First" },
  { value: "rating_desc", label: "Highest Rating (5★ → 1★)" },
  { value: "rating_asc", label: "Lowest Rating (1★ → 5★)" },
]

const RATING_BADGE_CLASS = (rating: number) => {
  if (rating >= 4) return "bg-[#EAF7DD] text-[#163B22] border-[#276132]/25"
  if (rating === 3) return "bg-[#FAF3E4] text-[#8A6A00] border-[#D9A404]/35"
  return "bg-[#C1440E]/10 text-[#C1440E] border-[#C1440E]/25"
}

export default function AdminReviews() {
  const [ratingFilter, setRatingFilter] = useState<"all" | "5" | "4" | "3" | "2" | "1">("all")
  const [sort, setSort] = useState<AdminReviewSort>("newest")
  const [searchText, setSearchText] = useState("")
  const [page, setPage] = useState(1)
  const [reviewToDelete, setReviewToDelete] = useState<AdminReview | null>(null)

  const search = useDebouncedValue(searchText.trim(), 300)

  const { data, isPending, isError, isPlaceholderData, refetch } =
    useAdminReviews({
      page,
      limit: PAGE_SIZE,
      rating: ratingFilter === "all" ? undefined : Number(ratingFilter),
      sort,
      search: search || undefined,
    })

  const deleteMutation = useDeleteAdminReview()

  const reviews = data?.data ?? []
  const summary = data?.summary

  const handleDelete = () => {
    if (!reviewToDelete) return
    deleteMutation.mutate(reviewToDelete.id, {
      onSuccess: () => {
        toast.success("Review deleted")
        setReviewToDelete(null)
      },
      onError: (err) => {
        toast.error(getErrorMessage(err, "Could not delete review."))
      },
    })
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="font-heading text-2xl font-bold text-[#163B22] sm:text-3xl">
          Customer Reviews
        </h1>
        <p className="text-sm text-[#3A3229]/70">
          Monitor verified buyer feedback, sort by rating or date, and moderate
          inappropriate comments.
        </p>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="border border-[#276132]/12 border-l-4 border-l-[#276132] bg-white shadow-sm">
          <CardContent className="flex items-center gap-4 px-4 py-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-[#276132]/12 text-[#276132]">
              <MessageSquareHeart className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold tracking-wider text-[#3A3229]/70 uppercase">
                Total Reviews
              </p>
              <p className="font-heading text-2xl font-bold text-[#276132]">
                {summary?.totalReviews ?? 0}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="border border-[#276132]/12 border-l-4 border-l-[#D9A404] bg-white shadow-sm">
          <CardContent className="flex items-center gap-4 px-4 py-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-[#D9A404]/15 text-[#B88600]">
              <Star className="h-5 w-5 fill-[#D9A404] text-[#D9A404]" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold tracking-wider text-[#3A3229]/70 uppercase">
                Average Rating
              </p>
              <p className="font-heading text-2xl font-bold text-[#B88600]">
                {(summary?.averageRating ?? 0).toFixed(1)} / 5
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="border border-[#276132]/12 border-l-4 border-l-[#16A34A] bg-white shadow-sm">
          <CardContent className="flex items-center gap-4 px-4 py-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-[#16A34A]/12 text-[#15803D]">
              <ThumbsUp className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold tracking-wider text-[#3A3229]/70 uppercase">
                Positive (4★–5★)
              </p>
              <p className="font-heading text-2xl font-bold text-[#15803D]">
                {summary?.positiveCount ?? 0}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="border border-[#276132]/12 border-l-4 border-l-[#C1440E] bg-white shadow-sm">
          <CardContent className="flex items-center gap-4 px-4 py-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-[#C1440E]/12 text-[#C1440E]">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold tracking-wider text-[#3A3229]/70 uppercase">
                Low Ratings (1★–2★)
              </p>
              <p className="font-heading text-2xl font-bold text-[#C1440E]">
                {summary?.lowRatingCount ?? 0}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters, Search & Sort */}
      <div className="flex flex-col gap-3 rounded-xl border border-[#276132]/15 bg-white p-4 shadow-sm lg:flex-row lg:items-center lg:justify-between">
        <Tabs
          value={ratingFilter}
          onValueChange={(value) => {
            setRatingFilter(
              (value as "all" | "5" | "4" | "3" | "2" | "1") ?? "all"
            )
            setPage(1)
          }}
          className="w-full overflow-x-auto pb-1 lg:w-auto lg:pb-0"
        >
          <TabsList className="inline-flex h-auto w-max flex-nowrap gap-1 border border-[#194023]/10 bg-[#F3F7F2] p-1">
            <TabsTrigger value="all" className="px-3 py-1.5 text-xs">
              All ({summary?.totalReviews ?? 0})
            </TabsTrigger>
            {(["5", "4", "3", "2", "1"] as const).map((star) => (
              <TabsTrigger key={star} value={star} className="px-3 py-1.5 text-xs">
                {star}★ ({summary?.breakdown[Number(star) as 1 | 2 | 3 | 4 | 5] ?? 0})
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#3A3229]/50" />
            <Input
              type="search"
              value={searchText}
              onChange={(e) => {
                setSearchText(e.target.value)
                setPage(1)
              }}
              placeholder="Search customer, product, text..."
              className="bg-[#F3F7F2] pl-9"
            />
          </div>

          <Select
            value={sort}
            onValueChange={(value) => {
              setSort((value as AdminReviewSort) ?? "newest")
              setPage(1)
            }}
          >
            <SelectTrigger className="w-full bg-[#F3F7F2] text-xs font-semibold text-[#163B22] sm:w-52">
              <SelectValue>
                {SORT_OPTIONS.find((opt) => opt.value === sort)?.label ??
                  "Newest First"}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {SORT_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Reviews Table */}
      <Card className="overflow-hidden border-[#276132]/15 bg-white shadow-sm">
        <CardContent className="p-0">
          {isError ? (
            <div role="alert" className="py-12 text-center">
              <h2 className="font-heading text-xl font-semibold text-[#163B22]">
                Could not load reviews
              </h2>
              <Button
                type="button"
                onClick={() => void refetch()}
                className="mt-4 rounded-full bg-[#D9A404] font-semibold text-[#163B22] hover:bg-[#276132] hover:text-white"
              >
                Try again
              </Button>
            </div>
          ) : (
            <div
              className={`transition-opacity ${
                isPlaceholderData ? "opacity-60" : ""
              }`}
            >
              <Table>
                <TableHeader className="bg-[#F3F7F2]">
                  <TableRow>
                    <TableHead className="font-semibold text-[#163B22]">
                      Product
                    </TableHead>
                    <TableHead className="font-semibold text-[#163B22]">
                      Customer
                    </TableHead>
                    <TableHead className="font-semibold text-[#163B22]">
                      Rating
                    </TableHead>
                    <TableHead className="font-semibold text-[#163B22]">
                      Review Comment
                    </TableHead>
                    <TableHead className="font-semibold text-[#163B22]">
                      Date
                    </TableHead>
                    <TableHead className="text-right font-semibold text-[#163B22]">
                      Actions
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isPending && (
                    <TableRowsSkeleton rows={5} columns={6} hasMedia />
                  )}

                  {!isPending && reviews.length === 0 && (
                    <TableRow>
                      <TableCell
                        colSpan={6}
                        className="py-12 text-center text-sm text-[#3A3229]/60"
                      >
                        No customer reviews match your filters yet.
                      </TableCell>
                    </TableRow>
                  )}

                  {!isPending &&
                    reviews.map((review) => (
                      <TableRow key={review.id} className="align-top">
                        <TableCell>
                          {review.product ? (
                            <div className="flex items-center gap-2.5">
                              {review.product.image && (
                                <img
                                  src={review.product.image}
                                  alt={review.product.name}
                                  className="h-10 w-10 shrink-0 rounded border border-[#276132]/15 object-cover"
                                />
                              )}
                              <div className="min-w-0">
                                <Link
                                  to={`/products/${review.product.slug}`}
                                  className="line-clamp-1 font-semibold text-[#163B22] hover:underline"
                                >
                                  {review.product.name}
                                </Link>
                                <p className="text-xs text-[#3A3229]/60">
                                  {review.product.unit}
                                </p>
                              </div>
                            </div>
                          ) : (
                            <span className="text-xs text-[#3A3229]/55">
                              Product removed
                            </span>
                          )}
                        </TableCell>

                        <TableCell>
                          <div className="flex items-center gap-2.5">
                            <Avatar className="h-8 w-8 shrink-0">
                              <AvatarImage
                                src={review.user.avatarUrl}
                                alt={review.user.fullName}
                              />
                              <AvatarFallback className="bg-[#EAF7DD] text-xs font-bold text-[#163B22]">
                                {review.user.fullName.charAt(0).toUpperCase()}
                              </AvatarFallback>
                            </Avatar>
                            <div className="min-w-0">
                              <p className="truncate text-sm font-medium text-[#163B22]">
                                {review.user.fullName}
                              </p>
                              <div className="flex items-center gap-1 text-[11px] text-[#276132]">
                                <ShieldCheck className="h-3 w-3 shrink-0" />
                                <span>Verified Buyer</span>
                              </div>
                            </div>
                          </div>
                        </TableCell>

                        <TableCell>
                          <Badge
                            variant="outline"
                            className={`gap-1 font-mono text-xs font-bold ${RATING_BADGE_CLASS(review.rating)}`}
                          >
                            {review.rating}.0
                            <Star className="h-3 w-3 fill-current" />
                          </Badge>
                        </TableCell>

                        <TableCell className="max-w-md">
                          <p className="whitespace-pre-line text-sm leading-relaxed text-[#3A3229]">
                            {review.comment}
                          </p>
                        </TableCell>

                        <TableCell className="whitespace-nowrap text-xs text-[#3A3229]/70">
                          {formatDateTime(review.createdAt)}
                        </TableCell>

                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            {review.product && (
                              <Button
                                render={<Link to={`/products/${review.product.slug}`} />}
                                size="icon-sm"
                                variant="outline"
                                aria-label={`View ${review.product.name}`}
                                className="border-[#276132]/25 text-[#163B22] hover:bg-[#EAF7DD]"
                              >
                                <ExternalLink className="h-3.5 w-3.5" />
                              </Button>
                            )}
                            <Button
                              type="button"
                              size="icon-sm"
                              variant="outline"
                              aria-label="Delete review"
                              onClick={() => setReviewToDelete(review)}
                              className="border-[#C1440E]/30 text-[#C1440E] hover:bg-[#C1440E]/10"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <PaginationNav
        page={page}
        pages={data?.pages ?? 0}
        onPageChange={setPage}
        label="Reviews pages"
      />

      {/* Delete Review Confirmation */}
      <AlertDialog
        open={Boolean(reviewToDelete)}
        onOpenChange={(open) => {
          if (!open) setReviewToDelete(null)
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this review?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently remove{" "}
              <span className="font-semibold text-[#163B22]">
                {reviewToDelete?.user.fullName}
              </span>
              &apos;s {reviewToDelete?.rating}-star review from the product page
              and recalculate the product&apos;s average rating.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={deleteMutation.isPending}
              className="bg-[#C1440E] text-white hover:bg-[#a53311]"
            >
              {deleteMutation.isPending ? "Deleting..." : "Delete Review"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
