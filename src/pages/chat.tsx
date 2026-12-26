import { useQuery } from "@tanstack/react-query"
import { Bot, Languages, LogIn } from "lucide-react"
import { Link } from "react-router-dom"

import ChatAssistantWorkspace from "@/components/chat/ChatAssistantWorkspace"
import PageContent from "@/components/layout/PageContent"
import PageHeader from "@/components/layout/PageHeader"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { FadeIn } from "@/components/ui/motion-primitives"
import { BrandLoader } from "@/components/ui/page-loader"
import { getCurrentUser } from "@/features/auth/auth.api"
import { useAppLanguage } from "@/i18n"

const Chat = () => {
  const { t } = useAppLanguage()
  const userQuery = useQuery({
    queryKey: ["currentUser"],
    queryFn: getCurrentUser,
    retry: false,
  })

  const isLoadingAuth = userQuery.isLoading
  const user = userQuery.data?.user

  return (
    <PageContent className="min-h-screen px-4 py-6 sm:px-6 sm:py-10 lg:px-8 lg:py-12">
      <FadeIn>
        <PageHeader
          eyebrow={t("nav.aiAssistant")}
          eyebrowIcon={<Bot className="h-3.5 w-3.5" aria-hidden />}
          title={t("chat.customerTitle")}
          subtitle={t("chat.customerSubtitle")}
          badge={
            <Badge
              variant="outline"
              className="gap-1.5 border-[#194023]/20 bg-[#EAF7DD] px-3.5 py-1.5 text-xs font-medium text-[#163B22]"
            >
              <Languages className="h-3.5 w-3.5 text-[#276132]" aria-hidden />
              ગુજરાતી • English
            </Badge>
          }
          className="mb-6 sm:mb-8"
        />
      </FadeIn>

      {isLoadingAuth ? (
        <div className="rounded-2xl border border-[#194023]/15 bg-white">
          <BrandLoader
            label={t("common.loading")}
            hint={t("chat.customerSubtitle")}
            compact
            className="min-h-[380px]"
          />
        </div>
      ) : !user ? (
        <Card className="mx-auto max-w-lg border-[#194023]/15 bg-white">
          <CardContent className="flex flex-col items-center gap-4 px-6 py-10 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EAF7DD] text-[#163B22]">
              <Bot className="h-7 w-7" aria-hidden />
            </div>
            <div className="space-y-1.5">
              <h2 className="font-heading text-xl font-semibold text-[#163B22]">
                {t("auth.loginTitle")}
              </h2>
              <p className="text-sm text-[#3A3229]/80">
                {t("chat.customerSubtitle")}
              </p>
            </div>
            <Button
              render={<Link to="/login" />}
              nativeButton={false}
              className="gap-2 bg-[#163B22] text-white hover:bg-[#276132]"
            >
              <LogIn className="h-4 w-4" aria-hidden />
              {t("nav.login")}
            </Button>
          </CardContent>
        </Card>
      ) : (
        <FadeIn delay={0.08}>
          <ChatAssistantWorkspace variant="storefront" />
        </FadeIn>
      )}
    </PageContent>
  )
}

export default Chat
