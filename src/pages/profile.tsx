import PageContent from "@/components/layout/PageContent"
import { useEffect, useRef, useState, type FormEvent } from "react"
import {
  UserRound,
  Mail,
  Phone,
  ShieldCheck,
  CheckCircle2,
  LogOut,
  Camera,
} from "lucide-react"
import { useLogout } from "@/features/auth/useLogout"
import { useQueryClient } from "@tanstack/react-query"
import { updateUserAvatar } from "@/features/auth/auth.api"
import ChangePasswordCard from "@/components/ChangePasswordCard"

type UserProfile = {
  _id: string
  fullName: string
  Email: string
  Phone: string
  Avatar: {
    url: string
    public_id: string
  }
  Role: "User" | "Admin"
  isVerified: boolean
}

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8001/api/v1"

const Profile = () => {
  const [user, setUser] = useState<UserProfile | null>(null)
  const [fullName, setFullName] = useState("")
  const [phone, setPhone] = useState("")
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState("")
  const [error, setError] = useState("")
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null)
  const [avatarError, setAvatarError] = useState("")
  const [avatarMessage, setAvatarMessage] = useState("")

  const fileInputRef = useRef<HTMLInputElement>(null)
  const queryClient = useQueryClient()
  const logoutMutation = useLogout()

  useEffect(() => {
    const controller = new AbortController()

    const loadProfile = async () => {
      try {
        const response = await fetch(`${API_URL}/users/me`, {
          credentials: "include",
          signal: controller.signal,
          headers: { Accept: "application/json" },
        })

        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.message || "Unable to load profile.")
        }

        setUser(data.user)
        setFullName(data.user.fullName)
        setPhone(data.user.Phone)
      } catch (err) {
        if (err instanceof Error && err.name !== "AbortError") {
          setError(err.message)
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    void loadProfile()

    return () => controller.abort()
  }, [])

  useEffect(() => {
    return () => {
      if (avatarPreview) {
        URL.revokeObjectURL(avatarPreview)
      }
    }
  }, [avatarPreview])

  const handleAvatarChange = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0]

    if (!file) return

    setAvatarError("")
    setAvatarMessage("")

    if (!file.type.startsWith("image/")) {
      setAvatarError("Please select a valid image.")
      event.target.value = ""
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setAvatarError("Image size must be less than 5 MB.")
      event.target.value = ""
      return
    }

    const previewUrl = URL.createObjectURL(file)
    setAvatarPreview(previewUrl)

    try {
      const result = await updateUserAvatar(file)

      setUser((currentUser) =>
        currentUser
          ? {
              ...currentUser,
              Avatar: result.Avatar ?? currentUser.Avatar,
            }
          : currentUser
      )

      setAvatarMessage("Profile photo updated successfully.")

      await queryClient.invalidateQueries({
        queryKey: ["currentUser"],
      })
    } catch (err) {
      setAvatarPreview(null)
      setAvatarError(
        err instanceof Error ? err.message : "Unable to upload photo."
      )
    } finally {
      event.target.value = ""
    }
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setMessage("")
    setError("")

    if (fullName.trim().length < 2 || fullName.trim().length > 100) {
      setError("Name must contain 2 to 100 characters.")
      return
    }

    if (phone.trim().length < 7 || phone.trim().length > 20) {
      setError("Please enter a valid phone number.")
      return
    }

    setSaving(true)

    try {
      const response = await fetch(`${API_URL}/users/me`, {
        method: "PATCH",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          fullName: fullName.trim(),
          Phone: phone.trim(),
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || "Profile update failed.")
      }

      setUser(data.user)
      setFullName(data.user.fullName)
      setPhone(data.user.Phone)
      setMessage("Profile updated successfully.")

      await queryClient.invalidateQueries({
        queryKey: ["currentUser"],
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update profile.")
    } finally {
      setSaving(false)
    }
  }

  const avatarUrl = avatarPreview || user?.Avatar?.url || undefined

  return (
    <PageContent>
      <div className="bg-[#F3F7F2] px-4 py-8 sm:px-8">
        <div className="mx-auto max-w-4xl">
          <div className="mb-10 text-center">
            <span className="mb-3 inline-block font-['Inter'] text-xs font-semibold tracking-[0.25em] text-[#B5651D] uppercase">
              Your Account
            </span>

            <h1 className="mb-4 font-['Fraunces'] text-3xl font-semibold text-[#163B22] sm:text-4xl md:text-5xl">
              My Profile
            </h1>

            <div className="mx-auto mb-5 flex items-center justify-center gap-2">
              <span className="h-1 w-1 rounded-full bg-[#D9A404]" />
              <span className="h-1 w-1 rounded-full bg-[#D9A404]" />
              <span className="h-6 w-6 rounded-full border border-dashed border-[#276132]" />
              <span className="h-1 w-1 rounded-full bg-[#D9A404]" />
              <span className="h-1 w-1 rounded-full bg-[#D9A404]" />
            </div>

            <p className="mx-auto max-w-xl font-['Inter'] leading-relaxed text-[#3A3229]/80">
              Manage your account information and keep your contact details up
              to date with Shree Ganesh Agro.
            </p>
          </div>

          {loading ? (
            <div className="rounded bg-white p-10 text-center font-['Inter'] text-[#163B22] shadow-sm">
              Loading your profile...
            </div>
          ) : !user ? (
            <div className="rounded bg-white p-8 text-center shadow-sm">
              <UserRound className="mx-auto mb-4 h-10 w-10 text-[#276132]" />

              <h2 className="font-['Fraunces'] text-2xl text-[#163B22]">
                Profile unavailable
              </h2>

              <p
                role="alert"
                className="mt-3 font-['Inter'] text-sm text-red-600"
              >
                {error || "Please log in to view your profile."}
              </p>

              <a
                href="/login"
                className="mt-5 inline-block rounded-full bg-[#D9A404] px-6 py-3 font-['Inter'] font-semibold text-[#163B22] hover:bg-[#276132] hover:text-white"
              >
                Go to Login
              </a>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-[0.85fr_1.15fr]">
              {/* Account information card */}
              <div className="flex flex-col justify-between rounded border border-dashed border-[#194023]/25 bg-white px-5 py-8 shadow-[0_4px_20px_rgba(22,59,34,0.08)]">
                <div>
                  {/* Profile photo and Change Photo button */}
                  <div className="mb-6 flex flex-col items-start">
                    <div className="relative">
                      {avatarUrl ? (
                        <img
                          src={avatarUrl}
                          alt={`${user.fullName}'s profile`}
                          className="h-24 w-24 rounded-full border-4 border-[#276132]/20 object-cover shadow-md"
                        />
                      ) : (
                        <div className="flex h-24 w-24 items-center justify-center rounded-full border-4 border-[#276132]/20 bg-[#276132]/10 text-[#276132] shadow-md">
                          <UserRound className="h-12 w-12" />
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="absolute right-0 bottom-0 flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-[#276132] text-white shadow transition hover:bg-[#194023]"
                        aria-label="Change profile photo"
                        title="Change Photo"
                      >
                        <Camera className="h-4 w-4" />
                      </button>
                    </div>

                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarChange}
                      className="hidden"
                    />

                    <p className="mt-2 font-['Inter'] text-xs text-[#3A3229]/60">
                      JPG, PNG or other image · Maximum 5 MB
                    </p>

                    {avatarError && (
                      <p role="alert" className="mt-2 text-sm text-red-600">
                        {avatarError}
                      </p>
                    )}

                    {avatarMessage && (
                      <p role="status" className="mt-2 text-sm text-green-700">
                        {avatarMessage}
                      </p>
                    )}
                  </div>

                  <h2 className="font-['Fraunces'] text-2xl font-semibold break-words text-[#163B22]">
                    {user.fullName}
                  </h2>

                  <p className="mt-2 font-['Inter'] text-sm text-[#3A3229]/70">
                    Shree Ganesh Agro Customer
                  </p>

                  <div className="mt-7 space-y-6">
                    <div className="flex items-start gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#276132]/10 text-[#276132]">
                        <Mail className="h-5 w-5" />
                      </span>

                      <div className="min-w-0">
                        <p className="font-['Inter'] text-xs font-semibold tracking-wide text-[#B5651D] uppercase">
                          Email Address
                        </p>
                        <p className="mt-1 font-['Inter'] text-sm break-all text-[#3A3229]">
                          {user.Email}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#276132]/10 text-[#276132]">
                        <Phone className="h-5 w-5" />
                      </span>

                      <div className="min-w-0">
                        <p className="font-['Inter'] text-xs font-semibold tracking-wide text-[#B5651D] uppercase">
                          Phone Number
                        </p>
                        <p className="mt-1 font-['Inter'] text-sm text-[#3A3229]">
                          {user.Phone}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#276132]/10 text-[#276132]">
                        <ShieldCheck className="h-5 w-5" />
                      </span>

                      <div className="min-w-0">
                        <p className="font-['Inter'] text-xs font-semibold tracking-wide text-[#B5651D] uppercase">
                          Account Type
                        </p>
                        <p className="mt-1 font-['Inter'] text-sm text-[#3A3229]">
                          {user.Role}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <div className="mt-10 flex items-center gap-3 border-t border-dashed border-[#194023]/15 pt-6">
                    <span className="flex h-12 w-12 shrink-0 rotate-[-6deg] items-center justify-center rounded-full border-2 border-dashed border-[#B5651D] font-['Fraunces'] text-xs font-semibold text-[#B5651D]">
                      SGA
                    </span>

                    <p className="font-['Inter'] text-xs leading-relaxed text-[#3A3229]/60">
                      Shree Ganesh Agro — bridging the farm and your table.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => logoutMutation.mutate()}
                    disabled={logoutMutation.isPending}
                    className="mt-6 flex w-full items-center justify-center gap-2 rounded-full border border-red-200 bg-white py-3 font-['Inter'] font-semibold text-red-600 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <LogOut className="h-5 w-5" />
                    {logoutMutation.isPending ? "Logging out..." : "Logout"}
                  </button>
                </div>
              </div>

              {/* Edit profile form */}
              <div className="rounded bg-white p-6 shadow-[0_4px_20px_rgba(22,59,34,0.08)] sm:p-8">
                <div className="mb-7">
                  <span className="font-['Inter'] text-xs font-semibold tracking-[0.2em] text-[#B5651D] uppercase">
                    Personal Details
                  </span>

                  <h2 className="mt-2 font-['Fraunces'] text-2xl font-semibold text-[#163B22] sm:text-3xl">
                    Edit Profile
                  </h2>

                  <p className="mt-2 font-['Inter'] text-sm leading-relaxed text-[#3A3229]/70">
                    Update your name and phone number below.
                  </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                  <div>
                    <label
                      htmlFor="fullName"
                      className="block font-['Inter'] text-sm font-semibold text-[#163B22]"
                    >
                      Full Name
                    </label>

                    <input
                      id="fullName"
                      name="fullName"
                      type="text"
                      autoComplete="name"
                      minLength={2}
                      maxLength={100}
                      required
                      value={fullName}
                      onChange={(event) => setFullName(event.target.value)}
                      className="mt-1 w-full rounded-lg border border-[#194023]/20 bg-[#FAF3E4]/40 px-3 py-2.5 font-['Inter'] text-[#3A3229] shadow-sm transition-colors outline-none focus:border-[#276132] focus:ring-2 focus:ring-[#276132]/30"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="phone"
                      className="block font-['Inter'] text-sm font-semibold text-[#163B22]"
                    >
                      Phone Number
                    </label>

                    <input
                      id="phone"
                      name="phone"
                      type="tel"
                      autoComplete="tel"
                      minLength={7}
                      maxLength={20}
                      required
                      value={phone}
                      onChange={(event) => setPhone(event.target.value)}
                      className="mt-1 w-full rounded-lg border border-[#194023]/20 bg-[#FAF3E4]/40 px-3 py-2.5 font-['Inter'] text-[#3A3229] shadow-sm transition-colors outline-none focus:border-[#276132] focus:ring-2 focus:ring-[#276132]/30"
                    />
                  </div>

                  <div className="rounded-lg border border-dashed border-[#194023]/20 bg-[#F3F7F2] p-4">
                    <p className="font-['Inter'] text-xs leading-relaxed text-[#3A3229]/75">
                      Your email address and account role cannot be changed from
                      this form.
                    </p>
                  </div>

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
                    {saving ? "Saving Changes..." : "Save Changes"}
                  </button>
                </form>
                <ChangePasswordCard />
              </div>
            </div>
          )}
        </div>
      </div>
    </PageContent>
  )
}

export default Profile
