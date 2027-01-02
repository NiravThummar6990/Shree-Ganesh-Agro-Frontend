import { useState } from "react"
import { useSearchParams } from "react-router-dom"
import { Download, Eye, FileText, Link2, Printer, Search, Share2, XCircle } from "lucide-react"
import { toast } from "sonner"

import AdminPageHeader from "@/components/admin/admin-page-header"
import OrderInvoiceDialog from "@/components/order-invoice-dialog"
import OrderStatusBadge from "@/components/order-status-badge"
import OrderTimeline from "@/components/order-timeline"
import PaginationNav from "@/components/pagination-nav"
import PdfViewerDialog from "@/components/pdf-viewer-dialog"
import ShoppingCartIcon from "@/components/ui/shopping-cart-icon"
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
import { ORDER_STATUSES } from "@/features/orders/order-status"
import type { OrderStatus } from "@/features/orders/order.types"
import { useDebouncedValue } from "@/hooks/use-debounced-value"
import { useAppLanguage } from "@/i18n"
import { getErrorMessage } from "@/lib/errors"
import { formatDateTime, formatPrice } from "@/lib/format"
import {
  buildOrderBillPdfBlob,
  downloadOrderBillPdf,
  printOrderBill,
} from "@/lib/invoice"

const PAGE_SIZE = 10

const isOrderStatus = (value: string | null): value is OrderStatus =>
  ORDER_STATUSES.includes(value as OrderStatus)

export default function AdminOrders() {
  const { t, isGu, localizeText, localizeUnit } = useAppLanguage()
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
  const [pendingStatusChange, setPendingStatusChange] = useState<{
    order: AdminOrder
    nextStatus: OrderStatus
  } | null>(null)
  const [pdfPreviewOrder, setPdfPreviewOrder] = useState<AdminOrder | null>(
    null
  )
  const [invoiceOrder, setInvoiceOrder] = useState<AdminOrder | null>(null)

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

  const copyDriverDeliveryLink = (order: AdminOrder) => {
    if (!order.driverToken) return
    const url = `${window.location.origin}/deliver/${order.driverToken}`
    navigator.clipboard.writeText(url)
    toast.success(
      isGu
        ? `ડ્રાઇવર OTP લિંક કોપી થઈ (${order.orderNumber})`
        : `Driver OTP link copied for ${order.orderNumber}`
    )
  }

  const getDriverWhatsAppUrl = (order: AdminOrder) => {
    if (!order.driverToken) return "#"
    const url = `${window.location.origin}/deliver/${order.driverToken}`
    const addr = order.shippingAddress
    const addressStr = [addr.addressLine, addr.city, addr.taluka, addr.district, addr.pincode]
      .filter(Boolean)
      .join(", ")
    const paymentNote =
      order.paymentMethod === "COD" && order.paymentStatus !== "Paid"
        ? `Collect Cash (COD): ₹${order.totalAmount.toLocaleString("en-IN")}`
        : `Paid Online ✓`
    const text = [
      `Shree Ganesh Agro Delivery`,
      `Order: ${order.orderNumber}`,
      `Customer: ${addr.fullName} (${addr.phone})`,
      `Address: ${addressStr}`,
      paymentNote,
      `Verify Customer 4-Digit OTP here before handing over parcel:`,
      url,
    ].join("\n")
    return `https://wa.me/?text=${encodeURIComponent(text)}`
  }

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
          toast.success(
            `${order.orderNumber} → ${t(`orders.statuses.${nextStatus}`)}`
          )
          if (selectedOrder?.id === order.id) {
            setSelectedOrder(updated)
          }
          onDone?.()
        },
        onError: (err) => {
          toast.error(getErrorMessage(err, t("common.somethingWrong")))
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

    if (nextStatus === "Cancelled") {
      executeStatusChange(order, nextStatus)
      return
    }

    setPendingStatusChange({ order, nextStatus })
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        icon={ShoppingCartIcon}
        title={t("admin.orders.title")}
        subtitle={t("admin.orders.subtitle")}
        actions={
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#3A3229]/50" />
            <Input
              type="search"
              value={searchText}
              onChange={(e) => {
                setSearchText(e.target.value)
                setPage(1)
              }}
              placeholder={t("admin.orders.searchPlaceholder")}
              className="bg-white pl-9"
            />
          </div>
        }
      />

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
            {t("admin.orders.allStatuses")}{" "}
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
              {t(`orders.statuses.${st}`)}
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
                {t("common.somethingWrong")}
              </h2>
              <Button
                type="button"
                onClick={() => void refetch()}
                className="mt-4 rounded-full bg-[#D9A404] font-semibold text-[#163B22] hover:bg-[#276132] hover:text-white"
              >
                {t("common.reset")}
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
                      {t("admin.orders.orderCol")}
                    </TableHead>
                    <TableHead className="font-semibold text-[#163B22]">
                      {t("admin.orders.customerCol")}
                    </TableHead>
                    <TableHead className="font-semibold text-[#163B22]">
                      {t("admin.orders.dateCol")}
                    </TableHead>
                    <TableHead className="font-semibold text-[#163B22]">
                      {t("admin.orders.totalCol")}
                    </TableHead>
                    <TableHead className="font-semibold text-[#163B22]">
                      {t("admin.orders.statusCol")}
                    </TableHead>
                    <TableHead className="text-right font-semibold text-[#163B22]">
                      {t("admin.orders.actionsCol")}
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
                        {t("common.noData")}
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
                              {order.items.length} {t("common.qty")} ·{" "}
                              {t(`orders.paymentLabels.${order.paymentMethod}`)}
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
                                {t(`orders.paymentStatuses.${order.paymentStatus}`)}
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
                                  {t(`orders.statuses.${nextForward}`)}
                                </Button>
                              )}

                              {order.status === "Shipped" && order.driverToken && (
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="outline"
                                  title={
                                    isGu
                                      ? "ડ્રાઇવર OTP લિંક કોપી કરો"
                                      : "Copy Driver OTP Link"
                                  }
                                  onClick={() => copyDriverDeliveryLink(order)}
                                  className="border-[#276132]/30 bg-[#EAF7DD]/70 text-[#163B22] hover:bg-[#276132] hover:text-white"
                                >
                                  <Link2 className="mr-1 h-3.5 w-3.5" />
                                  {isGu ? "ડ્રાઇવર લિંક" : "Driver Link"}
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
                                {t("admin.orders.viewDetails")}
                              </Button>

                              <Button
                                type="button"
                                size="icon-sm"
                                variant="outline"
                                title={t("orders.viewPrintBill")}
                                aria-label={`${t("orders.viewPrintBill")} ${order.orderNumber}`}
                                onClick={() => setInvoiceOrder(order)}
                                className="border-[#276132]/25 text-[#163B22] hover:bg-[#EAF7DD]"
                              >
                                <FileText className="h-3.5 w-3.5" />
                              </Button>

                              <Button
                                type="button"
                                size="icon-sm"
                                variant="outline"
                                title={t("common.printBill")}
                                aria-label={`${t("common.printBill")} ${order.orderNumber}`}
                                onClick={() => printOrderBill(order)}
                                className="border-[#276132]/25 text-[#163B22] hover:bg-[#EAF7DD]"
                              >
                                <Printer className="h-3.5 w-3.5" />
                              </Button>

                              <Button
                                type="button"
                                size="icon-sm"
                                variant="outline"
                                title={t("common.downloadPdf")}
                                aria-label={`${t("common.downloadPdf")} ${order.orderNumber}`}
                                onClick={() => downloadOrderBillPdf(order)}
                                className="border-[#D9A404]/50 bg-[#FAF3E4] text-[#163B22] hover:bg-[#D9A404]"
                              >
                                <Download className="h-3.5 w-3.5" />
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
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          {selectedOrder && (
            <>
              <DialogHeader>
                <div className="flex flex-wrap items-center justify-between gap-2 pr-6">
                  <div>
                    <DialogTitle className="font-heading text-xl text-[#163B22]">
                      {selectedOrder.orderNumber}
                    </DialogTitle>
                    <DialogDescription>
                      {t("orders.placedOn", {
                        date: formatDateTime(selectedOrder.createdAt),
                      })}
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
                      {t("orders.shippingAddress")}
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
                          `${isGu ? "તા." : "Ta:"} ${selectedOrder.shippingAddress.taluka}`,
                        selectedOrder.shippingAddress.district &&
                          `${isGu ? "જિ." : "Dist:"} ${selectedOrder.shippingAddress.district}`,
                        localizeText(selectedOrder.shippingAddress.state),
                      ]
                        .filter(Boolean)
                        .join(", ")}{" "}
                      - {selectedOrder.shippingAddress.pincode}
                    </p>
                    <p className="mt-1 text-xs font-medium text-[#163B22]">
                      {t("invoice.phone")}: {selectedOrder.shippingAddress.phone}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-semibold tracking-wider text-[#B5651D] uppercase">
                      {t("orders.paymentMethod")}
                    </p>
                    <p className="mt-1.5 font-medium text-[#163B22]">
                      {t(`orders.paymentLabels.${selectedOrder.paymentMethod}`)}
                    </p>
                    <p className="text-xs text-[#3A3229]/75">
                      {t("orders.paymentStatus")}:{" "}
                      {t(`orders.paymentStatuses.${selectedOrder.paymentStatus}`)}
                    </p>
                    {selectedOrder.customer?.email && (
                      <p className="mt-1 text-xs text-[#3A3229]/75">
                        {selectedOrder.customer.email}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <p className="mb-2 text-xs font-semibold tracking-wider text-[#B5651D] uppercase">
                    {t("orders.itemsHeading")}
                  </p>
                  <div className="divide-y divide-[#276132]/10 rounded-xl border border-[#276132]/15">
                    {selectedOrder.items.map((item) => {
                      const itemName = localizeText(item.name, item.nameGu)
                      const itemUnit = localizeUnit(item.unit, item.unitGu)
                      return (
                        <div
                          key={item.id}
                          className="flex items-center gap-3 p-3"
                        >
                          <img
                            src={item.image}
                            alt={itemName}
                            className="h-12 w-12 shrink-0 rounded border object-cover"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="truncate font-semibold text-[#163B22]">
                              {itemName}
                            </p>
                            <p className="text-xs text-[#3A3229]/65">
                              {item.quantity} × {formatPrice(item.price)} (
                              {itemUnit})
                            </p>
                          </div>
                          <span className="font-mono font-semibold text-[#276132]">
                            {formatPrice(item.subTotal)}
                          </span>
                        </div>
                      )
                    })}
                  </div>
                </div>

                <div className="space-y-1.5 rounded-xl border border-[#276132]/15 p-4 text-sm">
                  <div className="flex justify-between text-[#3A3229]/75">
                    <span>{t("common.subtotal")}</span>
                    <span>{formatPrice(selectedOrder.subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-[#3A3229]/75">
                    <span>{t("common.deliveryFee")}</span>
                    <span>
                      {selectedOrder.deliveryFee === 0
                        ? t("common.free")
                        : formatPrice(selectedOrder.deliveryFee)}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-dashed border-[#276132]/20 pt-2 text-base font-bold text-[#163B22]">
                    <span>{t("common.total")}</span>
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
                      onClick={() => printOrderBill(selectedOrder)}
                    >
                      <Printer className="mr-2 h-4 w-4" />
                      {t("common.printBill")}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setInvoiceOrder(selectedOrder)}
                      className="border-[#276132]/25 text-[#163B22] hover:bg-[#EAF7DD]"
                    >
                      <FileText className="mr-2 h-4 w-4 text-[#276132]" />
                      {t("orders.viewPrintBill")}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setPdfPreviewOrder(selectedOrder)}
                      className="border-[#276132]/25 text-[#163B22] hover:bg-[#EAF7DD]"
                    >
                      <Eye className="mr-2 h-4 w-4 text-[#276132]" />
                      {t("common.viewPdf")}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => downloadOrderBillPdf(selectedOrder)}
                      className="border-[#D9A404]/50 bg-[#FAF3E4] text-[#163B22] hover:bg-[#D9A404]"
                    >
                      <Download className="mr-2 h-4 w-4" />
                      {t("common.downloadPdf")}
                    </Button>
                    {selectedOrder.status === "Shipped" &&
                      selectedOrder.driverToken && (
                        <>
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => copyDriverDeliveryLink(selectedOrder)}
                            className="border-[#276132]/30 bg-[#EAF7DD] text-[#163B22] hover:bg-[#276132] hover:text-white"
                          >
                            <Link2 className="mr-2 h-4 w-4" />
                            {isGu ? "ડ્રાઇવર OTP લિંક કોપી" : "Copy Driver Link"}
                          </Button>
                          <a
                            href={getDriverWhatsAppUrl(selectedOrder)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#128C7E]/30 bg-[#DCFCE7] px-3 text-xs font-semibold text-[#163B22] transition hover:bg-[#128C7E] hover:text-white"
                          >
                            <Share2 className="h-3.5 w-3.5" />
                            {isGu ? "ડ્રાઇવરને WhatsApp કરો" : "WhatsApp Driver"}
                          </a>
                        </>
                      )}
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
                          {t(`orders.statuses.${nextStatus}`)}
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
              {t("orders.statuses.Shipped")} — {orderToShip?.orderNumber}
            </DialogTitle>
            <DialogDescription>
              {t("admin.orders.verifyOtpHint")}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <Label htmlFor="ship-courier">
                {t("admin.orders.courierName")}
              </Label>
              <Input
                id="ship-courier"
                value={courierName}
                onChange={(e) => setCourierName(e.target.value)}
                placeholder="Local Van, India Post, Delhivery"
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="ship-tracking">
                {t("admin.orders.trackingNumber")}
              </Label>
              <Input
                id="ship-tracking"
                value={trackingNumber}
                onChange={(e) => setTrackingNumber(e.target.value)}
                placeholder="SGA-TRK-1042"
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
              {t("common.cancel")}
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
              {t("admin.orders.saveStatus")}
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
              {t("orders.statuses.Delivered")} — {orderToDeliver?.orderNumber}
            </DialogTitle>
            <DialogDescription>
              {t("admin.orders.verifyOtpHint")}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="delivery-otp">
                {t("admin.orders.verifyOtpLabel")}
              </Label>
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
                placeholder="4829"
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
              <span>
                {isGu
                  ? "OTP વગર સીધું પૂર્ણ કરો (દુકાનેથી પિકઅપ / કન્ફર્મ ડિલિવરી)"
                  : "Complete directly without OTP (shop pickup / confirmed delivery)"}
              </span>
            </label>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOrderToDeliver(null)}
            >
              {t("common.cancel")}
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
              {t("orders.statuses.Delivered")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <OrderInvoiceDialog
        order={invoiceOrder}
        open={Boolean(invoiceOrder)}
        onOpenChange={(open) => {
          if (!open) setInvoiceOrder(null)
        }}
      />

      <PdfViewerDialog
        open={Boolean(pdfPreviewOrder)}
        onOpenChange={(open) => {
          if (!open) setPdfPreviewOrder(null)
        }}
        title={
          pdfPreviewOrder
            ? `${t("invoice.pdfTitlePrefix")} — ${pdfPreviewOrder.orderNumber}`
            : t("invoice.pdfTitlePrefix")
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
            <AlertDialogTitle>{t("orders.cancelDialogTitle")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("orders.cancelDialogDesc", {
                number: orderToCancel?.orderNumber ?? "",
              })}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("orders.keepOrder")}</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (orderToCancel) {
                  handleStatusChange(orderToCancel, "Cancelled")
                  setOrderToCancel(null)
                }
              }}
              className="bg-[#C1440E] text-white hover:bg-[#a53311]"
            >
              {t("orders.confirmCancel")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog
        open={Boolean(pendingStatusChange)}
        onOpenChange={(open) => {
          if (!open && !mutation.isPending) setPendingStatusChange(null)
        }}
      >
        <AlertDialogContent className="border-[#276132]/20 bg-white sm:rounded-xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-heading text-xl text-[#163B22]">
              {isGu ? "ઓર્ડર સ્ટેટસ બદલવાની પુષ્ટિ કરો" : "Confirm Order Status Update"}
            </AlertDialogTitle>
            <AlertDialogDescription className="text-sm leading-relaxed text-[#3A3229]/80">
              {pendingStatusChange &&
                (isGu
                  ? `શું તમે ઓર્ડર ${pendingStatusChange.order.orderNumber} નું સ્ટેટસ "${t(`orders.statuses.${pendingStatusChange.order.status}`)}" થી "${t(`orders.statuses.${pendingStatusChange.nextStatus}`)}" કરવા માંગો છો?`
                  : `Are you sure you want to update order ${pendingStatusChange.order.orderNumber} from "${t(`orders.statuses.${pendingStatusChange.order.status}`)}" to "${t(`orders.statuses.${pendingStatusChange.nextStatus}`)}"?`)}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-2">
            <AlertDialogCancel
              disabled={mutation.isPending}
              className="border-[#276132]/30 hover:bg-[#EAF7DD] hover:text-[#163B22]"
            >
              {t("common.cancel")}
            </AlertDialogCancel>
            <AlertDialogAction
              disabled={mutation.isPending}
              onClick={() => {
                if (pendingStatusChange) {
                  executeStatusChange(
                    pendingStatusChange.order,
                    pendingStatusChange.nextStatus,
                    undefined,
                    () => setPendingStatusChange(null)
                  )
                }
              }}
              className="bg-[#163B22] font-semibold text-white hover:bg-[#276132]"
            >
              {isGu ? "પુષ્ટિ કરો" : "Confirm"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
