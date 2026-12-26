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

import AdminPageHeader from "@/components/admin/admin-page-header"
import StatCard from "@/components/admin/stat-card"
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
import StarIcon from "@/components/ui/star-icon"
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
import { useAppLanguage } from "@/i18n"
import { getErrorMessage } from "@/lib/errors"
import { formatDateTime } from "@/lib/format"

const PAGE_SIZE = 15

const RATING_BADGE_CLASS = (rating: number) => {
  if (rating >= 4) return "bg-[#EAF7DD] text-[#163B22] border-[#276132]/25"
  if (rating === 3) return "bg-[#FAF3E4] text-[#8A6A00] border-[#D9A404]/35"
  return "bg-[#C1440E]/10 text-[#C1440E] border-[#C1440E]/25"
}

export default function AdminReviews() {
  const { isGu, t, localizeText, localizeUnit } = useAppLanguage()
  const [ratingFilter, setRatingFilter] = useState<"all" | "5" | "4" | "3" | "2" | "1">("all")
  const [sort, setSort] = useState<AdminReviewSort>("newest")
  const [searchText, setSearchText] = useState("")
  const [page, setPage] = useState(1)
  const [reviewToDelete, setReviewToDelete] = useState<AdminReview | null>(null)

  const sortOptions: { value: AdminReviewSort; label: string }[] = [
    { value: "newest", label: t("admin.reviews.sortNewest") },
    { value: "oldest", label: t("admin.reviews.sortOldest") },
    { value: "rating_desc", label: t("admin.reviews.sortHigh") },
    { value: "rating_asc", label: t("admin.reviews.sortLow") },
  ]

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
        toast.success(isGu ? "રિવ્યુ કાઢી નાખ્યો" : "Review deleted")
        setReviewToDelete(null)
      },
      onError: (err) => {
        toast.error(
          getErrorMessage(
            err,
            isGu ? "રિવ્યુ કાઢી શકાયો નહીં." : "Could not delete review."
          )
        )
      },
    })
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <AdminPageHeader
        icon={StarIcon}
        title={t("admin.reviews.title")}
        subtitle={t("admin.reviews.subtitle")}
      />

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label={t("admin.reviews.totalReviews")}
          value={summary?.totalReviews ?? 0}
          hint={isGu ? "બધા વેરિફાઇડ ગ્રાહક રિવ્યુ" : "All verified buyer reviews"}
          accent="green"
          icon={<MessageSquareHeart className="h-5 w-5" />}
        />

        <StatCard
          label={t("admin.reviews.avgRating")}
          value={`${(summary?.averageRating ?? 0).toFixed(1)} / 5`}
          hint={isGu ? "એકંદર સ્ટોર રેટિંગ" : "Overall store rating"}
          accent="gold"
          icon={<Star className="h-5 w-5 fill-[#D9A404] text-[#D9A404]" />}
        />

        <StatCard
          label={t("admin.reviews.positiveReviews")}
          value={summary?.positiveCount ?? 0}
          hint={
            summary?.totalReviews
              ? `${Math.round(((summary.positiveCount ?? 0) / summary.totalReviews) * 100)}% ${isGu ? "સકારાત્મક (4–5★)" : "positive (4–5★)"}`
              : "4★ & 5★"
          }
          accent="emerald"
          icon={<ThumbsUp className="h-5 w-5" />}
        />

        <StatCard
          label={t("admin.reviews.lowRatings")}
          value={summary?.lowRatingCount ?? 0}
          hint={
            summary?.totalReviews
              ? `${Math.round(((summary.lowRatingCount ?? 0) / summary.totalReviews) * 100)}% ${isGu ? "નીચા રેટિંગ (1–2★)" : "low ratings (1–2★)"}`
              : "1★ & 2★"
          }
          accent="red"
          icon={<AlertTriangle className="h-5 w-5" />}
        />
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
              {t("common.all")} ({summary?.totalReviews ?? 0})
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
              placeholder={t("admin.reviews.searchPlaceholder")}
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
                {sortOptions.find((opt) => opt.value === sort)?.label ??
                  t("admin.reviews.sortNewest")}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {sortOptions.map((option) => (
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
                {isGu
                  ? "રિવ્યુ લોડ થઈ શક્યા નથી"
                  : "Could not load reviews"}
              </h2>
              <Button
                type="button"
                onClick={() => void refetch()}
                className="mt-4 rounded-full bg-[#D9A404] font-semibold text-[#163B22] hover:bg-[#276132] hover:text-white"
              >
                {isGu ? "ફરી પ્રયાસ કરો" : "Try again"}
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
                      {t("admin.products.productCol")}
                    </TableHead>
                    <TableHead className="font-semibold text-[#163B22]">
                      {t("admin.orders.customerCol")}
                    </TableHead>
                    <TableHead className="font-semibold text-[#163B22]">
                      {isGu ? "રેટિંગ" : "Rating"}
                    </TableHead>
                    <TableHead className="font-semibold text-[#163B22]">
                      {isGu ? "ગ્રાહકની ટિપ્પણી" : "Review Comment"}
                    </TableHead>
                    <TableHead className="font-semibold text-[#163B22]">
                      {t("admin.orders.dateCol")}
                    </TableHead>
                    <TableHead className="text-right font-semibold text-[#163B22]">
                      {t("admin.orders.actionsCol")}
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
                        {isGu
                          ? "તમારા ફિલ્ટર મુજબ હજી કોઈ રિવ્યુ મળ્યો નથી."
                          : "No customer reviews match your filters yet."}
                      </TableCell>
                    </TableRow>
                  )}

                  {!isPending &&
                    reviews.map((review) => {
                      const prodDisplay = review.product
                        ? localizeText(review.product.name)
                        : ""
                      const unitDisplay = review.product
                        ? localizeUnit(review.product.unit)
                        : ""
                      return (
                        <TableRow key={review.id} className="align-top">
                          <TableCell>
                            {review.product ? (
                              <div className="flex items-center gap-2.5">
                                {review.product.image && (
                                  <img
                                    src={review.product.image}
                                    alt={prodDisplay}
                                    className="h-10 w-10 shrink-0 rounded border border-[#276132]/15 object-cover"
                                  />
                                )}
                                <div className="min-w-0">
                                  <Link
                                    to={`/products/${review.product.slug}`}
                                    className="line-clamp-1 font-semibold text-[#163B22] hover:underline"
                                  >
                                    {prodDisplay}
                                  </Link>
                                  <p className="text-xs text-[#3A3229]/60">
                                    {unitDisplay}
                                  </p>
                                </div>
                              </div>
                            ) : (
                              <span className="text-xs text-[#3A3229]/55">
                                {isGu ? "પ્રોડક્ટ દૂર થયું" : "Product removed"}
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
                                  <span>
                                    {isGu ? "ચકાસાયેલ ખરીદનાર" : "Verified Buyer"}
                                  </span>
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
                                  render={
                                    <Link to={`/products/${review.product.slug}`} />
                                  }
                                  size="icon-sm"
                                  variant="outline"
                                  aria-label={
                                    isGu
                                      ? `${prodDisplay} જુઓ`
                                      : `View ${prodDisplay}`
                                  }
                                  className="border-[#276132]/25 text-[#163B22] hover:bg-[#EAF7DD]"
                                >
                                  <ExternalLink className="h-3.5 w-3.5" />
                                </Button>
                              )}
                              <Button
                                type="button"
                                size="icon-sm"
                                variant="outline"
                                aria-label={t("admin.reviews.deleteReview")}
                                onClick={() => setReviewToDelete(review)}
                                className="border-[#C1440E]/30 text-[#C1440E] hover:bg-[#C1440E]/10"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      )
                    })}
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
        label={isGu ? "રિવ્યુના પાના" : "Reviews pages"}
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
            <AlertDialogTitle>
              {isGu ? "આ રિવ્યુ કાઢી નાખવો છે?" : "Delete this review?"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {isGu ? (
                <>
                  આનાથી{" "}
                  <span className="font-semibold text-[#163B22]">
                    {reviewToDelete?.user.fullName}
                  </span>
                  નો {reviewToDelete?.rating}-સ્ટાર રિવ્યુ પ્રોડક્ટ પેજ પરથી
                  કાયમ માટે દૂર થશે અને સરેરાશ રેટિંગ ફરી ગણાશે.
                </>
              ) : (
                <>
                  This will permanently remove{" "}
                  <span className="font-semibold text-[#163B22]">
                    {reviewToDelete?.user.fullName}
                  </span>
                  &apos;s {reviewToDelete?.rating}-star review from the product
                  page and recalculate the product&apos;s average rating.
                </>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("common.cancel")}</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={deleteMutation.isPending}
              className="bg-[#C1440E] text-white hover:bg-[#a53311]"
            >
              {deleteMutation.isPending
                ? t("common.deleting")
                : t("admin.reviews.deleteReview")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
