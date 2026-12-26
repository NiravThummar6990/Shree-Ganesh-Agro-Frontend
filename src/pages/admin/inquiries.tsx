import { CheckCircle2, Mail, RotateCcw } from "lucide-react"
import { toast } from "sonner"

import AdminPageHeader from "@/components/admin/admin-page-header"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { InquiriesSkeleton } from "@/components/ui/page-loader"
import MessageCircleIcon from "@/components/ui/message-circle-icon"
import {
  useAdminInquiries,
  useUpdateInquiryStatus,
} from "@/features/admin/use-admin"
import { useAppLanguage } from "@/i18n"
import { getErrorMessage } from "@/lib/errors"
import { formatDateTime } from "@/lib/format"

export default function AdminInquiries() {
  const { isGu, t } = useAppLanguage()
  const inquiriesQuery = useAdminInquiries()
  const updateStatus = useUpdateInquiryStatus()

  const messages = inquiriesQuery.data ?? []

  return (
    <div className="space-y-6">
      <AdminPageHeader
        icon={MessageCircleIcon}
        title={t("admin.inquiries.title")}
        subtitle={t("admin.inquiries.subtitle")}
      />

      {inquiriesQuery.isPending && <InquiriesSkeleton count={3} />}

      {messages.length === 0 && !inquiriesQuery.isPending && (
        <Card className="border-dashed border-[#276132]/25 bg-white">
          <CardContent className="py-12 text-center text-sm text-[#3A3229]/65">
            {isGu ? "હજી સુધી કોઈ પૂછપરછ નથી." : "No customer inquiries yet."}
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4">
        {messages.map((item) => {
          const isResolved = item.status === "Resolved"
          return (
            <Card
              key={item._id}
              className="border-[#276132]/15 bg-white shadow-sm"
            >
              <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3 pb-2">
                <div className="min-w-0 flex-1">
                  <CardTitle className="font-heading text-lg text-[#163B22]">
                    {item.name}
                  </CardTitle>
                  <CardDescription className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
                    <Mail className="h-3.5 w-3.5 shrink-0 text-[#276132]" />
                    <a
                      href={`mailto:${item.email}`}
                      className="break-all font-medium text-[#276132] underline"
                    >
                      {item.email}
                    </a>
                    <span>·</span>
                    <span>{formatDateTime(item.createdAt)}</span>
                  </CardDescription>
                </div>

                <div className="flex items-center gap-2">
                  <Badge
                    className={
                      isResolved
                        ? "bg-[#EAF7DD] text-[#276132]"
                        : "bg-[#D9A404]/20 text-[#8A6A00]"
                    }
                  >
                    {isResolved
                      ? t("admin.inquiries.resolvedBadge")
                      : t("admin.inquiries.newBadge")}
                  </Badge>

                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={updateStatus.isPending}
                    onClick={() =>
                      updateStatus.mutate(
                        {
                          id: item._id,
                          status: isResolved ? "New" : "Resolved",
                        },
                        {
                          onSuccess: () =>
                            toast.success(
                              isGu
                                ? `પૂછપરછ ${isResolved ? "નવી" : "ઉકેલાયેલ"} તરીકે ચિહ્નિત થઈ`
                                : `Marked inquiry as ${isResolved ? "New" : "Resolved"}`
                            ),
                          onError: (err) =>
                            toast.error(
                              getErrorMessage(
                                err,
                                isGu
                                  ? "પૂછપરછ અપડેટ થઈ શકી નહીં."
                                  : "Could not update inquiry."
                              )
                            ),
                        }
                      )
                    }
                  >
                    {isResolved ? (
                      <>
                        <RotateCcw className="mr-1 h-3.5 w-3.5" />
                        {t("admin.inquiries.reopen")}
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="mr-1 h-3.5 w-3.5 text-[#276132]" />
                        {t("admin.inquiries.markResolved")}
                      </>
                    )}
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <p className="rounded-lg bg-[#F3F7F2] p-3 text-sm leading-relaxed text-[#3A3229]">
                  {item.message}
                </p>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
