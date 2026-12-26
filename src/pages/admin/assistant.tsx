import { Languages } from "lucide-react"

import AdminPageHeader from "@/components/admin/admin-page-header"
import ChatAssistantWorkspace from "@/components/chat/ChatAssistantWorkspace"
import { Badge } from "@/components/ui/badge"
import BrainCircuitIcon from "@/components/ui/brain-circuit-icon"
import { useAppLanguage } from "@/i18n"

const AdminAssistant = () => {
  const { t } = useAppLanguage()

  return (
    <div className="space-y-6">
      <AdminPageHeader
        icon={BrainCircuitIcon}
        title={t("chat.adminTitle")}
        subtitle={t("chat.adminSubtitle")}
        actions={
          <Badge
            variant="outline"
            className="gap-1.5 border-[#194023]/20 bg-[#EAF7DD]/70 px-3 py-1.5 text-xs font-medium text-[#163B22]"
          >
            <Languages className="h-3.5 w-3.5 text-[#276132]" aria-hidden />
            ગુજરાતી • English
          </Badge>
        }
      />

      <ChatAssistantWorkspace
        variant="admin"
        className="min-h-[540px]"
      />
    </div>
  )
}

export default AdminAssistant
