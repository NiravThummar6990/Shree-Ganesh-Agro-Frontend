import { useState } from "react"
import { Link } from "react-router-dom"
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  Download,
  Eye,
  FileText,
  KeyRound,
  MapPin,
  PackageCheck,
  PackageOpen,
  Printer,
  Search,
  Star,
  Truck,
} from "lucide-react"
import { toast } from "sonner"

import PageContent from "@/components/layout/PageContent"
import PageHeader from "@/components/layout/PageHeader"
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
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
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
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { submitContactInquiry } from "@/features/auth/auth.api"
import { useCurrentUser } from "@/features/auth/useCurrentUser"
import { ORDER_STATUSES } from "@/features/orders/order-status"
import type { Order, OrderStatus } from "@/features/orders/order.types"
import {
  useCancelOrder,
  useConfirmOrderDelivery,
  useMyOrders,
} from "@/features/orders/use-orders"
import { useDebouncedValue } from "@/hooks/use-debounced-value"
import { useAppLanguage } from "@/i18n"
import { getErrorMessage } from "@/lib/errors"
import { formatDate, formatPrice } from "@/lib/format"
import { downloadOrderBillPdf, printOrderBill } from "@/lib/invoice"

const ORDERS_PER_PAGE = 5
const SKELETON_COUNT = 3

const CANCELLABLE_STATUSES: OrderStatus[] = ["Pending", "Confirmed"]

type OrderCardProps = {
  order: Order
}

const OrderCard = ({ order }: OrderCardProps) => {
  const { t, isGu, localizeText, localizeUnit } = useAppLanguage()
  const { data: currentUserData } = useCurrentUser()
  const [isConfirmOpen, setIsConfirmOpen] = useState(false)
  const [isDeliveryDialogOpen, setIsDeliveryDialogOpen] = useState(false)
  const [isIssueDialogOpen, setIsIssueDialogOpen] = useState(false)
  const [issueMessage, setIssueMessage] = useState("")
  const [isSubmittingIssue, setIsSubmittingIssue] = useState(false)
  const [copiedOrderNo, setCopiedOrderNo] = useState(false)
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
  const canReportIssue =
    order.status === "Shipped" || order.status === "Delivered"
  const isDelivered = order.status === "Delivered"
  const showDeliveryOtpBanner =
    order.status !== "Delivered" &&
    order.status !== "Cancelled" &&
    Boolean(order.deliveryOtp || order.courierName || order.trackingNumber)
  const { shippingAddress } = order
  const totalQty = order.items.reduce((sum, item) => sum + item.quantity, 0)

  const handleCopyOrderNumber = () => {
    navigator.clipboard.writeText(order.orderNumber)
    setCopiedOrderNo(true)
    toast.success(isGu ? "ઓર્ડર નંબર કોપી થયો!" : "Order number copied")
    setTimeout(() => setCopiedOrderNo(false), 1500)
  }

  const handleCancel = () => {
    cancelMutation.mutate(order.id, {
      onSuccess: () => toast.success(t("orders.orderCancelled")),
      onSettled: () => setIsConfirmOpen(false),
    })
  }

  const handleConfirmDelivery = () => {
    confirmDeliveryMutation.mutate(order.id, {
      onSuccess: () =>
        toast.success(
          isGu
            ? `આભાર! ઓર્ડર ${order.orderNumber} પહોંચાડેલ તરીકે નોંધાયો.`
            : `Thank you! Order ${order.orderNumber} marked delivered.`
        ),
      onError: (err) =>
        toast.error(getErrorMessage(err, t("common.somethingWrong"))),
      onSettled: () => setIsDeliveryDialogOpen(false),
    })
  }

  const issuePresets = isGu
    ? [
        "ઓર્ડર ડિલિવર્ડ બતાવે છે પણ મને સામાન મળ્યો નથી.",
        "લાગે છે કે પાર્સલ બીજા કોઈ વ્યક્તિને આપી દેવાયું છે.",
        "પાર્સલમાં વસ્તુ ખોટી અથવા તૂટેલી આવી છે.",
      ]
    : [
        "Order shows delivered, but I have not received my parcel.",
        "Parcel seems to have been handed to someone else.",
        "Received wrong or damaged items in the parcel.",
      ]

  const handleReportIssue = async () => {
    const trimmed = issueMessage.trim()
    if (trimmed.length < 5) {
      toast.error(
        isGu
          ? "કૃપા કરીને ઓછામાં ઓછા 5 અક્ષરમાં સમસ્યા લખો."
          : "Please describe the issue in at least 5 characters."
      )
      return
    }
    const senderName =
      currentUserData?.user?.fullName || shippingAddress.fullName || "Customer"
    const senderEmail =
      currentUserData?.user?.Email || "customer-order@shreeganeshagro.com"
    try {
      setIsSubmittingIssue(true)
      await submitContactInquiry({
        name: senderName,
        email: senderEmail,
        message: `[Order Issue: ${order.orderNumber} | Phone: ${shippingAddress.phone}] ${trimmed}`,
      })
      toast.success(
        isGu
          ? "તમારી ફરિયાદ એડમિન સુધી પહોંચી ગઈ છે. અમારી ટીમ ટૂંક સમયમાં સંપર્ક કરશે."
          : "Delivery issue reported. Our store team will contact you shortly."
      )
      setIssueMessage("")
      setIsIssueDialogOpen(false)
    } catch (err) {
      toast.error(getErrorMessage(err, t("common.somethingWrong")))
    } finally {
      setIsSubmittingIssue(false)
    }
  }

  return (
    <article className="overflow-hidden rounded-xl border border-[#276132]/15 bg-white shadow-[0_8px_24px_rgba(22,59,34,0.06)] transition-shadow duration-300 hover:shadow-[0_14px_32px_rgba(22,59,34,0.1)]">
      <div className="h-1 w-full bg-gradient-to-r from-[#276132] via-[#D9A404] to-[#276132]" />

      <header className="flex flex-wrap items-start justify-between gap-3 border-b border-dashed border-[#276132]/20 bg-[#F3F7F2]/80 px-4 py-4 sm:items-center sm:px-6">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[10px] font-bold tracking-[0.18em] text-[#B5651D] uppercase">
              {t("admin.orders.orderCol")}
            </span>
            <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-[#163B22] ring-1 ring-[#276132]/15">
              {totalQty} {isGu ? "વસ્તુ" : totalQty === 1 ? "item" : "items"}
            </span>
          </div>

          <div className="mt-0.5 flex flex-wrap items-center gap-2">
            <h2 className="font-heading text-base font-bold break-all text-[#163B22] sm:text-lg">
              {order.orderNumber}
            </h2>
            <button
              type="button"
              onClick={handleCopyOrderNumber}
              aria-label={isGu ? "ઓર્ડર નંબર કોપી કરો" : "Copy order number"}
              className="inline-flex items-center gap-1 rounded-full border border-[#276132]/15 bg-white px-2 py-0.5 text-[10px] font-medium text-[#3A3229]/75 transition hover:border-[#276132]/35 hover:bg-[#EAF7DD] hover:text-[#163B22]"
            >
              {copiedOrderNo ? (
                <Check className="h-3 w-3 text-[#276132]" />
              ) : (
                <Copy className="h-3 w-3" />
              )}
              <span>{copiedOrderNo ? (isGu ? "કોપી થયું" : "Copied") : (isGu ? "કોપી" : "Copy")}</span>
            </button>
          </div>

          <p className="mt-1 text-xs text-[#3A3229]/65">
            {t("orders.placedOn", { date: formatDate(order.orderDate) })}
          </p>
        </div>

        <div className="flex flex-col items-start gap-1.5 sm:items-end">
          <OrderStatusBadge status={order.status} />
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge
              variant="outline"
              className="border-[#276132]/20 bg-white text-[10px] font-medium text-[#163B22]"
            >
              <CreditCard className="mr-1 h-2.5 w-2.5 text-[#276132]" />
              {t(`orders.paymentLabels.${order.paymentMethod}`)}
            </Badge>
            <Badge
              variant="outline"
              className={`text-[10px] font-semibold ${
                order.paymentStatus === "Paid"
                  ? "border-[#276132]/25 bg-[#EAF7DD] text-[#163B22]"
                  : order.paymentStatus === "Failed"
                    ? "border-red-200 bg-red-50 text-red-700"
                    : "border-[#D9A404]/40 bg-[#FAF3E4] text-[#8A5A00]"
              }`}
            >
              {t(`orders.paymentStatuses.${order.paymentStatus}`)}
            </Badge>
          </div>
        </div>
      </header>

      <div className="border-b border-[#276132]/10 bg-white px-4 py-3.5 sm:px-6">
        <OrderTimeline order={order} viewer="customer" />
      </div>

      {showDeliveryOtpBanner && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D9A404]/25 bg-[#FAF3E4]/75 px-4 py-2.5 text-xs sm:px-6">
          {order.deliveryOtp && (
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#D9A404]/25 text-[#163B22]">
                <KeyRound className="h-3.5 w-3.5" aria-hidden />
              </span>
              <div>
                <span className="font-semibold text-[#163B22]">
                  {isGu ? "ડિલિવરી OTP:" : "Delivery OTP:"}{" "}
                </span>
                <span className="rounded bg-white px-2 py-0.5 font-mono text-sm font-bold tracking-[0.2em] text-[#B5651D] ring-1 ring-[#D9A404]/40">
                  {order.deliveryOtp}
                </span>
                <span className="ml-2 hidden text-[11px] text-[#3A3229]/70 sm:inline">
                  {isGu
                    ? "(ડિલિવરી સમયે આપવો)"
                    : "(Share at delivery)"}
                </span>
              </div>
            </div>
          )}

          {(order.courierName || order.trackingNumber) && (
            <div className="flex flex-wrap items-center gap-2 text-[#163B22]">
              <Truck className="h-3.5 w-3.5 text-[#276132]" aria-hidden />
              {order.courierName && (
                <span className="font-medium">{order.courierName}</span>
              )}
              {order.trackingNumber && (
                <span className="rounded bg-white px-2 py-0.5 font-mono text-[11px] font-semibold ring-1 ring-[#276132]/15">
                  #{order.trackingNumber}
                </span>
              )}
            </div>
          )}
        </div>
      )}

      <div className="divide-y divide-[#276132]/10 px-4 sm:px-6">
        {order.items.map((item) => {
          const itemName = localizeText(item.name, item.nameGu)
          const itemUnit = localizeUnit(item.unit, item.unitGu)
          return (
            <div
              key={item.id}
              className="flex items-center gap-3 py-3.5 sm:gap-4"
            >
              <div className="h-14 w-14 shrink-0 overflow-hidden rounded-md border border-[#276132]/15 bg-[#FAF3E4] sm:h-16 sm:w-16">
                <img
                  src={item.image}
                  alt={itemName}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate font-heading text-sm font-bold text-[#163B22] sm:text-base">
                  {itemName}
                </p>

                <p className="mt-0.5 text-xs text-[#3A3229]/70">
                  {item.quantity} × {formatPrice(item.price)}{" "}
                  <span className="text-[#3A3229]/50">/ {itemUnit}</span>
                </p>
              </div>

              <div className="flex shrink-0 flex-col items-end gap-1.5">
                <p className="font-mono text-sm font-bold text-[#163B22] sm:text-base">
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
                        name: itemName,
                      })
                    }
                    className="gap-1 border-[#D9A404]/50 bg-[#FAF3E4] text-[11px] font-semibold text-[#163B22] hover:bg-[#D9A404]"
                  >
                    <Star className="h-3 w-3 fill-[#D9A404] text-[#D9A404]" />
                    {t("reviews.writeReview")}
                  </Button>
                )}
              </div>
            </div>
          )
        })}
      </div>

      <div className="grid gap-3 border-t border-[#276132]/10 bg-[#F9FBF8] px-4 py-4 sm:grid-cols-2 sm:gap-4 sm:px-6">
        <div className="flex items-start gap-2.5 rounded-lg border border-[#276132]/10 bg-white p-3">
          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#276132]" />

          <div className="min-w-0 text-xs leading-5 text-[#3A3229]/75">
            <p className="font-semibold text-[#163B22]">
              {shippingAddress.fullName}
            </p>
            <p>{shippingAddress.addressLine}</p>
            <p>
              {[
                shippingAddress.city,
                shippingAddress.taluka &&
                  `${isGu ? "તા." : "Ta:"} ${shippingAddress.taluka}`,
                shippingAddress.district &&
                  `${isGu ? "જિ." : "Dist:"} ${shippingAddress.district}`,
                localizeText(shippingAddress.state),
              ]
                .filter(Boolean)
                .join(", ")}{" "}
              - {shippingAddress.pincode}
            </p>
            <p className="mt-0.5 font-mono font-medium text-[#163B22]">
              {shippingAddress.phone}
            </p>
          </div>
        </div>

        <dl className="flex flex-col justify-center space-y-1.5 rounded-lg border border-[#276132]/10 bg-white p-3 text-sm">
          <div className="flex justify-between text-xs text-[#3A3229]/75">
            <dt>{t("common.subtotal")}</dt>
            <dd className="font-mono">{formatPrice(order.subtotal)}</dd>
          </div>

          <div className="flex justify-between text-xs text-[#3A3229]/75">
            <dt>{t("common.deliveryFee")}</dt>
            <dd className="font-mono">
              {order.deliveryFee === 0 ? (
                <span className="font-sans font-semibold text-[#276132]">
                  {t("common.free")}
                </span>
              ) : (
                formatPrice(order.deliveryFee)
              )}
            </dd>
          </div>

          <div className="flex justify-between border-t border-dashed border-[#276132]/15 pt-2 text-base font-bold text-[#163B22]">
            <dt>{t("common.total")}</dt>
            <dd className="font-mono text-[#B5651D]">
              {formatPrice(order.totalAmount)}
            </dd>
          </div>
        </dl>
      </div>

      <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-[#276132]/10 bg-white px-4 py-3 sm:px-6">
        {cancelMutation.isError ? (
          <p role="alert" className="text-xs text-red-700">
            {getErrorMessage(cancelMutation.error, t("common.somethingWrong"))}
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
              {t("orders.viewPrintBill")}
            </Button>

            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => printOrderBill(order)}
              className="gap-1.5 border-[#276132]/25 text-[#163B22] hover:bg-[#EAF7DD]"
            >
              <Printer className="h-3.5 w-3.5" />
              {t("common.printBill")}
            </Button>

            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => setInvoiceViewMode("pdf")}
              className="gap-1.5 border-[#276132]/25 bg-white text-[#163B22] hover:bg-[#EAF7DD]"
            >
              <Eye className="h-3.5 w-3.5 text-[#276132]" />
              {t("orders.viewPdf")}
            </Button>

            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => downloadOrderBillPdf(order)}
              className="gap-1.5 border-[#D9A404]/50 bg-[#FAF3E4] text-[#163B22] hover:bg-[#D9A404]"
            >
              <Download className="h-3.5 w-3.5" />
              {t("orders.downloadPdf")}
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
              {isGu ? "મને ઓર્ડર મળી ગયો છે" : "I Received This Order"}
            </Button>
          )}

          {canCancel && (
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsConfirmOpen(true)}
              className="border-red-300 text-red-700 hover:bg-red-50"
            >
              {t("orders.cancelOrder")}
            </Button>
          )}

          {canReportIssue && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setIssueMessage(issuePresets[0])
                setIsIssueDialogOpen(true)
              }}
              className="gap-1.5 border-[#B5651D]/30 text-[#B5651D] hover:bg-[#FAF3E4]"
            >
              <AlertTriangle className="h-3.5 w-3.5" />
              {isGu ? "સામાન મળ્યો નથી?" : "Report Issue"}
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
            <AlertDialogTitle>
              {isGu ? "ઓર્ડર ડિલિવરી કન્ફર્મ કરવી છે?" : "Confirm order delivery?"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {isGu
                ? `ખાતરી કરો કે તમને ઓર્ડર ${order.orderNumber} મળી ગયો છે. કન્ફર્મ કર્યા પછી તમે પ્રોડક્ટ પર રિવ્યુ આપી શકશો.`
                : `Confirm that you received order ${order.orderNumber}. After confirming, you can rate and review the delivered products.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("common.cancel")}</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDelivery}
              disabled={confirmDeliveryMutation.isPending}
              className="bg-[#276132] text-white hover:bg-[#163B22]"
            >
              {confirmDeliveryMutation.isPending
                ? t("common.saving")
                : isGu
                  ? "હા, મળી ગયો છે"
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
            <AlertDialogTitle>{t("orders.cancelDialogTitle")}</AlertDialogTitle>

            <AlertDialogDescription>
              {t("orders.cancelDialogDesc", { number: order.orderNumber })}
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter>
            <AlertDialogCancel>{t("orders.keepOrder")}</AlertDialogCancel>

            <AlertDialogAction
              onClick={handleCancel}
              disabled={cancelMutation.isPending}
              className="bg-[#C1440E] text-white hover:bg-[#a53311]"
            >
              {cancelMutation.isPending
                ? t("orders.cancelling")
                : t("orders.confirmCancel")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog open={isIssueDialogOpen} onOpenChange={setIsIssueDialogOpen}>
        <DialogContent className="border-[#276132]/20 bg-white sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 font-heading text-lg text-[#163B22]">
              <AlertTriangle className="h-5 w-5 text-[#B5651D]" />
              {isGu
                ? `ઓર્ડર સમસ્યા જણાવો — ${order.orderNumber}`
                : `Report Delivery Issue — ${order.orderNumber}`}
            </DialogTitle>
            <DialogDescription className="text-xs">
              {isGu
                ? "જો સામાન ન મળ્યો હોય કે ખોટા વ્યક્તિને અપાયો હોય તો અમને જણાવો. મેસેજ સીધો એડમિન પેનલમાં જશે."
                : "Let us know if the parcel was not received or delivered to someone else. This goes directly to store admin."}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {issuePresets.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setIssueMessage(preset)}
                  className="rounded-full border border-[#276132]/20 bg-[#F3F7F2] px-2.5 py-1 text-[11px] font-medium text-[#163B22] transition hover:bg-[#EAF7DD]"
                >
                  {preset}
                </button>
              ))}
            </div>

            <div>
              <Label htmlFor={`issue-${order.id}`} className="text-xs font-semibold text-[#163B22]">
                {isGu ? "વિગત લખો" : "Issue Details"}
              </Label>
              <Textarea
                id={`issue-${order.id}`}
                rows={3}
                value={issueMessage}
                onChange={(e) => setIssueMessage(e.target.value)}
                maxLength={1500}
                placeholder={
                  isGu
                    ? "તમારી સમસ્યા અહીં લખો..."
                    : "Describe what happened with this delivery..."
                }
                className="mt-1.5 border-[#276132]/25"
              />
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsIssueDialogOpen(false)}
              disabled={isSubmittingIssue}
            >
              {t("common.cancel")}
            </Button>
            <Button
              type="button"
              disabled={isSubmittingIssue}
              onClick={() => void handleReportIssue()}
              className="bg-[#B5651D] font-semibold text-white hover:bg-[#934f12]"
            >
              {isSubmittingIssue
                ? t("common.saving")
                : isGu
                  ? "ફરિયાદ મોકલો"
                  : "Submit Report"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </article>
  )
}

const OrderCardSkeleton = () => (
  <div
    className="h-64 animate-pulse rounded-2xl border border-[#276132]/15 bg-white"
    aria-hidden="true"
  />
)

const Orders = () => {
  const { t, isGu } = useAppLanguage()
  const [page, setPage] = useState(1)
  const [statusFilter, setStatusFilter] = useState<OrderStatus | "ALL">("ALL")
  const [searchText, setSearchText] = useState("")
  const search = useDebouncedValue(searchText.trim(), 300)

  const { data, isPending, isError, isPlaceholderData, refetch } = useMyOrders({
    page,
    limit: ORDERS_PER_PAGE,
    status: statusFilter === "ALL" ? undefined : statusFilter,
    q: search || undefined,
  })

  const orders = data?.data ?? []
  const totalOrders = data?.total ?? 0
  const pages = data?.pages ?? 0

  const goToPage = (nextPage: number) => {
    setPage(nextPage)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  return (
    <PageContent>
      <section className="min-h-screen bg-[#F3F7F2] px-4 py-6 sm:px-6 sm:py-10 lg:px-8 lg:py-12">
        <div className="mx-auto max-w-6xl">
          <PageHeader
            eyebrow={t("nav.account")}
            eyebrowIcon={<PackageCheck className="h-3.5 w-3.5" aria-hidden />}
            title={t("orders.title")}
            subtitle={t("orders.subtitle")}
            className="mb-6"
            actions={
              <Link
                to="/products"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#D9A404] px-5 py-2.5 text-xs font-bold text-[#163B22] shadow-xs transition hover:bg-[#276132] hover:text-white sm:text-sm"
              >
                {t("orders.shopNow")}
              </Link>
            }
          />

          {/* Status Filter Tabs & Search Bar */}
          <div className="mb-6 flex flex-col gap-3 rounded-xl border border-[#276132]/15 bg-white p-3 shadow-xs lg:flex-row lg:items-center lg:justify-between">
            <Tabs
              value={statusFilter}
              onValueChange={(next) => {
                setStatusFilter(next as OrderStatus | "ALL")
                setPage(1)
              }}
              className="w-full overflow-x-auto pb-1 lg:w-auto lg:pb-0"
            >
              <TabsList className="inline-flex h-auto w-max flex-nowrap items-center justify-start gap-1 whitespace-nowrap bg-[#F3F7F2] p-1">
                <TabsTrigger
                  value="ALL"
                  className="shrink-0 whitespace-nowrap px-3 py-1.5 text-xs font-semibold"
                >
                  {isGu ? "બધા" : "All"}
                  {statusFilter === "ALL" && totalOrders > 0 && (
                    <span className="ml-1 opacity-70">({totalOrders})</span>
                  )}
                </TabsTrigger>
                {ORDER_STATUSES.map((st) => (
                  <TabsTrigger
                    key={st}
                    value={st}
                    className="shrink-0 whitespace-nowrap px-3 py-1.5 text-xs font-semibold"
                  >
                    {t(`orders.statuses.${st}`)}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>

            <div className="relative w-full shrink-0 lg:w-72">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#3A3229]/50" />
              <Input
                type="search"
                value={searchText}
                onChange={(e) => {
                  setSearchText(e.target.value)
                  setPage(1)
                }}
                placeholder={
                  isGu
                    ? "ઓર્ડર ID, નામ કે મોબાઇલ શોધો..."
                    : "Search Order ID, name, or mobile..."
                }
                aria-label={
                  isGu
                    ? "ઓર્ડર ID, નામ કે મોબાઇલ નંબરથી શોધો"
                    : "Search orders by Order ID, name, or mobile number"
                }
                className="border-[#276132]/20 bg-[#F3F7F2]/60 pl-9 focus-visible:bg-white"
              />
            </div>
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
                  {t("common.somethingWrong")}
                </h2>

                <p className="mt-2 text-sm text-gray-600">
                  {t("common.tryAgain")}
                </p>

                <Button
                  type="button"
                  onClick={() => void refetch()}
                  className="mt-5 rounded-full bg-[#D9A404] px-6 font-semibold text-[#163B22] hover:bg-[#276132] hover:text-white"
                >
                  {t("common.reset")}
                </Button>
              </div>
            )}

            {!isPending && !isError && orders.length === 0 && (
              <div className="rounded-xl border border-dashed border-[#276132]/25 bg-white px-6 py-14 text-center shadow-xs">
                <PackageOpen className="mx-auto h-10 w-10 text-[#276132]" />

                <h2 className="mt-4 font-heading text-xl font-bold text-[#163B22]">
                  {search || statusFilter !== "ALL"
                    ? isGu
                      ? "કોઈ મેળ ખાતો ઓર્ડર મળ્યો નથી"
                      : "No matching orders found"
                    : t("orders.emptyTitle")}
                </h2>

                <p className="mt-2 text-sm text-gray-600">
                  {search || statusFilter !== "ALL"
                    ? isGu
                      ? "અલગ સ્ટેટસ, ઓર્ડર ID, નામ અથવા મોબાઇલ નંબર વડે ફરી પ્રયાસ કરો."
                      : "Try clearing filters or searching a different Order ID, name, or mobile number."
                    : t("orders.emptySubtitle")}
                </p>

                {search || statusFilter !== "ALL" ? (
                  <Button
                    type="button"
                    onClick={() => {
                      setSearchText("")
                      setStatusFilter("ALL")
                      setPage(1)
                    }}
                    className="mt-6 rounded-full bg-[#D9A404] px-6 py-3 text-sm font-bold text-[#163B22] transition-colors hover:bg-[#276132] hover:text-white"
                  >
                    {t("common.clearAll")}
                  </Button>
                ) : (
                  <Link
                    to="/products"
                    className="mt-6 inline-flex rounded-full bg-[#D9A404] px-6 py-3 text-sm font-bold text-[#163B22] transition-colors hover:bg-[#276132] hover:text-white"
                  >
                    {t("orders.shopNow")}
                  </Link>
                )}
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