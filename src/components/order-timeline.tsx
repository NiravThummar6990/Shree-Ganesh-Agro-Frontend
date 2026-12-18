import {
  CheckCircle2,
  ClipboardCheck,
  KeyRound,
  Package,
  Truck,
  XCircle,
} from "lucide-react"

import type { Order, OrderStatus } from "@/features/orders/order.types"
import { formatDateTime } from "@/lib/format"

const STEPS: Array<{
  status: OrderStatus
  label: string
  dateKey: "createdAt" | "confirmedAt" | "processingAt" | "shippedAt" | "deliveredAt"
  icon: typeof ClipboardCheck
}> = [
  { status: "Pending", label: "Placed", dateKey: "createdAt", icon: ClipboardCheck },
  { status: "Confirmed", label: "Confirmed", dateKey: "confirmedAt", icon: CheckCircle2 },
  { status: "Processing", label: "Packed", dateKey: "processingAt", icon: Package },
  { status: "Shipped", label: "Shipped", dateKey: "shippedAt", icon: Truck },
  { status: "Delivered", label: "Delivered", dateKey: "deliveredAt", icon: CheckCircle2 },
]

const STATUS_INDEX: Record<OrderStatus, number> = {
  Pending: 0,
  Confirmed: 1,
  Processing: 2,
  Shipped: 3,
  Delivered: 4,
  Cancelled: -1,
}

type OrderTimelineProps = {
  order: Pick<
    Order,
    | "status"
    | "createdAt"
    | "confirmedAt"
    | "processingAt"
    | "shippedAt"
    | "deliveredAt"
    | "deliveryOtp"
    | "courierName"
    | "trackingNumber"
  >
  viewer?: "customer" | "admin"
}

export default function OrderTimeline({
  order,
  viewer = "customer",
}: OrderTimelineProps) {
  const activeStep = STATUS_INDEX[order.status] ?? 0

  if (order.status === "Cancelled") {
    return (
      <div className="flex items-center gap-2.5 rounded-xl border border-[#C1440E]/20 bg-[#C1440E]/10 px-4 py-3 text-xs font-medium text-[#C1440E]">
        <XCircle className="h-4 w-4 shrink-0" />
        <span>This order was cancelled.</span>
      </div>
    )
  }

  return (
    <div className="space-y-3 rounded-xl border border-[#276132]/15 bg-[#F3F7F2]/60 p-3.5 sm:p-4">
      {/* Horizontal step progress bar */}
      <div className="grid grid-cols-5 gap-1 sm:gap-1.5">
        {STEPS.map((step, index) => {
          const Icon = step.icon
          const reached = index <= activeStep
          const isCurrent = index === activeStep
          const dateVal = order[step.dateKey]

          return (
            <div
              key={step.status}
              className="flex min-w-0 flex-col items-center text-center"
            >
              <div
                className={`flex h-7 w-7 items-center justify-center rounded-full border transition-colors sm:h-8 sm:w-8 ${
                  reached
                    ? isCurrent
                      ? "border-[#163B22] bg-[#163B22] text-white shadow-xs"
                      : "border-[#276132] bg-[#276132] text-white"
                    : "border-[#276132]/20 bg-white text-[#3A3229]/35"
                }`}
              >
                <Icon className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden />
              </div>
              <span
                className={`mt-1.5 max-w-full truncate font-['Inter'] text-[10px] leading-tight font-semibold sm:text-[11px] ${
                  reached ? "text-[#163B22]" : "text-[#3A3229]/45"
                }`}
              >
                {step.label}
              </span>
              {dateVal && reached && (
                <span className="mt-0.5 hidden text-[10px] text-[#3A3229]/55 sm:block">
                  {formatDateTime(dateVal).split(",")[0]}
                </span>
              )}
            </div>
          )
        })}
      </div>

      {/* Courier / Tracking Summary */}
      {(order.courierName || order.trackingNumber) && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-[#276132]/10 pt-2.5 text-xs text-[#3A3229]/80">
          {order.courierName && (
            <span>
              <strong className="text-[#163B22]">Courier:</strong>{" "}
              {order.courierName}
            </span>
          )}
          {order.trackingNumber && (
            <span className="font-mono">
              <strong className="font-sans text-[#163B22]">Tracking ID:</strong>{" "}
              {order.trackingNumber}
            </span>
          )}
        </div>
      )}

      {/* Delivery OTP Box when Shipped */}
      {order.status === "Shipped" && order.deliveryOtp && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#D9A404]/40 bg-[#FAF3E4] px-3 py-2.5">
          <div className="flex items-center gap-2 text-xs text-[#3A3229]">
            <KeyRound className="h-4 w-4 shrink-0 text-[#B5651D]" />
            <span>
              {viewer === "customer"
                ? "Share this 4-digit Delivery OTP only when you receive your parcel:"
                : "4-digit Delivery OTP generated for customer handover verification."}
            </span>
          </div>
          {viewer === "customer" && (
            <span className="rounded-md bg-[#163B22] px-3 py-1 font-mono text-sm font-bold tracking-[0.2em] text-[#D9A404]">
              {order.deliveryOtp}
            </span>
          )}
        </div>
      )}
    </div>
  )
}
