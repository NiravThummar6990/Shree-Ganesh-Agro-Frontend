import { useCallback } from "react"
import i18n from "i18next"
import { initReactI18next, useTranslation } from "react-i18next"

import { pickLocalizedText, pickLocalizedUnit } from "./catalog-gu"
import { en } from "./locales/en"
import { gu } from "./locales/gu"

export type AppLanguage = "en" | "gu"

export const LANGUAGE_STORAGE_KEY = "sga_language"

const readStoredLanguage = (): AppLanguage => {
  try {
    const saved = localStorage.getItem(LANGUAGE_STORAGE_KEY)
    return saved === "gu" ? "gu" : "en"
  } catch {
    return "en"
  }
}

const syncDocumentMetadata = (lang: AppLanguage) => {
  if (typeof document === "undefined") return
  document.documentElement.lang = lang
  document.title = lang === "gu" ? gu.home.pageTitle : en.home.pageTitle
}

const initialLanguage = readStoredLanguage()

void i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    gu: { translation: gu },
  },
  lng: initialLanguage,
  fallbackLng: "en",
  interpolation: {
    escapeValue: false,
  },
})

syncDocumentMetadata(initialLanguage)

i18n.on("languageChanged", (lng) => {
  const normalized: AppLanguage = lng === "gu" ? "gu" : "en"
  try {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, normalized)
  } catch {
    // Ignore storage quota / privacy mode errors
  }
  syncDocumentMetadata(normalized)
})

export const getAppLanguage = (): AppLanguage =>
  i18n.language === "gu" ? "gu" : "en"

export const setAppLanguage = (lang: AppLanguage) => {
  void i18n.changeLanguage(lang)
}

export function useAppLanguage() {
  const { t, i18n: instance } = useTranslation()
  const lang: AppLanguage = instance.language === "gu" ? "gu" : "en"

  const setLanguage = useCallback(
    (next: AppLanguage) => {
      void instance.changeLanguage(next)
    },
    [instance]
  )

  const toggleLanguage = useCallback(() => {
    void instance.changeLanguage(lang === "gu" ? "en" : "gu")
  }, [instance, lang])

  const localizeText = useCallback(
    (englishText?: string | null, gujaratiText?: string | null) =>
      pickLocalizedText(englishText, gujaratiText, lang),
    [lang]
  )

  const localizeUnit = useCallback(
    (englishUnit?: string | null, gujaratiUnit?: string | null) =>
      pickLocalizedUnit(englishUnit, gujaratiUnit, lang),
    [lang]
  )

  return {
    lang,
    isGu: lang === "gu",
    setLanguage,
    toggleLanguage,
    t,
    localizeText,
    localizeUnit,
  }
}

export { pickLocalizedText, pickLocalizedUnit }
export default i18n
