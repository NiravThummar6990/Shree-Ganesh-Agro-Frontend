import {
    keepPreviousData,
    useMutation,
    useQuery,
    useQueryClient,
  } from "@tanstack/react-query"
  
  import { productKeys } from "@/features/products/use-products"
  import { isNotFoundError } from "@/lib/errors"
  
  import {
    cancelOrder,
    confirmOrderDelivery,
    createOrder,
    failOrderPayment,
    getMyOrders,
    getOrder,
    verifyOrderPayment,
  } from "./order.api"
  import type {
    CreateOrderInput,
    Order,
    OrderListParams,
    VerifyPaymentInput,
  } from "./order.types"
  
  export const orderKeys = {
    all: ["orders"] as const,
    mine: (params: OrderListParams) =>
      [...orderKeys.all, "mine", params] as const,
    detail: (id: string) => [...orderKeys.all, "detail", id] as const,
  }
  
  export function useMyOrders(params: OrderListParams = {}) {
    return useQuery({
      queryKey: orderKeys.mine(params),
      queryFn: ({ signal }) => getMyOrders(params, signal),
      placeholderData: keepPreviousData,
    })
  }
  
  export function useOrder(id: string | undefined) {
    return useQuery({
      queryKey: orderKeys.detail(id ?? ""),
      queryFn: ({ signal }) => getOrder(id as string, signal),
      enabled: Boolean(id),
      retry: (failureCount, error) => !isNotFoundError(error) && failureCount < 1,
    })
  }
  
  // Orders change product stock, so product lists are refreshed too.
  function useRefreshAfterOrderChange() {
    const queryClient = useQueryClient()
  
    return (order: Order) => {
      queryClient.setQueryData(orderKeys.detail(order.id), order)
      void queryClient.invalidateQueries({
        queryKey: [...orderKeys.all, "mine"],
      })
      void queryClient.invalidateQueries({ queryKey: productKeys.all })
    }
  }
  
  type CreateOrderVariables = {
    input: CreateOrderInput
    idempotencyKey: string
  }
  
  export function useCreateOrder() {
    const refresh = useRefreshAfterOrderChange()

    return useMutation({
      mutationFn: ({ input, idempotencyKey }: CreateOrderVariables) =>
        createOrder(input, idempotencyKey),
      onSuccess: ({ data }) => refresh(data),
    })
  }

  export function useVerifyOrderPayment() {
    const refresh = useRefreshAfterOrderChange()

    return useMutation({
      mutationFn: ({
        orderId,
        payload,
      }: {
        orderId: string
        payload: VerifyPaymentInput
      }) => verifyOrderPayment(orderId, payload),
      onSuccess: refresh,
    })
  }

  export function useFailOrderPayment() {
    const refresh = useRefreshAfterOrderChange()

    return useMutation({
      mutationFn: (orderId: string) => failOrderPayment(orderId),
      onSuccess: refresh,
    })
  }
  
  export function useCancelOrder() {
    const refresh = useRefreshAfterOrderChange()

    return useMutation({
      mutationFn: (orderId: string) => cancelOrder(orderId),
      onSuccess: refresh,
    })
  }

  export function useConfirmOrderDelivery() {
    const refresh = useRefreshAfterOrderChange()

    return useMutation({
      mutationFn: (orderId: string) => confirmOrderDelivery(orderId),
      onSuccess: refresh,
    })
  }