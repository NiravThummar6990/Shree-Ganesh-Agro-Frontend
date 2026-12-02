import { keepPreviousData, useQuery } from "@tanstack/react-query"

import { isNotFoundError } from "@/lib/errors"

import { getProduct, getProducts } from "./product.api"
import { toProduct, toProductList } from "./product.mapper"
import type { ProductListParams } from "./product.types"
import { useDebouncedValue } from "@/hook/use-debounced-value"

export const productKeys = {
  all: ["products"] as const,
  list: (params: ProductListParams) =>
    [...productKeys.all, "list", params] as const,
  detail: (idOrSlug: string) =>
    [...productKeys.all, "detail", idOrSlug] as const,
}

const SEARCH_MIN_LENGTH = 2
const SEARCH_DELAY_MS = 300
const SEARCH_RESULT_LIMIT = 6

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
    // A missing product will not appear on retry.
    retry: (failureCount, error) => !isNotFoundError(error) && failureCount < 1,
  })
}

// Live search for the navigation bar (debounced, needs 2+ characters).
export function useProductSearch(term: string) {
  const debouncedTerm = useDebouncedValue(term.trim(), SEARCH_DELAY_MS)
  const enabled = debouncedTerm.length >= SEARCH_MIN_LENGTH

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
    isSearching: enabled && query.isFetching,
  }
}