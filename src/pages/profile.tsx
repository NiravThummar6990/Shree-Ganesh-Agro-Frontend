import { useRef, useState, type ChangeEvent, type FormEvent } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  Bot,
  Camera,
  CheckCircle2,
  KeyRound,
  LayoutDashboard,
  Loader2,
  LogIn,
  LogOut,
  Mail,
  Package,
  Phone,
  Save,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  User,
} from "lucide-react"
import { Link } from "react-router-dom"
import { motion } from "motion/react"
import { toast } from "sonner"

import ChangePasswordCard from "@/components/ChangePasswordCard"
import PageContent from "@/components/layout/PageContent"
import PageHeader from "@/components/layout/PageHeader"
import { FadeIn } from "@/components/ui/motion-primitives"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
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
import { ProfileSkeleton } from "@/components/ui/page-loader"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useCart } from "@/context/cart-context"
import {
  getCurrentUser,
  updateUserAvatar,
  updateUserProfile,
} from "@/features/auth/auth.api"
import { useLogout } from "@/features/auth/useLogout"
import { useAppLanguage } from "@/i18n"

const getInitials = (name?: string) => {
  if (!name) return "SG"
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "SG"
  )
}

const getErrorMessage = (error: unknown, fallback: string) => {
  if (
    typeof error === "object" &&
    error !== null &&
    "response" in error &&
    typeof (error as { response?: { data?: { message?: string } } }).response
      ?.data?.message === "string"
  ) {
    return (error as { response: { data: { message: string } } }).response.data
      .message
  }
  return error instanceof Error ? error.message : fallback
}

const Profile = () => {
  const { t, isGu } = useAppLanguage()
  const queryClient = useQueryClient()
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const { cartCount } = useCart()
  const logoutMutation = useLogout()

  const userQuery = useQuery({
    queryKey: ["currentUser"],
    queryFn: getCurrentUser,
    retry: false,
  })

  const user = userQuery.data?.user
  const isAdmin = user?.Role === "Admin"

  const [fullNameDraft, setFullNameDraft] = useState<string | null>(null)
  const [phoneDraft, setPhoneDraft] = useState<string | null>(null)

  const fullName = fullNameDraft ?? user?.fullName ?? ""
  const phone = phoneDraft ?? user?.Phone ?? ""

  const hasProfileChanges =
    Boolean(user) &&
    (fullName.trim() !== (user?.fullName ?? "").trim() ||
      phone.trim() !== (user?.Phone ?? "").trim())

  const updateProfileMutation = useMutation({
    mutationFn: updateUserProfile,
    onSuccess: async () => {
      setFullNameDraft(null)
      setPhoneDraft(null)
      await queryClient.invalidateQueries({ queryKey: ["currentUser"] })
      toast.success(t("profile.profileUpdated"))
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, t("common.somethingWrong")))
    },
  })

  const updateAvatarMutation = useMutation({
    mutationFn: updateUserAvatar,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["currentUser"] })
      toast.success(t("profile.avatarUpdated"))
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, t("common.somethingWrong")))
    },
  })

  const handleAvatarChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ""
    if (!file) return

    if (!file.type.startsWith("image/")) {
      toast.error(
        isGu
          ? "કૃપા કરીને JPG કે PNG ફોટો પસંદ કરો."
          : "Please choose an image file (JPG or PNG)."
      )
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error(
        isGu
          ? "ફોટો 5 MB થી નાનો હોવો જોઈએ."
          : "Image is too large. Please pick one under 5 MB."
      )
      return
    }

    updateAvatarMutation.mutate(file)
  }

  const handleProfileSubmit = (e: FormEvent) => {
    e.preventDefault()
    const trimmedName = fullName.trim()
    const trimmedPhone = phone.trim()

    if (trimmedName.length < 2) {
      toast.error(t("checkout.fullNamePlaceholder"))
      return
    }
    if (!/^[0-9+\-\s]{7,15}$/.test(trimmedPhone)) {
      toast.error(t("checkout.invalidPhone"))
      return
    }

    updateProfileMutation.mutate({
      fullName: trimmedName,
      Phone: trimmedPhone,
    })
  }

  if (userQuery.isLoading) {
    return (
      <PageContent className="px-4 py-6 sm:px-6 sm:py-8">
        <ProfileSkeleton />
      </PageContent>
    )
  }

  if (!user) {
    return (
      <PageContent className="px-4 py-10 sm:px-6">
        <Card className="mx-auto max-w-lg border-[#194023]/15 bg-white shadow-sm">
          <CardContent className="flex flex-col items-center gap-4 px-6 py-12 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#EAF7DD] text-[#163B22]">
              <User className="h-8 w-8" aria-hidden />
            </div>
            <div className="space-y-1.5">
              <h1 className="font-heading text-2xl font-bold text-[#163B22]">
                {t("nav.account")}
              </h1>
              <p className="text-sm text-[#3A3229]/80">
                {t("auth.loginSubtitle")}
              </p>
            </div>
            <Button
              render={<Link to="/login" />}
              nativeButton={false}
              size="lg"
              className="gap-2 bg-[#163B22] px-6 text-white hover:bg-[#276132]"
            >
              <LogIn className="h-4 w-4" aria-hidden />
              {t("nav.login")}
            </Button>
          </CardContent>
        </Card>
      </PageContent>
    )
  }

  const quickActions = isAdmin
    ? [
        {
          title: t("nav.adminPanel"),
          description: t("admin.dashboard.subtitle"),
          to: "/admin",
          icon: LayoutDashboard,
          badge: null as string | null,
          accent: "bg-[#EAF7DD] text-[#163B22]",
        },
        {
          title: t("admin.nav.products"),
          description: t("admin.products.subtitle"),
          to: "/admin/products",
          icon: Package,
          badge: null as string | null,
          accent: "bg-[#FAF3E4] text-[#B5651D]",
        },
        {
          title: t("nav.aiAssistant"),
          description: t("chat.adminSubtitle"),
          to: "/admin/assistant",
          icon: Bot,
          badge: null as string | null,
          accent: "bg-[#EAF7DD] text-[#276132]",
        },
      ]
    : [
        {
          title: t("profile.myOrders"),
          description: t("profile.myOrdersDesc"),
          to: "/orders",
          icon: ShoppingBag,
          badge: null as string | null,
          accent: "bg-[#EAF7DD] text-[#163B22]",
        },
        {
          title: t("profile.myCart"),
          description: t("profile.myCartDesc"),
          to: "/cart",
          icon: ShoppingCart,
          badge: cartCount > 0 ? String(cartCount) : null,
          accent: "bg-[#FAF3E4] text-[#B5651D]",
        },
        {
          title: t("profile.agroAi"),
          description: t("profile.agroAiDesc"),
          to: "/chat",
          icon: Bot,
          badge: null as string | null,
          accent: "bg-[#EAF7DD] text-[#276132]",
        },
      ]

  return (
    <PageContent className="min-h-screen px-4 py-6 sm:px-6 sm:py-10 lg:px-8 lg:py-12">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Page Intro */}
        <PageHeader
          eyebrow={t("nav.account")}
          eyebrowIcon={<User className="h-3.5 w-3.5" aria-hidden />}
          title={t("profile.title")}
          subtitle={t("profile.subtitle")}
          className="mb-8"
        />

        {/* Summary Card */}
        <FadeIn delay={0.05}>
          <Card className="overflow-hidden border-[#194023]/15 bg-white shadow-sm">
          <div className="h-2 bg-gradient-to-r from-[#163B22] via-[#276132] to-[#D9A404]" />
          <CardContent className="p-5 sm:p-6">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
                {/* Avatar + Camera Button */}
                <div className="relative shrink-0">
                  <Avatar className="h-24 w-24 border-2 border-[#194023]/20 shadow-xs">
                    <AvatarImage src={user.Avatar?.url} alt={user.fullName} />
                    <AvatarFallback className="bg-[#EAF7DD] font-['Lora'] text-2xl font-bold text-[#163B22]">
                      {getInitials(user.fullName)}
                    </AvatarFallback>
                  </Avatar>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={updateAvatarMutation.isPending}
                    aria-label="Change profile photo"
                    className="absolute -right-1 -bottom-1 flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-[#163B22] text-white shadow transition hover:bg-[#276132] disabled:opacity-60"
                  >
                    {updateAvatarMutation.isPending ? (
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                    ) : (
                      <Camera className="h-4 w-4" aria-hidden />
                    )}
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarChange}
                    className="hidden"
                  />
                </div>

                {/* User Info */}
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-['Lora'] text-xl font-bold text-[#163B22] sm:text-2xl">
                      {user.fullName}
                    </h2>
                    <Badge
                      variant="outline"
                      className="gap-1 border-[#276132]/25 bg-[#EAF7DD] text-xs font-medium text-[#163B22]"
                    >
                      <ShieldCheck className="h-3.5 w-3.5 text-[#276132]" aria-hidden />
                      {isAdmin ? t("nav.adminPanel") : t("profile.verified")}
                    </Badge>
                  </div>

                  <div className="flex flex-col gap-1.5 text-sm text-[#3A3229]/85 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
                    <span className="inline-flex items-center gap-1.5">
                      <Phone className="h-4 w-4 text-[#276132]" aria-hidden />
                      {user.Phone || "-"}
                    </span>
                    <span className="inline-flex items-center gap-1.5 break-all">
                      <Mail className="h-4 w-4 text-[#276132]" aria-hidden />
                      {user.Email}
                    </span>
                  </div>
                </div>
              </div>

              {/* Photo + Logout Buttons */}
              <div className="flex flex-wrap items-center gap-2.5">
                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  disabled={updateAvatarMutation.isPending}
                  onClick={() => fileInputRef.current?.click()}
                  className="gap-2 border-[#194023]/25 bg-[#F3F7F2] text-[#163B22] hover:bg-[#EAF7DD]"
                >
                  {updateAvatarMutation.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                  ) : (
                    <Camera className="h-4 w-4" aria-hidden />
                  )}
                  {t("profile.uploadAvatar")}
                </Button>

                <AlertDialog>
                  <AlertDialogTrigger
                    render={
                      <Button
                        type="button"
                        variant="outline"
                        size="lg"
                        className="gap-2 border-[#C1440E]/30 bg-white text-[#C1440E] hover:bg-[#C1440E]/10"
                      />
                    }
                  >
                    <LogOut className="h-4 w-4" aria-hidden />
                    {t("nav.logout")}
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>{t("nav.logout")}?</AlertDialogTitle>
                      <AlertDialogDescription>
                        {t("brand.name")}
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>{t("common.cancel")}</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={() => logoutMutation.mutate()}
                        className="bg-[#C1440E] text-white hover:bg-[#a6390b]"
                      >
                        {t("nav.logout")}
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </div>
          </CardContent>
        </Card>
        </FadeIn>

        {/* Big Clear Quick Action Cards */}
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
          {quickActions.map((item, idx) => {
            const Icon = item.icon
            return (
              <motion.div
                key={item.to}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: 0.08 + idx * 0.06 }}
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.985 }}
              >
                <Link
                  to={item.to}
                  className="group flex h-full items-start gap-3.5 rounded-2xl border border-[#194023]/15 bg-white p-4 shadow-xs transition-all hover:border-[#276132]/40 hover:shadow-md active:border-[#276132]/40 active:shadow-md"
                >
                <div
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${item.accent}`}
                >
                  <Icon className="h-6 w-6" aria-hidden />
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-['Inter'] text-base font-semibold text-[#163B22] group-hover:text-[#276132]">
                      {item.title}
                    </span>
                    {item.badge && (
                      <Badge
                        variant="secondary"
                        className="bg-[#FAF3E4] px-2 py-0.5 font-['Inter'] text-[11px] font-medium text-[#B5651D]"
                      >
                        {item.badge}
                      </Badge>
                    )}
                  </div>
                  <p className="font-['Inter'] text-xs leading-relaxed text-[#3A3229]/75">
                    {item.description}
                  </p>
                </div>
              </Link>
              </motion.div>
            )
          })}
        </div>

        {/* Simple 2-Tab Edit Section */}
        <Tabs defaultValue="details" className="space-y-4">
          <TabsList className="grid w-full grid-cols-2 gap-1.5 rounded-xl border border-[#194023]/15 bg-white p-1.5 group-data-horizontal/tabs:h-auto sm:inline-flex sm:w-fit">
            <TabsTrigger
              value="details"
              className="h-auto gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold text-[#3A3229]/80 transition-colors hover:text-[#163B22] data-active:bg-[#163B22] data-active:text-white data-active:shadow-xs"
            >
              <User className="h-4 w-4 shrink-0" aria-hidden />
              <span>{t("profile.personalDetails")}</span>
            </TabsTrigger>
            <TabsTrigger
              value="password"
              className="h-auto gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold text-[#3A3229]/80 transition-colors hover:text-[#163B22] data-active:bg-[#163B22] data-active:text-white data-active:shadow-xs"
            >
              <KeyRound className="h-4 w-4 shrink-0" aria-hidden />
              <span>{t("profile.securityTitle")}</span>
            </TabsTrigger>
          </TabsList>

          {/* Tab 1: Personal Details */}
          <TabsContent value="details">
            <Card className="border-[#194023]/15 bg-white shadow-sm">
              <CardHeader className="border-b border-[#194023]/10 pb-4">
                <CardTitle className="flex items-center gap-2 font-heading text-xl text-[#163B22]">
                  <User className="h-5 w-5 text-[#276132]" aria-hidden />
                  {t("profile.personalDetails")}
                </CardTitle>
                <CardDescription className="text-sm text-[#3A3229]/75">
                  {t("profile.subtitle")}
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-5">
                <form onSubmit={handleProfileSubmit} className="space-y-5">
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label
                        htmlFor="profile-full-name"
                        className="flex items-center gap-1.5 text-sm font-semibold text-[#163B22]"
                      >
                        <User className="h-4 w-4 text-[#276132]" aria-hidden />
                        {t("profile.fullName")}
                      </Label>
                      <Input
                        id="profile-full-name"
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullNameDraft(e.target.value)}
                        placeholder={t("checkout.fullNamePlaceholder")}
                        className="h-11 border-[#194023]/20 bg-[#F3F7F2]/60 text-base"
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label
                        htmlFor="profile-phone"
                        className="flex items-center gap-1.5 text-sm font-semibold text-[#163B22]"
                      >
                        <Phone className="h-4 w-4 text-[#276132]" aria-hidden />
                        {t("profile.phone")}
                      </Label>
                      <Input
                        id="profile-phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhoneDraft(e.target.value)}
                        placeholder={t("checkout.phonePlaceholder")}
                        className="h-11 border-[#194023]/20 bg-[#F3F7F2]/60 text-base"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label
                      htmlFor="profile-email"
                      className="flex items-center gap-1.5 text-sm font-semibold text-[#163B22]"
                    >
                      <Mail className="h-4 w-4 text-[#276132]" aria-hidden />
                      {t("profile.email")}
                    </Label>
                    <Input
                      id="profile-email"
                      type="email"
                      value={user.Email}
                      disabled
                      className="h-11 border-[#194023]/15 bg-[#F3F7F2] text-sm text-[#3A3229]/75"
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#194023]/10 pt-4">
                    <div className="flex items-center gap-2 text-xs text-[#3A3229]/75">
                      <CheckCircle2 className="h-4 w-4 text-[#276132]" aria-hidden />
                      {hasProfileChanges
                        ? t("profile.editProfile")
                        : t("profile.profileUpdated")}
                    </div>

                    <div className="flex items-center gap-2.5">
                      {hasProfileChanges && (
                        <Button
                          type="button"
                          variant="outline"
                          size="lg"
                          onClick={() => {
                            setFullNameDraft(null)
                            setPhoneDraft(null)
                          }}
                          className="border-[#194023]/20"
                        >
                          {t("common.cancel")}
                        </Button>
                      )}
                      <Button
                        type="submit"
                        size="lg"
                        disabled={
                          !hasProfileChanges || updateProfileMutation.isPending
                        }
                        className="gap-2 bg-[#163B22] px-6 text-white hover:bg-[#276132]"
                      >
                        {updateProfileMutation.isPending ? (
                          <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                        ) : (
                          <Save className="h-4 w-4" aria-hidden />
                        )}
                        {updateProfileMutation.isPending
                          ? t("profile.saving")
                          : t("profile.saveChanges")}
                      </Button>
                    </div>
                  </div>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Tab 2: Change Password */}
          <TabsContent value="password">
            <div className="space-y-3">
              <ChangePasswordCard />
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </PageContent>
  )
}

export default Profile
