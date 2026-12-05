import { useState } from "react"
import { useSearchParams } from "react-router-dom"
import { ChevronDown, Search } from "lucide-react"

import OrderStatusBadge from "@/components/order-status-badge"
import PaginationNav from "@/components/pagination-nav"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import type { AdminOrder } from "@/features/admin/admin.types"
import {
  useAdminOrders,
  useAdminStats,
  useUpdateOrderStatus,
} from "@/features/admin/use-admin"
import { ORDER_STATUSES, paymentLabels } from "@/features/orders/order-status"
import type { OrderStatus } from "@/features/orders/order.types"
import { formatDateTime, formatPrice } from "@/lib/format"
import { getErrorMessage } from "@/lib/errors"
import { useDebouncedValue } from "@/hook/use-debounced-value"

const PAGE_SIZE = 10

const isOrderStatus = (value: string | null): value is OrderStatus =>
  ORDER_STATUSES.includes(value as OrderStatus)

type AdminOrderCardProps = {
  order: AdminOrder
}

function AdminOrderCard({ order }: AdminOrderCardProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [isCancelOpen, setIsCancelOpen] = useState(false)
  const mutation = useUpdateOrderStatus()

  const changeStatus = (status: OrderStatus) => {
    mutation.mutate({ orderId: order.id, status })
  }

  const forwardStatuses = order.nextStatuses.filter(
    (status) => status !== "Cancelled"
  )
  const canCancel = order.nextStatuses.includes("Cancelled")
  const { shippingAddress } = order

  return (
    <article className="overflow-hidden rounded-lg border border-[#276132]/10 bg-white shadow-[0_4px_20px_rgba(22,59,34,0.05)]">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-5">
        <div className="min-w-0">
          <h2 className="font-['Fraunces'] text-base font-bold break-all text-[#163B22]">
            {order.orderNumber}
          </h2>

          <p className="font-['Inter'] text-xs text-[#3A3229]/60">
            {order.customer?.fullName ?? "Customer"}
            {order.customer?.email ? ` · ${order.customer.email}` : ""}
          </p>

          <p className="font-['Inter'] text-xs text-[#3A3229]/60">
            {formatDateTime(order.createdAt)} · {order.items.length} item
            {order.items.length !== 1 ? "s" : ""}
          </p>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="font-['Inter'] text-base font-bold text-[#163B22]">
              {formatPrice(order.totalAmount)}
            </p>

            <p className="font-['Inter'] text-xs text-[#3A3229]/60">
              {paymentLabels[order.paymentMethod]} · {order.paymentStatus}
            </p>
          </div>

          <OrderStatusBadge status={order.status} />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#276132]/10 bg-[#F3F7F2]/60 px-4 py-3 sm:px-5">
        <button
          type="button"
          onClick={() => setIsOpen((open) => !open)}
          aria-expanded={isOpen}
          className="flex items-center gap-1 font-['Inter'] text-sm font-semibold text-[#276132] hover:underline"
        >
          {isOpen ? "Hide details" : "View details"}
          <ChevronDown
            className={`h-4 w-4 transition-transform ${isOpen ? "rotate-180" : ""}`}
          />
        </button>

        <div className="flex flex-wrap gap-2">
          {forwardStatuses.map((status) => (
            <Button
              key={status}
              type="button"
              size="sm"
              disabled={mutation.isPending}
              onClick={() => changeStatus(status)}
              className="bg-[#D9A404] font-semibold text-[#163B22] hover:bg-[#276132] hover:text-white"
            >
              Mark as {status}
            </Button>
          ))}

          {canCancel && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={mutation.isPending}
              onClick={() => setIsCancelOpen(true)}
              className="border-red-300 text-red-700 hover:bg-red-50"
            >
              Cancel order
            </Button>
          )}

          {order.nextStatuses.length === 0 && (
            <span className="font-['Inter'] text-xs text-[#3A3229]/60">
              No further changes
            </span>
          )}
        </div>
      </div>

      {mutation.isError && (
        <p
          role="alert"
          className="border-t border-red-100 bg-red-50 px-4 py-2 font-['Inter'] text-xs text-red-700 sm:px-5"
        >
          {getErrorMessage(mutation.error, "Could not change the status.")}
        </p>
      )}

      {isOpen && (
        <div className="grid gap-5 border-t border-[#276132]/10 px-4 py-4 sm:grid-cols-2 sm:px-5">
          <ul className="space-y-3">
            {order.items.map((item) => (
              <li key={item.id} className="flex items-center gap-3">
                <img
                  src={item.image}
                  alt={item.name}
                  loading="lazy"
                  className="h-12 w-12 shrink-0 rounded border border-[#276132]/10 object-cover"
                />

                <div className="min-w-0 flex-1">
                  <p className="truncate font-['Inter'] text-sm font-semibold text-[#163B22]">
                    {item.name}
                  </p>

                  <p className="font-['Inter'] text-xs text-[#3A3229]/60">
                    {item.quantity} × {formatPrice(item.price)} ({item.unit})
                  </p>
                </div>

                <span className="font-['Inter'] text-sm font-semibold text-[#276132]">
                  {formatPrice(item.subTotal)}
                </span>
              </li>
            ))}
          </ul>

          <div className="space-y-3 font-['Inter'] text-xs leading-5 text-[#3A3229]/70">
            <div>
              <p className="font-semibold text-[#163B22]">Deliver to</p>
              <p>{shippingAddress.fullName}</p>
              <p>{shippingAddress.addressLine}</p>
              <p>
                {shippingAddress.city}, {shippingAddress.state} -{" "}
                {shippingAddress.pincode}
              </p>
              <p>{shippingAddress.phone}</p>
            </div>

            <dl className="space-y-1">
              <div className="flex justify-between">
                <dt>Subtotal</dt>
                <dd>{formatPrice(order.subtotal)}</dd>
              </div>

              <div className="flex justify-between">
                <dt>Delivery</dt>
                <dd>
                  {order.deliveryFee === 0
                    ? "FREE"
                    : formatPrice(order.deliveryFee)}
                </dd>
              </div>

              <div className="flex justify-between font-bold text-[#163B22]">
                <dt>Total</dt>
                <dd>{formatPrice(order.totalAmount)}</dd>
              </div>
            </dl>

            {order.nextStatuses.includes("Delivered") && (
              <p className="rounded bg-[#D9A404]/10 p-2 text-[#8A6A00]">
                Marking as Delivered also marks the Cash on Delivery payment as
                paid.
              </p>
            )}
          </div>
        </div>
      )}

      <AlertDialog open={isCancelOpen} onOpenChange={setIsCancelOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancel this order?</AlertDialogTitle>

            <AlertDialogDescription>
              Order {order.orderNumber} will be cancelled and its items go back
              to stock. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter>
            <AlertDialogCancel>Keep order</AlertDialogCancel>

            <AlertDialogAction
              onClick={() => {
                changeStatus("Cancelled")
                setIsCancelOpen(false)
              }}
            >
              Yes, cancel it
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </article>
  )
}

export default function AdminOrders() {
  const [searchParams, setSearchParams] = useSearchParams()
  const statusParam = searchParams.get("status")
  const status = isOrderStatus(statusParam) ? statusParam : undefined

  const [searchText, setSearchText] = useState(searchParams.get("q") ?? "")
  const [page, setPage] = useState(1)
  const search = useDebouncedValue(searchText.trim(), 300)

  const { data, isPending, isError, isPlaceholderData, refetch } =
    useAdminOrders({
      page,
      limit: PAGE_SIZE,
      status,
      q: search || undefined,
    })
  const { data: stats } = useAdminStats()

  const orders = data?.data ?? []

  const selectStatus = (next?: OrderStatus) => {
    setSearchParams(next ? { status: next } : {})
    setPage(1)
  }

  const handleSearchChange = (value: string) => {
    setSearchText(value)
    setPage(1)
  }

  const filters: { label: string; value?: OrderStatus; count?: number }[] = [
    { label: "All", count: stats?.orders.total },
    ...ORDER_STATUSES.map((value) => ({
      label: value,
      value,
      count: stats?.orders.byStatus[value],
    })),
  ]

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div
          className="flex flex-wrap gap-2"
          role="group"
          aria-label="Filter by status"
        >
          {filters.map((filter) => {
            const isActive = filter.value === status

            return (
              <button
                key={filter.label}
                type="button"
                aria-pressed={isActive}
                onClick={() => selectStatus(filter.value)}
                className={`rounded-full border px-3 py-1.5 font-['Inter'] text-xs font-semibold transition-colors ${
                  isActive
                    ? "border-[#163B22] bg-[#163B22] text-white"
                    : "border-[#276132]/20 bg-white text-[#163B22] hover:bg-[#F3F7F2]"
                }`}
              >
                {filter.label}
                {filter.count !== undefined && (
                  <span className="ml-1.5 opacity-70">{filter.count}</span>
                )}
              </button>
            )
          })}
        </div>

        <label className="relative block sm:w-64">
          <span className="sr-only">Search by order number</span>

          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#3A3229]/50" />

          <input
            type="search"
            value={searchText}
            onChange={(event) => handleSearchChange(event.target.value)}
            placeholder="Search order number"
            className="w-full rounded-lg border border-[#194023]/20 bg-white py-2 pr-3 pl-9 font-['Inter'] text-sm text-[#3A3229] outline-none focus:border-[#276132] focus:ring-2 focus:ring-[#276132]/30"
          />
        </label>
      </div>

      <div
        className={`space-y-4 transition-opacity ${
          isPlaceholderData ? "opacity-60" : ""
        }`}
        aria-busy={isPending || isPlaceholderData}
      >
        {isPending &&
          Array.from({ length: 3 }, (_, index) => (
            <div
              key={index}
              className="h-28 animate-pulse rounded-lg bg-white"
              aria-hidden="true"
            />
          ))}

        {isError && (
          <div role="alert" className="py-12 text-center">
            <h2 className="text-xl font-semibold text-[#163B22]">
              Could not load orders
            </h2>

            <Button
              type="button"
              onClick={() => void refetch()}
              className="mt-5 rounded-full bg-[#D9A404] px-6 font-semibold text-[#163B22] hover:bg-[#276132] hover:text-white"
            >
              Try again
            </Button>
          </div>
        )}

        {!isPending && !isError && orders.length === 0 && (
          <p className="rounded-lg border border-dashed border-[#276132]/25 bg-white py-12 text-center text-sm text-gray-600">
            No orders match your filters.
          </p>
        )}

        {!isError &&
          orders.map((order) => (
            <AdminOrderCard key={order.id} order={order} />
          ))}
      </div>

      <PaginationNav
        page={page}
        pages={data?.pages ?? 0}
        onPageChange={setPage}
        label="Orders pages"
      />
    </div>
  )
}