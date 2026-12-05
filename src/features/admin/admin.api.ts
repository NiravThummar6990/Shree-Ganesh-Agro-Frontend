import api from "@/lib/api"
import type { OrderStatus } from "@/features/orders/order.types"

import type {
  AdminOrder,
  AdminOrderListResponse,
  AdminOrderParams,
  AdminOrderResponse,
  AdminProductListResponse,
  AdminStats,
  AdminStatsResponse,
} from "./admin.types"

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