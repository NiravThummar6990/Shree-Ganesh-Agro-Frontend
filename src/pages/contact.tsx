import { useState } from "react"
import {
  Check,
  Copy,
  ExternalLink,
  Mail,
  MapPin,
  Phone,
} from "lucide-react"
import { toast } from "sonner"

import PageContent from "@/components/layout/PageContent"
import {
  STORE_ADDRESS_TEXT,
  STORE_EMAIL,
  STORE_MAP_URL,
  STORE_PHONE_DISPLAY,
  STORE_PHONE_HREF,
  WHATSAPP_DISPLAY,
  WHATSAPP_URL,
  WhatsAppIcon,
} from "@/components/WhatsAppButton"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { FadeIn } from "@/components/ui/motion-primitives"
import { Textarea } from "@/components/ui/textarea"
import { submitContactInquiry } from "@/features/auth/auth.api"
import { getErrorMessage } from "@/lib/errors"

type CopyField = "email" | "phone" | "whatsapp" | "address" | null

const Contact = () => {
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
      toast.success("Message sent! We will get back to you soon.")
    } catch (err) {
      const msg = getErrorMessage(err, "Could not send message. Please try again.")
      setError(msg)
      toast.error(msg)
    } finally {
      setSubmitting(false)
    }
  }

  const handleCopy = (field: Exclude<CopyField, null>, value: string) => {
    navigator.clipboard.writeText(value)
    setCopiedField(field)
    toast.success(`Copied ${field} to clipboard`)
    setTimeout(
      () => setCopiedField((current) => (current === field ? null : current)),
      1500
    )
  }

  return (
    <PageContent>
      <div className="bg-[#F3F7F2] px-4 py-8 sm:px-8">
        <div className="mx-auto max-w-4xl">
          {/* Hero */}
          <div className="mb-10 text-center">
            <span className="mb-3 inline-block text-xs font-semibold tracking-[0.25em] text-[#B5651D] uppercase">
              Get In Touch
            </span>
            <h1 className="mb-4 font-heading text-3xl font-semibold text-[#163B22] sm:text-4xl md:text-5xl">
              Contact Us
            </h1>
            <div className="mx-auto mb-5 flex items-center justify-center gap-2">
              <span className="h-1 w-1 rounded-full bg-[#D9A404]" />
              <span className="h-1 w-1 rounded-full bg-[#D9A404]" />
              <span className="h-6 w-6 rounded-full border border-dashed border-[#276132]" />
              <span className="h-1 w-1 rounded-full bg-[#D9A404]" />
              <span className="h-1 w-1 rounded-full bg-[#D9A404]" />
            </div>
            <p className="mx-auto max-w-xl leading-relaxed text-[#3A3229]/80">
              Have a question, bulk order inquiry, or need product guidance?
              Reach us directly below or send us a message.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[0.85fr_1.15fr]">
            {/* Contact info — postcard style */}
            <FadeIn
              delay={0.06}
              direction="right"
              className="flex flex-col justify-between rounded border border-dashed border-[#194023]/25 bg-white px-4 py-8 shadow-[0_4px_20px_rgba(22,59,34,0.08)]"
            >
              <div className="space-y-6">
                <ContactRow
                  icon={<Mail className="h-5 w-5" />}
                  label="Email"
                  value={STORE_EMAIL}
                  href={`mailto:${STORE_EMAIL}`}
                  copied={copiedField === "email"}
                  onCopy={() => handleCopy("email", STORE_EMAIL)}
                />
                <ContactRow
                  icon={<Phone className="h-5 w-5" />}
                  label="Phone (Tap to Call)"
                  value={STORE_PHONE_DISPLAY}
                  href={STORE_PHONE_HREF}
                  copied={copiedField === "phone"}
                  onCopy={() => handleCopy("phone", STORE_PHONE_DISPLAY)}
                />
                <ContactRow
                  icon={<WhatsAppIcon className="h-5 w-5" />}
                  label="WhatsApp (Tap to Chat)"
                  value={WHATSAPP_DISPLAY}
                  href={WHATSAPP_URL}
                  external
                  copied={copiedField === "whatsapp"}
                  onCopy={() => handleCopy("whatsapp", WHATSAPP_DISPLAY)}
                />
                <ContactRow
                  icon={<MapPin className="h-5 w-5" />}
                  label="Address (Tap for Google Maps)"
                  value={STORE_ADDRESS_TEXT}
                  href={STORE_MAP_URL}
                  external
                  copied={copiedField === "address"}
                  onCopy={() => handleCopy("address", STORE_ADDRESS_TEXT)}
                />
              </div>

              <div className="mt-10 flex items-center gap-3 border-t border-dashed border-[#194023]/15 pt-6">
                <span className="flex h-12 w-12 shrink-0 rotate-[-6deg] items-center justify-center rounded-full border-2 border-dashed border-[#B5651D] font-heading text-xs font-semibold text-[#B5651D]">
                  SGA
                </span>
                <p className="text-xs leading-relaxed text-[#3A3229]/60">
                  Shree Ganesh Agro — bridging the farm and your table.
                </p>
              </div>
            </FadeIn>

            {/* Form */}
            <FadeIn
              delay={0.12}
              direction="left"
              className="rounded bg-white p-5 shadow-[0_4px_20px_rgba(22,59,34,0.08)] sm:p-8"
            >
              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <Label
                    htmlFor="name"
                    className="block text-sm font-semibold text-[#163B22]"
                  >
                    Name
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
                    placeholder="Your full name"
                    className="mt-1 h-11 border-[#194023]/20 bg-[#FAF3E4]/40 text-[#3A3229] focus-visible:bg-white"
                  />
                </div>
                <div>
                  <Label
                    htmlFor="email"
                    className="block text-sm font-semibold text-[#163B22]"
                  >
                    Email
                  </Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    required
                    value={form.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    className="mt-1 h-11 border-[#194023]/20 bg-[#FAF3E4]/40 text-[#3A3229] focus-visible:bg-white"
                  />
                </div>
                <div>
                  <Label
                    htmlFor="message"
                    className="block text-sm font-semibold text-[#163B22]"
                  >
                    Message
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
                    placeholder="How can we help you?"
                    className="mt-1 border-[#194023]/20 bg-[#FAF3E4]/40 text-[#3A3229] focus-visible:bg-white"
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
                    className="rounded-lg bg-[#276132]/10 px-4 py-3 text-center text-sm font-medium text-[#163B22]"
                  >
                    Thank you for contacting us! We&apos;ll get back to you
                    soon.
                  </div>
                )}

                <Button
                  type="submit"
                  disabled={
                    submitting || !form.name || !form.email || !form.message
                  }
                  className="h-11 w-full rounded-full bg-[#D9A404] text-base font-semibold text-[#163B22] transition-colors duration-200 hover:bg-[#276132] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {submitting ? "Sending..." : "Send Message"}
                </Button>
              </form>
            </FadeIn>
          </div>
        </div>
      </div>
    </PageContent>
  )
}

type ContactRowProps = {
  icon: React.ReactNode
  label: string
  value: React.ReactNode
  href?: string
  external?: boolean
  copied: boolean
  onCopy: () => void
}

const ContactRow = ({
  icon,
  label,
  value,
  href,
  external = false,
  copied,
  onCopy,
}: ContactRowProps) => (
  <div className="flex items-start gap-3">
    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#276132]/10 text-[#276132]">
      {icon}
    </span>
    <div className="min-w-0 flex-1">
      <span className="block text-xs font-semibold tracking-wide text-[#B5651D] uppercase">
        {label}
      </span>
      <div className="mt-0.5 flex items-start justify-between gap-2">
        {href ? (
          <a
            href={href}
            {...(external
              ? { target: "_blank", rel: "noopener noreferrer" }
              : {})}
            className="group inline-flex min-w-0 items-start gap-1.5 text-left font-medium text-[#163B22] underline-offset-4 transition-colors hover:text-[#276132] hover:underline"
          >
            <span className="break-words leading-relaxed">{value}</span>
            {external && (
              <ExternalLink
                className="mt-1 h-3.5 w-3.5 shrink-0 text-[#276132]/70 transition group-hover:text-[#276132]"
                aria-hidden
              />
            )}
          </a>
        ) : (
          <span className="leading-relaxed text-[#3A3229]">{value}</span>
        )}

        <button
          type="button"
          onClick={onCopy}
          title={`Copy ${label.toLowerCase()}`}
          aria-label={`Copy ${label.toLowerCase()}`}
          className="mt-0.5 shrink-0 rounded p-1 text-[#3A3229]/45 transition hover:bg-[#EAF7DD] hover:text-[#276132] active:scale-90"
        >
          {copied ? (
            <Check className="h-4 w-4 text-[#276132]" />
          ) : (
            <Copy className="h-4 w-4" />
          )}
        </button>
      </div>
    </div>
  </div>
)

export default Contact
