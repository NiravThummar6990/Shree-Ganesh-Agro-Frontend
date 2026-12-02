import { useState, type FormEvent } from "react"
import { CheckCircle2, Eye, EyeOff, KeyRound } from "lucide-react"
import axios from "axios"
import { changePassword } from "@/features/auth/auth.api"

const inputClass =
  "mt-1 w-full rounded-lg border border-[#194023]/20 bg-[#FAF3E4]/40 px-3 py-2.5 pr-11 font-['Inter'] text-[#3A3229] shadow-sm transition-colors outline-none focus:border-[#276132] focus:ring-2 focus:ring-[#276132]/30"

const labelClass = "block font-['Inter'] text-sm font-semibold text-[#163B22]"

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

      setMessage(data?.message || "Password changed successfully.")
      setCurrentPassword("")
      setNewPassword("")
      setConfirmPassword("")
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(
          err.response?.data?.message ||
            "Server connection failed. Please try again."
        )
      } else {
        setError("Unable to change password.")
      }
    } finally {
      setSaving(false)
    }
  }

  const inputType = showPasswords ? "text" : "password"

  return (
    <div className="mt-10 border-t border-dashed border-[#194023]/15 pt-8">
      <div className="mb-6">
        <span className="font-['Inter'] text-xs font-semibold tracking-[0.2em] text-[#B5651D] uppercase">
          Security
        </span>

        <h2 className="mt-2 flex items-center gap-2 font-['Fraunces'] text-2xl font-semibold text-[#163B22] sm:text-3xl">
          <KeyRound className="h-6 w-6 text-[#276132]" />
          Change Password
        </h2>

        <p className="mt-2 font-['Inter'] text-sm leading-relaxed text-[#3A3229]/70">
          Enter your current password, then choose a new one.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label htmlFor="currentPassword" className={labelClass}>
            Current Password
          </label>
          <input
            id="currentPassword"
            type={inputType}
            autoComplete="current-password"
            required
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="newPassword" className={labelClass}>
            New Password
          </label>
          <input
            id="newPassword"
            type={inputType}
            autoComplete="new-password"
            minLength={8}
            required
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="confirmPassword" className={labelClass}>
            Confirm New Password
          </label>
          <input
            id="confirmPassword"
            type={inputType}
            autoComplete="new-password"
            minLength={8}
            required
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className={inputClass}
          />
        </div>

        <button
          type="button"
          onClick={() => setShowPasswords((current) => !current)}
          className="flex items-center gap-2 font-['Inter'] text-sm font-medium text-[#276132] hover:underline"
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
            className="flex items-center gap-2 rounded-lg bg-[#276132]/10 px-4 py-3 font-['Inter'] text-sm font-medium text-[#163B22]"
          >
            <CheckCircle2 className="h-5 w-5 shrink-0" />
            {message}
          </div>
        )}

        {error && (
          <p
            role="alert"
            className="rounded-lg bg-red-50 px-4 py-3 font-['Inter'] text-sm text-red-700"
          >
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={saving}
          className="w-full rounded-full bg-[#D9A404] py-3 font-['Inter'] text-base font-semibold text-[#163B22] transition-colors duration-200 hover:bg-[#276132] hover:text-white focus:ring-2 focus:ring-[#194023] focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
        >
          {saving ? "Updating Password..." : "Update Password"}
        </button>
      </form>
    </div>
  )
}

export default ChangePasswordCard