import axios from "axios"

import api from "@/lib/api"

import type {
  ApiProduct,
  ProductListParams,
  ProductListResponse,
  ProductResponse,
} from "./product.types"

export const getProducts = async (
  params: ProductListParams = {},
  signal?: AbortSignal
): Promise<ProductListResponse> => {
  const response = await api.get<ProductListResponse>("/products", {
    params,
    signal,
  })

  return response.data
}

// `idOrSlug` can be the product id or its slug.
export const getProduct = async (
  idOrSlug: string,
  signal?: AbortSignal
): Promise<ApiProduct> => {
  const response = await api.get<ProductResponse>(
    `/products/${encodeURIComponent(idOrSlug)}`,
    { signal }
  )

  return response.data.data
}

export const isNotFoundError = (error: unknown): boolean =>
  axios.isAxiosError(error) && error.response?.status === 404