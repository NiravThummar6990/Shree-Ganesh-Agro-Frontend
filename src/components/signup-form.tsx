import React from "react"
import { Link, useNavigate } from "react-router-dom"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { Eye, EyeOff, UserRound } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { LanguageSwitcher } from "@/components/language-switcher"
import { registerUser } from "@/features/auth/auth.api"
import { useAppLanguage } from "@/i18n"
import { getErrorMessage } from "@/lib/errors"
import { cn } from "@/lib/utils"

import XIcon from "./ui/x-icon"

export function SignupForm({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { t, isGu } = useAppLanguage()

  const [showPassword, setShowPassword] = React.useState(false)
  const [fullName, setFullName] = React.useState("")
  const [email, setEmail] = React.useState("")
  const [password, setPassword] = React.useState("")
  const [phone, setPhone] = React.useState("")
  const [avatar, setAvatar] = React.useState<File | null>(null)
  const [avatarPreview, setAvatarPreview] = React.useState("")
  const [formError, setFormError] = React.useState("")
  const [legalDialog, setLegalDialog] = React.useState<
    "terms" | "privacy" | null
  >(null)

  React.useEffect(() => {
    return () => {
      if (avatarPreview) {
        URL.revokeObjectURL(avatarPreview)
      }
    }
  }, [avatarPreview])

  const registerMutation = useMutation({
    mutationFn: registerUser,
    onSuccess: async (data) => {
      queryClient.removeQueries({
        predicate: (query) => query.queryKey[0] !== "currentUser",
      })
      if (data?.user) {
        queryClient.setQueryData(["currentUser"], { user: data.user })
      }
      await queryClient.invalidateQueries({
        queryKey: ["currentUser"],
      })
      toast.success(t("auth.registerSuccess"))
      navigate("/", { replace: true })
    },
  })

  const handleAvatarChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    setFormError("")

    if (!file) return

    if (!file.type.startsWith("image/")) {
      const msg = isGu
        ? "કૃપા કરીને માન્ય ફોટો ફાઇલ પસંદ કરો."
        : "Please select a valid image."
      setFormError(msg)
      toast.error(msg)
      event.target.value = ""
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      const msg = isGu
        ? "ફોટોની સાઈઝ 5 MB થી ઓછી હોવી જોઈએ."
        : "Image size must be less than 5 MB."
      setFormError(msg)
      toast.error(msg)
      event.target.value = ""
      return
    }

    setAvatar(file)
    setAvatarPreview(URL.createObjectURL(file))
  }

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setFormError("")

    const name = fullName.trim()
    const userEmail = email.trim()
    const userPhone = phone.trim()

    if (name.length < 2 || name.length > 100) {
      setFormError(
        isGu
          ? "નામ 2 થી 100 અક્ષરોની વચ્ચે હોવું જોઈએ."
          : "Name must be between 2 and 100 characters."
      )
      return
    }

    if (password.length < 8) {
      setFormError(
        isGu
          ? "પાસવર્ડ ઓછામાં ઓછો 8 અક્ષરનો હોવો જોઈએ."
          : "Password must be at least 8 characters."
      )
      return
    }

    if (!/^[0-9+()\-\s]{7,20}$/.test(userPhone)) {
      setFormError(
        isGu
          ? "કૃપા કરીને માન્ય મોબાઇલ નંબર દાખલ કરો."
          : "Please enter a valid mobile number."
      )
      return
    }

    const formData = new FormData()
    formData.append("fullName", name)
    formData.append("Email", userEmail)
    formData.append("Password", password)
    formData.append("Phone", userPhone)

    if (avatar) {
      formData.append("Avatar", avatar)
    }

    registerMutation.mutate(formData)
  }

  const displayError =
    formError ||
    (registerMutation.isError
      ? getErrorMessage(
          registerMutation.error,
          isGu
            ? "રજીસ્ટ્રેશન નિષ્ફળ ગયું. કૃપા કરીને ફરી પ્રયાસ કરો."
            : "Registration failed. Please try again."
        )
      : "")

  return (
    <div className={cn("flex flex-col gap-4", className)} {...props}>
      <Card className="overflow-hidden border-[#276132]/25 bg-white p-0 shadow-2xl">
        <CardContent className="grid p-0 md:grid-cols-2">
          <form className="relative p-6 md:p-8" onSubmit={handleSubmit}>
            <FieldGroup>
              <div className="flex flex-col items-center gap-1.5 text-center">
                <button
                  type="button"
                  className="absolute top-3 left-3 w-fit rounded p-1 text-[#163B22] transition hover:bg-green-700/10 sm:top-4 sm:left-4"
                  onClick={() => navigate("/")}
                  aria-label={t("notFound.goHome")}
                >
                  <XIcon size={20} />
                </button>

                <div className="absolute top-3 right-3 sm:top-4 sm:right-4">
                  <LanguageSwitcher variant="compact" />
                </div>

                <span className="mt-2 rounded-full bg-[#EAF7DD] px-3 py-0.5 text-[11px] font-semibold tracking-wider text-[#276132] uppercase sm:mt-0">
                  {t("brand.name")}
                </span>

                <h1 className="pt-1 font-heading text-2xl font-bold text-[#163B22]">
                  {t("auth.registerTitle")}
                </h1>
              </div>

              <Field>
                <FieldLabel htmlFor="fullname" className="text-[#163B22]">
                  {t("auth.fullName")} <span className="text-[#C1440E]">*</span>
                </FieldLabel>
                <Input
                  id="fullname"
                  type="text"
                  placeholder={t("auth.fullNamePlaceholder")}
                  value={fullName}
                  onChange={(event) => setFullName(event.target.value)}
                  autoComplete="name"
                  minLength={2}
                  maxLength={100}
                  required
                />
              </Field>

              <Field>
                <FieldLabel htmlFor="email" className="text-[#163B22]">
                  {t("auth.email")} <span className="text-[#C1440E]">*</span>
                </FieldLabel>
                <Input
                  id="email"
                  type="email"
                  placeholder={t("auth.emailPlaceholder")}
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  autoComplete="email"
                  required
                />
              </Field>

              <Field>
                <FieldLabel htmlFor="password" className="text-[#163B22]">
                  {t("auth.password")} <span className="text-[#C1440E]">*</span>
                </FieldLabel>

                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    autoComplete="new-password"
                    minLength={8}
                    className="pr-10"
                    required
                  />

                  <button
                    type="button"
                    className="absolute inset-y-0 right-0 flex items-center px-3 text-gray-500 hover:text-[#163B22]"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showPassword ? (
                      <Eye className="h-4 w-4" />
                    ) : (
                      <EyeOff className="h-4 w-4" />
                    )}
                  </button>
                </div>

                <FieldDescription>
                  {isGu
                    ? "ઓછામાં ઓછા 8 અક્ષરો હોવા જરૂરી છે."
                    : "Must be at least 8 characters long."}
                </FieldDescription>
              </Field>

              <Field className="grid grid-cols-2 gap-4">
                <Field>
                  <FieldLabel htmlFor="phone" className="text-[#163B22]">
                    {t("auth.phone")} <span className="text-[#C1440E]">*</span>
                  </FieldLabel>
                  <Input
                    id="phone"
                    type="tel"
                    placeholder={t("auth.phonePlaceholder")}
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                    autoComplete="tel"
                    minLength={7}
                    maxLength={20}
                    required
                  />
                </Field>

                <Field>
                  <FieldLabel htmlFor="image" className="text-[#163B22]">
                    {t("profile.avatarTitle")}
                  </FieldLabel>

                  <Input
                    id="image"
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarChange}
                    className="text-xs"
                  />

                  <FieldDescription>
                    {isGu ? "વૈકલ્પિક · વધુમાં વધુ 5 MB" : "Optional · Maximum 5 MB"}
                  </FieldDescription>

                  <div className="mt-2 flex justify-center">
                    <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-full border border-[#276132]/20 bg-[#F3F7F2]">
                      {avatarPreview ? (
                        <img
                          src={avatarPreview}
                          alt="Avatar preview"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <UserRound className="h-8 w-8 text-[#276132]/60" />
                      )}
                    </div>
                  </div>
                </Field>
              </Field>

              {displayError && (
                <p
                  className="rounded-md bg-[#C1440E]/10 px-3 py-2 text-sm text-[#C1440E]"
                  role="alert"
                >
                  {displayError}
                </p>
              )}

              <Field>
                <Button
                  type="submit"
                  disabled={registerMutation.isPending}
                  className="h-10 w-full bg-[#163B22] font-semibold text-white hover:bg-[#276132]"
                >
                  {registerMutation.isPending
                    ? t("auth.creatingAccount")
                    : t("auth.signUp")}
                </Button>
              </Field>

              <FieldDescription className="text-center">
                {t("auth.alreadyHaveAccount")}{" "}
                <Link
                  to="/login"
                  className="font-semibold text-[#276132] underline underline-offset-2"
                >
                  {t("auth.signIn")}
                </Link>
              </FieldDescription>
            </FieldGroup>
          </form>

          <div className="relative hidden bg-muted md:block">
            <img
              src="/image/offer1.png"
              alt="Shree Ganesh Agro offers"
              className="absolute inset-0 h-full w-full object-cover"
            />
          </div>
        </CardContent>
      </Card>

      <FieldDescription className="px-6 text-center text-white/75">
        {isGu ? "આગળ વધવાથી તમે અમારી " : "By clicking continue, you agree to our "}
        <button
          type="button"
          onClick={() => setLegalDialog("terms")}
          className="text-[#D9A404] underline underline-offset-2 hover:text-white"
        >
          {isGu ? "સેવાની શરતો" : "Terms of Service"}
        </button>{" "}
        {isGu ? "અને " : "and "}
        <button
          type="button"
          onClick={() => setLegalDialog("privacy")}
          className="text-[#D9A404] underline underline-offset-2 hover:text-white"
        >
          {isGu ? "પ્રાઇવસી પોલિસી" : "Privacy Policy"}
        </button>
        {isGu ? " સાથે સંમત થાઓ છો." : "."}
      </FieldDescription>

      <Dialog
        open={Boolean(legalDialog)}
        onOpenChange={(open) => {
          if (!open) setLegalDialog(null)
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="font-heading text-[#163B22]">
              {legalDialog === "terms"
                ? isGu
                  ? "સેવાની શરતો"
                  : "Terms of Service"
                : isGu
                  ? "પ્રાઇવસી પોલિસી"
                  : "Privacy Policy"}
            </DialogTitle>
            <DialogDescription>
              {isGu
                ? "શ્રી ગણેશ એગ્રો ગ્રાહક કરાર"
                : "Shree Ganesh Agro Customer Agreement"}
            </DialogDescription>
          </DialogHeader>
          <p className="text-sm leading-relaxed text-[#3A3229]/80">
            {legalDialog === "terms"
              ? isGu
                ? "શ્રી ગણેશ એગ્રો પર મૂકેલા ઓર્ડર ઉપલબ્ધ સ્ટોક અને ચકાસાયેલા ડિલિવરી સરનામાના આધારે પૂરા કરવામાં આવે છે. બતાવેલ કિંમતોમાં લાગુ પડતો GST સામેલ છે."
                : "Orders placed on Shree Ganesh Agro are fulfilled based on available stock and verified delivery addresses. Prices shown include applicable GST."
              : isGu
                ? "અમે તમારા નામ, ઈમેલ, ફોન નંબર અને ડિલિવરી સરનામાનો ઉપયોગ માત્ર તમારા ઓર્ડર પૂરા કરવા અને ખેતી સહાય પૂરી પાડવા માટે જ કરીએ છીએ. અમે તમારી અંગત માહિતી ક્યારેય વેચતા નથી."
                : "We only use your name, email, phone number, and delivery address to process your orders and provide agricultural support. We never sell your personal information."}
          </p>
        </DialogContent>
      </Dialog>
    </div>
  )
}
