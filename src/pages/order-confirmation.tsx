import { useState } from "react"
import { Link, useParams } from "react-router-dom"
import {
  CheckCircle2,
  Package,
  ShoppingBag,
  ArrowRight,
  Truck,
  MapPin,
  ClipboardCheck,
  Download,
  Eye,
  Printer,
} from "lucide-react"

import PageContent from "@/components/layout/PageContent"
import OrderInvoiceDialog from "@/components/order-invoice-dialog"
import OrderTimeline from "@/components/order-timeline"
import { Button } from "@/components/ui/button"
import { FadeIn, ScalePop } from "@/components/ui/motion-primitives"
import { useOrder } from "@/features/orders/use-orders"
import { useAppLanguage } from "@/i18n"
import { isNotFoundError } from "@/lib/errors"
import { downloadOrderBillPdf } from "@/lib/invoice"

const OrderConfirmationSkeleton = () => (
  <PageContent>
    <div
      className="min-h-[65vh] animate-pulse bg-[#F3F7F2] px-4 py-10 sm:py-16"
      aria-busy="true"
    >
      <div className="mx-auto h-64 max-w-3xl rounded-lg bg-white" />
    </div>
  </PageContent>
)

const OrderConfirmation = () => {
  const { id } = useParams()
  const { t, isGu, localizeText, localizeUnit } = useAppLanguage()
  const [invoiceViewMode, setInvoiceViewMode] = useState<
    "invoice" | "pdf" | null
  >(null)
  const { data: order, isPending, isError, error, refetch } = useOrder(id)

  if (isPending) {
    return <OrderConfirmationSkeleton />
  }

  // A server or network problem is not the same as "order does not exist".
  if (isError && !isNotFoundError(error)) {
    return (
      <PageContent>
        <div role="alert" className="min-h-[65vh] bg-[#F3F7F2] px-4 py-16 text-center">
          <h1 className="font-heading text-2xl font-bold text-[#163B22] sm:text-3xl">
            {t("common.somethingWrong")}
          </h1>

          <p className="mt-3 text-sm text-gray-600">{t("common.tryAgain")}</p>

          <Button
            type="button"
            onClick={() => void refetch()}
            className="mt-6 rounded-full bg-[#D9A404] px-6 font-semibold text-[#163B22] hover:bg-[#276132] hover:text-white"
          >
            {t("common.reset")}
          </Button>
        </div>
      </PageContent>
    )
  }

  if (!order) {
    return (
      <PageContent>
        <div className="min-h-[65vh] bg-[#F3F7F2] px-4 py-10 sm:py-16">
          <div className="mx-auto max-w-lg rounded-lg border border-[#276132]/10 bg-white p-6 text-center shadow-[0_15px_50px_rgba(22,59,34,0.08)] sm:rounded-xl sm:p-10">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-lg bg-[#FAF3E4]">
              <Package className="h-8 w-8 text-[#276132]" />
            </div>

            <p className="mt-5 text-xs font-bold tracking-[0.2em] text-[#B5651D] uppercase">
              {t("brand.name")}
            </p>

            <h1 className="mt-2 font-heading text-2xl font-bold text-[#163B22] sm:text-3xl">
              {t("orderConfirmation.notFoundTitle")}
            </h1>

            <p className="mt-3 text-sm leading-6 text-gray-600">
              {t("orderConfirmation.notFoundDesc")}
            </p>

            <Link
              to="/orders"
              className="mt-7 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#D9A404] px-6 py-3.5 text-sm font-bold text-[#163B22] shadow-md transition hover:-translate-y-0.5 hover:bg-[#e7b91c] sm:w-auto"
            >
              {t("orderConfirmation.viewMyOrders")}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </PageContent>
    )
  }

  const {
    shippingAddress,
    items,
    subtotal,
    deliveryFee,
    totalAmount: total,
    orderNumber,
  } = order

  return (
    <PageContent>
      <div className="min-h-screen overflow-x-clip bg-[#F3F7F2] px-4 py-6 sm:px-6 sm:py-10 lg:px-8 lg:py-12">
        <div className="mx-auto w-full max-w-6xl">
          {/* Order Success */}
          <section className="relative overflow-hidden rounded-2xl border border-[#276132]/15 bg-white px-5 py-8 text-center shadow-[0_8px_24px_rgba(22,59,34,0.06)] sm:px-10 sm:py-12">
            <div className="pointer-events-none absolute -top-12 -right-12 h-36 w-36 rounded-full bg-[#D9A404]/10 sm:h-48 sm:w-48" />

            <div className="pointer-events-none absolute -bottom-16 -left-10 h-36 w-36 rounded-full bg-[#276132]/5 sm:h-48 sm:w-48" />

            <div className="relative">
              <ScalePop className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#276132]/10 ring-8 ring-[#276132]/5 sm:h-24 sm:w-24">
                <CheckCircle2 className="h-11 w-11 text-[#276132] sm:h-12 sm:w-12" />
              </ScalePop>

              <p className="mt-7 text-[10px] font-bold tracking-[0.25em] text-[#B5651D] uppercase sm:text-xs">
                {t("brand.name")}
              </p>

              <h1 className="mt-3 font-heading text-3xl leading-tight font-bold text-[#163B22] sm:text-4xl lg:text-5xl">
                {t("orderConfirmation.title")}
              </h1>

              <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-gray-600 sm:text-base">
                {t("orderConfirmation.subtitle")}
              </p>

              <div className="mx-auto mt-6 inline-flex max-w-full flex-wrap items-center justify-center gap-2 rounded-full border border-[#276132]/10 bg-[#F3F7F2] px-4 py-3 text-sm font-bold text-[#163B22] sm:px-6">
                <Package className="h-4 w-4 shrink-0 text-[#276132]" />
                <span>{t("orderConfirmation.orderNumber")}:</span>
                <span className="break-all">{orderNumber}</span>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setInvoiceViewMode("invoice")}
                  className="gap-1.5 rounded-full border-[#276132]/25 text-[#163B22] hover:bg-[#EAF7DD]"
                >
                  <Printer className="h-4 w-4" />
                  {t("orderConfirmation.printBill")}
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setInvoiceViewMode("pdf")}
                  className="gap-1.5 rounded-full border-[#276132]/25 text-[#163B22] hover:bg-[#EAF7DD]"
                >
                  <Eye className="h-4 w-4 text-[#276132]" />
                  {t("orderConfirmation.viewPdf")}
                </Button>

                <Button
                  type="button"
                  onClick={() => downloadOrderBillPdf(order)}
                  className="gap-1.5 rounded-full bg-[#163B22] font-semibold text-white hover:bg-[#276132]"
                >
                  <Download className="h-4 w-4 text-[#D9A404]" />
                  {t("orderConfirmation.downloadPdfBill")}
                </Button>
              </div>
            </div>
          </section>

          <OrderInvoiceDialog
            order={order}
            open={Boolean(invoiceViewMode)}
            initialView={invoiceViewMode ?? "invoice"}
            onOpenChange={(open) => {
              if (!open) setInvoiceViewMode(null)
            }}
          />

          <FadeIn delay={0.12} className="mt-6">
            <OrderTimeline order={order} viewer="customer" />
          </FadeIn>

          {/* Order and Delivery Information */}
          <FadeIn
            delay={0.18}
            className="mt-6 grid min-w-0 grid-cols-1 items-start gap-6 lg:mt-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(300px,0.85fr)] lg:gap-8"
          >
            {/* Ordered Products */}
            <section className="min-w-0 rounded-2xl border border-[#276132]/15 bg-white p-4 shadow-[0_8px_24px_rgba(22,59,34,0.06)] sm:p-6 lg:p-8">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#FAF3E4]">
                  <ShoppingBag className="h-5 w-5 text-[#276132]" />
                </div>

                <div className="min-w-0">
                  <h2 className="font-heading text-xl font-bold text-[#163B22] sm:text-2xl">
                    {t("orderConfirmation.itemsOrdered")}
                  </h2>

                  <p className="mt-1 text-xs text-gray-500 sm:text-sm">
                    {items.length}
                  </p>
                </div>
              </div>

              <div className="mt-6 space-y-3">
                {items.map((item) => {
                  const itemName = localizeText(item.name, item.nameGu)
                  const itemUnit = localizeUnit(item.unit, item.unitGu)
                  return (
                    <div
                      key={item.id}
                      className="flex min-w-0 items-center gap-3 rounded-lg border border-[#276132]/10 p-3 transition hover:border-[#276132]/25 sm:gap-4 sm:p-4"
                    >
                      <div className="h-[68px] w-[68px] shrink-0 overflow-hidden rounded-lg bg-[#F3F7F2] sm:h-20 sm:w-20">
                        <img
                          src={item.image}
                          alt={itemName}
                          className="h-full w-full object-cover"
                        />
                      </div>

                      <div className="min-w-0 flex-1">
                        <h3 className="text-sm leading-5 font-bold break-words text-[#163B22] sm:text-base">
                          {itemName}
                        </h3>

                        <p className="mt-1 text-xs text-gray-500 sm:text-sm">
                          {t("common.qty")}: {item.quantity} ({itemUnit})
                        </p>

                        <p className="mt-1 text-sm font-semibold text-[#276132]">
                          ₹{item.subTotal.toLocaleString("en-IN")}
                        </p>
                      </div>
                    </div>
                  )
                })}
              </div>

              {/* Total Calculation */}
              <div className="mt-6 space-y-4 border-t border-dashed border-[#276132]/20 pt-5 text-sm">
                <div className="flex items-center justify-between gap-3 text-gray-600">
                  <span>{t("common.subtotal")}</span>
                  <span className="shrink-0 font-semibold text-[#163B22]">
                    ₹{subtotal.toLocaleString("en-IN")}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3 text-gray-600">
                  <span>{t("common.deliveryFee")}</span>
                  <span className="shrink-0 font-semibold text-[#163B22]">
                    {deliveryFee === 0
                      ? t("common.free")
                      : `₹${deliveryFee.toLocaleString("en-IN")}`}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3 border-t border-[#276132]/10 pt-4">
                  <span className="font-bold text-[#163B22]">
                    {t("cart.totalPayable")}
                  </span>

                  <span className="shrink-0 text-xl font-bold text-[#163B22] sm:text-2xl">
                    ₹{total.toLocaleString("en-IN")}
                  </span>
                </div>
              </div>

              <div className="mt-5 flex items-start gap-3 rounded-lg bg-[#FAF3E4] p-4">
                <ClipboardCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#276132]" />

                <p className="text-xs leading-6 text-[#163B22] sm:text-sm">
                  {t("orderConfirmation.orderNumber")}: {orderNumber}
                </p>
              </div>
            </section>

            {/* Delivery Details */}
            <section className="min-w-0 rounded-2xl border border-[#276132]/15 bg-white p-4 shadow-[0_8px_24px_rgba(22,59,34,0.06)] sm:p-6 lg:p-7">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#FAF3E4]">
                  <Truck className="h-5 w-5 text-[#276132]" />
                </div>

                <div>
                  <h2 className="font-heading text-xl font-bold text-[#163B22] sm:text-2xl">
                    {t("orderConfirmation.shippingTo")}
                  </h2>
                </div>
              </div>

              <div className="mt-6 rounded-lg bg-[#F3F7F2] p-4 sm:p-5">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-1 h-5 w-5 shrink-0 text-[#276132]" />

                  <div className="min-w-0 text-sm leading-6 break-words text-gray-600">
                    <p className="font-bold text-[#163B22]">
                      {shippingAddress.fullName}
                    </p>

                    <p>{shippingAddress.phone}</p>

                    <p className="mt-2">{shippingAddress.addressLine}</p>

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
                  </div>
                </div>
              </div>

              <div className="mt-4 rounded-lg border border-[#276132]/10 p-4 sm:p-5">
                <p className="text-[10px] font-bold tracking-[0.18em] text-gray-500 uppercase sm:text-xs">
                  {t("orderConfirmation.paymentMethod")}
                </p>

                <p className="mt-2 text-sm font-bold text-[#163B22] sm:text-base">
                  {t(`orders.paymentLabels.${order.paymentMethod}`)}
                </p>
              </div>

              <div className="mt-4 rounded-lg border border-[#276132]/10 p-4 sm:p-5">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#276132]" />

                  <div>
                    <p className="text-sm font-bold text-[#163B22]">
                      {t("orderConfirmation.viewMyOrders")}
                    </p>

                    <p className="mt-1 text-xs leading-5 text-gray-500">
                      <Link
                        to="/orders"
                        className="font-semibold text-[#276132] underline"
                      >
                        {t("nav.orders")}
                      </Link>
                    </p>
                  </div>
                </div>
              </div>
            </section>
          </FadeIn>

          {/* Continue Shopping */}
          <section className="mt-6 rounded-lg border border-[#276132]/10 bg-white p-5 text-center shadow-[0_10px_35px_rgba(22,59,34,0.05)] sm:mt-8 sm:rounded-xl sm:p-8">
            <h2 className="font-heading text-xl font-bold text-[#163B22] sm:text-2xl">
              {t("orderConfirmation.continueShopping")}
            </h2>

            <Link
              to="/products"
              className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#D9A404] px-6 py-4 text-sm font-bold text-[#163B22] shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#e7b91c] hover:shadow-lg sm:w-auto sm:min-w-56"
            >
              {t("home.exploreProducts")}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </section>
        </div>
      </div>
    </PageContent>
  )
}

export default OrderConfirmation