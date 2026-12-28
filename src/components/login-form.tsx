import React from "react"
import { Link, useLocation, useNavigate } from "react-router-dom"
import { Eye, EyeOff } from "lucide-react"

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
import { useLogin } from "@/features/auth/useLogin"
import { useAppLanguage } from "@/i18n"
import { getErrorMessage } from "@/lib/errors"
import { cn } from "@/lib/utils"

import XIcon from "./ui/x-icon"

export function LoginForm({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const navigate = useNavigate()
  const location = useLocation()
  const { t, isGu } = useAppLanguage()

  const redirectTo = (location.state as { from?: string } | null)?.from || "/"

  const [showPassword, setShowPassword] = React.useState(false)
  const [email, setEmail] = React.useState("")
  const [password, setPassword] = React.useState("")
  const [legalDialog, setLegalDialog] = React.useState<
    "terms" | "privacy" | null
  >(null)

  const loginMutation = useLogin()

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    loginMutation.mutate(
      {
        Email: email.trim(),
        Password: password,
      },
      {
        onSuccess: (data) => {
          const isAdmin = data?.user?.Role === "Admin"
          if (isAdmin) {
            const target = redirectTo.startsWith("/admin")
              ? redirectTo
              : "/admin"
            navigate(target, { replace: true })
            return
          }

          const target = redirectTo.startsWith("/admin") ? "/" : redirectTo
          navigate(target, { replace: true })
        },
      }
    )
  }

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card className="overflow-hidden border-[#276132]/25 bg-white p-0 shadow-2xl">
        <CardContent className="grid p-0 md:grid-cols-2">
          <form className="relative p-6 md:p-8" onSubmit={handleSubmit}>
            <FieldGroup>
              <div className="flex flex-col items-center gap-2 text-center">
                <button
                  type="button"
                  aria-label={t("notFound.goHome")}
                  className="absolute top-3 left-3 w-fit rounded p-1 text-[#163B22] transition hover:bg-green-700/10 sm:top-4 sm:left-4"
                  onClick={() => navigate("/")}
                >
                  <XIcon size={18} />
                </button>

                <div className="absolute top-3 right-3 sm:top-4 sm:right-4">
                  <LanguageSwitcher variant="compact" />
                </div>

                <span className="mt-2 rounded-full bg-[#EAF7DD] px-3 py-0.5 text-[11px] font-semibold tracking-wider text-[#276132] uppercase sm:mt-0">
                  {t("brand.name")}
                </span>

                <h1 className="pt-1 font-heading text-2xl font-bold text-[#163B22]">
                  {t("auth.loginTitle")}
                </h1>

                <p className="text-sm text-balance text-[#3A3229]/70">
                  {t("auth.loginSubtitle")}
                </p>
              </div>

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
                <div className="flex items-center">
                  <FieldLabel htmlFor="password" className="text-[#163B22]">
                    {t("auth.password")}{" "}
                    <span className="text-[#C1440E]">*</span>
                  </FieldLabel>

                  <Link
                    to="/forgot-password"
                    className="ml-auto text-sm font-medium text-[#276132] underline-offset-2 hover:underline"
                  >
                    {t("auth.forgotPassword")}
                  </Link>
                </div>

                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    autoComplete="current-password"
                    className="pr-10"
                    required
                  />

                  <button
                    type="button"
                    className="absolute inset-y-0 right-0 flex items-center px-3 text-gray-500 hover:text-[#163B22] focus:outline-none"
                    tabIndex={-1}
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
              </Field>

              {loginMutation.isError && (
                <p
                  className="rounded-md bg-[#C1440E]/10 px-3 py-2 text-sm text-[#C1440E]"
                  role="alert"
                >
                  {getErrorMessage(
                    loginMutation.error,
                    t("common.somethingWrong")
                  )}
                </p>
              )}

              <Field>
                <Button
                  type="submit"
                  disabled={loginMutation.isPending}
                  className="h-10 w-full bg-[#163B22] font-semibold text-white hover:bg-[#276132]"
                >
                  {loginMutation.isPending
                    ? t("auth.signingIn")
                    : t("auth.signIn")}
                </Button>
              </Field>

              <FieldDescription className="text-center">
                {t("auth.noAccount")}{" "}
                <Link
                  to="/register"
                  className="font-semibold text-[#276132] underline underline-offset-2"
                >
                  {t("auth.createAccount")}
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
