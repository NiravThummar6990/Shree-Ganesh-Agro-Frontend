import { useEffect, useMemo } from "react"
import { Download, ExternalLink, FileText } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useAppLanguage } from "@/i18n"
import { triggerFileDownload } from "@/lib/pdf-builder"

type PdfViewerDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  filename: string
  pdfBlob: Blob | null
}

export default function PdfViewerDialog({
  open,
  onOpenChange,
  title,
  filename,
  pdfBlob,
}: PdfViewerDialogProps) {
  const { t } = useAppLanguage()
  const pdfUrl = useMemo(() => {
    if (!open || !pdfBlob) return null
    return URL.createObjectURL(pdfBlob)
  }, [open, pdfBlob])

  useEffect(() => {
    return () => {
      if (pdfUrl) {
        URL.revokeObjectURL(pdfUrl)
      }
    }
  }, [pdfUrl])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[92vh] flex-col gap-3 sm:max-w-4xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 font-heading text-lg text-[#163B22] sm:text-xl">
            <FileText className="h-5 w-5 text-[#276132]" />
            {title}
          </DialogTitle>
          <DialogDescription className="text-xs">
            {filename}
          </DialogDescription>
        </DialogHeader>

        {pdfUrl ? (
          <div className="min-h-[60vh] flex-1 overflow-hidden rounded-lg border border-[#276132]/20 bg-[#525659]">
            <iframe
              src={pdfUrl}
              title={title}
              className="h-[64vh] w-full border-0"
            />
          </div>
        ) : (
          <div className="flex h-[50vh] items-center justify-center rounded-lg border border-dashed border-[#276132]/25 bg-[#F3F7F2] text-sm text-[#3A3229]/70">
            {t("invoice.loadingPdf")}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
          {pdfUrl && (
            <Button
              type="button"
              variant="outline"
              onClick={() => window.open(pdfUrl, "_blank", "noopener,noreferrer")}
              className="gap-1.5 border-[#276132]/25 text-[#163B22] hover:bg-[#EAF7DD]"
            >
              <ExternalLink className="h-4 w-4" />
              {t("common.openFullScreen")}
            </Button>
          )}
          <Button
            type="button"
            disabled={!pdfBlob}
            onClick={() => pdfBlob && triggerFileDownload(pdfBlob, filename)}
            className="gap-1.5 bg-[#D9A404] font-semibold text-[#163B22] hover:bg-[#276132] hover:text-white"
          >
            <Download className="h-4 w-4" />
            {t("common.downloadPdf")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
