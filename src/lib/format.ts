import { getAppLanguage } from "@/i18n"

const getDateLocale = () =>
  getAppLanguage() === "gu" ? "gu-IN-u-nu-latn" : "en-IN"

export const formatPrice = (value: number): string =>
  `₹${value.toLocaleString("en-IN")}`

export const formatDate = (value: string): string =>
  new Date(value).toLocaleDateString(getDateLocale(), {
    day: "numeric",
    month: "short",
    year: "numeric",
  })

export const formatDateTime = (value: string): string =>
  new Date(value).toLocaleString(getDateLocale(), {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  })

export type ExpiryStatus = "none" | "expired" | "today" | "soon" | "ok"

export const getExpiryMeta = (
  expiryDate: string | null | undefined,
  windowDays = 30
): { status: ExpiryStatus; daysDiff: number | null } => {
  if (!expiryDate) return { status: "none", daysDiff: null }
  const parsed = new Date(expiryDate)
  if (Number.isNaN(parsed.getTime())) return { status: "none", daysDiff: null }

  const now = new Date()
  const todayUtcMs = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())
  const expiryUtcMs = Date.UTC(
    parsed.getUTCFullYear(),
    parsed.getUTCMonth(),
    parsed.getUTCDate()
  )
  const daysDiff = Math.round((expiryUtcMs - todayUtcMs) / 86_400_000)

  if (daysDiff < 0) return { status: "expired", daysDiff }
  if (daysDiff === 0) return { status: "today", daysDiff: 0 }
  if (daysDiff <= windowDays) return { status: "soon", daysDiff }
  return { status: "ok", daysDiff }
}

/**
 * Appends Cloudinary auto-format (`f_auto`), auto-quality (`q_auto`), and responsive
 * width (`w_<px>,c_limit`) transforms to Cloudinary upload URLs.
 */
export function optimizeCloudinaryUrl(url: string, width = 600): string {
  if (!url || !url.includes("res.cloudinary.com") || !url.includes("/upload/")) {
    return url
  }
  const marker = "/upload/"
  const idx = url.indexOf(marker)
  const afterUpload = url.slice(idx + marker.length)
  if (afterUpload.startsWith("f_auto") || afterUpload.includes("f_auto,")) {
    return url
  }
  return `${url.slice(0, idx + marker.length)}f_auto,q_auto,w_${width},c_limit/${afterUpload}`
}
