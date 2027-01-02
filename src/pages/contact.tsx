import { useState, type ReactNode } from "react"
import { Link } from "react-router-dom"
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  Mail,
  MapPin,
  MessageSquareText,
  Phone,
  Send,
  Sparkles,
} from "lucide-react"
import { toast } from "sonner"

import PageContent from "@/components/layout/PageContent"
import PageHeader from "@/components/layout/PageHeader"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { FadeIn } from "@/components/ui/motion-primitives"
import { Textarea } from "@/components/ui/textarea"
import {
  STORE_ADDRESS_TEXT,
  STORE_EMAIL,
  STORE_MAP_URL,
  STORE_PHONE_DISPLAY,
  STORE_PHONE_HREF,
  WHATSAPP_DISPLAY,
  WHATSAPP_NUMBER,
  WHATSAPP_URL,
  WhatsAppIcon,
} from "@/components/WhatsAppButton"
import { submitContactInquiry } from "@/features/auth/auth.api"
import { useAppLanguage } from "@/i18n"
import { getErrorMessage } from "@/lib/errors"

type CopyField = "email" | "phone" | "whatsapp" | "address" | null

type ContactChannelCardProps = {
  icon: ReactNode
  watermarkIcon: ReactNode
  accentBarClass: string
  title: string
  value: string
  actionLabel: string
  href: string
  external?: boolean
  iconBgClass: string
  copied: boolean
  copiedLabel: string
  copyLabel: string
  onCopy: () => void
  copyAriaLabel: string
}

function ContactChannelCard({
  icon,
  watermarkIcon,
  accentBarClass,
  title,
  value,
  actionLabel,
  href,
  external = false,
  iconBgClass,
  copied,
  copiedLabel,
  copyLabel,
  onCopy,
  copyAriaLabel,
}: ContactChannelCardProps) {
  return (
    <div className="group relative flex h-full flex-col overflow-hidden rounded-xl border border-[#276132]/15 bg-white shadow-[0_8px_24px_rgba(22,59,34,0.06)] transition-all duration-300 hover:-translate-y-1 hover:border-[#276132]/35 hover:shadow-[0_16px_36px_rgba(22,59,34,0.12)] active:scale-[0.985]">
      <div className={`h-1 w-full bg-gradient-to-r ${accentBarClass}`} />

      <div
        className="pointer-events-none absolute -right-3 -bottom-3 text-[#163B22]/[0.04] transition-transform duration-500 group-hover:scale-110 group-hover:text-[#276132]/[0.08]"
        aria-hidden
      >
        {watermarkIcon}
      </div>

      <div className="relative flex flex-1 flex-col justify-between p-5">
        <div>
          <div className="flex items-start justify-between gap-2">
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg transition-transform duration-300 group-hover:scale-105 ${iconBgClass}`}
            >
              {icon}
            </div>

            <button
              type="button"
              onClick={onCopy}
              title={copyAriaLabel}
              aria-label={copyAriaLabel}
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors active:scale-95 ${
                copied
                  ? "border-[#276132]/30 bg-[#EAF7DD] text-[#163B22]"
                  : "border-[#276132]/15 bg-[#F7FAF6] text-[#3A3229]/70 hover:border-[#276132]/30 hover:bg-[#EAF7DD] hover:text-[#163B22]"
              }`}
            >
              {copied ? (
                <Check className="h-3 w-3 text-[#276132]" />
              ) : (
                <Copy className="h-3 w-3" />
              )}
              <span>{copied ? copiedLabel : copyLabel}</span>
            </button>
          </div>

          <div className="mt-4 min-w-0">
            <p className="text-[11px] font-bold tracking-[0.14em] text-[#B5651D] uppercase">
              {title}
            </p>
            <div className="my-2 h-px w-10 bg-gradient-to-r from-[#D9A404] to-transparent transition-all duration-300 group-hover:w-16" />
            <p className="break-words text-sm font-bold leading-snug text-[#163B22] sm:text-[15px]">
              {value}
            </p>
          </div>
        </div>

        <a
          href={href}
          {...(external
            ? { target: "_blank", rel: "noopener noreferrer" }
            : {})}
          className="mt-5 inline-flex w-full items-center justify-between gap-2 rounded-lg border border-[#276132]/15 bg-[#F3F7F2] px-3.5 py-2.5 text-xs font-semibold text-[#163B22] transition-all duration-200 group-hover:border-[#163B22] group-hover:bg-[#163B22] group-hover:text-white active:scale-[0.98]"
        >
          <span className="truncate">{actionLabel}</span>
          {external ? (
            <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden />
          ) : (
            <ArrowRight
              className="h-3.5 w-3.5 shrink-0 transition-transform group-hover:translate-x-0.5"
              aria-hidden
            />
          )}
        </a>
      </div>
    </div>
  )
}

const Contact = () => {
  const { t, isGu } = useAppLanguage()
  const [form, setForm] = useState({
    name: "",
    email: "",
    message: "",
  })
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState("")
  const [copiedField, setCopiedField] = useState<CopyField>(null)

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }))
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError("")
    setSubmitted(false)

    try {
      setSubmitting(true)
      await submitContactInquiry({
        name: form.name.trim(),
        email: form.email.trim(),
        message: form.message.trim(),
      })
      setSubmitted(true)
      setForm({ name: "", email: "", message: "" })
      toast.success(t("contact.sentSuccess"))
    } catch (err) {
      const msg = getErrorMessage(err, t("common.somethingWrong"))
      setError(msg)
      toast.error(msg)
    } finally {
      setSubmitting(false)
    }
  }

  const handleCopy = (field: Exclude<CopyField, null>, value: string) => {
    navigator.clipboard.writeText(value)
    setCopiedField(field)
    toast.success(isGu ? "કોપી થઈ ગયું!" : `Copied ${field} to clipboard`)
    setTimeout(
      () => setCopiedField((current) => (current === field ? null : current)),
      1500
    )
  }

  const whatsappHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    t("whatsapp.defaultText")
  )}`

  const quickTopics = isGu
    ? [
        {
          label: "જથ્થાબંધ બિયારણ ભાવ",
          template:
            "નમસ્તે, મને જથ્થાબંધ બિયારણ અને અનાજના ભાવ વિશે માહિતી જોઈએ છે: ",
        },
        {
          label: "પાક અને ખાતર સલાહ",
          template: "નમસ્તે, મારા પાક માટે કયું ખાતર/બિયારણ યોગ્ય રહેશે? ",
        },
        {
          label: "ઓર્ડર અને ડિલિવરી મદદ",
          template: "નમસ્તે, મારા ઓર્ડર અને ડિલિવરી વિશે મદદ જોઈએ છે: ",
        },
      ]
    : [
        {
          label: "Bulk Seeds Pricing",
          template:
            "Hello, I would like bulk pricing and availability details for: ",
        },
        {
          label: "Crop & Fertilizer Advice",
          template:
            "Hello, I need guidance on the right seeds/fertilizer for my crop: ",
        },
        {
          label: "Order & Delivery Help",
          template: "Hello, I have a question regarding my order or delivery: ",
        },
      ]

  const channels: Array<{
    key: Exclude<CopyField, null>
    icon: ReactNode
    watermarkIcon: ReactNode
    accentBarClass: string
    title: string
    value: string
    actionLabel: string
    href: string
    external?: boolean
    iconBgClass: string
  }> = [
    {
      key: "phone",
      icon: <Phone className="h-5 w-5" />,
      watermarkIcon: <Phone className="h-20 w-20" />,
      accentBarClass: "from-[#276132] via-[#3d8b4b] to-[#D9A404]",
      title: t("contact.phoneLabel"),
      value: STORE_PHONE_DISPLAY,
      actionLabel: t("contact.callNow"),
      href: STORE_PHONE_HREF,
      iconBgClass: "bg-gradient-to-br from-[#276132] to-[#163B22] text-white shadow-sm",
    },
    {
      key: "whatsapp",
      icon: <WhatsAppIcon className="h-5 w-5" />,
      watermarkIcon: <WhatsAppIcon className="h-20 w-20" />,
      accentBarClass: "from-[#25D366] via-[#128C7E] to-[#163B22]",
      title: t("contact.whatsappBtn"),
      value: WHATSAPP_DISPLAY,
      actionLabel: isGu ? "સીધો મેસેજ કરો" : "Start WhatsApp Chat",
      href: whatsappHref || WHATSAPP_URL,
      external: true,
      iconBgClass: "bg-gradient-to-br from-[#25D366] to-[#128C7E] text-white shadow-sm",
    },
    {
      key: "email",
      icon: <Mail className="h-5 w-5" />,
      watermarkIcon: <Mail className="h-20 w-20" />,
      accentBarClass: "from-[#D9A404] via-[#e5b822] to-[#B5651D]",
      title: t("contact.emailLabel"),
      value: STORE_EMAIL,
      actionLabel: isGu ? "ઈમેલ મોકલો" : "Send Email",
      href: `mailto:${STORE_EMAIL}`,
      iconBgClass: "bg-gradient-to-br from-[#D9A404] to-[#B5651D] text-white shadow-sm",
    },
    {
      key: "address",
      icon: <MapPin className="h-5 w-5" />,
      watermarkIcon: <MapPin className="h-20 w-20" />,
      accentBarClass: "from-[#B5651D] via-[#D9A404] to-[#276132]",
      title: t("contact.addressLabel"),
      value: isGu ? t("brand.address") : STORE_ADDRESS_TEXT,
      actionLabel: t("contact.openMaps"),
      href: STORE_MAP_URL,
      external: true,
      iconBgClass: "bg-gradient-to-br from-[#B5651D] to-[#8C4810] text-white shadow-sm",
    },
  ]

  return (
    <PageContent>
      <div className="bg-[#F3F7F2] px-4 py-6 sm:px-6 sm:py-10 lg:px-8 lg:py-12">
        <div className="mx-auto max-w-6xl space-y-8 sm:space-y-10 lg:space-y-12">
          {/* 1. Hero Section */}
          <FadeIn>
            <PageHeader
              eyebrow={t("contact.badge")}
              eyebrowIcon={
                <MessageSquareText className="h-3.5 w-3.5" aria-hidden />
              }
              title={t("contact.title")}
              subtitle={t("contact.subtitle")}
              className="mb-0"
            />
          </FadeIn>

          {/* 2. Quick Contact Channels */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {channels.map((ch) => (
              <ContactChannelCard
                key={ch.key}
                icon={ch.icon}
                watermarkIcon={ch.watermarkIcon}
                accentBarClass={ch.accentBarClass}
                title={ch.title}
                value={ch.value}
                actionLabel={ch.actionLabel}
                href={ch.href}
                external={ch.external}
                iconBgClass={ch.iconBgClass}
                copied={copiedField === ch.key}
                copiedLabel={isGu ? "કોપી થયું" : "Copied"}
                copyLabel={isGu ? "કોપી" : "Copy"}
                onCopy={() => handleCopy(ch.key, ch.value)}
                copyAriaLabel={`Copy ${ch.title}`}
              />
            ))}
          </div>

          {/* 3. Storefront Card + Inquiry Form */}
          <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12 lg:gap-8">
            {/* Left: Store Details + Real Shop Photo */}
            <FadeIn
              delay={0.06}
              direction="right"
              className="flex flex-col justify-between overflow-hidden rounded-2xl border border-[#276132]/15 bg-white shadow-[0_10px_35px_rgba(22,59,34,0.08)] lg:col-span-5"
            >
              <div>
                <div className="aspect-[4/3] w-full overflow-hidden bg-[#FAF3E4]">
                  <img
                    src="/image/shop-front.jpg"
                    alt={`${t("brand.name")} — ${STORE_ADDRESS_TEXT}`}
                    className="h-full w-full object-cover object-top"
                  />
                </div>

                <div className="space-y-5 p-5 sm:p-6">
                  <div>
                    <span className="text-[11px] font-semibold tracking-[0.2em] text-[#B5651D] uppercase">
                      {t("contact.storeDetails")}
                    </span>
                    <h2 className="mt-1 font-heading text-xl font-semibold text-[#163B22] sm:text-2xl">
                      {t("brand.name")}
                    </h2>
                    <p className="mt-1 text-xs leading-relaxed text-[#3A3229]/75 sm:text-sm">
                      {t("brand.tagline")}
                    </p>
                  </div>

                  <div className="space-y-3 border-t border-[#276132]/10 pt-4 text-sm">
                    <div className="flex items-start gap-3">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#276132]" />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#163B22]">
                          {t("contact.addressLabel")}
                        </p>
                        <p className="mt-0.5 text-xs leading-relaxed text-[#3A3229]/80">
                          {STORE_ADDRESS_TEXT}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#276132]" />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#163B22]">
                          {t("contact.hoursLabel")}
                        </p>
                        <p className="mt-0.5 text-xs leading-relaxed text-[#3A3229]/80">
                          {t("contact.hoursValue")}
                        </p>
                        <p className="text-[11px] text-[#3A3229]/55">
                          {isGu ? "રવિવારે દુકાન બંધ રહેશે" : "Closed on Sundays"}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 border-t border-[#276132]/10 bg-[#F7FAF6] p-4 sm:px-6">
                <a
                  href={STORE_MAP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#276132]/25 bg-white px-3 py-2 text-xs font-semibold text-[#163B22] transition-colors hover:bg-[#EAF7DD]"
                >
                  <MapPin className="h-3.5 w-3.5 text-[#276132]" />
                  <span className="truncate">{t("contact.openMaps")}</span>
                </a>
                <a
                  href={whatsappHref || WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#25D366] px-3 py-2 text-xs font-bold text-white transition-colors hover:bg-[#1EB958]"
                >
                  <WhatsAppIcon className="h-3.5 w-3.5" />
                  <span className="truncate">WhatsApp</span>
                </a>
              </div>
            </FadeIn>

            {/* Right: Message / Inquiry Form */}
            <FadeIn
              delay={0.12}
              direction="left"
              className="flex flex-col justify-between rounded-2xl border border-[#276132]/15 bg-white p-5 shadow-[0_10px_35px_rgba(22,59,34,0.08)] sm:p-7 lg:col-span-7 lg:p-8"
            >
              <div>
                <div className="mb-5 border-b border-[#276132]/10 pb-4">
                  <h2 className="font-heading text-2xl font-semibold text-[#163B22]">
                    {t("contact.formTitle")}
                  </h2>
                  <p className="mt-1 text-sm text-[#3A3229]/75">
                    {t("contact.formSubtitle")}
                  </p>
                </div>

                {/* Quick Topic Starters */}
                <div className="mb-5">
                  <p className="mb-2 text-xs font-semibold text-[#163B22]">
                    {isGu ? "ઝડપી વિષય પસંદ કરો:" : "Quick Inquiry Topics:"}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {quickTopics.map((topic) => (
                      <button
                        key={topic.label}
                        type="button"
                        onClick={() => {
                          setForm((prev) => ({
                            ...prev,
                            message: topic.template,
                          }))
                          setSubmitted(false)
                        }}
                        className="rounded-full border border-[#276132]/20 bg-[#F3F7F2] px-3 py-1 text-xs font-medium text-[#163B22] transition-colors hover:border-[#276132] hover:bg-[#EAF7DD]"
                      >
                        + {topic.label}
                      </button>
                    ))}
                  </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <Label
                        htmlFor="name"
                        className="block text-sm font-semibold text-[#163B22]"
                      >
                        {t("contact.nameLabel")} *
                      </Label>
                      <Input
                        id="name"
                        name="name"
                        type="text"
                        required
                        minLength={2}
                        maxLength={100}
                        value={form.name}
                        onChange={handleChange}
                        placeholder={t("contact.namePlaceholder")}
                        className="mt-1.5 h-11 border-[#194023]/20 bg-[#F7FAF6] text-[#3A3229] focus-visible:bg-white"
                      />
                    </div>

                    <div>
                      <Label
                        htmlFor="email"
                        className="block text-sm font-semibold text-[#163B22]"
                      >
                        {t("contact.emailInputLabel")} *
                      </Label>
                      <Input
                        id="email"
                        name="email"
                        type="email"
                        required
                        value={form.email}
                        onChange={handleChange}
                        placeholder={t("contact.emailPlaceholder")}
                        className="mt-1.5 h-11 border-[#194023]/20 bg-[#F7FAF6] text-[#3A3229] focus-visible:bg-white"
                      />
                    </div>
                  </div>

                  <div>
                    <Label
                      htmlFor="message"
                      className="block text-sm font-semibold text-[#163B22]"
                    >
                      {t("contact.messageLabel")} *
                    </Label>
                    <Textarea
                      id="message"
                      name="message"
                      required
                      minLength={5}
                      maxLength={2000}
                      rows={5}
                      value={form.message}
                      onChange={handleChange}
                      placeholder={t("contact.messagePlaceholder")}
                      className="mt-1.5 border-[#194023]/20 bg-[#F7FAF6] text-[#3A3229] focus-visible:bg-white"
                    />
                  </div>

                  {error && (
                    <p
                      role="alert"
                      className="rounded-lg border border-[#C1440E]/20 bg-[#C1440E]/10 px-4 py-3 text-sm text-[#C1440E]"
                    >
                      {error}
                    </p>
                  )}

                  {submitted && (
                    <div
                      role="status"
                      className="flex items-center justify-center gap-2 rounded-lg border border-[#276132]/20 bg-[#EAF7DD] px-4 py-3 text-sm font-medium text-[#163B22]"
                    >
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#276132]" />
                      <span>{t("contact.sentSuccess")}</span>
                    </div>
                  )}

                  <Button
                    type="submit"
                    disabled={
                      submitting ||
                      !form.name.trim() ||
                      !form.email.trim() ||
                      !form.message.trim()
                    }
                    className="h-11 w-full rounded-full bg-[#D9A404] text-base font-bold text-[#163B22] transition-colors duration-200 hover:bg-[#276132] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Send className="mr-2 h-4 w-4" />
                    {submitting ? t("contact.sendingBtn") : t("contact.sendBtn")}
                  </Button>
                </form>
              </div>

              {/* Helpful AI Assistant Banner */}
              <div className="mt-6 flex flex-col items-start justify-between gap-3 rounded-xl border border-[#276132]/15 bg-[#FAF3E4]/70 p-4 sm:flex-row sm:items-center">
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#163B22]">
                    {isGu
                      ? "પાકના ફોટા પરથી તરત જ સલાહ જોઈએ છે?"
                      : "Need instant crop or seed advice 24×7?"}
                  </p>
                  <p className="mt-0.5 text-xs text-[#3A3229]/75">
                    {isGu
                      ? "અમારો એગ્રો AI સહાયક ગુજરાતીમાં તરત મદદ કરશે."
                      : "Ask Agro AI in Gujarati or English or upload a crop photo."}
                  </p>
                </div>
                <Button
                  render={<Link to="/chat" />}
                  size="sm"
                  variant="outline"
                  className="shrink-0 rounded-full border-[#276132]/30 bg-white font-semibold text-[#163B22] hover:bg-[#163B22] hover:text-white"
                >
                  <Sparkles className="mr-1.5 h-3.5 w-3.5 text-[#D9A404]" />
                  {t("about.aiCta")}
                </Button>
              </div>
            </FadeIn>
          </div>
        </div>
      </div>
    </PageContent>
  )
}

export default Contact
