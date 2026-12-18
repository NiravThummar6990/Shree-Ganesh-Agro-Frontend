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
import { formatDate, formatDateTime } from "@/lib/format"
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
