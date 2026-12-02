import { useState } from "react"
import { Link } from "react-router-dom"
import { ChevronLeft, ChevronRight, MapPin, PackageOpen } from "lucide-react"

import PageContent from "@/components/layout/PageContent"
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
import type { Order, OrderStatus } from "@/features/orders/order.types"
import { useCancelOrder, useMyOrders } from "@/features/orders/use-orders"
import { getErrorMessage } from "@/lib/errors"

const ORDERS_PER_PAGE = 5
const SKELETON_COUNT = 3

const CANCELLABLE_STATUSES: OrderStatus[] = ["Pending", "Confirmed"]

const statusStyles: Record<OrderStatus, string> = {
  Pending: "bg-[#D9A404]/15 text-[#8A6A00]",
  Confirmed: "bg-[#276132]/10 text-[#276132]",
  Processing: "bg-[#276132]/10 text-[#276132]",
  Shipped: "bg-blue-100 text-blue-800",
  Delivered: "bg-[#276132] text-white",
  Cancelled: "bg-red-100 text-red-700",
}

const paymentLabels: Record<Order["paymentMethod"], string> = {
  COD: "Cash on Delivery",
  ONLINE: "Online Payment",
}

const formatPrice = (value: number) => `₹${value.toLocaleString("en-IN")}`

const formatDate = (value: string) =>
  new Date(value).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })

type OrderCardProps = {
  order: Order
}

const OrderCard = ({ order }: OrderCardProps) => {
  const [isConfirmOpen, setIsConfirmOpen] = useState(false)
  const cancelMutation = useCancelOrder()

  const canCancel = CANCELLABLE_STATUSES.includes(order.status)
  const { shippingAddress } = order

  const handleCancel = () => {
    cancelMutation.mutate(order.id, {
      onSettled: () => setIsConfirmOpen(false),
    })
  }

  return (
    <article className="overflow-hidden rounded-lg border border-[#276132]/10 bg-white shadow-[0_10px_35px_rgba(22,59,34,0.06)]">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-dashed border-[#276132]/20 bg-[#F3F7F2] px-4 py-4 sm:px-6">
        <div className="min-w-0">
          <p className="font-['Inter'] text-[10px] font-semibold tracking-[0.18em] text-[#B5651D] uppercase">
            Order
          </p>

          <h2 className="font-['Fraunces'] text-base font-bold break-all text-[#163B22] sm:text-lg">
            {order.orderNumber}
          </h2>

          <p className="mt-0.5 font-['Inter'] text-xs text-[#3A3229]/60">
            Placed on {formatDate(order.orderDate)}
          </p>
        </div>

        <span
          className={`rounded-full px-3 py-1 font-['Inter'] text-xs font-semibold ${statusStyles[order.status]}`}
        >
          {order.status}
        </span>
      </header>

      <div className="space-y-3 px-4 py-4 sm:px-6">
        {order.items.map((item) => (
          <div key={item.id} className="flex items-center gap-3">
            <div className="h-14 w-14 shrink-0 overflow-hidden rounded border border-[#276132]/10 bg-[#FAF3E4]">
              <img
                src={item.image}
                alt={item.name}
                loading="lazy"
                className="h-full w-full object-cover"
              />
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate font-['Inter'] text-sm font-semibold text-[#163B22]">
                {item.name}
              </p>

              <p className="font-['Inter'] text-xs text-[#3A3229]/60">
                {item.quantity} × {formatPrice(item.price)} ({item.unit})
              </p>
            </div>

            <p className="shrink-0 font-['Inter'] text-sm font-semibold text-[#276132]">
              {formatPrice(item.subTotal)}
            </p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 border-t border-[#276132]/10 px-4 py-4 sm:grid-cols-2 sm:px-6">
        <div className="flex items-start gap-2">
          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#276132]" />

          <div className="min-w-0 font-['Inter'] text-xs leading-5 text-[#3A3229]/70">
            <p className="font-semibold text-[#163B22]">
              {shippingAddress.fullName}
            </p>
            <p>{shippingAddress.addressLine}</p>
            <p>
              {shippingAddress.city}, {shippingAddress.state} -{" "}
              {shippingAddress.pincode}
            </p>
            <p>{shippingAddress.phone}</p>
          </div>
        </div>

        <dl className="space-y-1.5 font-['Inter'] text-sm">
          <div className="flex justify-between text-[#3A3229]/70">
            <dt>Subtotal</dt>
            <dd>{formatPrice(order.subtotal)}</dd>
          </div>

          <div className="flex justify-between text-[#3A3229]/70">
            <dt>Delivery</dt>
            <dd>
              {order.deliveryFee === 0 ? "FREE" : formatPrice(order.deliveryFee)}
            </dd>
          </div>

          <div className="flex justify-between border-t border-[#276132]/10 pt-2 font-bold text-[#163B22]">
            <dt>Total</dt>
            <dd>{formatPrice(order.totalAmount)}</dd>
          </div>

          <div className="flex justify-between text-xs text-[#3A3229]/60">
            <dt>{paymentLabels[order.paymentMethod]}</dt>
            <dd>{order.paymentStatus}</dd>
          </div>
        </dl>
      </div>

      {(canCancel || cancelMutation.isError) && (
        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-[#276132]/10 px-4 py-3 sm:px-6">
          {cancelMutation.isError ? (
            <p role="alert" className="font-['Inter'] text-xs text-red-700">
              {getErrorMessage(cancelMutation.error, "Could not cancel order.")}
            </p>
          ) : (
            <span />
          )}

          {canCancel && (
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsConfirmOpen(true)}
              className="border-red-300 text-red-700 hover:bg-red-50"
            >
              Cancel Order
            </Button>
          )}
        </footer>
      )}

      <AlertDialog open={isConfirmOpen} onOpenChange={setIsConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancel this order?</AlertDialogTitle>

            <AlertDialogDescription>
              Order {order.orderNumber} will be cancelled and the items go back
              to stock. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter>
            <AlertDialogCancel>Keep Order</AlertDialogCancel>

            <AlertDialogAction
              onClick={handleCancel}
              disabled={cancelMutation.isPending}
            >
              {cancelMutation.isPending ? "Cancelling..." : "Yes, Cancel"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </article>
  )
}

const OrderCardSkeleton = () => (
  <div
    className="h-64 animate-pulse rounded-lg border border-[#276132]/10 bg-white"
    aria-hidden="true"
  />
)

const Orders = () => {
  const [page, setPage] = useState(1)

  const { data, isPending, isError, isPlaceholderData, refetch } = useMyOrders({
    page,
    limit: ORDERS_PER_PAGE,
  })

  const orders = data?.data ?? []
  const pages = data?.pages ?? 0

  const goToPage = (nextPage: number) => {
    setPage(nextPage)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  return (
    <PageContent>
      <section className="min-h-screen bg-[#F3F7F2] px-4 py-10 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl">
        <div className="mb-10 text-center">
            <span className="mb-3 inline-block font-['Inter'] text-xs font-semibold tracking-[0.25em] text-[#B5651D] uppercase">
              My Account
            </span>
            <h1 className="mb-4 font-['Fraunces'] text-3xl font-semibold text-[#163B22] sm:text-4xl md:text-5xl">
              My Orders
            </h1>
            <div className="mx-auto mb-5 flex items-center justify-center gap-2">
              <span className="h-1 w-1 rounded-full bg-[#D9A404]" />
              <span className="h-1 w-1 rounded-full bg-[#D9A404]" />
              <span className="h-6 w-6 rounded-full border border-dashed border-[#276132]" />
              <span className="h-1 w-1 rounded-full bg-[#D9A404]" />
              <span className="h-1 w-1 rounded-full bg-[#D9A404]" />
            </div>
            <p className="mx-auto max-w-xl font-['Inter'] leading-relaxed text-[#3A3229]/80">
             View or cancel your orders anytime from here.
            </p>
          </div>
          <div
            className={`space-y-6 transition-opacity ${
              isPlaceholderData ? "opacity-60" : ""
            }`}
            aria-busy={isPending || isPlaceholderData}
          >
            {isPending &&
              Array.from({ length: SKELETON_COUNT }, (_, index) => (
                <OrderCardSkeleton key={index} />
              ))}

            {isError && (
              <div role="alert" className="py-12 text-center">
                <h2 className="text-xl font-semibold text-[#163B22]">
                  Could not load your orders
                </h2>

                <p className="mt-2 text-sm text-gray-600">
                  Please check your connection and try again.
                </p>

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
              <div className="rounded-lg border border-dashed border-[#276132]/25 bg-white px-6 py-14 text-center">
                <PackageOpen className="mx-auto h-10 w-10 text-[#276132]" />

                <h2 className="mt-4 font-['Fraunces'] text-xl font-bold text-[#163B22]">
                  No orders yet
                </h2>

                <p className="mt-2 text-sm text-gray-600">
                  When you place an order it will show up here.
                </p>

                <Link
                  to="/products"
                  className="mt-6 inline-flex rounded-full bg-[#D9A404] px-6 py-3 text-sm font-bold text-[#163B22] transition-colors hover:bg-[#276132] hover:text-white"
                >
                  Browse Products
                </Link>
              </div>
            )}

            {!isError &&
              orders.map((order) => <OrderCard key={order.id} order={order} />)}
          </div>

          {pages > 1 && (
            <nav
              className="mt-8 flex items-center justify-center gap-4"
              aria-label="Orders pages"
            >
              <Button
                type="button"
                variant="outline"
                disabled={page <= 1}
                onClick={() => goToPage(page - 1)}
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </Button>

              <span className="font-['Inter'] text-sm text-[#3A3229]/70">
                Page {page} of {pages}
              </span>

              <Button
                type="button"
                variant="outline"
                disabled={page >= pages}
                onClick={() => goToPage(page + 1)}
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </Button>
            </nav>
          )}
        </div>
      </section>
    </PageContent>
  )
}

export default Orders