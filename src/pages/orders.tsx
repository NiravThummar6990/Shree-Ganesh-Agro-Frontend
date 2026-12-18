import { useState } from "react"
import { Link } from "react-router-dom"
import {
  CheckCircle2,
  Download,
  Eye,
  FileText,
  MapPin,
  PackageOpen,
  Star,
} from "lucide-react"
import { toast } from "sonner"

import PageContent from "@/components/layout/PageContent"
import OrderInvoiceDialog from "@/components/order-invoice-dialog"
import OrderStatusBadge from "@/components/order-status-badge"
import OrderTimeline from "@/components/order-timeline"
import PaginationNav from "@/components/pagination-nav"
import { ReviewDialog } from "@/components/product-reviews"
import { FadeIn } from "@/components/ui/motion-primitives"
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
import { paymentLabels } from "@/features/orders/order-status"
import type { Order, OrderStatus } from "@/features/orders/order.types"
import {
  useCancelOrder,
  useConfirmOrderDelivery,
  useMyOrders,
} from "@/features/orders/use-orders"
import { getErrorMessage } from "@/lib/errors"
import { formatDate, formatPrice } from "@/lib/format"
import { downloadOrderBillPdf } from "@/lib/invoice"

const ORDERS_PER_PAGE = 5
const SKELETON_COUNT = 3

const CANCELLABLE_STATUSES: OrderStatus[] = ["Pending", "Confirmed"]

type OrderCardProps = {
  order: Order
}

const OrderCard = ({ order }: OrderCardProps) => {
  const [isConfirmOpen, setIsConfirmOpen] = useState(false)
  const [isDeliveryDialogOpen, setIsDeliveryDialogOpen] = useState(false)
  const [invoiceViewMode, setInvoiceViewMode] = useState<
    "invoice" | "pdf" | null
  >(null)
  const [reviewTarget, setReviewTarget] = useState<{
    productId: string
    name: string
  } | null>(null)
  const cancelMutation = useCancelOrder()
  const confirmDeliveryMutation = useConfirmOrderDelivery()

  const canCancel = CANCELLABLE_STATUSES.includes(order.status)
  const canConfirmDelivery = order.status === "Shipped"
  const isDelivered = order.status === "Delivered"
  const { shippingAddress } = order

  const handleCancel = () => {
    cancelMutation.mutate(order.id, {
      onSuccess: () => toast.success(`Order ${order.orderNumber} cancelled`),
      onSettled: () => setIsConfirmOpen(false),
    })
  }

  const handleConfirmDelivery = () => {
    confirmDeliveryMutation.mutate(order.id, {
      onSuccess: () =>
        toast.success(`Thank you! Order ${order.orderNumber} marked delivered.`),
      onError: (err) =>
        toast.error(getErrorMessage(err, "Could not confirm delivery.")),
      onSettled: () => setIsDeliveryDialogOpen(false),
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

        <OrderStatusBadge status={order.status} />
      </header>

      <div className="border-b border-[#276132]/10 px-4 py-3.5 sm:px-6">
        <OrderTimeline order={order} viewer="customer" />
      </div>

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

            <div className="flex shrink-0 flex-col items-end gap-1.5">
              <p className="font-['Inter'] text-sm font-semibold text-[#276132]">
                {formatPrice(item.subTotal)}
              </p>
              {isDelivered && (
                <Button
                  type="button"
                  size="xs"
                  variant="outline"
                  onClick={() =>
                    setReviewTarget({
                      productId: item.productId,
                      name: item.name,
                    })
                  }
                  className="gap-1 border-[#D9A404]/50 bg-[#FAF3E4] text-[11px] font-semibold text-[#163B22] hover:bg-[#D9A404]"
                >
                  <Star className="h-3 w-3 fill-[#D9A404] text-[#D9A404]" />
                  Rate &amp; Review
                </Button>
              )}
            </div>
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
              {[
                shippingAddress.city,
                shippingAddress.taluka && `Ta: ${shippingAddress.taluka}`,
                shippingAddress.district && `Dist: ${shippingAddress.district}`,
                shippingAddress.state,
              ]
                .filter(Boolean)
                .join(", ")}{" "}
              - {shippingAddress.pincode}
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

      <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-[#276132]/10 px-4 py-3 sm:px-6">
        {cancelMutation.isError ? (
          <p role="alert" className="font-['Inter'] text-xs text-red-700">
            {getErrorMessage(cancelMutation.error, "Could not cancel order.")}
          </p>
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => setInvoiceViewMode("invoice")}
              className="gap-1.5 border-[#276132]/25 text-[#163B22] hover:bg-[#EAF7DD]"
            >
              <FileText className="h-3.5 w-3.5" />
              View / Print Bill
            </Button>

            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => setInvoiceViewMode("pdf")}
              className="gap-1.5 border-[#276132]/25 bg-white text-[#163B22] hover:bg-[#EAF7DD]"
            >
              <Eye className="h-3.5 w-3.5 text-[#276132]" />
              View PDF
            </Button>

            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => downloadOrderBillPdf(order)}
              className="gap-1.5 border-[#D9A404]/50 bg-[#FAF3E4] text-[#163B22] hover:bg-[#D9A404]"
            >
              <Download className="h-3.5 w-3.5" />
              Download PDF
            </Button>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2">
          {canConfirmDelivery && (
            <Button
              type="button"
              onClick={() => setIsDeliveryDialogOpen(true)}
              className="gap-1.5 bg-[#276132] font-semibold text-white hover:bg-[#163B22]"
            >
              <CheckCircle2 className="h-4 w-4" />
              I Received This Order
            </Button>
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
        </div>
      </footer>

      <OrderInvoiceDialog
        order={order}
        open={Boolean(invoiceViewMode)}
        initialView={invoiceViewMode ?? "invoice"}
        onOpenChange={(open) => {
          if (!open) setInvoiceViewMode(null)
        }}
      />

      <AlertDialog
        open={isDeliveryDialogOpen}
        onOpenChange={setIsDeliveryDialogOpen}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirm order delivery?</AlertDialogTitle>
            <AlertDialogDescription>
              Confirm that you received order {order.orderNumber}. After
              confirming, you can rate and review the delivered products.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Not Yet</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDelivery}
              disabled={confirmDeliveryMutation.isPending}
              className="bg-[#276132] text-white hover:bg-[#163B22]"
            >
              {confirmDeliveryMutation.isPending
                ? "Confirming..."
                : "Yes, Received"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {reviewTarget && (
        <ReviewDialog
          open={Boolean(reviewTarget)}
          onOpenChange={(open) => {
            if (!open) setReviewTarget(null)
          }}
          productId={reviewTarget.productId}
          productName={reviewTarget.name}
        />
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
              className="bg-[#C1440E] text-white hover:bg-[#a53311]"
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
          <p className="font-['Inter'] text-xs font-semibold tracking-[0.2em] text-[#B5651D] uppercase">
            My Account
          </p>

          <h1 className="mt-2 mb-8 font-['Fraunces'] text-3xl font-bold text-[#163B22] sm:text-4xl">
            My Orders
          </h1>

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
              orders.map((order, index) => (
                <FadeIn key={order.id} delay={Math.min(index, 5) * 0.06}>
                  <OrderCard order={order} />
                </FadeIn>
              ))}
          </div>

          <PaginationNav
            page={page}
            pages={pages}
            onPageChange={goToPage}
            label="Orders pages"
          />
        </div>
      </section>
    </PageContent>
  )
}

export default Orders