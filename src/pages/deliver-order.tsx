import { useState, type FormEvent } from "react"
import { useParams } from "react-router-dom"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  CheckCircle2,
  CreditCard,
  ExternalLink,
  KeyRound,
  Loader2,
  MapPin,
  Package,
  Phone,
  ShieldCheck,
  Truck,
} from "lucide-react"
import { toast } from "sonner"

import { LanguageSwitcher } from "@/components/language-switcher"
import OrderStatusBadge from "@/components/order-status-badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  getDriverOrder,
  verifyDriverDelivery,
} from "@/features/orders/order.api"
import { useAppLanguage } from "@/i18n"
import { getErrorMessage } from "@/lib/errors"
import { formatDateTime, formatPrice } from "@/lib/format"

export default function DeliverOrder() {
  const { token = "" } = useParams<{ token: string }>()
  const { isGu, localizeText, localizeUnit, t } = useAppLanguage()
  const queryClient = useQueryClient()
  const [otp, setOtp] = useState("")
  const [submitError, setSubmitError] = useState("")

  const {
    data: order,
    isPending,
    isError,
    error,
  } = useQuery({
    queryKey: ["driverOrder", token],
    queryFn: ({ signal }) => getDriverOrder(token, signal),
    enabled: Boolean(token),
    retry: false,
  })

  const verifyMutation = useMutation({
    mutationFn: (enteredOtp: string) => verifyDriverDelivery(token, enteredOtp),
    onSuccess: (res) => {
      setSubmitError("")
      queryClient.setQueryData(["driverOrder", token], res.data)
      toast.success(
        isGu
          ? "ડિલિવરી સફળતાપૂર્વક પૂર્ણ થઈ!"
          : "Delivery verified and completed!"
      )
    },
    onError: (err) => {
      const msg = getErrorMessage(
        err,
        isGu
          ? "ખોટો OTP. કૃપા કરીને કસ્ટમર પાસેથી સાચો OTP પૂછો."
          : "Invalid OTP. Please verify with the customer."
      )
      setSubmitError(msg)
      toast.error(msg)
    },
  })

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setSubmitError("")
    if (order?.requiresOtp && otp.trim().length !== 4) {
      setSubmitError(
        isGu
          ? "કૃપા કરીને 4-અંકનો OTP દાખલ કરો."
          : "Please enter the 4-digit OTP."
      )
      return
    }
    verifyMutation.mutate(otp)
  }

  const mapsUrl = order
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        [
          order.shippingAddress.addressLine,
          order.shippingAddress.city,
          order.shippingAddress.taluka,
          order.shippingAddress.district,
          order.shippingAddress.state,
          order.shippingAddress.pincode,
        ]
          .filter(Boolean)
          .join(", ")
      )}`
    : ""

  return (
    <div className="min-h-screen bg-[#F3F7F2] px-3 py-5 sm:px-6 sm:py-8">
      <div className="mx-auto max-w-xl space-y-5">
        {/* Top Store Brand Bar */}
        <header className="flex items-center justify-between gap-3 rounded-xl border border-[#276132]/15 bg-[#163B22] px-4 py-3 text-white shadow-sm">
          <div className="flex items-center gap-2.5">
            <img
              src="/image/logo.webp"
              alt="Shree Ganesh Agro"
              width={40}
              height={40}
              className="h-8 w-auto rounded bg-white/95 p-0.5"
            />
            <div>
              <p className="font-heading text-sm font-bold sm:text-base">
                {t("brand.name")}
              </p>
              <p className="text-[11px] text-[#D0FFAF]">
                {isGu
                  ? "ડિલિવરી પાર્ટનર OTP વેરિફિકેશન"
                  : "Delivery Partner OTP Verification"}
              </p>
            </div>
          </div>
          <LanguageSwitcher />
        </header>

        {isPending && (
          <div className="flex flex-col items-center justify-center rounded-xl border border-[#276132]/15 bg-white py-16 shadow-xs">
            <Loader2 className="h-8 w-8 animate-spin text-[#276132]" />
            <p className="mt-3 text-sm text-[#3A3229]/75">
              {t("common.loading")}
            </p>
          </div>
        )}

        {isError && (
          <div className="rounded-xl border border-red-200 bg-white p-6 text-center shadow-xs">
            <h1 className="font-heading text-xl font-bold text-[#163B22]">
              {isGu ? "અમાન્ય ડિલિવરી લિંક" : "Invalid Delivery Link"}
            </h1>
            <p className="mt-2 text-sm text-red-700">
              {getErrorMessage(
                error,
                isGu
                  ? "આ ડિલિવરી લિંક અમાન્ય અથવા એક્સપાયર થઈ ગઈ છે."
                  : "This delivery verification link is invalid or expired."
              )}
            </p>
          </div>
        )}

        {order && (
          <>
            {/* Order Status Card */}
            <div className="overflow-hidden rounded-xl border border-[#276132]/15 bg-white shadow-sm">
              <div className="h-1 w-full bg-gradient-to-r from-[#276132] via-[#D9A404] to-[#276132]" />
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-dashed border-[#276132]/15 bg-[#F3F7F2]/70 px-4 py-4 sm:px-5">
                <div>
                  <p className="text-[10px] font-bold tracking-[0.18em] text-[#B5651D] uppercase">
                    {t("admin.orders.orderCol")}
                  </p>
                  <h1 className="font-heading text-lg font-bold text-[#163B22] sm:text-xl">
                    {order.orderNumber}
                  </h1>
                  {(order.courierName || order.trackingNumber) && (
                    <p className="mt-0.5 flex items-center gap-1.5 text-xs text-[#3A3229]/75">
                      <Truck className="h-3.5 w-3.5 text-[#276132]" />
                      <span>
                        {[order.courierName, order.trackingNumber]
                          .filter(Boolean)
                          .join(" · #")}
                      </span>
                    </p>
                  )}
                </div>
                <OrderStatusBadge status={order.status} />
              </div>

              {/* Payment Banner */}
              <div
                className={`flex items-center justify-between gap-3 border-b px-4 py-3 text-sm sm:px-5 ${
                  order.paymentMethod === "COD" && order.paymentStatus !== "Paid"
                    ? "border-[#D9A404]/30 bg-[#FAF3E4]"
                    : "border-[#276132]/10 bg-[#EAF7DD]/70"
                }`}
              >
                <span className="flex items-center gap-2 font-semibold text-[#163B22]">
                  <CreditCard className="h-4 w-4 text-[#276132]" />
                  {order.paymentMethod === "COD" && order.paymentStatus !== "Paid"
                    ? isGu
                      ? "રોકડ વસૂલવાની રકમ (COD):"
                      : "Cash to Collect (COD):"
                    : isGu
                      ? "પેમેન્ટ થઈ ગયું છે:"
                      : "Payment Status:"}
                </span>
                <span className="font-mono text-base font-bold text-[#B5651D]">
                  {order.paymentMethod === "COD" && order.paymentStatus !== "Paid"
                    ? formatPrice(order.totalAmount)
                    : `${formatPrice(order.totalAmount)} (${t(`orders.paymentStatuses.${order.paymentStatus}`)})`}
                </span>
              </div>

              {/* Customer & Address */}
              <div className="space-y-3 p-4 sm:p-5">
                <div className="rounded-lg border border-[#276132]/10 bg-[#F9FBF8] p-3.5">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="space-y-1 text-xs leading-relaxed text-[#3A3229]/80">
                      <p className="text-sm font-bold text-[#163B22]">
                        {order.shippingAddress.fullName}
                      </p>
                      <p className="flex items-start gap-1.5">
                        <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#276132]" />
                        <span>
                          {order.shippingAddress.addressLine},{" "}
                          {[
                            order.shippingAddress.city,
                            order.shippingAddress.taluka &&
                              `${isGu ? "તા." : "Ta:"} ${order.shippingAddress.taluka}`,
                            order.shippingAddress.district &&
                              `${isGu ? "જિ." : "Dist:"} ${order.shippingAddress.district}`,
                            order.shippingAddress.state,
                          ]
                            .filter(Boolean)
                            .join(", ")}{" "}
                          - {order.shippingAddress.pincode}
                        </span>
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <a
                        href={`tel:${order.shippingAddress.phone}`}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#163B22] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#276132]"
                      >
                        <Phone className="h-3 w-3" />
                        {order.shippingAddress.phone}
                      </a>
                      <a
                        href={mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-full border border-[#276132]/25 bg-white px-3 py-1.5 text-xs font-semibold text-[#163B22] hover:bg-[#EAF7DD]"
                      >
                        {t("contact.openMaps")}
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  </div>
                </div>

                {/* Items */}
                <div className="space-y-2">
                  <p className="flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-[#B5651D] uppercase">
                    <Package className="h-3.5 w-3.5" />
                    {t("orders.itemsHeading")} ({order.items.length})
                  </p>
                  <div className="divide-y divide-[#276132]/10 rounded-lg border border-[#276132]/10">
                    {order.items.map((item) => {
                      const name = localizeText(item.name, item.nameGu)
                      const unit = localizeUnit(item.unit, item.unitGu)
                      return (
                        <div
                          key={item.id}
                          className="flex items-center gap-3 p-2.5"
                        >
                          <img
                            src={item.image}
                            alt={name}
                            className="h-11 w-11 shrink-0 rounded border object-cover"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-semibold text-[#163B22] sm:text-sm">
                              {name}
                            </p>
                            <p className="text-[11px] text-[#3A3229]/65">
                              {t("common.qty")}: {item.quantity} ({unit})
                            </p>
                          </div>
                          <span className="font-mono text-xs font-bold text-[#163B22]">
                            {formatPrice(item.subTotal)}
                          </span>
                        </div>
                      )
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* OTP Verification Form OR Delivered State */}
            {order.status === "Delivered" ? (
              <div className="rounded-xl border border-[#276132]/25 bg-white p-6 text-center shadow-sm">
                <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-[#EAF7DD] text-[#276132]">
                  <CheckCircle2 className="h-8 w-8" />
                </div>
                <h2 className="font-heading text-xl font-bold text-[#163B22]">
                  {isGu
                    ? "ઓર્ડર સફળતાપૂર્વક ડિલિવર થઈ ગયો છે!"
                    : "Order Delivered Successfully!"}
                </h2>
                <p className="mt-1 text-xs text-[#3A3229]/70">
                  {order.deliveredAt
                    ? formatDateTime(order.deliveredAt)
                    : ""}
                </p>
              </div>
            ) : order.status !== "Shipped" ? (
              <div className="rounded-xl border border-[#D9A404]/30 bg-white p-5 text-center text-sm text-[#3A3229]/80 shadow-xs">
                {isGu
                  ? "આ ઓર્ડર હાલમાં ડિલિવરી માટે નીકળેલ (Shipped) સ્થિતિમાં નથી."
                  : "This order is not currently in Shipped status."}
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="space-y-4 rounded-xl border border-[#276132]/20 bg-white p-5 shadow-sm"
              >
                <div className="flex items-start gap-3 rounded-lg bg-[#EAF7DD]/70 p-3 text-xs text-[#163B22]">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#276132]" />
                  <p className="leading-relaxed">
                    {isGu
                      ? "પાર્સલ આપતા પહેલાં અસલ કસ્ટમર પાસેથી તેમના My Orders પેજ પર દેખાતો 4-અંકનો Delivery OTP પૂછો. OTP વગર અન્ય કોઈ વ્યક્તિને સામાન આપશો નહીં."
                      : "Before handing over the parcel, ask the customer for the 4-digit Delivery OTP shown on their My Orders page. Never hand over without verifying OTP."}
                  </p>
                </div>

                {order.requiresOtp && (
                  <div>
                    <Label
                      htmlFor="driver-otp"
                      className="flex items-center gap-1.5 text-sm font-semibold text-[#163B22]"
                    >
                      <KeyRound className="h-4 w-4 text-[#B5651D]" />
                      {t("admin.orders.verifyOtpLabel")}
                    </Label>
                    <Input
                      id="driver-otp"
                      type="text"
                      inputMode="numeric"
                      maxLength={4}
                      value={otp}
                      onChange={(e) =>
                        setOtp(e.target.value.replace(/\D/g, "").slice(0, 4))
                      }
                      placeholder="4829"
                      required
                      className="mt-2 h-12 text-center font-mono text-2xl tracking-[0.35em] border-[#276132]/30"
                    />
                  </div>
                )}

                {submitError && (
                  <p
                    role="alert"
                    className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700"
                  >
                    {submitError}
                  </p>
                )}

                <Button
                  type="submit"
                  disabled={
                    verifyMutation.isPending ||
                    (order.requiresOtp && otp.trim().length !== 4)
                  }
                  className="h-12 w-full rounded-full bg-[#276132] text-sm font-bold text-white shadow-md hover:bg-[#163B22]"
                >
                  {verifyMutation.isPending
                    ? t("common.saving")
                    : isGu
                      ? "OTP વેરિફાય કરી ડિલિવરી પૂર્ણ કરો"
                      : "Verify OTP & Mark Delivered"}
                </Button>
              </form>
            )}
          </>
        )}
      </div>
    </div>
  )
}
