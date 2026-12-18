import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import { productKeys } from "@/features/products/use-products"

import {
  deleteProductReview,
  getProductReviews,
  getReviewEligibility,
  submitProductReview,
} from "./review.api"

export const reviewKeys = {
  all: ["reviews"] as const,
  byProduct: (productId: string) =>
    [...reviewKeys.all, "product", productId] as const,
  eligibility: (productId: string) =>
    [...reviewKeys.all, "eligibility", productId] as const,
}

export function useProductReviews(productId: string | undefined) {
  return useQuery({
    queryKey: reviewKeys.byProduct(productId ?? ""),
    queryFn: ({ signal }) => getProductReviews(productId as string, signal),
    enabled: Boolean(productId),
    staleTime: 60_000,
  })
}

export function useReviewEligibility(
  productId: string | undefined,
  enabled: boolean
) {
  return useQuery({
    queryKey: reviewKeys.eligibility(productId ?? ""),
    queryFn: ({ signal }) => getReviewEligibility(productId as string, signal),
    enabled: Boolean(productId) && enabled,
    retry: false,
  })
}

export function useSubmitReview(productId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: { rating: number; comment: string }) =>
      submitProductReview(productId, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: reviewKeys.byProduct(productId),
      })
      void queryClient.invalidateQueries({
        queryKey: reviewKeys.eligibility(productId),
      })
      void queryClient.invalidateQueries({ queryKey: productKeys.all })
    },
  })
}

export function useDeleteReview(productId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (reviewId: string) => deleteProductReview(reviewId),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: reviewKeys.byProduct(productId),
      })
      void queryClient.invalidateQueries({
        queryKey: reviewKeys.eligibility(productId),
      })
      void queryClient.invalidateQueries({ queryKey: productKeys.all })
    },
  })
}
