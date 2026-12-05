import {
    keepPreviousData,
    useMutation,
    useQuery,
    useQueryClient,
  } from "@tanstack/react-query"
  
  import { orderKeys } from "@/features/orders/use-orders"
  import { productKeys } from "@/features/products/use-products"
  import type { OrderStatus } from "@/features/orders/order.types"
  
  import {
    getAdminOrders,
    getAdminStats,
    getLowStockProducts,
    updateOrderStatus,
  } from "./admin.api"
  import type { AdminOrderParams } from "./admin.types"
  
  export const adminKeys = {
    all: ["admin"] as const,
    stats: () => [...adminKeys.all, "stats"] as const,
    orders: (params: AdminOrderParams) =>
      [...adminKeys.all, "orders", params] as const,
    lowStock: (limit: number) => [...adminKeys.all, "low-stock", limit] as const,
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