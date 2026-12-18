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
