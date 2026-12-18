import api from "@/lib/api"

import type {
  ApiBrandRef,
  ApiCategoryRef,
  ApiProduct,
  ApiSubcategoryRef,
  ProductListParams,
  ProductListResponse,
  ProductResponse,
} from "./product.types"

export type ActiveOffer = {
  _id: string
  Title: string
  Title_gu?: string | null
  Description: string
  Description_gu?: string | null
  discountPercentage: number
  startDate: string
  endDate: string
  Product_id: {
    _id: string
    Name: string
    Name_gu?: string | null
    Slug: string
    Price: number
    Images: { url: string; public_id: string }[]
    Unit: string
    Unit_gu?: string | null
    Stock: number
  } | null
}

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

export const getPublicCategories = async (
  signal?: AbortSignal
): Promise<ApiCategoryRef[]> => {
  const response = await api.get<{ success: boolean; data: ApiCategoryRef[] }>(
    "/categories",
    { signal }
  )

  return response.data.data
}

export const getPublicSubcategories = async (
  category?: string,
  signal?: AbortSignal
): Promise<ApiSubcategoryRef[]> => {
  const response = await api.get<{
    success: boolean
    data: ApiSubcategoryRef[]
  }>("/subcategories", {
    params: category ? { category } : undefined,
    signal,
  })

  return response.data.data
}

export const getPublicBrands = async (
  signal?: AbortSignal
): Promise<ApiBrandRef[]> => {
  const response = await api.get<{ success: boolean; data: ApiBrandRef[] }>(
    "/products/brands",
    { signal }
  )

  return response.data.data
}

export const getActiveOffers = async (
  signal?: AbortSignal
): Promise<ActiveOffer[]> => {
  const response = await api.get<{ success: boolean; data: ActiveOffer[] }>(
    "/offers",
    { signal }
  )

  return response.data.data
}
