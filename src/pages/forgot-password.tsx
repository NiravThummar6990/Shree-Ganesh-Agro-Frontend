import { useState, type FormEvent } from "react"
import { Link } from "react-router-dom"
import { Mail } from "lucide-react"

import PageContent from "@/components/layout/PageContent"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useAppLanguage } from "@/i18n"
import api from "@/lib/api"
import { getErrorMessage } from "@/lib/errors"

function ForgotPassword() {
  const { t } = useAppLanguage()
  const [email, setEmail] = useState("")
  const [message, setMessage] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setMessage("")
    setError("")

    if (!email.trim()) {
      setError("Please enter your email address.")
      return
    }

    try {
      setLoading(true)

      const response = await api.post("/users/forgot-password", {
        Email: email.trim(),
      })

      setMessage(
        response.data?.message ||
          "If the account exists, a reset link will be sent."
      )
      setEmail("")
    } catch (err) {
      setError(
        getErrorMessage(err, "Server connection failed. Please try again.")
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <PageContent>
      <div className="flex min-h-[75vh] items-center bg-[#F3F7F2] px-4 py-16 sm:px-8">
        <div className="mx-auto w-full max-w-md">
          <div className="rounded border border-dashed border-[#194023]/25 bg-white px-8 py-12 shadow-[0_4px_20px_rgba(22,59,34,0.08)]">
            <div className="mb-8 text-center">
              <span className="mb-2 inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#276132]/10 text-[#276132]">
                <Mail className="h-7 w-7" />
              </span>
              <h1 className="mb-2 font-heading text-2xl font-semibold text-[#163B22] sm:text-3xl">
                {t("auth.forgotTitle")}
              </h1>
              <div className="mx-auto mb-3 flex items-center justify-center gap-2">
                <span className="h-1 w-1 rounded-full bg-[#D9A404]" />
                <span className="h-1 w-1 rounded-full bg-[#D9A404]" />
                <span className="h-6 w-6 rounded-full border border-dashed border-[#276132]" />
                <span className="h-1 w-1 rounded-full bg-[#D9A404]" />
                <span className="h-1 w-1 rounded-full bg-[#D9A404]" />
              </div>
              <p className="mb-0 text-sm text-[#3A3229]/80">
                {t("auth.forgotSubtitle")}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <Label
                  htmlFor="email"
                  className="block text-sm font-semibold text-[#163B22]"
                >
                  {t("auth.email")}
                </Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t("auth.emailPlaceholder")}
                  autoComplete="email"
                  required
                  className="mt-2 h-11 border-[#194023]/20 bg-[#FAF3E4]/40 text-[#3A3229] focus-visible:bg-white"
                />
              </div>

              <Button
                type="submit"
                disabled={loading}
                className="h-11 w-full rounded-full bg-[#D9A404] text-base font-semibold text-[#163B22] transition-colors duration-200 hover:bg-[#276132] hover:text-white"
              >
                {loading ? t("auth.sendingResetLink") : t("auth.sendResetLink")}
              </Button>

              {error && (
                <div
                  className="rounded-lg border border-[#C1440E]/20 bg-[#C1440E]/10 px-4 py-3 text-center text-sm font-medium text-[#C1440E]"
                  role="alert"
                >
                  {error}
                </div>
              )}

              {message && (
                <div
                  className="rounded-lg bg-[#276132]/10 px-4 py-3 text-center text-sm font-medium text-[#163B22]"
                  role="status"
                >
                  {message}
                </div>
              )}

              <p className="text-center text-sm text-[#3A3229]/80">
                <Link
                  to="/login"
                  className="font-semibold text-[#276132] underline-offset-2 hover:underline"
                >
                  {t("auth.backToLogin")}
                </Link>
              </p>
            </form>
          </div>
        </div>
      </div>
    </PageContent>
  )
}

export default ForgotPassword
