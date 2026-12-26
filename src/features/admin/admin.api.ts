import api from "@/lib/api"
import type { OrderStatus } from "@/features/orders/order.types"

import type {
  AdminCategory,
  AdminContactMessage,
  AdminOffer,
  AdminOrder,
  AdminOrderListResponse,
  AdminOrderParams,
  AdminOrderResponse,
  AdminProduct,
  AdminProductListResponse,
  AdminProductParams,
  AdminProductResponse,
  AdminReviewParams,
  AdminReviewsResponse,
  AdminStats,
  AdminStatsResponse,
  AdminUser,
  AdminUsersResponse,
  ProductExpiryFilter,
  ProductQuickUpdate,
  SalesReportData,
  SalesReportParams,
  SubcategoryListResponse,
  SubcategoryOption,
} from "./admin.types"

const UPLOAD_TIMEOUT_MS = 60_000

export const getAdminStats = async (
  signal?: AbortSignal
): Promise<AdminStats> => {
  const response = await api.get<AdminStatsResponse>("/orders/admin/stats", {
    signal,
  })
  return response.data.data
}

export const getSalesReport = async (
  params: SalesReportParams = {},
  signal?: AbortSignal
): Promise<SalesReportData> => {
  const response = await api.get<{ success: boolean; data: SalesReportData }>(
    "/orders/admin/sales-report",
    { params, signal }
  )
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

export type UpdateOrderStatusExtra = {
  courierName?: string
  trackingNumber?: string
  deliveryOtp?: string
  skipOtp?: boolean
}

export const updateOrderStatus = async (
  orderId: string,
  status: OrderStatus,
  extra: UpdateOrderStatusExtra = {}
): Promise<AdminOrder> => {
  const response = await api.patch<AdminOrderResponse>(
    `/orders/${encodeURIComponent(orderId)}/status`,
    { status, ...extra }
  )
  return response.data.data
}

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

export const getExpiringProducts = async (
  limit = 5,
  expiry: ProductExpiryFilter = "alerts",
  expiryDays = 30,
  signal?: AbortSignal
): Promise<AdminProductListResponse> => {
  const response = await api.get<AdminProductListResponse>(
    "/products/admin/all",
    {
      params: { expiry, expiryDays, limit, sort: "expiry_asc" },
      signal,
    }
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
    headers: { "Content-Type": undefined },
    timeout: UPLOAD_TIMEOUT_MS,
  })
  return response.data.data
}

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

// Categories
export const getAdminCategories = async (
  signal?: AbortSignal
): Promise<AdminCategory[]> => {
  const response = await api.get<{ success: boolean; data: AdminCategory[] }>(
    "/categories/admin/all",
    { signal }
  )
  return response.data.data
}

export const createCategory = async (
  data:
    | FormData
    | {
        Name: string
        Name_gu?: string
        Description?: string
        Description_gu?: string
        isActive?: boolean
      }
): Promise<AdminCategory> => {
  const isForm = data instanceof FormData
  const response = await api.post<{ success: boolean; data: AdminCategory }>(
    "/categories",
    data,
    isForm
      ? { headers: { "Content-Type": undefined }, timeout: UPLOAD_TIMEOUT_MS }
      : undefined
  )
  return response.data.data
}

export const updateCategory = async (
  id: string,
  data:
    | FormData
    | {
        Name?: string
        Name_gu?: string | null
        Description?: string | null
        Description_gu?: string | null
        isActive?: boolean
      }
): Promise<AdminCategory> => {
  const isForm = data instanceof FormData
  const response = await api.patch<{ success: boolean; data: AdminCategory }>(
    `/categories/${encodeURIComponent(id)}`,
    data,
    isForm
      ? { headers: { "Content-Type": undefined }, timeout: UPLOAD_TIMEOUT_MS }
      : undefined
  )
  return response.data.data
}

export const deleteCategory = async (id: string): Promise<void> => {
  await api.delete(`/categories/${encodeURIComponent(id)}`)
}

// Subcategories
export const getSubcategories = async (
  signal?: AbortSignal
): Promise<SubcategoryOption[]> => {
  const response = await api.get<SubcategoryListResponse>(
    "/subcategories/admin/all",
    { signal }
  )
  return response.data.data
}

export const createSubcategory = async (data: {
  Name: string
  Name_gu?: string
  Slug?: string
  Category_id: string
  Description?: string
  Description_gu?: string
  isActive?: boolean
}): Promise<SubcategoryOption> => {
  const response = await api.post<{ success: boolean; data: SubcategoryOption }>(
    "/subcategories",
    data
  )
  return response.data.data
}

export const updateSubcategory = async (
  id: string,
  data: {
    Name?: string
    Name_gu?: string | null
    Slug?: string
    Category_id?: string
    Description?: string | null
    Description_gu?: string | null
    isActive?: boolean
  }
): Promise<SubcategoryOption> => {
  const response = await api.patch<{
    success: boolean
    data: SubcategoryOption
  }>(`/subcategories/${encodeURIComponent(id)}`, data)
  return response.data.data
}

export const deleteSubcategory = async (id: string): Promise<void> => {
  await api.delete(`/subcategories/${encodeURIComponent(id)}`)
}

// Offers
export const getAdminOffers = async (
  signal?: AbortSignal
): Promise<AdminOffer[]> => {
  const response = await api.get<{ success: boolean; data: AdminOffer[] }>(
    "/offers/admin/all",
    { signal }
  )
  return response.data.data
}

export const createOffer = async (data: {
  Title: string
  Title_gu?: string
  Description: string
  Description_gu?: string
  discountPercentage: number
  startDate: string
  endDate: string
  Product_id: string
  isActive: boolean
}): Promise<AdminOffer> => {
  const response = await api.post<{ success: boolean; data: AdminOffer }>(
    "/offers",
    data
  )
  return response.data.data
}

export const updateOffer = async (
  id: string,
  data: Partial<{
    Title: string
    Title_gu: string | null
    Description: string
    Description_gu: string | null
    discountPercentage: number
    startDate: string
    endDate: string
    Product_id: string
    isActive: boolean
  }>
): Promise<AdminOffer> => {
  const response = await api.patch<{ success: boolean; data: AdminOffer }>(
    `/offers/${encodeURIComponent(id)}`,
    data
  )
  return response.data.data
}

export const deleteOffer = async (id: string): Promise<void> => {
  await api.delete(`/offers/${encodeURIComponent(id)}`)
}

// Users / Customers
export const getAdminUsers = async (
  params: { page?: number; limit?: number; q?: string; blocked?: string } = {},
  signal?: AbortSignal
): Promise<AdminUsersResponse> => {
  const response = await api.get<AdminUsersResponse>("/users/admin/all", {
    params,
    signal,
  })
  return response.data
}

export const updateAdminUserStatus = async (
  id: string,
  data: { isBlocked?: boolean; Role?: "User" | "Admin" }
): Promise<AdminUser> => {
  const response = await api.patch<{ success: boolean; data: AdminUser }>(
    `/users/admin/${encodeURIComponent(id)}/status`,
    data
  )
  return response.data.data
}

// Contact Inquiries
export const getAdminContactMessages = async (
  signal?: AbortSignal
): Promise<AdminContactMessage[]> => {
  const response = await api.get<{
    success: boolean
    data: AdminContactMessage[]
  }>("/contact/admin/all", { signal })
  return response.data.data
}

export const updateContactMessageStatus = async (
  id: string,
  status: "New" | "Resolved"
): Promise<AdminContactMessage> => {
  const response = await api.patch<{
    success: boolean
    data: AdminContactMessage
  }>(`/contact/admin/${encodeURIComponent(id)}`, { status })
  return response.data.data
}

// Reviews moderation
export const getAdminReviews = async (
  params: AdminReviewParams = {},
  signal?: AbortSignal
): Promise<AdminReviewsResponse> => {
  const response = await api.get<AdminReviewsResponse>("/reviews/admin/all", {
    params,
    signal,
  })
  return response.data
}

export const deleteAdminReview = async (reviewId: string) => {
  const response = await api.delete<{ success: boolean; message: string }>(
    `/reviews/${encodeURIComponent(reviewId)}`
  )
  return response.data
}
