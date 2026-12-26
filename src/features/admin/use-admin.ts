import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query"

import { orderKeys } from "@/features/orders/use-orders"
import type { OrderStatus } from "@/features/orders/order.types"
import { productKeys } from "@/features/products/use-products"
import { isNotFoundError } from "@/lib/errors"

import {
  createCategory,
  createOffer,
  createProduct,
  createSubcategory,
  deleteAdminReview,
  deleteCategory,
  deleteOffer,
  deleteProduct,
  deleteSubcategory,
  getAdminCategories,
  getAdminContactMessages,
  getAdminOffers,
  getAdminOrders,
  getAdminProduct,
  getAdminProducts,
  getAdminReviews,
  getAdminStats,
  getAdminUsers,
  getExpiringProducts,
  getLowStockProducts,
  getSalesReport,
  getSubcategories,
  updateAdminUserStatus,
  updateCategory,
  updateContactMessageStatus,
  updateOffer,
  updateOrderStatus,
  updateProduct,
  updateSubcategory,
  type UpdateOrderStatusExtra,
} from "./admin.api"
import type {
  AdminOrderParams,
  AdminProductParams,
  AdminReviewParams,
  ProductExpiryFilter,
  ProductQuickUpdate,
  SalesReportParams,
} from "./admin.types"

export const adminKeys = {
  all: ["admin"] as const,
  stats: () => [...adminKeys.all, "stats"] as const,
  salesReport: (params: SalesReportParams) =>
    [...adminKeys.all, "sales-report", params] as const,
  orders: (params: AdminOrderParams) =>
    [...adminKeys.all, "orders", params] as const,
  lowStock: (limit: number) => [...adminKeys.all, "low-stock", limit] as const,
  expiring: (limit: number, expiry: ProductExpiryFilter, expiryDays: number) =>
    [...adminKeys.all, "expiring", limit, expiry, expiryDays] as const,
  products: (params: AdminProductParams) =>
    [...adminKeys.all, "products", params] as const,
  product: (id: string) => [...adminKeys.all, "product", id] as const,
  categories: () => [...adminKeys.all, "categories"] as const,
  subcategories: () => [...adminKeys.all, "subcategories"] as const,
  offers: () => [...adminKeys.all, "offers"] as const,
  users: (params: Record<string, unknown>) =>
    [...adminKeys.all, "users", params] as const,
  inquiries: () => [...adminKeys.all, "inquiries"] as const,
  reviews: (params: AdminReviewParams) =>
    [...adminKeys.all, "reviews", params] as const,
}

export function useAdminStats() {
  return useQuery({
    queryKey: adminKeys.stats(),
    queryFn: ({ signal }) => getAdminStats(signal),
    staleTime: 60_000,
  })
}

export function useSalesReport(params: SalesReportParams = {}) {
  return useQuery({
    queryKey: adminKeys.salesReport(params),
    queryFn: ({ signal }) => getSalesReport(params, signal),
    placeholderData: keepPreviousData,
  })
}

export function useAdminOrders(params: AdminOrderParams = {}) {
  return useQuery({
    queryKey: adminKeys.orders(params),
    queryFn: ({ signal }) => getAdminOrders(params, signal),
    placeholderData: keepPreviousData,
  })
}

export function useLowStockProducts(limit = 5) {
  return useQuery({
    queryKey: adminKeys.lowStock(limit),
    queryFn: ({ signal }) => getLowStockProducts(limit, signal),
  })
}

export function useExpiringProducts(
  limit = 5,
  expiry: ProductExpiryFilter = "alerts",
  expiryDays = 30
) {
  return useQuery({
    queryKey: adminKeys.expiring(limit, expiry, expiryDays),
    queryFn: ({ signal }) =>
      getExpiringProducts(limit, expiry, expiryDays, signal),
  })
}

export function useUpdateOrderStatus() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      orderId,
      status,
      extra,
    }: {
      orderId: string
      status: OrderStatus
      extra?: UpdateOrderStatusExtra
    }) => updateOrderStatus(orderId, status, extra),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: adminKeys.all })
      void queryClient.invalidateQueries({ queryKey: orderKeys.all })
      void queryClient.invalidateQueries({ queryKey: productKeys.all })
    },
  })
}

export function useAdminProducts(params: AdminProductParams = {}) {
  return useQuery({
    queryKey: adminKeys.products(params),
    queryFn: ({ signal }) => getAdminProducts(params, signal),
    placeholderData: keepPreviousData,
  })
}

export function useAdminProduct(id: string | undefined) {
  return useQuery({
    queryKey: adminKeys.product(id ?? ""),
    queryFn: ({ signal }) => getAdminProduct(id as string, signal),
    enabled: Boolean(id),
    retry: (failureCount, error) => !isNotFoundError(error) && failureCount < 1,
  })
}

export function useAdminCategories() {
  return useQuery({
    queryKey: adminKeys.categories(),
    queryFn: ({ signal }) => getAdminCategories(signal),
  })
}

export function useSubcategories() {
  return useQuery({
    queryKey: adminKeys.subcategories(),
    queryFn: ({ signal }) => getSubcategories(signal),
    staleTime: 2 * 60_000,
  })
}

function useRefreshAll() {
  const queryClient = useQueryClient()
  return () => {
    void queryClient.invalidateQueries({ queryKey: adminKeys.all })
    void queryClient.invalidateQueries({ queryKey: productKeys.all })
  }
}

export function useCreateProduct() {
  const refresh = useRefreshAll()
  return useMutation({
    mutationFn: (formData: FormData) => createProduct(formData),
    onSuccess: refresh,
  })
}

export function useUpdateProduct() {
  const refresh = useRefreshAll()
  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string
      data: FormData | ProductQuickUpdate
    }) => updateProduct(id, data),
    onSuccess: refresh,
  })
}

export function useDeleteProduct() {
  const refresh = useRefreshAll()
  return useMutation({
    mutationFn: (id: string) => deleteProduct(id),
    onSuccess: refresh,
  })
}

export function useCreateCategory() {
  const refresh = useRefreshAll()
  return useMutation({
    mutationFn: createCategory,
    onSuccess: refresh,
  })
}

export function useUpdateCategory() {
  const refresh = useRefreshAll()
  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string
      data: Parameters<typeof updateCategory>[1]
    }) => updateCategory(id, data),
    onSuccess: refresh,
  })
}

export function useDeleteCategory() {
  const refresh = useRefreshAll()
  return useMutation({
    mutationFn: deleteCategory,
    onSuccess: refresh,
  })
}

export function useCreateSubcategory() {
  const refresh = useRefreshAll()
  return useMutation({
    mutationFn: createSubcategory,
    onSuccess: refresh,
  })
}

export function useUpdateSubcategory() {
  const refresh = useRefreshAll()
  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string
      data: Parameters<typeof updateSubcategory>[1]
    }) => updateSubcategory(id, data),
    onSuccess: refresh,
  })
}

export function useDeleteSubcategory() {
  const refresh = useRefreshAll()
  return useMutation({
    mutationFn: deleteSubcategory,
    onSuccess: refresh,
  })
}

export function useAdminOffers() {
  return useQuery({
    queryKey: adminKeys.offers(),
    queryFn: ({ signal }) => getAdminOffers(signal),
  })
}

export function useCreateOffer() {
  const refresh = useRefreshAll()
  return useMutation({
    mutationFn: createOffer,
    onSuccess: refresh,
  })
}

export function useUpdateOffer() {
  const refresh = useRefreshAll()
  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string
      data: Parameters<typeof updateOffer>[1]
    }) => updateOffer(id, data),
    onSuccess: refresh,
  })
}

export function useDeleteOffer() {
  const refresh = useRefreshAll()
  return useMutation({
    mutationFn: deleteOffer,
    onSuccess: refresh,
  })
}

export function useAdminUsers(
  params: { page?: number; limit?: number; q?: string; blocked?: string } = {}
) {
  return useQuery({
    queryKey: adminKeys.users(params),
    queryFn: ({ signal }) => getAdminUsers(params, signal),
    placeholderData: keepPreviousData,
  })
}

export function useUpdateAdminUserStatus() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string
      data: { isBlocked?: boolean; Role?: "User" | "Admin" }
    }) => updateAdminUserStatus(id, data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: adminKeys.all })
    },
  })
}

export function useAdminInquiries() {
  return useQuery({
    queryKey: adminKeys.inquiries(),
    queryFn: ({ signal }) => getAdminContactMessages(signal),
  })
}

export function useUpdateInquiryStatus() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: "New" | "Resolved" }) =>
      updateContactMessageStatus(id, status),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: adminKeys.inquiries() })
    },
  })
}

export function useAdminReviews(params: AdminReviewParams = {}) {
  return useQuery({
    queryKey: adminKeys.reviews(params),
    queryFn: ({ signal }) => getAdminReviews(params, signal),
    placeholderData: keepPreviousData,
  })
}

export function useDeleteAdminReview() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (reviewId: string) => deleteAdminReview(reviewId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: adminKeys.all })
      void queryClient.invalidateQueries({ queryKey: productKeys.all })
      void queryClient.invalidateQueries({ queryKey: ["reviews"] })
    },
  })
}
