import { useState, type FormEvent } from "react"
import { CheckCircle2, Eye, EyeOff, KeyRound, Loader2 } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { changePassword } from "@/features/auth/auth.api"
import { useAppLanguage } from "@/i18n"
import { getErrorMessage } from "@/lib/errors"

function ChangePasswordCard() {
  const { t, isGu } = useAppLanguage()
  const [currentPassword, setCurrentPassword] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [showPasswords, setShowPasswords] = useState(false)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState("")
  const [error, setError] = useState("")

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setMessage("")
    setError("")

    if (newPassword.length < 8) {
      setError(
        isGu
          ? "નવો પાસવર્ડ ઓછામાં ઓછા ૮ અક્ષરોનો હોવો જોઈએ."
          : "New password must be at least 8 characters."
      )
      return
    }

    if (newPassword === currentPassword) {
      setError(
        isGu
          ? "નવો પાસવર્ડ હાલના પાસવર્ડથી અલગ હોવો જોઈએ."
          : "New password must be different from the current password."
      )
      return
    }

    if (newPassword !== confirmPassword) {
      setError(t("profile.passwordMismatch"))
      return
    }

    try {
      setSaving(true)

      const data = await changePassword({ currentPassword, newPassword })

      const msg = data?.message || t("profile.passwordUpdated")
      setMessage(msg)
      toast.success(t("profile.passwordUpdated"))
      setCurrentPassword("")
      setNewPassword("")
      setConfirmPassword("")
    } catch (err) {
      const msg = getErrorMessage(err, t("common.somethingWrong"))
      setError(msg)
      toast.error(msg)
    } finally {
      setSaving(false)
    }
  }

  const inputType = showPasswords ? "text" : "password"

  return (
    <Card className="border-[#194023]/15 bg-white shadow-sm">
      <CardHeader className="border-b border-[#194023]/10 pb-4">
        <CardTitle className="flex items-center gap-2 font-heading text-xl text-[#163B22]">
          <KeyRound className="h-5 w-5 text-[#276132]" aria-hidden />
          {t("profile.securityTitle")}
        </CardTitle>
        <CardDescription className="text-sm text-[#3A3229]/75">
          {isGu
            ? "તમારું ખાતું સુરક્ષિત રાખવા માટે અહીંથી પાસવર્ડ બદલી શકો છો."
            : "Update your password to keep your account secure."}
        </CardDescription>
      </CardHeader>

      <CardContent className="pt-5">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <Label
              htmlFor="currentPassword"
              className="flex items-center gap-1.5 text-sm font-semibold text-[#163B22]"
            >
              {t("profile.currentPassword")}
            </Label>
            <Input
              id="currentPassword"
              type={inputType}
              autoComplete="current-password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="h-11 border-[#194023]/20 bg-[#F3F7F2]/60 text-base focus-visible:bg-white"
            />
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <Label
                htmlFor="newPassword"
                className="flex items-center gap-1.5 text-sm font-semibold text-[#163B22]"
              >
                {t("profile.newPassword")}
              </Label>
              <Input
                id="newPassword"
                type={inputType}
                autoComplete="new-password"
                minLength={8}
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="h-11 border-[#194023]/20 bg-[#F3F7F2]/60 text-base focus-visible:bg-white"
              />
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="confirmPassword"
                className="flex items-center gap-1.5 text-sm font-semibold text-[#163B22]"
              >
                {t("profile.confirmNewPassword")}
              </Label>
              <Input
                id="confirmPassword"
                type={inputType}
                autoComplete="new-password"
                minLength={8}
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="h-11 border-[#194023]/20 bg-[#F3F7F2]/60 text-base focus-visible:bg-white"
              />
            </div>
          </div>

          {message && (
            <div
              role="status"
              className="flex items-center gap-2 rounded-lg bg-[#276132]/10 px-4 py-3 text-sm font-medium text-[#163B22]"
            >
              <CheckCircle2 className="h-5 w-5 shrink-0" />
              {message}
            </div>
          )}

          {error && (
            <p
              role="alert"
              className="rounded-lg border border-[#C1440E]/20 bg-[#C1440E]/10 px-4 py-3 text-sm text-[#C1440E]"
            >
              {error}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#194023]/10 pt-4">
            <button
              type="button"
              onClick={() => setShowPasswords((current) => !current)}
              className="inline-flex items-center gap-2 text-sm font-medium text-[#276132] hover:underline"
            >
              {showPasswords ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
              {showPasswords
                ? isGu
                  ? "પાસવર્ડ છુપાવો"
                  : "Hide passwords"
                : isGu
                  ? "પાસવર્ડ બતાવો"
                  : "Show passwords"}
            </button>

            <Button
              type="submit"
              size="lg"
              disabled={saving}
              className="gap-2 bg-[#163B22] px-6 text-white hover:bg-[#276132]"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
              ) : (
                <KeyRound className="h-4 w-4" aria-hidden />
              )}
              {saving
                ? t("profile.updatingPassword")
                : t("profile.updatePassword")}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}

export default ChangePasswordCard
