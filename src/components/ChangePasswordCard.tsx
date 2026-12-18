import { useState, type FormEvent } from "react"
import { CheckCircle2, Eye, EyeOff, KeyRound } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { changePassword } from "@/features/auth/auth.api"
import { getErrorMessage } from "@/lib/errors"

function ChangePasswordCard() {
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
      setError("New password must be at least 8 characters.")
      return
    }

    if (newPassword === currentPassword) {
      setError("New password must be different from the current password.")
      return
    }

    if (newPassword !== confirmPassword) {
      setError("New password and confirm password do not match.")
      return
    }

    try {
      setSaving(true)

      const data = await changePassword({ currentPassword, newPassword })

      const msg = data?.message || "Password changed successfully."
      setMessage(msg)
      toast.success(msg)
      setCurrentPassword("")
      setNewPassword("")
      setConfirmPassword("")
    } catch (err) {
      const msg = getErrorMessage(err, "Unable to change password.")
      setError(msg)
      toast.error(msg)
    } finally {
      setSaving(false)
    }
  }

  const inputType = showPasswords ? "text" : "password"

  return (
    <div className="mt-10 border-t border-dashed border-[#194023]/15 pt-8">
      <div className="mb-6">
        <span className="text-xs font-semibold tracking-[0.2em] text-[#B5651D] uppercase">
          Security
        </span>

        <h2 className="mt-2 flex items-center gap-2 font-heading text-2xl font-semibold text-[#163B22] sm:text-3xl">
          <KeyRound className="h-6 w-6 text-[#276132]" />
          Change Password
        </h2>

        <p className="mt-2 text-sm leading-relaxed text-[#3A3229]/70">
          Enter your current password, then choose a new one.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <Label
            htmlFor="currentPassword"
            className="block text-sm font-semibold text-[#163B22]"
          >
            Current Password
          </Label>
          <Input
            id="currentPassword"
            type={inputType}
            autoComplete="current-password"
            required
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className="mt-1 h-11 border-[#194023]/20 bg-[#FAF3E4]/40 text-[#3A3229] focus-visible:bg-white"
          />
        </div>

        <div>
          <Label
            htmlFor="newPassword"
            className="block text-sm font-semibold text-[#163B22]"
          >
            New Password
          </Label>
          <Input
            id="newPassword"
            type={inputType}
            autoComplete="new-password"
            minLength={8}
            required
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="mt-1 h-11 border-[#194023]/20 bg-[#FAF3E4]/40 text-[#3A3229] focus-visible:bg-white"
          />
        </div>

        <div>
          <Label
            htmlFor="confirmPassword"
            className="block text-sm font-semibold text-[#163B22]"
          >
            Confirm New Password
          </Label>
          <Input
            id="confirmPassword"
            type={inputType}
            autoComplete="new-password"
            minLength={8}
            required
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="mt-1 h-11 border-[#194023]/20 bg-[#FAF3E4]/40 text-[#3A3229] focus-visible:bg-white"
          />
        </div>

        <button
          type="button"
          onClick={() => setShowPasswords((current) => !current)}
          className="flex items-center gap-2 text-sm font-medium text-[#276132] hover:underline"
        >
          {showPasswords ? (
            <EyeOff className="h-4 w-4" />
          ) : (
            <Eye className="h-4 w-4" />
          )}
          {showPasswords ? "Hide passwords" : "Show passwords"}
        </button>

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

        <Button
          type="submit"
          disabled={saving}
          className="h-11 w-full rounded-full bg-[#D9A404] text-base font-semibold text-[#163B22] transition-colors duration-200 hover:bg-[#276132] hover:text-white"
        >
          {saving ? "Updating Password..." : "Update Password"}
        </Button>
      </form>
    </div>
  )
}

export default ChangePasswordCard
