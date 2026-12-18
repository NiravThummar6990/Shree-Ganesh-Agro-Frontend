import { useState } from "react"
import { useSearchParams } from "react-router-dom"
import { Download, Eye, Printer, Search, XCircle } from "lucide-react"
import { toast } from "sonner"

import OrderStatusBadge from "@/components/order-status-badge"
import OrderTimeline from "@/components/order-timeline"
import PaginationNav from "@/components/pagination-nav"
import PdfViewerDialog from "@/components/pdf-viewer-dialog"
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
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { TableRowsSkeleton } from "@/components/ui/page-loader"
import type { UpdateOrderStatusExtra } from "@/features/admin/admin.api"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import type { AdminOrder } from "@/features/admin/admin.types"
import {
  useAdminOrders,
  useAdminStats,
  useUpdateOrderStatus,
} from "@/features/admin/use-admin"
import { ORDER_STATUSES, paymentLabels } from "@/features/orders/order-status"
import type { OrderStatus } from "@/features/orders/order.types"
import { useDebouncedValue } from "@/hooks/use-debounced-value"
import { getErrorMessage } from "@/lib/errors"
import { formatDateTime, formatPrice } from "@/lib/format"
import {
  buildOrderBillPdfBlob,
  downloadOrderBillPdf,
} from "@/lib/invoice"

const PAGE_SIZE = 10

const isOrderStatus = (value: string | null): value is OrderStatus =>
  ORDER_STATUSES.includes(value as OrderStatus)

export default function AdminOrders() {
  const [searchParams, setSearchParams] = useSearchParams()
  const statusParam = searchParams.get("status")
  const qParam = searchParams.get("q") ?? ""
  const status = isOrderStatus(statusParam) ? statusParam : undefined

  const [searchText, setSearchText] = useState(qParam)
  const [prevQParam, setPrevQParam] = useState(qParam)
  const [page, setPage] = useState(1)
  const [selectedOrder, setSelectedOrder] = useState<AdminOrder | null>(null)
  const [orderToCancel, setOrderToCancel] = useState<AdminOrder | null>(null)
  const [orderToShip, setOrderToShip] = useState<AdminOrder | null>(null)
  const [courierName, setCourierName] = useState("")
  const [trackingNumber, setTrackingNumber] = useState("")
  const [orderToDeliver, setOrderToDeliver] = useState<AdminOrder | null>(null)
  const [deliveryOtp, setDeliveryOtp] = useState("")
  const [skipOtp, setSkipOtp] = useState(false)
  const [pdfPreviewOrder, setPdfPreviewOrder] = useState<AdminOrder | null>(
    null
  )

  if (prevQParam !== qParam) {
    setPrevQParam(qParam)
    setSearchText(qParam)
  }

  const search = useDebouncedValue(searchText.trim(), 300)

  const { data, isPending, isError, isPlaceholderData, refetch } =
    useAdminOrders({
      page,
      limit: PAGE_SIZE,
      status,
      q: search || undefined,
    })
  const { data: stats } = useAdminStats()
  const mutation = useUpdateOrderStatus()

  const orders = data?.data ?? []

  const selectStatus = (next: string) => {
    const nextParams = new URLSearchParams(searchParams)
    if (next === "ALL") nextParams.delete("status")
    else nextParams.set("status", next)
    setSearchParams(nextParams)
    setPage(1)
  }

  const executeStatusChange = (
    order: AdminOrder,
    nextStatus: OrderStatus,
    extra?: UpdateOrderStatusExtra,
    onDone?: () => void
  ) => {
    mutation.mutate(
      { orderId: order.id, status: nextStatus, extra },
      {
        onSuccess: (updated) => {
          toast.success(`Order ${order.orderNumber} marked as ${nextStatus}`)
          if (selectedOrder?.id === order.id) {
            setSelectedOrder(updated)
          }
          onDone?.()
        },
        onError: (err) => {
          toast.error(getErrorMessage(err, "Could not update order status."))
        },
      }
    )
  }

  const handleStatusChange = (order: AdminOrder, nextStatus: OrderStatus) => {
    if (nextStatus === "Shipped") {
      setCourierName(order.courierName ?? "")
      setTrackingNumber(order.trackingNumber ?? "")
      setOrderToShip(order)
      return
    }

    if (nextStatus === "Delivered") {
      setDeliveryOtp("")
      setSkipOtp(false)
      setOrderToDeliver(order)
      return
    }

    executeStatusChange(order, nextStatus)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-[#163B22] sm:text-3xl">
            Customer Orders
          </h1>
          <p className="text-sm text-[#3A3229]/70">
            Review orders, confirm new purchases, and update delivery progress.
          </p>
        </div>

        <div className="relative w-full sm:w-72 sm:shrink-0">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#3A3229]/50" />
          <Input
            type="search"
            value={searchText}
            onChange={(e) => {
              setSearchText(e.target.value)
              setPage(1)
            }}
            placeholder="Search order number (SGA-...)"
            className="bg-white pl-9"
          />
        </div>
      </div>

      {/* Status Filter Tabs (single row) */}
      <Tabs
        value={status ?? "ALL"}
        onValueChange={selectStatus}
        className="w-full overflow-x-auto pb-1"
      >
        <TabsList className="inline-flex h-auto w-max flex-nowrap items-center justify-start gap-1 whitespace-nowrap border border-[#194023]/15 bg-white p-1">
          <TabsTrigger
            value="ALL"
            className="shrink-0 whitespace-nowrap px-3 py-1.5 text-xs"
          >
            All{" "}
            {stats?.orders.total !== undefined && (
              <span className="ml-1 opacity-70">({stats.orders.total})</span>
            )}
          </TabsTrigger>
          {ORDER_STATUSES.map((st) => (
            <TabsTrigger
              key={st}
              value={st}
              className="shrink-0 whitespace-nowrap px-3 py-1.5 text-xs"
            >
              {st}
              {stats?.orders.byStatus[st] !== undefined && (
                <span className="ml-1 opacity-70">
                  ({stats.orders.byStatus[st]})
                </span>
              )}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {/* Orders Table */}
      <Card className="overflow-hidden border-[#276132]/15 bg-white shadow-sm">
        <CardContent className="p-0">
          {isError ? (
            <div role="alert" className="py-12 text-center">
              <h2 className="font-heading text-xl font-semibold text-[#163B22]">
                Could not load orders
              </h2>
              <Button
                type="button"
                onClick={() => void refetch()}
                className="mt-4 rounded-full bg-[#D9A404] font-semibold text-[#163B22] hover:bg-[#276132] hover:text-white"
              >
                Try again
              </Button>
            </div>
          ) : (
            <div
              className={`overflow-x-auto transition-opacity ${
                isPlaceholderData ? "opacity-60" : ""
              }`}
            >
              <Table>
                <TableHeader className="bg-[#F3F7F2]">
                  <TableRow>
                    <TableHead className="font-semibold text-[#163B22]">
                      Order ID
                    </TableHead>
                    <TableHead className="font-semibold text-[#163B22]">
                      Customer
                    </TableHead>
                    <TableHead className="font-semibold text-[#163B22]">
                      Date
                    </TableHead>
                    <TableHead className="font-semibold text-[#163B22]">
                      Total
                    </TableHead>
                    <TableHead className="font-semibold text-[#163B22]">
                      Status
                    </TableHead>
                    <TableHead className="text-right font-semibold text-[#163B22]">
                      Actions
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isPending && <TableRowsSkeleton rows={5} columns={6} />}

                  {!isPending && orders.length === 0 && (
                    <TableRow>
                      <TableCell
                        colSpan={6}
                        className="py-12 text-center text-sm text-[#3A3229]/60"
                      >
                        No orders match your filters.
                      </TableCell>
                    </TableRow>
                  )}

                  {!isPending &&
                    orders.map((order) => {
                      const nextForward = order.nextStatuses.find(
                        (s) => s !== "Cancelled"
                      )
                      const canCancel = order.nextStatuses.includes("Cancelled")

                      return (
                        <TableRow key={order.id} className="hover:bg-[#F3F7F2]/50">
                          <TableCell className="font-mono text-xs font-semibold text-[#163B22]">
                            {order.orderNumber}
                            <div className="font-sans text-[11px] font-normal text-[#3A3229]/60">
                              {order.items.length} item
                              {order.items.length !== 1 ? "s" : ""} ·{" "}
                              {paymentLabels[order.paymentMethod]}
                            </div>
                          </TableCell>

                          <TableCell>
                            <div className="text-sm font-medium text-[#163B22]">
                              {order.customer?.fullName ??
                                order.shippingAddress.fullName}
                            </div>
                            <div className="text-xs text-[#3A3229]/60">
                              {order.shippingAddress.city} ·{" "}
                              {order.shippingAddress.phone}
                            </div>
                          </TableCell>

                          <TableCell className="text-xs text-[#3A3229]/75">
                            {formatDateTime(order.createdAt)}
                          </TableCell>

                          <TableCell className="font-mono text-sm font-bold text-[#276132]">
                            {formatPrice(order.totalAmount)}
                            <div>
                              <Badge
                                variant="outline"
                                className="mt-0.5 text-[10px]"
                              >
                                {order.paymentStatus}
                              </Badge>
                            </div>
                          </TableCell>

                          <TableCell>
                            <OrderStatusBadge status={order.status} />
                          </TableCell>

                          <TableCell className="text-right">
                            <div className="flex flex-wrap items-center justify-end gap-2">
                              {nextForward && (
                                <Button
                                  type="button"
                                  size="sm"
                                  disabled={mutation.isPending}
                                  onClick={() =>
                                    handleStatusChange(order, nextForward)
                                  }
                                  className="bg-[#D9A404] font-semibold text-[#163B22] hover:bg-[#276132] hover:text-white"
                                >
                                  Mark {nextForward}
                                </Button>
                              )}

                              <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                onClick={() => setSelectedOrder(order)}
                                className="border-[#276132]/25 text-[#163B22] hover:bg-[#EAF7DD]"
                              >
                                <Eye className="mr-1 h-3.5 w-3.5" />
                                Details
                              </Button>

                              {canCancel && (
                                <Button
                                  type="button"
                                  size="icon-sm"
                                  variant="outline"
                                  aria-label={`Cancel ${order.orderNumber}`}
                                  onClick={() => setOrderToCancel(order)}
                                  className="border-[#C1440E]/30 text-[#C1440E] hover:bg-[#C1440E]/10"
                                >
                                  <XCircle className="h-4 w-4" />
                                </Button>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      )
                    })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <PaginationNav
        page={page}
        pages={data?.pages ?? 0}
        onPageChange={setPage}
        label="Orders pages"
      />

      {/* Order Details Dialog */}
      <Dialog
        open={Boolean(selectedOrder)}
        onOpenChange={(open) => {
          if (!open) setSelectedOrder(null)
        }}
      >
        <DialogContent className="print-order-slip max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          {selectedOrder && (
            <>
              <DialogHeader>
                <div className="flex flex-wrap items-center justify-between gap-2 pr-6">
                  <div>
                    <DialogTitle className="font-heading text-xl text-[#163B22]">
                      Order {selectedOrder.orderNumber}
                    </DialogTitle>
                    <DialogDescription>
                      Placed on {formatDateTime(selectedOrder.createdAt)}
                    </DialogDescription>
                  </div>
                  <OrderStatusBadge status={selectedOrder.status} />
                </div>
              </DialogHeader>

              <div className="space-y-5 text-sm">
                <OrderTimeline order={selectedOrder} viewer="admin" />

                <div className="grid gap-4 rounded-xl bg-[#F3F7F2] p-4 sm:grid-cols-2">
                  <div>
                    <p className="text-xs font-semibold tracking-wider text-[#B5651D] uppercase">
                      Customer &amp; Delivery Address
                    </p>
                    <p className="mt-1.5 font-semibold text-[#163B22]">
                      {selectedOrder.shippingAddress.fullName}
                    </p>
                    <p className="text-xs text-[#3A3229]/80">
                      {selectedOrder.shippingAddress.addressLine}
                    </p>
                    <p className="text-xs text-[#3A3229]/80">
                      {[
                        selectedOrder.shippingAddress.city,
                        selectedOrder.shippingAddress.taluka &&
                          `Ta: ${selectedOrder.shippingAddress.taluka}`,
                        selectedOrder.shippingAddress.district &&
                          `Dist: ${selectedOrder.shippingAddress.district}`,
                        selectedOrder.shippingAddress.state,
                      ]
                        .filter(Boolean)
                        .join(", ")}{" "}
                      - {selectedOrder.shippingAddress.pincode}
                    </p>
                    <p className="mt-1 text-xs font-medium text-[#163B22]">
                      Phone: {selectedOrder.shippingAddress.phone}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-semibold tracking-wider text-[#B5651D] uppercase">
                      Payment Information
                    </p>
                    <p className="mt-1.5 font-medium text-[#163B22]">
                      {paymentLabels[selectedOrder.paymentMethod]}
                    </p>
                    <p className="text-xs text-[#3A3229]/75">
                      Payment Status: {selectedOrder.paymentStatus}
                    </p>
                    {selectedOrder.customer?.email && (
                      <p className="mt-1 text-xs text-[#3A3229]/75">
                        Account: {selectedOrder.customer.email}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <p className="mb-2 text-xs font-semibold tracking-wider text-[#B5651D] uppercase">
                    Ordered Items
                  </p>
                  <div className="divide-y divide-[#276132]/10 rounded-xl border border-[#276132]/15">
                    {selectedOrder.items.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center gap-3 p-3"
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-12 w-12 shrink-0 rounded border object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-semibold text-[#163B22]">
                            {item.name}
                          </p>
                          <p className="text-xs text-[#3A3229]/65">
                            {item.quantity} × {formatPrice(item.price)} (
                            {item.unit})
                          </p>
                        </div>
                        <span className="font-mono font-semibold text-[#276132]">
                          {formatPrice(item.subTotal)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5 rounded-xl border border-[#276132]/15 p-4 text-sm">
                  <div className="flex justify-between text-[#3A3229]/75">
                    <span>Subtotal</span>
                    <span>{formatPrice(selectedOrder.subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-[#3A3229]/75">
                    <span>Delivery Fee</span>
                    <span>
                      {selectedOrder.deliveryFee === 0
                        ? "FREE"
                        : formatPrice(selectedOrder.deliveryFee)}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-dashed border-[#276132]/20 pt-2 text-base font-bold text-[#163B22]">
                    <span>Total Amount</span>
                    <span className="font-mono">
                      {formatPrice(selectedOrder.totalAmount)}
                    </span>
                  </div>
                </div>

                <div className="no-print flex flex-wrap items-center justify-between gap-2 pt-2">
                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => window.print()}
                    >
                      <Printer className="mr-2 h-4 w-4" />
                      Print Bill
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setPdfPreviewOrder(selectedOrder)}
                      className="border-[#276132]/25 text-[#163B22] hover:bg-[#EAF7DD]"
                    >
                      <Eye className="mr-2 h-4 w-4 text-[#276132]" />
                      View PDF
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => downloadOrderBillPdf(selectedOrder)}
                      className="border-[#D9A404]/50 bg-[#FAF3E4] text-[#163B22] hover:bg-[#D9A404]"
                    >
                      <Download className="mr-2 h-4 w-4" />
                      Download PDF
                    </Button>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {selectedOrder.nextStatuses
                      .filter((s) => s !== "Cancelled")
                      .map((nextStatus) => (
                        <Button
                          key={nextStatus}
                          type="button"
                          disabled={mutation.isPending}
                          onClick={() =>
                            handleStatusChange(selectedOrder, nextStatus)
                          }
                          className="bg-[#D9A404] font-semibold text-[#163B22] hover:bg-[#276132] hover:text-white"
                        >
                          Mark as {nextStatus}
                        </Button>
                      ))}
                  </div>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Dispatch Order (Shipped) Dialog */}
      <Dialog
        open={Boolean(orderToShip)}
        onOpenChange={(open) => {
          if (!open) setOrderToShip(null)
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-heading text-[#163B22]">
              Dispatch Order {orderToShip?.orderNumber}
            </DialogTitle>
            <DialogDescription>
              Marking this order as Shipped automatically generates a 4-digit
              Delivery OTP for the customer.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <Label htmlFor="ship-courier">Courier / Delivery Partner (optional)</Label>
              <Input
                id="ship-courier"
                value={courierName}
                onChange={(e) => setCourierName(e.target.value)}
                placeholder="e.g. Local Agro Van, India Post, Delhivery"
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="ship-tracking">Tracking ID (optional)</Label>
              <Input
                id="ship-tracking"
                value={trackingNumber}
                onChange={(e) => setTrackingNumber(e.target.value)}
                placeholder="e.g. SGA-TRK-1042"
                className="mt-1"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOrderToShip(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              disabled={mutation.isPending}
              onClick={() => {
                if (orderToShip) {
                  executeStatusChange(
                    orderToShip,
                    "Shipped",
                    {
                      courierName: courierName.trim(),
                      trackingNumber: trackingNumber.trim(),
                    },
                    () => setOrderToShip(null)
                  )
                }
              }}
              className="bg-[#163B22] font-semibold text-white hover:bg-[#276132]"
            >
              Confirm &amp; Generate OTP
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Verify Delivery OTP Dialog */}
      <Dialog
        open={Boolean(orderToDeliver)}
        onOpenChange={(open) => {
          if (!open) setOrderToDeliver(null)
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-heading text-[#163B22]">
              Verify Delivery — {orderToDeliver?.orderNumber}
            </DialogTitle>
            <DialogDescription>
              Ask the customer for the 4-digit Delivery OTP shown on their My
              Orders page to confirm delivery.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="delivery-otp">Customer 4-Digit Delivery OTP</Label>
              <Input
                id="delivery-otp"
                type="text"
                inputMode="numeric"
                maxLength={4}
                disabled={skipOtp}
                value={deliveryOtp}
                onChange={(e) =>
                  setDeliveryOtp(e.target.value.replace(/\D/g, "").slice(0, 4))
                }
                placeholder="e.g. 4829"
                className="mt-1 h-11 font-mono text-lg tracking-[0.25em]"
              />
            </div>
            <label className="flex cursor-pointer items-center gap-2 text-xs text-[#3A3229]/80">
              <input
                type="checkbox"
                checked={skipOtp}
                onChange={(e) => setSkipOtp(e.target.checked)}
                className="h-4 w-4 accent-[#163B22]"
              />
              <span>Complete directly without OTP (shop pickup / manual override)</span>
            </label>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOrderToDeliver(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              disabled={
                mutation.isPending || (!skipOtp && deliveryOtp.length !== 4)
              }
              onClick={() => {
                if (orderToDeliver) {
                  executeStatusChange(
                    orderToDeliver,
                    "Delivered",
                    skipOtp ? { skipOtp: true } : { deliveryOtp },
                    () => setOrderToDeliver(null)
                  )
                }
              }}
              className="bg-[#276132] font-semibold text-white hover:bg-[#163B22]"
            >
              Mark as Delivered
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Cancel Order Confirmation */}
      <PdfViewerDialog
        open={Boolean(pdfPreviewOrder)}
        onOpenChange={(open) => {
          if (!open) setPdfPreviewOrder(null)
        }}
        title={
          pdfPreviewOrder
            ? `Order Invoice — ${pdfPreviewOrder.orderNumber}`
            : "Order Invoice"
        }
        filename={
          pdfPreviewOrder
            ? `Invoice-${pdfPreviewOrder.orderNumber}.pdf`
            : "Invoice.pdf"
        }
        pdfBlob={pdfPreviewOrder ? buildOrderBillPdfBlob(pdfPreviewOrder) : null}
      />

      <AlertDialog
        open={Boolean(orderToCancel)}
        onOpenChange={(open) => {
          if (!open) setOrderToCancel(null)
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancel this order?</AlertDialogTitle>
            <AlertDialogDescription>
              Order {orderToCancel?.orderNumber} will be cancelled and its items
              will return to product stock. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep order</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (orderToCancel) {
                  handleStatusChange(orderToCancel, "Cancelled")
                  setOrderToCancel(null)
                }
              }}
              className="bg-[#C1440E] text-white hover:bg-[#a53311]"
            >
              Yes, cancel order
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
