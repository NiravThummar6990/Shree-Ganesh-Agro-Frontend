import { useState, type FormEvent } from "react"
import { Link, useSearchParams } from "react-router-dom"
import { Lock } from "lucide-react"

import PageContent from "@/components/layout/PageContent"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useAppLanguage } from "@/i18n"
import api from "@/lib/api"
import { getErrorMessage } from "@/lib/errors"

function ResetPassword() {
  const { t } = useAppLanguage()
  const [searchParams] = useSearchParams()
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [message, setMessage] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)

  const token = searchParams.get("token")

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setMessage("")
    setError("")

    if (!token) {
      setError("Reset link is invalid. Please request a new link.")
      return
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters.")
      return
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.")
      return
    }

    try {
      setLoading(true)

      const response = await api.post("/users/reset-password", {
        token,
        Password: password,
      })

      setMessage(response.data?.message || "Password reset successfully.")
      setPassword("")
      setConfirmPassword("")
      setDone(true)
    } catch (err) {
      setError(getErrorMessage(err, "Something went wrong. Please try again."))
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
                <Lock className="h-7 w-7" />
              </span>
              <h1 className="mb-2 font-heading text-2xl font-semibold text-[#163B22] sm:text-3xl">
                {t("auth.resetTitle")}
              </h1>
              <div className="mx-auto mb-3 flex items-center justify-center gap-2">
                <span className="h-1 w-1 rounded-full bg-[#D9A404]" />
                <span className="h-1 w-1 rounded-full bg-[#D9A404]" />
                <span className="h-6 w-6 rounded-full border border-dashed border-[#276132]" />
                <span className="h-1 w-1 rounded-full bg-[#D9A404]" />
                <span className="h-1 w-1 rounded-full bg-[#D9A404]" />
              </div>
              <p className="mb-0 text-sm text-[#3A3229]/80">
                {t("auth.resetSubtitle")}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <Label
                  htmlFor="password"
                  className="block text-sm font-semibold text-[#163B22]"
                >
                  {t("auth.newPassword")}
                </Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t("auth.passwordPlaceholder")}
                  minLength={8}
                  autoComplete="new-password"
                  required
                  className="mt-2 h-11 border-[#194023]/20 bg-[#FAF3E4]/40 text-[#3A3229] focus-visible:bg-white"
                />
              </div>

              <div>
                <Label
                  htmlFor="confirmPassword"
                  className="block text-sm font-semibold text-[#163B22]"
                >
                  {t("auth.confirmPassword")}
                </Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder={t("auth.passwordPlaceholder")}
                  minLength={8}
                  autoComplete="new-password"
                  required
                  className="mt-2 h-11 border-[#194023]/20 bg-[#FAF3E4]/40 text-[#3A3229] focus-visible:bg-white"
                />
              </div>

              <Button
                type="submit"
                disabled={loading}
                className="h-11 w-full rounded-full bg-[#D9A404] text-base font-semibold text-[#163B22] transition-colors duration-200 hover:bg-[#276132] hover:text-white"
              >
                {loading ? t("auth.resetting") : t("auth.resetPasswordBtn")}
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
                  {done ? t("auth.signIn") : t("auth.backToLogin")}
                </Link>
              </p>
            </form>
          </div>
        </div>
      </div>
    </PageContent>
  )
}

export default ResetPassword
