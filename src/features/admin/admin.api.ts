import api from "@/lib/api"
import type { OrderStatus } from "@/features/orders/order.types"

import type {
  AdminOrder,
  AdminOrderListResponse,
  AdminOrderParams,
  AdminOrderResponse,
  AdminProduct,
  AdminProductListResponse,
  AdminProductParams,
  AdminProductResponse,
  AdminStats,
  AdminStatsResponse,
  ProductQuickUpdate,
  SubcategoryListResponse,
  SubcategoryOption,
} from "./admin.types"

// Saving a product can upload up to 5 photos, which is slower than the
// default 15 second limit allows on a weak connection.
const UPLOAD_TIMEOUT_MS = 60_000

export const getAdminStats = async (
  signal?: AbortSignal
): Promise<AdminStats> => {
  const response = await api.get<AdminStatsResponse>("/orders/admin/stats", {
    signal,
  })

  return response.data.data
}

export const getAdminOrders = async (
  params: AdminOrderParams = {},
  signal?: AbortSignal
): Promise<AdminOrderListResponse> => {
  const response = await api.get<AdminOrderListResponse>("/orders/admin/all", {
    params,
    signal,
  })

  return response.data
}

export const updateOrderStatus = async (
  orderId: string,
  status: OrderStatus
): Promise<AdminOrder> => {
  const response = await api.patch<AdminOrderResponse>(
    `/orders/${encodeURIComponent(orderId)}/status`,
    { status }
  )

  return response.data.data
}

// Active products that are out of stock or at/below their low stock limit
export const getLowStockProducts = async (
  limit = 5,
  signal?: AbortSignal
): Promise<AdminProductListResponse> => {
  const response = await api.get<AdminProductListResponse>(
    "/products/admin/all",
    { params: { lowStock: true, limit, sort: "name" }, signal }
  )

  return response.data
}

export const getAdminProducts = async (
  params: AdminProductParams = {},
  signal?: AbortSignal
): Promise<AdminProductListResponse> => {
  const response = await api.get<AdminProductListResponse>(
    "/products/admin/all",
    { params, signal }
  )

  return response.data
}

// Works for inactive products too (the public endpoint hides those)
export const getAdminProduct = async (
  id: string,
  signal?: AbortSignal
): Promise<AdminProduct> => {
  const response = await api.get<AdminProductResponse>(
    `/products/admin/${encodeURIComponent(id)}`,
    { signal }
  )

  return response.data.data
}

export const createProduct = async (
  formData: FormData
): Promise<AdminProduct> => {
  const response = await api.post<AdminProductResponse>("/products", formData, {
    // Lets the browser add the multipart boundary
    headers: { "Content-Type": undefined },
    timeout: UPLOAD_TIMEOUT_MS,
  })

  return response.data.data
}

// FormData (edit form, may carry photos) or a small JSON object (quick edits)
export const updateProduct = async (
  id: string,
  data: FormData | ProductQuickUpdate
): Promise<AdminProduct> => {
  const isForm = data instanceof FormData

  const response = await api.patch<AdminProductResponse>(
    `/products/${encodeURIComponent(id)}`,
    data,
    isForm
      ? { headers: { "Content-Type": undefined }, timeout: UPLOAD_TIMEOUT_MS }
      : undefined
  )

  return response.data.data
}

export const deleteProduct = async (id: string): Promise<void> => {
  await api.delete(`/products/${encodeURIComponent(id)}`)
}

export const getSubcategories = async (
  signal?: AbortSignal
): Promise<SubcategoryOption[]> => {
  const response = await api.get<SubcategoryListResponse>("/subcategories", {
    signal,
  })

  return response.data.data
}