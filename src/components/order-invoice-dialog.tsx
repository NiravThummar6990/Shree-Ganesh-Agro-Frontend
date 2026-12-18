import { useEffect, useMemo, useState } from "react"
import { Download, Eye, FileText, Printer } from "lucide-react"

import OrderStatusBadge from "@/components/order-status-badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  STORE_ADDRESS_TEXT,
  STORE_EMAIL,
  STORE_PHONE_DISPLAY,
} from "@/components/WhatsAppButton"
import { paymentLabels } from "@/features/orders/order-status"
import type { Order } from "@/features/orders/order.types"
import { formatDateTime, formatPrice } from "@/lib/format"
import {
  buildOrderBillPdfBlob,
  downloadOrderBillPdf,
} from "@/lib/invoice"

type OrderInvoiceDialogProps = {
  order: Order | null
  open: boolean
  onOpenChange: (open: boolean) => void
  initialView?: "invoice" | "pdf"
}

export default function OrderInvoiceDialog({
  order,
  open,
  onOpenChange,
  initialView = "invoice",
}: OrderInvoiceDialogProps) {
  const [viewMode, setViewMode] = useState<"invoice" | "pdf">(initialView)

  const handleOpenChange = (nextOpen: boolean) => {
    if (nextOpen) setViewMode(initialView)
    onOpenChange(nextOpen)
  }

  const activeMode = open ? viewMode : initialView

  const pdfUrl = useMemo(() => {
    if (!open || activeMode !== "pdf" || !order) return null
    return URL.createObjectURL(buildOrderBillPdfBlob(order))
  }, [open, activeMode, order])

  useEffect(() => {
    return () => {
      if (pdfUrl) {
        URL.revokeObjectURL(pdfUrl)
      }
    }
  }, [pdfUrl])

  if (!order) return null

  const { shippingAddress } = order

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        className={`print-order-slip max-h-[92vh] overflow-y-auto ${
          activeMode === "pdf" ? "sm:max-w-4xl" : "sm:max-w-2xl"
        }`}
      >
        <DialogHeader className="no-print">
          <div className="flex flex-wrap items-center justify-between gap-2 pr-6">
            <div>
              <DialogTitle className="font-heading text-xl text-[#163B22]">
                Order Invoice — {order.orderNumber}
              </DialogTitle>
              <DialogDescription>
                View the formatted bill, preview the generated PDF inline,
                print, or download.
              </DialogDescription>
            </div>

            <div className="inline-flex rounded-lg border border-[#276132]/20 bg-[#F3F7F2] p-0.5">
              <button
                type="button"
                onClick={() => setViewMode("invoice")}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                  activeMode === "invoice"
                    ? "bg-[#163B22] text-white shadow-xs"
                    : "text-[#163B22] hover:bg-white/70"
                }`}
              >
                <FileText className="h-3.5 w-3.5" />
                Bill Slip
              </button>
              <button
                type="button"
                onClick={() => setViewMode("pdf")}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                  activeMode === "pdf"
                    ? "bg-[#163B22] text-white shadow-xs"
                    : "text-[#163B22] hover:bg-white/70"
                }`}
              >
                <Eye className="h-3.5 w-3.5" />
                View PDF
              </button>
            </div>
          </div>
        </DialogHeader>

        {activeMode === "pdf" ? (
          <div className="overflow-hidden rounded-lg border border-[#276132]/20 bg-[#525659]">
            {pdfUrl ? (
              <iframe
                src={pdfUrl}
                title={`Invoice ${order.orderNumber}`}
                className="h-[64vh] w-full border-0"
              />
            ) : (
              <div className="flex h-[50vh] items-center justify-center bg-[#F3F7F2] text-sm text-[#3A3229]/70">
                Loading PDF preview...
              </div>
            )}
          </div>
        ) : (
          /* Printable Branded Bill */
          <div className="space-y-5 rounded-xl border border-[#276132]/20 bg-white p-4 text-sm sm:p-6">
            {/* Store Banner */}
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-dashed border-[#276132]/25 pb-4">
              <div>
                <h3 className="font-heading text-xl font-bold text-[#163B22]">
                  Shree Ganesh Agro
                </h3>
                <p className="text-xs text-[#3A3229]/75">
                  {STORE_ADDRESS_TEXT}
                </p>
                <p className="text-xs text-[#3A3229]/75">
                  Phone: {STORE_PHONE_DISPLAY} · {STORE_EMAIL}
                </p>
              </div>

              <div className="text-left sm:text-right">
                <p className="text-[11px] font-bold tracking-[0.2em] text-[#B5651D] uppercase">
                  Tax Invoice / Order Bill
                </p>
                <p className="mt-1 font-mono text-sm font-bold text-[#163B22]">
                  {order.orderNumber}
                </p>
                <p className="text-xs text-[#3A3229]/70">
                  {formatDateTime(order.orderDate)}
                </p>
                <div className="mt-1.5 inline-block">
                  <OrderStatusBadge status={order.status} />
                </div>
              </div>
            </div>

            {/* Customer & Payment Details */}
            <div className="grid gap-4 rounded-lg bg-[#F3F7F2] p-3.5 sm:grid-cols-2 sm:p-4">
              <div className="min-w-0">
                <p className="text-[10px] font-bold tracking-wider text-[#B5651D] uppercase">
                  Billed &amp; Shipped To
                </p>
                <p className="mt-1 font-semibold text-[#163B22]">
                  {shippingAddress.fullName}
                </p>
                <p className="text-xs text-[#3A3229]/80">
                  {shippingAddress.addressLine}
                </p>
                <p className="text-xs text-[#3A3229]/80">
                  {[
                    shippingAddress.city,
                    shippingAddress.taluka && `Ta: ${shippingAddress.taluka}`,
                    shippingAddress.district &&
                      `Dist: ${shippingAddress.district}`,
                    shippingAddress.state,
                  ]
                    .filter(Boolean)
                    .join(", ")}{" "}
                  - {shippingAddress.pincode}
                </p>
                <p className="mt-1 text-xs font-medium text-[#163B22]">
                  Phone: {shippingAddress.phone}
                </p>
              </div>

              <div className="min-w-0">
                <p className="text-[10px] font-bold tracking-wider text-[#B5651D] uppercase">
                  Payment Details
                </p>
                <p className="mt-1 font-semibold text-[#163B22]">
                  {paymentLabels[order.paymentMethod]}
                </p>
                <p className="text-xs text-[#3A3229]/80">
                  Payment Status:{" "}
                  <strong className="text-[#163B22]">
                    {order.paymentStatus}
                  </strong>
                </p>
                {order.trackingNumber && (
                  <p className="mt-1 text-xs text-[#3A3229]/80">
                    Tracking:{" "}
                    {order.courierName ? `${order.courierName} · ` : ""}
                    {order.trackingNumber}
                  </p>
                )}
              </div>
            </div>

            {/* Items Table */}
            <div className="overflow-x-auto rounded-lg border border-[#276132]/15">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-[#163B22] text-white">
                  <tr>
                    <th className="px-3 py-2 font-semibold">#</th>
                    <th className="px-3 py-2 font-semibold">Item</th>
                    <th className="px-3 py-2 text-right font-semibold">Qty</th>
                    <th className="px-3 py-2 text-right font-semibold">Rate</th>
                    <th className="px-3 py-2 text-right font-semibold">
                      Amount
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#276132]/10">
                  {order.items.map((item, idx) => (
                    <tr key={item.id}>
                      <td className="px-3 py-2.5 text-[#3A3229]/60">
                        {idx + 1}
                      </td>
                      <td className="px-3 py-2.5">
                        <p className="font-semibold text-[#163B22]">
                          {item.name}
                        </p>
                        <p className="text-[11px] text-[#3A3229]/60">
                          {item.unit}
                        </p>
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono">
                        {item.quantity}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono">
                        {formatPrice(item.price)}
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono font-semibold text-[#163B22]">
                        {formatPrice(item.subTotal)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Totals */}
            <div className="ml-auto max-w-xs space-y-1.5 text-sm">
              <div className="flex justify-between text-[#3A3229]/75">
                <span>Subtotal</span>
                <span className="font-mono">{formatPrice(order.subtotal)}</span>
              </div>
              <div className="flex justify-between text-[#3A3229]/75">
                <span>Delivery Fee</span>
                <span className="font-mono">
                  {order.deliveryFee === 0
                    ? "FREE"
                    : formatPrice(order.deliveryFee)}
                </span>
              </div>
              <div className="flex justify-between border-t border-dashed border-[#276132]/25 pt-2 text-base font-bold text-[#163B22]">
                <span>Grand Total</span>
                <span className="font-mono">
                  {formatPrice(order.totalAmount)}
                </span>
              </div>
            </div>

            <p className="border-t border-[#276132]/10 pt-3 text-center text-[11px] text-[#3A3229]/60">
              This is a computer-generated invoice from Shree Ganesh Agro.
            </p>
          </div>
        )}

        {/* Actions */}
        <div className="no-print flex flex-wrap items-center justify-end gap-2 pt-1">
          {activeMode === "invoice" ? (
            <Button
              type="button"
              variant="outline"
              onClick={() => window.print()}
              className="gap-1.5 border-[#276132]/25 text-[#163B22] hover:bg-[#EAF7DD]"
            >
              <Printer className="h-4 w-4" />
              Print / Save PDF
            </Button>
          ) : (
            pdfUrl && (
              <Button
                type="button"
                variant="outline"
                onClick={() =>
                  window.open(pdfUrl, "_blank", "noopener,noreferrer")
                }
                className="gap-1.5 border-[#276132]/25 text-[#163B22] hover:bg-[#EAF7DD]"
              >
                <Eye className="h-4 w-4" />
                Open Full Screen
              </Button>
            )
          )}
          <Button
            type="button"
            onClick={() => downloadOrderBillPdf(order)}
            className="gap-1.5 bg-[#D9A404] font-semibold text-[#163B22] hover:bg-[#276132] hover:text-white"
          >
            <Download className="h-4 w-4" />
            Download PDF Bill
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
