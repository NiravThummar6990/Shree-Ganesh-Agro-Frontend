import api from "@/lib/api"

import type {
  CreateOrderInput,
  DriverOrderView,
  Order,
  OrderListParams,
  OrderListResponse,
  OrderResponse,
  VerifyPaymentInput,
} from "./order.types"

// One key per checkout attempt. If the request is sent twice (double click,
// slow network retry) the backend returns the same order instead of two.
export const createIdempotencyKey = (): string =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2, 12)}`

export const createOrder = async (
  input: CreateOrderInput,
  idempotencyKey: string
): Promise<OrderResponse> => {
  const response = await api.post<OrderResponse>("/orders", input, {
    headers: { "Idempotency-Key": idempotencyKey },
  })

  return response.data
}

export const verifyOrderPayment = async (
  orderId: string,
  payload: VerifyPaymentInput
): Promise<Order> => {
  const response = await api.post<OrderResponse>(
    `/orders/${encodeURIComponent(orderId)}/verify-payment`,
    payload
  )

  return response.data.data
}

export const failOrderPayment = async (orderId: string): Promise<Order> => {
  const response = await api.post<OrderResponse>(
    `/orders/${encodeURIComponent(orderId)}/fail-payment`
  )

  return response.data.data
}

export const getMyOrders = async (
  params: OrderListParams = {},
  signal?: AbortSignal
): Promise<OrderListResponse> => {
  const response = await api.get<OrderListResponse>("/orders/my", {
    params,
    signal,
  })

  return response.data
}

export const getOrder = async (
  id: string,
  signal?: AbortSignal
): Promise<Order> => {
  const response = await api.get<OrderResponse>(
    `/orders/${encodeURIComponent(id)}`,
    { signal }
  )

  return response.data.data
}

export const cancelOrder = async (id: string): Promise<Order> => {
  const response = await api.patch<OrderResponse>(
    `/orders/${encodeURIComponent(id)}/cancel`
  )

  return response.data.data
}

export const confirmOrderDelivery = async (id: string): Promise<Order> => {
  const response = await api.post<OrderResponse>(
    `/orders/${encodeURIComponent(id)}/confirm-delivery`
  )

  return response.data.data
}

export const getDriverOrder = async (
  token: string,
  signal?: AbortSignal
): Promise<DriverOrderView> => {
  const response = await api.get<{
    success: boolean
    data: DriverOrderView
  }>(`/orders/driver/${encodeURIComponent(token)}`, { signal })

  return response.data.data
}

export const verifyDriverDelivery = async (
  token: string,
  deliveryOtp: string
): Promise<{ message: string; data: DriverOrderView }> => {
  const response = await api.post<{
    success: boolean
    message: string
    data: DriverOrderView
  }>(`/orders/driver/${encodeURIComponent(token)}/deliver`, {
    deliveryOtp: deliveryOtp.trim(),
  })

  return {
    message: response.data.message,
    data: response.data.data,
  }
}