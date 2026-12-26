import {
  STORE_EMAIL,
  STORE_PHONE_DISPLAY,
} from "@/components/WhatsAppButton"
import type { Order } from "@/features/orders/order.types"
import i18n, {
  getAppLanguage,
  pickLocalizedText,
  pickLocalizedUnit,
} from "@/i18n"
import { formatDate, formatDateTime, formatPrice } from "@/lib/format"
import {
  PDF_LAYOUT,
  SimplePdfDocument,
  triggerFileDownload,
} from "@/lib/pdf-builder"

const BRAND_DARK: [number, number, number] = [0.086, 0.231, 0.133] // #163B22
const BRAND_GREEN: [number, number, number] = [0.153, 0.38, 0.196] // #276132
const BRAND_GOLD: [number, number, number] = [0.851, 0.643, 0.016] // #D9A404
const MUTED: [number, number, number] = [0.35, 0.32, 0.28]
const LIGHT_BG: [number, number, number] = [0.953, 0.969, 0.949]

const formatMoneyForPdf = (amount: number, lang: string) =>
  `${lang === "gu" ? "₹" : "Rs. "}${amount.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`

export function buildOrderBillPdfBlob(order: Order): Blob {
  const lang = getAppLanguage()
  const isGu = lang === "gu"
  const doc = new SimplePdfDocument({ unicode: isGu })
  const { MARGIN_X, RIGHT_X, CONTENT_WIDTH } = PDF_LAYOUT
  const t = i18n.t.bind(i18n)

  // Brand Header Banner
  doc.rect(MARGIN_X, doc.y - 54, CONTENT_WIDTH, 60, BRAND_DARK)
  doc.text(
    isGu ? t("brand.name") : "SHREE GANESH AGRO",
    MARGIN_X + 14,
    doc.y - 18,
    { size: 15, bold: true, color: [1, 1, 1] }
  )
  doc.text(t("brand.tagline"), MARGIN_X + 14, doc.y - 33, {
    size: 8.5,
    color: [0.84, 0.95, 0.76],
  })
  doc.text(
    `${t("brand.address")} | ${STORE_PHONE_DISPLAY}`,
    MARGIN_X + 14,
    doc.y - 45,
    { size: 7.5, color: [0.9, 0.92, 0.9] }
  )
  doc.text(t("invoice.taxInvoice"), RIGHT_X - 14, doc.y - 18, {
    size: 11.5,
    bold: true,
    color: BRAND_GOLD,
    align: "right",
  })
  doc.text(order.orderNumber, RIGHT_X - 14, doc.y - 35, {
    size: 9.5,
    bold: true,
    color: [1, 1, 1],
    align: "right",
  })

  doc.y -= 74

  // Order & Billing Details Grid
  doc.rect(MARGIN_X, doc.y - 88, CONTENT_WIDTH, 92, LIGHT_BG)

  const leftColX = MARGIN_X + 12
  const rightColX = MARGIN_X + CONTENT_WIDTH / 2 + 12
  const startY = doc.y - 14

  doc.text(t("invoice.billedAndShippedTo"), leftColX, startY, {
    size: 8,
    bold: true,
    color: BRAND_GREEN,
  })
  doc.text(order.shippingAddress.fullName, leftColX, startY - 14, {
    size: 10,
    bold: true,
  })
  doc.text(
    `${t("invoice.phone")}: ${order.shippingAddress.phone}`,
    leftColX,
    startY - 27,
    { size: 8.5, color: MUTED }
  )

  const localizedState = pickLocalizedText(
    order.shippingAddress.state,
    null,
    lang
  )
  const taPrefix = isGu ? "તા." : "Ta:"
  const distPrefix = isGu ? "જિ." : "Dist:"
  const addrLines = doc.wrapText(
    `${order.shippingAddress.addressLine}, ${[
      order.shippingAddress.city,
      order.shippingAddress.taluka && `${taPrefix} ${order.shippingAddress.taluka}`,
      order.shippingAddress.district &&
        `${distPrefix} ${order.shippingAddress.district}`,
      localizedState,
    ]
      .filter(Boolean)
      .join(", ")} - ${order.shippingAddress.pincode}`,
    40,
    8.5
  )
  addrLines.slice(0, 3).forEach((line, idx) => {
    doc.text(line, leftColX, startY - 40 - idx * 11, {
      size: 8.5,
      color: MUTED,
    })
  })

  doc.text(t("invoice.invoiceDetails"), rightColX, startY, {
    size: 8,
    bold: true,
    color: BRAND_GREEN,
  })
  doc.text(
    `${t("invoice.invoiceNo")}: ${order.orderNumber}`,
    rightColX,
    startY - 14,
    { size: 9, bold: true }
  )
  doc.text(
    `${t("invoice.orderDate")}: ${formatDateTime(order.orderDate)}`,
    rightColX,
    startY - 27,
    { size: 8.5, color: MUTED }
  )
  doc.text(
    `${t("invoice.orderStatus")}: ${t(`orders.statuses.${order.status}`)}`,
    rightColX,
    startY - 39,
    { size: 8.5, color: MUTED }
  )
  doc.text(
    `${t("invoice.paymentMethod")}: ${t(`orders.paymentLabels.${order.paymentMethod}`)} (${t(`orders.paymentStatuses.${order.paymentStatus}`)})`,
    rightColX,
    startY - 51,
    { size: 8.5, color: MUTED }
  )
  if (order.trackingNumber) {
    doc.text(
      `${order.courierName ? `${order.courierName} - ` : ""}${order.trackingNumber}`,
      rightColX,
      startY - 63,
      { size: 8.5, color: MUTED }
    )
  }

  doc.y -= 108

  // Table Header
  const drawTableHeader = () => {
    doc.rect(MARGIN_X, doc.y - 18, CONTENT_WIDTH, 22, BRAND_GREEN)
    const hy = doc.y - 11
    doc.text("#", MARGIN_X + 8, hy, { size: 8.5, bold: true, color: [1, 1, 1] })
    doc.text(t("invoice.itemHeader"), MARGIN_X + 28, hy, {
      size: 8.5,
      bold: true,
      color: [1, 1, 1],
    })
    doc.text(t("invoice.unitHeader"), MARGIN_X + 275, hy, {
      size: 8.5,
      bold: true,
      color: [1, 1, 1],
    })
    doc.text(t("invoice.qtyHeader"), MARGIN_X + 360, hy, {
      size: 8.5,
      bold: true,
      color: [1, 1, 1],
      align: "right",
    })
    doc.text(t("invoice.rateHeader"), MARGIN_X + 435, hy, {
      size: 8.5,
      bold: true,
      color: [1, 1, 1],
      align: "right",
    })
    doc.text(t("invoice.amountHeader"), RIGHT_X - 8, hy, {
      size: 8.5,
      bold: true,
      color: [1, 1, 1],
      align: "right",
    })
    doc.y -= 26
  }

  drawTableHeader()

  order.items.forEach((item, index) => {
    const localizedName = pickLocalizedText(item.name, item.nameGu, lang)
    const localizedUnit = pickLocalizedUnit(item.unit, item.unitGu, lang)
    const nameLines = doc.wrapText(localizedName, 38, 9)
    const rowHeight = Math.max(22, nameLines.length * 12 + 8)
    const prevY = doc.y
    doc.ensureSpace(rowHeight + 10)
    if (doc.y > prevY) {
      drawTableHeader()
    }

    const ry = doc.y - 10
    doc.text(String(index + 1), MARGIN_X + 8, ry, { size: 8.5, color: MUTED })
    nameLines.forEach((line, lIdx) => {
      doc.text(line, MARGIN_X + 28, ry - lIdx * 11, { size: 9, bold: lIdx === 0 })
    })
    doc.text(localizedUnit.slice(0, 16), MARGIN_X + 275, ry, {
      size: 8.5,
      color: MUTED,
    })
    doc.text(String(item.quantity), MARGIN_X + 360, ry, {
      size: 9,
      align: "right",
    })
    doc.text(formatMoneyForPdf(item.price, lang), MARGIN_X + 435, ry, {
      size: 8.5,
      align: "right",
    })
    doc.text(formatMoneyForPdf(item.subTotal, lang), RIGHT_X - 8, ry, {
      size: 9,
      bold: true,
      align: "right",
    })

    doc.y -= rowHeight
    doc.line(MARGIN_X, doc.y + 4, RIGHT_X, doc.y + 4)
  })

  // Totals Summary
  doc.ensureSpace(95)
  doc.y -= 10
  const summaryX = RIGHT_X - 210
  doc.text(`${t("invoice.subtotal")}:`, summaryX, doc.y, {
    size: 9.5,
    color: MUTED,
  })
  doc.text(formatMoneyForPdf(order.subtotal, lang), RIGHT_X - 8, doc.y, {
    size: 9.5,
    align: "right",
  })

  doc.y -= 16
  doc.text(`${t("invoice.deliveryFee")}:`, summaryX, doc.y, {
    size: 9.5,
    color: MUTED,
  })
  doc.text(
    order.deliveryFee === 0
      ? t("invoice.free")
      : formatMoneyForPdf(order.deliveryFee, lang),
    RIGHT_X - 8,
    doc.y,
    {
      size: 9.5,
      align: "right",
      color: order.deliveryFee === 0 ? BRAND_GREEN : MUTED,
    }
  )

  doc.y -= 12
  doc.line(summaryX, doc.y, RIGHT_X, doc.y, BRAND_DARK, 1)
  doc.y -= 16
  doc.rect(summaryX - 8, doc.y - 6, RIGHT_X - summaryX + 8, 22, LIGHT_BG)
  doc.text(`${t("invoice.grandTotal")}:`, summaryX, doc.y, {
    size: 10.5,
    bold: true,
    color: BRAND_DARK,
  })
  doc.text(formatMoneyForPdf(order.totalAmount, lang), RIGHT_X - 8, doc.y, {
    size: 11,
    bold: true,
    color: BRAND_DARK,
    align: "right",
  })

  // Footer
  doc.y -= 42
  doc.ensureSpace(30)
  doc.line(MARGIN_X, doc.y + 12, RIGHT_X, doc.y + 12)
  doc.text(
    `${t("invoice.thankYouNote")} (${STORE_EMAIL} | ${STORE_PHONE_DISPLAY})`,
    MARGIN_X,
    doc.y,
    { size: 8, color: MUTED }
  )
  doc.text(t("invoice.generatedNote"), MARGIN_X, doc.y - 12, {
    size: 7.5,
    color: MUTED,
  })

  return doc.toBlob()
}

export function downloadOrderBillPdf(order: Order) {
  triggerFileDownload(
    buildOrderBillPdfBlob(order),
    `Invoice-${order.orderNumber}.pdf`
  )
}

const escapeHtml = (value: unknown) =>
  String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;")

export function printOrderBill(order: Order) {
  if (typeof document === "undefined") return

  const lang = getAppLanguage()
  const isGu = lang === "gu"
  const t = i18n.t.bind(i18n)

  const brandName = isGu ? t("brand.name") : "SHREE GANESH AGRO"
  const localizedState = pickLocalizedText(order.shippingAddress.state, null, lang)
  const taPrefix = isGu ? "તા." : "Ta:"
  const distPrefix = isGu ? "જિ." : "Dist:"
  const regionParts = [
    order.shippingAddress.city,
    order.shippingAddress.taluka && `${taPrefix} ${order.shippingAddress.taluka}`,
    order.shippingAddress.district &&
      `${distPrefix} ${order.shippingAddress.district}`,
    localizedState,
  ].filter(Boolean)

  const fullAddress = `${order.shippingAddress.addressLine}, ${regionParts.join(", ")} - ${order.shippingAddress.pincode}`
  const paymentMethodLabel = t(`orders.paymentLabels.${order.paymentMethod}`, {
    defaultValue: order.paymentMethod,
  })
  const paymentStatusLabel = t(`orders.paymentStatuses.${order.paymentStatus}`, {
    defaultValue: order.paymentStatus,
  })
  const orderStatusLabel = t(`orders.statuses.${order.status}`, {
    defaultValue: order.status,
  })

  const itemsRowsHtml = order.items
    .map((item, idx) => {
      const name = pickLocalizedText(item.name, item.nameGu, lang)
      const unit = pickLocalizedUnit(item.unit, item.unitGu, lang)
      return `
        <tr>
          <td class="num">${idx + 1}</td>
          <td class="item-name">${escapeHtml(name)}</td>
          <td class="muted">${escapeHtml(unit)}</td>
          <td class="right">${escapeHtml(item.quantity)}</td>
          <td class="right">${escapeHtml(formatPrice(item.price))}</td>
          <td class="right strong">${escapeHtml(formatPrice(item.subTotal))}</td>
        </tr>`
    })
    .join("")

  const trackingLine = order.trackingNumber
    ? `<p><span>${escapeHtml(t("orders.courierInfo"))}:</span> ${escapeHtml(
        `${order.courierName ? `${order.courierName} — ` : ""}${order.trackingNumber}`
      )}</p>`
    : ""

  const html = `<!doctype html>
<html lang="${isGu ? "gu" : "en"}">
  <head>
    <meta charset="utf-8" />
    <title>${escapeHtml(`Invoice-${order.orderNumber}`)}</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Gujarati:wght@400;600;700&display=swap" rel="stylesheet" />
    <style>
      @page { size: A4; margin: 12mm; }
      * { box-sizing: border-box; }
      body {
        margin: 0;
        padding: 0;
        background: #ffffff;
        color: #1a241b;
        font-family: "Noto Sans Gujarati", "Segoe UI", system-ui, -apple-system, sans-serif;
        font-size: 13px;
        line-height: 1.5;
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
      }
      .sheet {
        max-width: 780px;
        margin: 0 auto;
        border: 1px solid #d5e2d2;
        border-radius: 10px;
        overflow: hidden;
      }
      .header {
        background: #163b22;
        color: #ffffff;
        padding: 18px 22px;
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        gap: 16px;
        border-bottom: 4px solid #d9a404;
      }
      .brand-title {
        margin: 0;
        font-size: 20px;
        font-weight: 700;
        letter-spacing: 0.02em;
      }
      .brand-tagline {
        margin: 3px 0 0;
        font-size: 12px;
        color: #d6f2c2;
      }
      .brand-meta {
        margin: 4px 0 0;
        font-size: 11px;
        color: rgba(255, 255, 255, 0.85);
      }
      .invoice-badge {
        text-align: right;
        flex-shrink: 0;
      }
      .invoice-label {
        font-size: 12px;
        font-weight: 700;
        color: #d9a404;
        letter-spacing: 0.08em;
        text-transform: uppercase;
      }
      .invoice-no {
        margin-top: 4px;
        font-size: 14px;
        font-weight: 700;
        color: #ffffff;
      }
      .body {
        padding: 20px 22px;
      }
      .meta-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 16px;
        background: #f4f7f2;
        border: 1px solid #dce6d8;
        border-radius: 8px;
        padding: 14px 16px;
        margin-bottom: 18px;
      }
      .meta-title {
        margin: 0 0 6px;
        font-size: 11px;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.06em;
        color: #276132;
      }
      .meta-box p {
        margin: 2px 0;
        font-size: 12px;
        color: #3a3229;
      }
      .meta-box p span {
        color: #5c5347;
      }
      .meta-box .customer-name {
        font-size: 14px;
        font-weight: 700;
        color: #163b22;
      }
      .meta-right {
        text-align: right;
      }
      table {
        width: 100%;
        border-collapse: collapse;
        margin-bottom: 16px;
        border: 1px solid #dce6d8;
      }
      thead th {
        background: #276132;
        color: #ffffff;
        font-size: 11.5px;
        font-weight: 700;
        padding: 9px 10px;
        text-align: left;
      }
      thead th.right {
        text-align: right;
      }
      tbody td {
        padding: 9px 10px;
        border-top: 1px solid #e6ede3;
        font-size: 12.5px;
        vertical-align: top;
      }
      tbody td.num {
        color: #5c5347;
        width: 34px;
      }
      tbody td.item-name {
        font-weight: 600;
        color: #163b22;
      }
      tbody td.muted {
        color: #5c5347;
        font-size: 12px;
      }
      tbody td.right {
        text-align: right;
        white-space: nowrap;
      }
      tbody td.strong {
        font-weight: 700;
        color: #163b22;
      }
      .totals-wrap {
        display: flex;
        justify-content: flex-end;
        margin-bottom: 16px;
      }
      .totals-box {
        width: 270px;
        border-top: 1px solid #dce6d8;
        padding-top: 8px;
      }
      .total-row {
        display: flex;
        justify-content: space-between;
        font-size: 12.5px;
        padding: 3px 6px;
        color: #4b4237;
      }
      .total-row.free span:last-child {
        color: #276132;
        font-weight: 600;
      }
      .grand-total {
        margin-top: 6px;
        background: #f4f7f2;
        border-top: 2px solid #163b22;
        padding: 8px 8px;
        display: flex;
        justify-content: space-between;
        align-items: center;
        font-size: 15px;
        font-weight: 700;
        color: #163b22;
      }
      .footer {
        border-top: 1px solid #dce6d8;
        padding-top: 12px;
        text-align: center;
        font-size: 11px;
        color: #5c5347;
      }
      .footer p {
        margin: 2px 0;
      }
    </style>
  </head>
  <body>
    <div class="sheet">
      <div class="header">
        <div>
          <h1 class="brand-title">${escapeHtml(brandName)}</h1>
          <p class="brand-tagline">${escapeHtml(t("brand.tagline"))}</p>
          <p class="brand-meta">${escapeHtml(t("brand.address"))} &bull; ${escapeHtml(STORE_PHONE_DISPLAY)} &bull; ${escapeHtml(STORE_EMAIL)}</p>
        </div>
        <div class="invoice-badge">
          <div class="invoice-label">${escapeHtml(t("invoice.taxInvoice"))}</div>
          <div class="invoice-no">${escapeHtml(order.orderNumber)}</div>
        </div>
      </div>

      <div class="body">
        <div class="meta-grid">
          <div class="meta-box">
            <h2 class="meta-title">${escapeHtml(t("invoice.billedAndShippedTo"))}</h2>
            <p class="customer-name">${escapeHtml(order.shippingAddress.fullName)}</p>
            <p><span>${escapeHtml(t("invoice.phone"))}:</span> ${escapeHtml(order.shippingAddress.phone)}</p>
            <p>${escapeHtml(fullAddress)}</p>
          </div>
          <div class="meta-box meta-right">
            <h2 class="meta-title">${escapeHtml(t("invoice.invoiceDetails"))}</h2>
            <p><span>${escapeHtml(t("invoice.invoiceNo"))}:</span> <strong>${escapeHtml(order.orderNumber)}</strong></p>
            <p><span>${escapeHtml(t("invoice.orderDate"))}:</span> ${escapeHtml(formatDateTime(order.orderDate))}</p>
            <p><span>${escapeHtml(t("invoice.orderStatus"))}:</span> ${escapeHtml(orderStatusLabel)}</p>
            <p><span>${escapeHtml(t("invoice.paymentMethod"))}:</span> ${escapeHtml(`${paymentMethodLabel} (${paymentStatusLabel})`)}</p>
            ${trackingLine}
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>${escapeHtml(t("invoice.itemHeader"))}</th>
              <th>${escapeHtml(t("invoice.unitHeader"))}</th>
              <th class="right">${escapeHtml(t("invoice.qtyHeader"))}</th>
              <th class="right">${escapeHtml(t("invoice.rateHeader"))}</th>
              <th class="right">${escapeHtml(t("invoice.amountHeader"))}</th>
            </tr>
          </thead>
          <tbody>
            ${itemsRowsHtml}
          </tbody>
        </table>

        <div class="totals-wrap">
          <div class="totals-box">
            <div class="total-row">
              <span>${escapeHtml(t("invoice.subtotal"))}</span>
              <span>${escapeHtml(formatPrice(order.subtotal))}</span>
            </div>
            <div class="total-row ${order.deliveryFee === 0 ? "free" : ""}">
              <span>${escapeHtml(t("invoice.deliveryFee"))}</span>
              <span>${
                order.deliveryFee === 0
                  ? escapeHtml(t("invoice.free"))
                  : escapeHtml(formatPrice(order.deliveryFee))
              }</span>
            </div>
            <div class="grand-total">
              <span>${escapeHtml(t("invoice.grandTotal"))}</span>
              <span>${escapeHtml(formatPrice(order.totalAmount))}</span>
            </div>
          </div>
        </div>

        <div class="footer">
          <p>${escapeHtml(t("invoice.thankYouNote"))} (${escapeHtml(STORE_EMAIL)} | ${escapeHtml(STORE_PHONE_DISPLAY)})</p>
          <p>${escapeHtml(t("invoice.generatedNote"))}</p>
        </div>
      </div>
    </div>
  </body>
</html>`

  document.querySelectorAll("iframe[data-sga-print-frame]").forEach((node) => {
    node.remove()
  })

  const iframe = document.createElement("iframe")
  iframe.setAttribute("data-sga-print-frame", order.orderNumber)
  iframe.setAttribute("aria-hidden", "true")
  iframe.style.position = "fixed"
  iframe.style.right = "0"
  iframe.style.bottom = "0"
  iframe.style.width = "0"
  iframe.style.height = "0"
  iframe.style.border = "0"
  iframe.style.visibility = "hidden"
  document.body.appendChild(iframe)

  const frameWindow = iframe.contentWindow
  const frameDoc = iframe.contentDocument ?? frameWindow?.document
  if (!frameWindow || !frameDoc) {
    iframe.remove()
    window.print()
    return
  }

  let cleanedUp = false
  const cleanup = () => {
    if (cleanedUp) return
    cleanedUp = true
    iframe.remove()
  }

  frameWindow.addEventListener("afterprint", cleanup, { once: true })
  window.setTimeout(cleanup, 60_000)

  frameDoc.open()
  frameDoc.write(html)
  frameDoc.close()

  let printed = false
  const triggerPrint = () => {
    if (printed) return
    printed = true
    frameWindow.focus()
    frameWindow.print()
  }

  const fontReady = (
    frameDoc as Document & { fonts?: { ready?: Promise<unknown> } }
  ).fonts?.ready
  if (fontReady) {
    Promise.race([
      fontReady,
      new Promise((resolve) => window.setTimeout(resolve, 600)),
    ]).then(() => {
      window.setTimeout(triggerPrint, 60)
    })
  } else {
    window.setTimeout(triggerPrint, 180)
  }
}

export type SalesReportExportOrder = {
  orderNumber: string
  createdAt: string
  customerName: string
  city: string
  state: string
  paymentMethod: string
  paymentStatus: string
  status: string
  itemCount: number
  totalAmount: number
}

export type SalesReportExportData = {
  periodLabel: string
  summary: {
    totalOrders: number
    deliveredOrders: number
    cancelledOrders: number
    grossRevenue: number
    deliveredRevenue: number
    averageOrderValue: number
    totalItemsSold: number
  }
  topProducts: Array<{
    name: string
    nameGu?: string
    unit: string
    unitGu?: string
    quantitySold: number
    revenue: number
  }>
  orders: SalesReportExportOrder[]
}

export function buildSalesReportPdfBlob(report: SalesReportExportData): Blob {
  const lang = getAppLanguage()
  const isGu = lang === "gu"
  const doc = new SimplePdfDocument({ unicode: isGu })
  const { MARGIN_X, RIGHT_X, CONTENT_WIDTH } = PDF_LAYOUT
  const t = i18n.t.bind(i18n)

  doc.rect(MARGIN_X, doc.y - 50, CONTENT_WIDTH, 56, BRAND_DARK)
  doc.text(
    `${isGu ? t("brand.name") : "SHREE GANESH AGRO"} — ${t("invoice.salesReportTitle")}`,
    MARGIN_X + 14,
    doc.y - 18,
    { size: 13, bold: true, color: [1, 1, 1] }
  )
  doc.text(
    `${t("invoice.reportPeriod")}: ${report.periodLabel}   |   ${t("invoice.generatedOn")}: ${formatDateTime(new Date().toISOString())}`,
    MARGIN_X + 14,
    doc.y - 36,
    { size: 8.5, color: BRAND_GOLD }
  )
  doc.y -= 68

  // Summary Block
  doc.rect(MARGIN_X, doc.y - 60, CONTENT_WIDTH, 64, LIGHT_BG)
  const sy = doc.y - 14
  doc.text(t("invoice.executiveSummary"), MARGIN_X + 12, sy, {
    size: 8.5,
    bold: true,
    color: BRAND_GREEN,
  })
  doc.text(
    `${t("invoice.totalOrders")}: ${report.summary.totalOrders}`,
    MARGIN_X + 12,
    sy - 16,
    { size: 9.5, bold: true }
  )
  doc.text(
    `${t("invoice.deliveredOrders")}: ${report.summary.deliveredOrders}  |  ${t("invoice.cancelledOrders")}: ${report.summary.cancelledOrders}`,
    MARGIN_X + 12,
    sy - 30,
    { size: 8.5, color: MUTED }
  )
  doc.text(
    `${t("invoice.itemsSold")}: ${report.summary.totalItemsSold}  |  ${t("invoice.avgOrderValue")}: ${formatMoneyForPdf(report.summary.averageOrderValue, lang)}`,
    MARGIN_X + 12,
    sy - 42,
    { size: 8.5, color: MUTED }
  )

  doc.text(
    `${t("invoice.grossRevenue")}: ${formatMoneyForPdf(report.summary.grossRevenue, lang)}`,
    RIGHT_X - 12,
    sy - 16,
    { size: 10, bold: true, color: BRAND_DARK, align: "right" }
  )
  doc.text(
    `${t("invoice.deliveredRevenue")}: ${formatMoneyForPdf(report.summary.deliveredRevenue, lang)}`,
    RIGHT_X - 12,
    sy - 32,
    { size: 9.5, bold: true, color: BRAND_GREEN, align: "right" }
  )
  doc.y -= 78

  // Top Selling Products
  if (report.topProducts.length > 0) {
    doc.ensureSpace(50)
    doc.text(t("invoice.topSellingProducts"), MARGIN_X, doc.y, {
      size: 10,
      bold: true,
      color: BRAND_DARK,
    })
    doc.y -= 10
    doc.rect(MARGIN_X, doc.y - 16, CONTENT_WIDTH, 18, BRAND_GREEN)
    doc.text(t("invoice.itemHeader"), MARGIN_X + 8, doc.y - 10, {
      size: 8.5,
      bold: true,
      color: [1, 1, 1],
    })
    doc.text(t("invoice.qtyHeader"), MARGIN_X + 365, doc.y - 10, {
      size: 8.5,
      bold: true,
      color: [1, 1, 1],
      align: "right",
    })
    doc.text(t("invoice.revenueHeader"), RIGHT_X - 8, doc.y - 10, {
      size: 8.5,
      bold: true,
      color: [1, 1, 1],
      align: "right",
    })
    doc.y -= 24

    report.topProducts.slice(0, 10).forEach((prod) => {
      doc.ensureSpace(20)
      const pName = pickLocalizedText(prod.name, prod.nameGu, lang)
      const pUnit = pickLocalizedUnit(prod.unit, prod.unitGu, lang)
      doc.text(`${pName.slice(0, 44)} (${pUnit})`, MARGIN_X + 8, doc.y - 8, {
        size: 8.5,
      })
      doc.text(String(prod.quantitySold), MARGIN_X + 365, doc.y - 8, {
        size: 8.5,
        align: "right",
      })
      doc.text(formatMoneyForPdf(prod.revenue, lang), RIGHT_X - 8, doc.y - 8, {
        size: 8.5,
        bold: true,
        align: "right",
      })
      doc.y -= 18
      doc.line(MARGIN_X, doc.y + 4, RIGHT_X, doc.y + 4)
    })

    doc.y -= 14
  }

  // Orders Ledger
  doc.ensureSpace(50)
  doc.text(
    `${t("invoice.orderLedger")} (${report.orders.length})`,
    MARGIN_X,
    doc.y,
    { size: 10, bold: true, color: BRAND_DARK }
  )
  doc.y -= 10

  const drawOrdersHeader = () => {
    doc.rect(MARGIN_X, doc.y - 16, CONTENT_WIDTH, 18, BRAND_GREEN)
    const hy = doc.y - 10
    doc.text(t("admin.orders.orderCol"), MARGIN_X + 6, hy, {
      size: 8,
      bold: true,
      color: [1, 1, 1],
    })
    doc.text(t("admin.orders.dateCol"), MARGIN_X + 122, hy, {
      size: 8,
      bold: true,
      color: [1, 1, 1],
    })
    doc.text(t("invoice.customerHeader"), MARGIN_X + 195, hy, {
      size: 8,
      bold: true,
      color: [1, 1, 1],
    })
    doc.text(t("invoice.paymentMethod"), MARGIN_X + 330, hy, {
      size: 8,
      bold: true,
      color: [1, 1, 1],
    })
    doc.text(t("common.status"), MARGIN_X + 410, hy, {
      size: 8,
      bold: true,
      color: [1, 1, 1],
    })
    doc.text(t("invoice.amountHeader"), RIGHT_X - 6, hy, {
      size: 8,
      bold: true,
      color: [1, 1, 1],
      align: "right",
    })
    doc.y -= 24
  }

  drawOrdersHeader()

  report.orders.forEach((order) => {
    const prevY = doc.y
    doc.ensureSpace(20)
    if (doc.y > prevY) drawOrdersHeader()

    const ry = doc.y - 8
    doc.text(order.orderNumber, MARGIN_X + 6, ry, { size: 7.5, bold: true })
    doc.text(formatDate(order.createdAt), MARGIN_X + 122, ry, {
      size: 7.5,
      color: MUTED,
    })
    doc.text(order.customerName.slice(0, 20), MARGIN_X + 195, ry, {
      size: 8,
    })
    const methodLabel =
      order.paymentMethod === "COD" || order.paymentMethod === "ONLINE"
        ? t(`orders.paymentLabels.${order.paymentMethod}`)
        : order.paymentMethod
    doc.text(methodLabel.slice(0, 14), MARGIN_X + 330, ry, {
      size: 7.5,
      color: MUTED,
    })
    const statusLabel =
      order.status in i18n.getResourceBundle(lang, "translation").orders.statuses
        ? t(`orders.statuses.${order.status}`)
        : order.status
    doc.text(statusLabel.slice(0, 15), MARGIN_X + 410, ry, {
      size: 7.5,
      bold: true,
    })
    doc.text(formatMoneyForPdf(order.totalAmount, lang), RIGHT_X - 6, ry, {
      size: 8,
      bold: true,
      align: "right",
    })
    doc.y -= 17
    doc.line(MARGIN_X, doc.y + 4, RIGHT_X, doc.y + 4)
  })

  return doc.toBlob()
}

export function downloadSalesReportPdf(report: SalesReportExportData) {
  const stamp = new Date().toISOString().slice(0, 10)
  triggerFileDownload(
    buildSalesReportPdfBlob(report),
    `SGA-Sales-Report-${stamp}.pdf`
  )
}

const escapeCsvCell = (val: unknown) => {
  const str = String(val ?? "")
  return `"${str.replaceAll('"', '""')}"`
}

export function downloadSalesReportCsv(report: SalesReportExportData) {
  const t = i18n.t.bind(i18n)
  const headers = [
    t("invoice.invoiceNo"),
    t("invoice.orderDate"),
    t("invoice.customerHeader"),
    t("checkout.cityVillage"),
    t("checkout.state"),
    t("invoice.qtyHeader"),
    t("invoice.paymentMethod"),
    t("invoice.paymentStatus"),
    t("invoice.orderStatus"),
    t("invoice.grandTotal"),
  ]

  const rows = report.orders.map((order) => [
    order.orderNumber,
    formatDateTime(order.createdAt),
    order.customerName,
    order.city,
    order.state,
    order.itemCount,
    t(`orders.paymentLabels.${order.paymentMethod}`, {
      defaultValue: order.paymentMethod,
    }),
    t(`orders.paymentStatuses.${order.paymentStatus}`, {
      defaultValue: order.paymentStatus,
    }),
    t(`orders.statuses.${order.status}`, { defaultValue: order.status }),
    order.totalAmount,
  ])

  const csvContent = [
    headers.map(escapeCsvCell).join(","),
    ...rows.map((r) => r.map(escapeCsvCell).join(",")),
  ].join("\r\n")

  const blob = new Blob(["\uFEFF" + csvContent], {
    type: "text/csv;charset=utf-8;",
  })
  const stamp = new Date().toISOString().slice(0, 10)
  triggerFileDownload(blob, `SGA-Sales-Report-${stamp}.csv`)
}
