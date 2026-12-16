import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query"

import { orderKeys } from "@/features/orders/use-orders"
import { isNotFoundError } from "@/lib/errors"
import { productKeys } from "@/features/products/use-products"
import type { OrderStatus } from "@/features/orders/order.types"

import {
  createProduct,
  deleteProduct,
  getAdminOrders,
  getAdminProduct,
  getAdminProducts,
  getAdminStats,
  getLowStockProducts,
  getSubcategories,
  updateOrderStatus,
  updateProduct,
} from "./admin.api"
import type {
  AdminOrderParams,
  AdminProductParams,
  ProductQuickUpdate,
} from "./admin.types"

export const adminKeys = {
  all: ["admin"] as const,
  stats: () => [...adminKeys.all, "stats"] as const,
  orders: (params: AdminOrderParams) =>
    [...adminKeys.all, "orders", params] as const,
  lowStock: (limit: number) => [...adminKeys.all, "low-stock", limit] as const,
  products: (params: AdminProductParams) =>
    [...adminKeys.all, "products", params] as const,
  product: (id: string) => [...adminKeys.all, "product", id] as const,
  subcategories: () => [...adminKeys.all, "subcategories"] as const,
}

export function useAdminStats() {
  return useQuery({
    queryKey: adminKeys.stats(),
    queryFn: ({ signal }) => getAdminStats(signal),
    staleTime: 30_000,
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

type UpdateStatusVariables = {
  orderId: string
  status: OrderStatus
}

export function useUpdateOrderStatus() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ orderId, status }: UpdateStatusVariables) =>
      updateOrderStatus(orderId, status),
    onSuccess: () => {
      // A status change moves the numbers on the overview, can put stock
      // back (cancel) and changes what the customer sees.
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

export function useSubcategories() {
  return useQuery({
    queryKey: adminKeys.subcategories(),
    queryFn: ({ signal }) => getSubcategories(signal),
    staleTime: 5 * 60_000,
  })
}

// Product changes show up on the overview numbers and on the public shop.
function useRefreshAfterProductChange() {
  const queryClient = useQueryClient()

  return () => {
    void queryClient.invalidateQueries({ queryKey: adminKeys.all })
    void queryClient.invalidateQueries({ queryKey: productKeys.all })
  }
}

export function useCreateProduct() {
  const refresh = useRefreshAfterProductChange()

  return useMutation({
    mutationFn: (formData: FormData) => createProduct(formData),
    onSuccess: refresh,
  })
}

type UpdateProductVariables = {
  id: string
  data: FormData | ProductQuickUpdate
}

export function useUpdateProduct() {
  const refresh = useRefreshAfterProductChange()

  return useMutation({
    mutationFn: ({ id, data }: UpdateProductVariables) =>
      updateProduct(id, data),
    onSuccess: refresh,
  })
}

export function useDeleteProduct() {
  const refresh = useRefreshAfterProductChange()

  return useMutation({
    mutationFn: (id: string) => deleteProduct(id),
    onSuccess: refresh,
  })
}