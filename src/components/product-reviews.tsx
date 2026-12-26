import { useState, type FormEvent } from "react"
import { useQuery } from "@tanstack/react-query"
import { CheckCircle2, Loader2, Star, Trash2 } from "lucide-react"
import { toast } from "sonner"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import { getCurrentUser } from "@/features/auth/auth.api"
import {
  useDeleteReview,
  useProductReviews,
  useReviewEligibility,
  useSubmitReview,
} from "@/features/reviews/use-reviews"
import { useAppLanguage } from "@/i18n"
import { getErrorMessage } from "@/lib/errors"
import { formatDate } from "@/lib/format"

const RATING_LABELS_EN: Record<number, string> = {
  1: "Poor",
  2: "Fair",
  3: "Good",
  4: "Very Good",
  5: "Excellent",
}

const RATING_LABELS_GU: Record<number, string> = {
  1: "નબળું",
  2: "સાધારણ",
  3: "સારું",
  4: "ખૂબ સારું",
  5: "ઉત્તમ",
}

type StarRatingInputProps = {
  value: number
  onChange: (rating: number) => void
}

export function StarRatingInput({ value, onChange }: StarRatingInputProps) {
  const { isGu, t } = useAppLanguage()
  const labels = isGu ? RATING_LABELS_GU : RATING_LABELS_EN

  return (
    <div
      className="flex items-center gap-1.5"
      role="radiogroup"
      aria-label={t("common.rating")}
    >
      {[1, 2, 3, 4, 5].map((star) => {
        const active = star <= value
        return (
          <button
            key={star}
            type="button"
            onClick={() => onChange(star)}
            aria-label={`${star} star`}
            aria-checked={value === star}
            role="radio"
            className="rounded-md p-1 transition hover:scale-110 focus-visible:ring-2 focus-visible:ring-[#D9A404] focus-visible:outline-none"
          >
            <Star
              className={`h-7 w-7 transition-colors ${
                active
                  ? "fill-[#D9A404] text-[#D9A404]"
                  : "text-[#194023]/20 hover:text-[#D9A404]/70"
              }`}
            />
          </button>
        )
      })}
      {value > 0 && (
        <span className="ml-2 text-xs font-semibold text-[#163B22]">
          {labels[value]}
        </span>
      )}
    </div>
  )
}

type ReviewDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  productId: string
  productName: string
}

export function ReviewDialog({
  open,
  onOpenChange,
  productId,
  productName,
}: ReviewDialogProps) {
  const { t, isGu } = useAppLanguage()
  const eligibility = useReviewEligibility(productId, open)
  const submitReview = useSubmitReview(productId)

  const existing = eligibility.data?.existingReview
  const [ratingDraft, setRatingDraft] = useState<number | null>(null)
  const [commentDraft, setCommentDraft] = useState<string | null>(null)

  const rating = ratingDraft ?? existing?.rating ?? 5
  const comment = commentDraft ?? existing?.comment ?? ""

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      setRatingDraft(null)
      setCommentDraft(null)
    }
    onOpenChange(nextOpen)
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const trimmed = comment.trim()
    if (trimmed.length < 3) {
      toast.error(
        isGu
          ? "કૃપા કરીને ઓછામાં ઓછા 3 અક્ષરનો રિવ્યુ લખો."
          : "Please write a short review (at least 3 characters)."
      )
      return
    }

    submitReview.mutate(
      { rating, comment: trimmed },
      {
        onSuccess: () => {
          toast.success(t("reviews.reviewSaved"))
          handleOpenChange(false)
        },
        onError: (err) => {
          toast.error(getErrorMessage(err, t("common.somethingWrong")))
        },
      }
    )
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-heading text-[#163B22]">
            {existing ? t("reviews.editYourReview") : t("reviews.writeReview")}
          </DialogTitle>
          <DialogDescription>{productName}</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label className="text-sm font-semibold text-[#163B22]">
              {t("reviews.selectRating")} *
            </Label>
            <StarRatingInput value={rating} onChange={setRatingDraft} />
          </div>

          <div className="space-y-1.5">
            <Label
              htmlFor="dialog-review-comment"
              className="text-sm font-semibold text-[#163B22]"
            >
              {t("reviews.commentLabel")} *
            </Label>
            <Textarea
              id="dialog-review-comment"
              rows={4}
              value={comment}
              onChange={(e) => setCommentDraft(e.target.value)}
              maxLength={1000}
              placeholder={t("reviews.commentPlaceholder")}
              required
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => handleOpenChange(false)}
            >
              {t("common.cancel")}
            </Button>
            <Button
              type="submit"
              disabled={submitReview.isPending}
              className="bg-[#163B22] font-semibold text-white hover:bg-[#276132]"
            >
              {submitReview.isPending ? (
                <>
                  <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
                  {t("reviews.submitting")}
                </>
              ) : existing ? (
                t("reviews.updateReview")
              ) : (
                t("reviews.submitReview")
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

type ProductReviewsSectionProps = {
  productId: string
  productName: string
}

export default function ProductReviewsSection({
  productId,
  productName,
}: ProductReviewsSectionProps) {
  const { t, isGu } = useAppLanguage()
  const userQuery = useQuery({
    queryKey: ["currentUser"],
    queryFn: getCurrentUser,
    retry: false,
  })
  const currentUser = userQuery.data?.user
  const isAdmin = currentUser?.Role === "Admin"

  const reviewsQuery = useProductReviews(productId)
  const eligibilityQuery = useReviewEligibility(
    productId,
    Boolean(currentUser) && !isAdmin
  )
  const submitReview = useSubmitReview(productId)
  const deleteReview = useDeleteReview(productId)

  const existingReview = eligibilityQuery.data?.existingReview
  const canReview = eligibilityQuery.data?.canReview ?? false

  const [ratingDraft, setRatingDraft] = useState<number | null>(null)
  const [commentDraft, setCommentDraft] = useState<string | null>(null)

  const rating = ratingDraft ?? existingReview?.rating ?? 5
  const comment = commentDraft ?? existingReview?.comment ?? ""

  const summary = reviewsQuery.data?.summary ?? {
    averageRating: 0,
    totalReviews: 0,
    breakdown: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 },
  }
  const reviews = reviewsQuery.data?.data ?? []

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const trimmed = comment.trim()
    if (trimmed.length < 3) {
      toast.error(
        isGu
          ? "કૃપા કરીને ઓછામાં ઓછા 3 અક્ષરનો રિવ્યુ લખો."
          : "Please write at least 3 characters in your review."
      )
      return
    }

    submitReview.mutate(
      { rating, comment: trimmed },
      {
        onSuccess: () => {
          toast.success(t("reviews.reviewSaved"))
          setRatingDraft(null)
          setCommentDraft(null)
        },
        onError: (err) => {
          toast.error(getErrorMessage(err, t("common.somethingWrong")))
        },
      }
    )
  }

  return (
    <section
      id="reviews"
      className="mt-8 rounded-2xl border border-[#276132]/15 bg-white p-5 shadow-sm sm:p-8"
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-dashed border-[#276132]/15 pb-4">
        <div>
          <h2 className="font-heading text-xl font-bold text-[#163B22] sm:text-2xl">
            {t("reviews.title")}
          </h2>
          <p className="mt-0.5 text-xs text-[#3A3229]/70 sm:text-sm">
            {productName}
          </p>
        </div>
      </div>

      {reviewsQuery.isPending ? (
        <div className="grid gap-6 md:grid-cols-[260px_1fr]" aria-busy="true">
          <Skeleton className="h-44 rounded-xl bg-[#F3F7F2]" />
          <div className="space-y-3">
            <Skeleton className="h-24 rounded-xl bg-[#F3F7F2]" />
            <Skeleton className="h-24 rounded-xl bg-[#F3F7F2]" />
          </div>
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-[290px_1fr]">
          {/* Rating Summary Card */}
          <div className="space-y-5">
            <div className="rounded-xl border border-[#276132]/15 bg-[#F3F7F2]/70 p-5">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1 rounded-lg bg-[#163B22] px-3 py-1.5 font-mono text-2xl font-bold text-white">
                  {summary.totalReviews > 0
                    ? summary.averageRating.toFixed(1)
                    : isGu
                      ? "નવું"
                      : "New"}
                  <Star className="h-5 w-5 fill-[#D9A404] text-[#D9A404]" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#163B22]">
                    {summary.totalReviews > 0
                      ? t("reviews.basedOn", { count: summary.totalReviews })
                      : t("common.noData")}
                  </p>
                  <p className="text-xs text-[#3A3229]/65">
                    {t("reviews.verifiedBadge")}
                  </p>
                </div>
              </div>

              <div className="mt-5 space-y-2">
                {([5, 4, 3, 2, 1] as const).map((star) => {
                  const count = summary.breakdown[star] ?? 0
                  const pct =
                    summary.totalReviews > 0
                      ? Math.round((count / summary.totalReviews) * 100)
                      : 0
                  return (
                    <div
                      key={star}
                      className="flex items-center gap-2 text-xs text-[#3A3229]/80"
                    >
                      <span className="flex w-7 items-center gap-0.5 font-mono font-semibold text-[#163B22]">
                        {star}
                        <Star className="h-3 w-3 fill-[#D9A404] text-[#D9A404]" />
                      </span>
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-white">
                        <div
                          className="h-full rounded-full bg-[#276132] transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="w-7 text-right font-mono text-[11px]">
                        {count}
                      </span>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Write a Review Card (or Admin Moderation Notice) */}
            <Card className="border-[#276132]/15 bg-[#FAF3E4]/45 shadow-none">
              <CardHeader className="pb-2">
                <CardTitle className="font-heading text-base text-[#163B22]">
                  {isAdmin
                    ? t("admin.reviews.title")
                    : existingReview
                      ? t("reviews.editYourReview")
                      : t("reviews.writeReview")}
                </CardTitle>
                <CardDescription className="text-xs">
                  {isAdmin
                    ? t("admin.reviews.subtitle")
                    : !currentUser
                      ? t("reviews.loginPrompt")
                      : canReview
                        ? t("reviews.commentPlaceholder")
                        : isGu
                          ? "જે ગ્રાહકોનો ઓર્ડર ડિલિવર થઈ ગયો હોય તેઓ જ રિવ્યુ આપી શકે છે."
                          : "Only customers whose order is Delivered can submit a review."}
                </CardDescription>
              </CardHeader>

              {currentUser && !isAdmin && canReview && (
                <CardContent>
                  <form onSubmit={handleSubmit} className="space-y-3">
                    <StarRatingInput value={rating} onChange={setRatingDraft} />
                    <Textarea
                      rows={3}
                      value={comment}
                      onChange={(e) => setCommentDraft(e.target.value)}
                      maxLength={1000}
                      placeholder={t("reviews.commentPlaceholder")}
                      className="bg-white text-sm"
                      required
                    />
                    <Button
                      type="submit"
                      disabled={submitReview.isPending}
                      className="w-full bg-[#163B22] font-semibold text-white hover:bg-[#276132]"
                    >
                      {submitReview.isPending
                        ? t("reviews.submitting")
                        : existingReview
                          ? t("reviews.updateReview")
                          : t("reviews.submitReview")}
                    </Button>
                  </form>
                </CardContent>
              )}
            </Card>
          </div>

          {/* Review List */}
          <div className="space-y-3">
            {reviews.length === 0 ? (
              <div className="flex min-h-[180px] flex-col items-center justify-center rounded-xl border border-dashed border-[#276132]/20 bg-[#F3F7F2]/40 p-6 text-center">
                <Star className="mb-2 h-8 w-8 text-[#D9A404]" />
                <p className="font-heading text-base font-semibold text-[#163B22]">
                  {t("reviews.noReviewsYet")}
                </p>
              </div>
            ) : (
              reviews.map((rev) => {
                const canDelete =
                  Boolean(currentUser) &&
                  (currentUser?._id === rev.user.id ||
                    currentUser?.Role === "Admin")
                const initials =
                  rev.user.fullName.trim().slice(0, 2).toUpperCase() || "VB"

                return (
                  <article
                    key={rev.id}
                    className="rounded-xl border border-[#276132]/12 bg-white p-4 shadow-2xs"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <Avatar className="h-9 w-9 border border-[#276132]/15">
                          <AvatarImage
                            src={rev.user.avatarUrl || undefined}
                            alt={rev.user.fullName}
                          />
                          <AvatarFallback className="bg-[#EAF7DD] text-xs font-bold text-[#163B22]">
                            {initials}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-semibold text-[#163B22]">
                              {rev.user.fullName}
                            </span>
                            {rev.verifiedBuyer && (
                              <Badge className="gap-1 bg-[#EAF7DD] px-2 py-0 text-[10px] font-medium text-[#276132]">
                                <CheckCircle2 className="h-3 w-3" />
                                {t("reviews.verifiedBadge")}
                              </Badge>
                            )}
                          </div>
                          <p className="text-[11px] text-[#3A3229]/55">
                            {formatDate(rev.createdAt)}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="inline-flex items-center gap-1 rounded-md bg-[#163B22] px-2 py-0.5 font-mono text-xs font-bold text-white">
                          {rev.rating}
                          <Star className="h-3 w-3 fill-[#D9A404] text-[#D9A404]" />
                        </span>
                        {canDelete && (
                          <button
                            type="button"
                            aria-label={t("reviews.deleteReview")}
                            disabled={deleteReview.isPending}
                            onClick={() =>
                              deleteReview.mutate(rev.id, {
                                onSuccess: () =>
                                  toast.success(t("reviews.reviewDeleted")),
                                onError: (err) =>
                                  toast.error(
                                    getErrorMessage(err, t("common.somethingWrong"))
                                  ),
                              })
                            }
                            className="rounded p-1 text-[#3A3229]/45 transition hover:bg-[#C1440E]/10 hover:text-[#C1440E]"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </div>

                    <p className="mt-3 text-sm leading-relaxed text-[#3A3229]/85">
                      {rev.comment}
                    </p>
                  </article>
                )
              })
            )}
          </div>
        </div>
      )}
    </section>
  )
}
