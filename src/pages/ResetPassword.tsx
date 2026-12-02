import PageContent from "@/components/layout/PageContent"
import { useState, type FormEvent } from "react"
import { Lock } from "lucide-react"
import { Link } from "react-router-dom"
import axios from "axios"
import api from "@/lib/api"

function ResetPassword() {
  const [password, setPassword] = useState("")
  const [message, setMessage] = useState("")
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)

  const token = new URLSearchParams(window.location.search).get("token")

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setMessage("")

    if (!token) {
      setMessage("Reset link is invalid. Please request a new link.")
      return
    }

    if (password.length < 8) {
      setMessage("Password must be at least 8 characters.")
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
      setDone(true)
    } catch (error) {
      if (axios.isAxiosError(error)) {
        if (!error.response) {
          setMessage("Cannot reach the server. Please try again.")
        } else {
          setMessage(
            error.response.data?.message ||
              `Request failed (status ${error.response.status}).`
          )
        }
      } else {
        setMessage("Something went wrong. Please try again.")
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <PageContent>
      <div className="flex min-h-screen items-center bg-[#F3F7F2] px-4 py-16 sm:px-8">
        <div className="mx-auto w-full max-w-md">
          <div className="rounded border border-dashed border-[#194023]/25 bg-white px-8 py-12 shadow-[0_4px_20px_rgba(22,59,34,0.08)]">
            <div className="mb-8 text-center">
              <span className="mb-2 inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#276132]/10 text-[#276132]">
                <Lock className="h-7 w-7" />
              </span>
              <h1 className="mb-2 font-['Fraunces'] text-2xl font-semibold text-[#163B22] sm:text-3xl">
                Reset Password
              </h1>
              <div className="mx-auto mb-3 flex items-center justify-center gap-2">
                <span className="h-1 w-1 rounded-full bg-[#D9A404]" />
                <span className="h-1 w-1 rounded-full bg-[#D9A404]" />
                <span className="h-6 w-6 rounded-full border border-dashed border-[#276132]" />
                <span className="h-1 w-1 rounded-full bg-[#D9A404]" />
                <span className="h-1 w-1 rounded-full bg-[#D9A404]" />
              </div>
              <p className="mb-0 font-['Inter'] text-[#3A3229]/80">
                Enter your new password below.
              </p>
            </div>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label
                  htmlFor="password"
                  className="block font-['Inter'] text-sm font-semibold text-[#163B22]"
                >
                  New Password
                </label>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter new password"
                  minLength={8}
                  autoComplete="new-password"
                  required
                  className="mt-2 w-full rounded-lg border border-[#194023]/20 bg-[#FAF3E4]/40 px-3 py-2 font-['Inter'] text-[#3A3229] shadow-sm transition-colors outline-none focus:border-[#276132] focus:ring-2 focus:ring-[#276132]/40"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-full bg-[#D9A404] py-2.5 font-['Inter'] text-base font-semibold text-[#163B22] transition-colors duration-200 hover:bg-[#276132] hover:text-white focus:ring-2 focus:ring-[#194023] focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading ? "Resetting..." : "Reset Password"}
              </button>
              {message && (
                <div
                  className="rounded-lg bg-[#276132]/10 px-4 py-3 text-center font-['Inter'] text-sm font-medium text-[#163B22]"
                  role="status"
                >
                  {message}
                </div>
              )}

              <p className="text-center font-['Inter'] text-sm text-[#3A3229]/80">
                <Link
                  to="/login"
                  className="font-semibold text-[#276132] underline-offset-2 hover:underline"
                >
                  {done ? "Go to login" : "Back to login"}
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
