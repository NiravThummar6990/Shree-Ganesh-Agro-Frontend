import { keepPreviousData, useQuery } from "@tanstack/react-query"

import { isNotFoundError } from "@/lib/errors"
import { useDebouncedValue } from "@/hooks/use-debounced-value"

import {
  getActiveOffers,
  getProduct,
  getProducts,
  getPublicBrands,
  getPublicCategories,
  getPublicSubcategories,
} from "./product.api"
import { toProduct, toProductList } from "./product.mapper"
import type { ProductListParams } from "./product.types"

export const productKeys = {
  all: ["products"] as const,
  list: (params: ProductListParams) =>
    [...productKeys.all, "list", params] as const,
  detail: (idOrSlug: string) =>
    [...productKeys.all, "detail", idOrSlug] as const,
  categories: () => [...productKeys.all, "categories"] as const,
  subcategories: (category?: string) =>
    [...productKeys.all, "subcategories", category ?? "all"] as const,
  brands: () => [...productKeys.all, "brands"] as const,
  offers: () => [...productKeys.all, "offers"] as const,
}

const SEARCH_MIN_LENGTH = 1
const SEARCH_DELAY_MS = 250
const SEARCH_RESULT_LIMIT = 8

export function useProducts(params: ProductListParams = {}) {
  return useQuery({
    queryKey: productKeys.list(params),
    queryFn: ({ signal }) => getProducts(params, signal),
    select: toProductList,
    placeholderData: keepPreviousData,
  })
}

export function useProduct(idOrSlug: string | undefined) {
  return useQuery({
    queryKey: productKeys.detail(idOrSlug ?? ""),
    queryFn: ({ signal }) => getProduct(idOrSlug as string, signal),
    select: toProduct,
    enabled: Boolean(idOrSlug),
    retry: (failureCount, error) => !isNotFoundError(error) && failureCount < 1,
  })
}

export function useCategories() {
  return useQuery({
    queryKey: productKeys.categories(),
    queryFn: ({ signal }) => getPublicCategories(signal),
    staleTime: 5 * 60_000,
  })
}

export function usePublicSubcategories(category?: string) {
  return useQuery({
    queryKey: productKeys.subcategories(category),
    queryFn: ({ signal }) => getPublicSubcategories(category, signal),
    staleTime: 5 * 60_000,
  })
}

export function useBrands() {
  return useQuery({
    queryKey: productKeys.brands(),
    queryFn: ({ signal }) => getPublicBrands(signal),
    staleTime: 5 * 60_000,
  })
}

export function useActiveOffers() {
  return useQuery({
    queryKey: productKeys.offers(),
    queryFn: ({ signal }) => getActiveOffers(signal),
    staleTime: 60_000,
  })
}

// Live search for the navigation bar (debounced, works from 1+ character).
export function useProductSearch(term: string) {
  const trimmed = term.trim()
  const debouncedTerm = useDebouncedValue(trimmed, SEARCH_DELAY_MS)
  const enabled = debouncedTerm.length >= SEARCH_MIN_LENGTH
  const isDebouncing = trimmed.length >= SEARCH_MIN_LENGTH && trimmed !== debouncedTerm

  const params: ProductListParams = {
    search: debouncedTerm,
    limit: SEARCH_RESULT_LIMIT,
  }

  const query = useQuery({
    queryKey: productKeys.list(params),
    queryFn: ({ signal }) => getProducts(params, signal),
    select: toProductList,
    placeholderData: keepPreviousData,
    enabled,
  })

  return {
    products: enabled ? (query.data?.products ?? []) : [],
    isSearching: isDebouncing || (enabled && query.isFetching),
  }
}
