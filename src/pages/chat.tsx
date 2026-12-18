import { useQuery } from "@tanstack/react-query"
import { Bot, Languages, LogIn } from "lucide-react"
import { Link } from "react-router-dom"

import ChatAssistantWorkspace from "@/components/chat/ChatAssistantWorkspace"
import PageContent from "@/components/layout/PageContent"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { FadeIn } from "@/components/ui/motion-primitives"
import { BrandLoader } from "@/components/ui/page-loader"
import { getCurrentUser } from "@/features/auth/auth.api"

const Chat = () => {
  const userQuery = useQuery({
    queryKey: ["currentUser"],
    queryFn: getCurrentUser,
    retry: false,
  })

  const isLoadingAuth = userQuery.isLoading
  const user = userQuery.data?.user

  return (
    <PageContent className="px-4 py-6 sm:px-6 sm:py-8">
      <FadeIn className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#163B22] text-white">
              <Bot className="h-5 w-5" aria-hidden />
            </div>
            <h1 className="font-['Lora'] text-2xl font-bold text-[#163B22] sm:text-3xl">
              Shree Ganesh Agro AI Assistant
            </h1>
          </div>
          <p className="font-['Inter'] text-sm text-[#3A3229]/80">
            Ask farming, seed, fertilizer, or order questions in English, ગુજરાતી, or हिन्दी — and get answers in your chosen language.
          </p>
        </div>

        <Badge
          variant="outline"
          className="gap-1.5 border-[#194023]/20 bg-[#EAF7DD] px-3 py-1.5 font-['Inter'] text-xs font-medium text-[#163B22]"
        >
          <Languages className="h-3.5 w-3.5 text-[#276132]" aria-hidden />
          English • ગુજરાતી • हिन्दी
        </Badge>
      </FadeIn>

      {isLoadingAuth ? (
        <div className="rounded-2xl border border-[#194023]/15 bg-white">
          <BrandLoader
            label="Loading AI Assistant..."
            hint="Preparing your conversations"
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
              <h2 className="font-['Lora'] text-xl font-semibold text-[#163B22]">
                Sign in to use AI Assistant
              </h2>
              <p className="font-['Inter'] text-sm text-[#3A3229]/80">
                Please log in to save your conversations and get personalized farming &amp; order help in English, Gujarati, or Hindi.
              </p>
            </div>
            <Button
              render={<Link to="/login" />}
              nativeButton={false}
              className="gap-2 bg-[#163B22] font-['Inter'] text-white hover:bg-[#276132]"
            >
              <LogIn className="h-4 w-4" aria-hidden />
              Log In to Continue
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
