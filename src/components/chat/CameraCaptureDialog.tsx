import { useEffect, useRef, useState } from "react"
import {
  Camera,
  FolderOpen,
  Loader2,
  RotateCcw,
  Send,
  SwitchCamera,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { useAppLanguage } from "@/i18n"

type CameraCaptureDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  initialNote?: string
  onSubmitPhoto: (file: File, note: string) => void
  onFallbackUpload?: () => void
}

type CapturedShot = {
  file: File
  previewUrl: string
}

function stopStream(stream: MediaStream | null) {
  if (!stream) return
  stream.getTracks().forEach((track) => track.stop())
}

function CameraCaptureSession({
  initialNote = "",
  onSubmitPhoto,
  onClose,
  onFallbackUpload,
}: {
  initialNote?: string
  onSubmitPhoto: (file: File, note: string) => void
  onClose: () => void
  onFallbackUpload?: () => void
}) {
  const { isGu } = useAppLanguage()
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const activeStreamRef = useRef<MediaStream | null>(null)

  const [facingMode, setFacingMode] = useState<"environment" | "user">(
    "environment"
  )
  const [streamReady, setStreamReady] = useState(false)
  const [cameraError, setCameraError] = useState<string | null>(null)
  const [captured, setCaptured] = useState<CapturedShot | null>(null)
  const [note, setNote] = useState(initialNote)
  const [retryToken, setRetryToken] = useState(0)

  useEffect(() => {
    if (captured) {
      stopStream(activeStreamRef.current)
      activeStreamRef.current = null
      return
    }

    let cancelled = false

    const startCamera = async () => {
      if (!navigator.mediaDevices?.getUserMedia) {
        if (!cancelled) {
          setCameraError(
            isGu
              ? "આ બ્રાઉઝરમાં સીધો કેમેરો ઉપલબ્ધ નથી. નીચેથી ફોટો ફાઇલ પસંદ કરો."
              : "Live camera access is unavailable in this browser. Choose a photo file below."
          )
        }
        return
      }

      try {
        let stream: MediaStream
        try {
          stream = await navigator.mediaDevices.getUserMedia({
            video: {
              facingMode: { ideal: facingMode },
              width: { ideal: 1280 },
              height: { ideal: 720 },
            },
            audio: false,
          })
        } catch {
          stream = await navigator.mediaDevices.getUserMedia({
            video: true,
            audio: false,
          })
        }

        if (cancelled) {
          stopStream(stream)
          return
        }

        stopStream(activeStreamRef.current)
        activeStreamRef.current = stream
        if (videoRef.current) {
          videoRef.current.srcObject = stream
        }
        setCameraError(null)
        setStreamReady(true)
      } catch {
        if (!cancelled) {
          setStreamReady(false)
          setCameraError(
            isGu
              ? "કેમેરો ચાલુ થઈ શક્યો નથી. કૃપા કરીને કેમેરા પરમિશન આપો અથવા ફાઇલ પસંદ કરો."
              : "Could not start the camera. Please allow camera permission or choose a photo file."
          )
        }
      }
    }

    void startCamera()

    return () => {
      cancelled = true
      stopStream(activeStreamRef.current)
      activeStreamRef.current = null
    }
  }, [captured, facingMode, isGu, retryToken])

  useEffect(() => {
    if (!captured?.previewUrl) return
    return () => URL.revokeObjectURL(captured.previewUrl)
  }, [captured])

  const handleCapture = () => {
    const video = videoRef.current
    const canvas = canvasRef.current
    if (!video || !canvas || !streamReady) return

    const width = video.videoWidth || 1280
    const height = video.videoHeight || 720
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    ctx.drawImage(video, 0, 0, width, height)
    canvas.toBlob(
      (blob) => {
        if (!blob) return
        const file = new File([blob], `crop-photo-${Date.now()}.jpg`, {
          type: "image/jpeg",
        })
        const previewUrl = URL.createObjectURL(file)
        stopStream(activeStreamRef.current)
        activeStreamRef.current = null
        setStreamReady(false)
        setCaptured({ file, previewUrl })
      },
      "image/jpeg",
      0.92
    )
  }

  const handleRetake = () => {
    setCaptured(null)
    setStreamReady(false)
    setCameraError(null)
    setRetryToken((prev) => prev + 1)
  }

  const handleSubmit = () => {
    if (!captured) return
    onSubmitPhoto(captured.file, note.trim())
    onClose()
  }

  return (
    <div className="space-y-4">
      <canvas ref={canvasRef} className="hidden" />

      <div className="relative overflow-hidden rounded-xl border border-[#276132]/20 bg-[#0d1f12]">
        {captured ? (
          <img
            src={captured.previewUrl}
            alt={isGu ? "પાડેલો પાકનો ફોટો" : "Captured crop photo"}
            className="aspect-[4/3] w-full object-contain bg-black"
          />
        ) : cameraError ? (
          <div className="flex aspect-[4/3] flex-col items-center justify-center gap-3 p-6 text-center text-white">
            <Camera className="h-10 w-10 text-[#D9A404]" />
            <p className="max-w-sm text-sm text-white/90">{cameraError}</p>
            <div className="flex flex-wrap justify-center gap-2">
              <Button
                type="button"
                size="sm"
                onClick={handleRetake}
                className="bg-[#D9A404] font-semibold text-[#163B22] hover:bg-white"
              >
                <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
                {isGu ? "ફરી પ્રયાસ કરો" : "Retry Camera"}
              </Button>
              {onFallbackUpload && (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    onClose()
                    onFallbackUpload()
                  }}
                  className="border-white/30 bg-white/10 text-white hover:bg-white hover:text-[#163B22]"
                >
                  <FolderOpen className="mr-1.5 h-3.5 w-3.5" />
                  {isGu ? "ફોટો પસંદ કરો" : "Choose File"}
                </Button>
              )}
            </div>
          </div>
        ) : (
          <div className="relative aspect-[4/3] w-full bg-black">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="h-full w-full object-cover"
            />
            {!streamReady && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/60 text-white">
                <Loader2 className="h-6 w-6 animate-spin text-[#D9A404]" />
                <span className="text-xs font-medium">
                  {isGu ? "કેમેરો ખૂલી રહ્યો છે..." : "Starting camera..."}
                </span>
              </div>
            )}
            {streamReady && (
              <button
                type="button"
                onClick={() => {
                  setStreamReady(false)
                  setFacingMode((prev) =>
                    prev === "environment" ? "user" : "environment"
                  )
                }}
                title={isGu ? "કેમેરો બદલો" : "Switch camera"}
                aria-label={isGu ? "કેમેરો બદલો" : "Switch camera"}
                className="absolute top-3 right-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur transition hover:bg-black/80"
              >
                <SwitchCamera className="h-4 w-4" />
              </button>
            )}
          </div>
        )}
      </div>

      {captured ? (
        <div className="space-y-3">
          <Input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault()
                handleSubmit()
              }
            }}
            placeholder={
              isGu
                ? "પાક વિશે પ્રશ્ન ઉમેરો (વૈકલ્પિક)..."
                : "Add a question about this photo (optional)..."
            }
            className="bg-[#F3F7F2]"
          />

          <div className="flex items-center justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={handleRetake}
              className="gap-1.5 border-[#276132]/25 text-[#163B22] hover:bg-[#EAF7DD]"
            >
              <RotateCcw className="h-4 w-4" />
              {isGu ? "ફરી લો" : "Retake"}
            </Button>
            <Button
              type="button"
              onClick={handleSubmit}
              className="gap-1.5 bg-[#D9A404] font-bold text-[#163B22] hover:bg-[#276132] hover:text-white"
            >
              <Send className="h-4 w-4" />
              {isGu ? "ફોટો મોકલો અને તપાસો" : "Submit & Analyze"}
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-between gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            className="border-[#276132]/25 text-[#163B22]"
          >
            {isGu ? "રદ કરો" : "Cancel"}
          </Button>

          <Button
            type="button"
            disabled={!streamReady}
            onClick={handleCapture}
            className="gap-2 rounded-full bg-[#163B22] px-6 font-bold text-white hover:bg-[#276132] disabled:opacity-50"
          >
            <Camera className="h-4 w-4 text-[#D9A404]" />
            {isGu ? "ફોટો પાડો" : "Click Photo"}
          </Button>
        </div>
      )}
    </div>
  )
}

export default function CameraCaptureDialog({
  open,
  onOpenChange,
  initialNote,
  onSubmitPhoto,
  onFallbackUpload,
}: CameraCaptureDialogProps) {
  const { isGu } = useAppLanguage()

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 font-heading text-lg text-[#163B22]">
            <Camera className="h-5 w-5 text-[#276132]" />
            {isGu ? "પાકનો ફોટો પાડો" : "Take Crop Photo"}
          </DialogTitle>
          <DialogDescription>
            {isGu
              ? "પાક કે પાંદડાની સામે કેમેરો રાખી ફોટો પાડો અને તરત મોકલો."
              : "Point your camera at the crop or leaves, click Photo, and submit for instant AI advice."}
          </DialogDescription>
        </DialogHeader>

        {open && (
          <CameraCaptureSession
            initialNote={initialNote}
            onSubmitPhoto={onSubmitPhoto}
            onClose={() => onOpenChange(false)}
            onFallbackUpload={onFallbackUpload}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}
