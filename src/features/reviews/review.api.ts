import api from "@/lib/api"

export type ProductReview = {
  id: string
  productId: string
  rating: number
  comment: string
  verifiedBuyer: boolean
  createdAt: string
  updatedAt: string
  user: {
    id: string
    fullName: string
    avatarUrl: string
  }
}

export type ReviewSummary = {
  averageRating: number
  totalReviews: number
  breakdown: Record<1 | 2 | 3 | 4 | 5, number>
}

export type ProductReviewsResponse = {
  success: boolean
  summary: ReviewSummary
  data: ProductReview[]
}

export type ReviewEligibilityResponse = {
  success: boolean
  canReview: boolean
  existingReview: ProductReview | null
}

export const getProductReviews = async (
  productId: string,
  signal?: AbortSignal
): Promise<ProductReviewsResponse> => {
  const response = await api.get<ProductReviewsResponse>(
    `/reviews/product/${encodeURIComponent(productId)}`,
    { signal }
  )
  return response.data
}

export const getReviewEligibility = async (
  productId: string,
  signal?: AbortSignal
): Promise<ReviewEligibilityResponse> => {
  const response = await api.get<ReviewEligibilityResponse>(
    `/reviews/product/${encodeURIComponent(productId)}/eligibility`,
    { signal }
  )
  return response.data
}

export const submitProductReview = async (
  productId: string,
  payload: { rating: number; comment: string }
): Promise<ProductReview> => {
  const response = await api.post<{ success: boolean; data: ProductReview }>(
    `/reviews/product/${encodeURIComponent(productId)}`,
    payload
  )
  return response.data.data
}

export const deleteProductReview = async (reviewId: string): Promise<void> => {
  await api.delete(`/reviews/${encodeURIComponent(reviewId)}`)
}
