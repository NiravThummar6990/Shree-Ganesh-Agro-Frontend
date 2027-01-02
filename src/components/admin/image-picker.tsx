import { useEffect, useMemo, useState, type ChangeEvent } from "react"
import { Check, ImagePlus, Loader2, Undo2, X } from "lucide-react"

import { IMAGE_RULES } from "@/features/admin/product-form"
import type { ApiProductImage } from "@/features/products/product.types"
import { useAppLanguage } from "@/i18n"

type ImagePickerProps = {
  existing: ApiProductImage[]
  removedIds: string[]
  newFiles: File[]
  error?: string
  isUploading?: boolean
  onToggleRemove: (publicId: string) => void
  onAddFiles: (files: File[]) => void
  onRemoveNew: (index: number) => void
}

export default function ImagePicker({
  existing,
  removedIds,
  newFiles,
  error,
  isUploading = false,
  onToggleRemove,
  onAddFiles,
  onRemoveNew,
}: ImagePickerProps) {
  const { isGu } = useAppLanguage()
  const [loadedUrls, setLoadedUrls] = useState<Set<string>>(() => new Set())

  // Preview addresses for the files that are not uploaded yet
  const previews = useMemo(
    () => newFiles.map((file) => URL.createObjectURL(file)),
    [newFiles]
  )

  useEffect(
    () => () => previews.forEach((url) => URL.revokeObjectURL(url)),
    [previews]
  )

  const markLoaded = (url: string) => {
    setLoadedUrls((prev) => {
      if (prev.has(url)) return prev
      const next = new Set(prev)
      next.add(url)
      return next
    })
  }

  const keptCount = existing.filter(
    (image) => !removedIds.includes(image.public_id)
  ).length
  const total = keptCount + newFiles.length

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    onAddFiles(Array.from(event.target.files ?? []))
    // Lets the same file be chosen again later
    event.target.value = ""
  }

  return (
    <div>
      <div className="flex flex-wrap gap-3">
        {existing.map((image) => {
          const isRemoved = removedIds.includes(image.public_id)

          return (
            <div key={image.public_id} className="relative">
              <img
                src={image.url}
                alt="Product"
                className={`h-24 w-24 rounded border border-[#276132]/15 object-cover ${
                  isRemoved ? "opacity-30" : ""
                }`}
              />

              <button
                type="button"
                disabled={isUploading}
                onClick={() => onToggleRemove(image.public_id)}
                aria-label={isRemoved ? "Keep this image" : "Remove this image"}
                className="absolute -top-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full bg-white text-[#163B22] shadow ring-1 ring-[#276132]/20 hover:bg-[#F3F7F2] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isRemoved ? (
                  <Undo2 className="h-3.5 w-3.5" />
                ) : (
                  <X className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
          )
        })}

        {newFiles.map((file, index) => {
          const previewUrl = previews[index]
          const isReady = loadedUrls.has(previewUrl)

          return (
            <div key={`${file.name}-${file.size}-${index}`} className="relative">
              <img
                src={previewUrl}
                alt={`New: ${file.name}`}
                onLoad={() => markLoaded(previewUrl)}
                onError={() => markLoaded(previewUrl)}
                className={`h-24 w-24 rounded border-2 border-dashed border-[#D9A404] object-cover transition-opacity ${
                  isReady ? "opacity-100" : "opacity-50"
                }`}
              />

              {!isReady && (
                <div className="absolute inset-0 flex flex-col items-center justify-center rounded bg-white/75 text-[#163B22]">
                  <Loader2 className="h-5 w-5 animate-spin text-[#276132]" />
                  <span className="mt-1 text-[10px] font-semibold">
                    {isGu ? "લોડ..." : "Loading..."}
                  </span>
                </div>
              )}

              {isUploading && (
                <div className="absolute inset-0 flex flex-col items-center justify-center rounded bg-[#163B22]/70 text-white backdrop-blur-[1px]">
                  <Loader2 className="h-5 w-5 animate-spin text-[#D9A404]" />
                  <span className="mt-1 text-[10px] font-semibold">
                    {isGu ? "અપલોડ..." : "Uploading"}
                  </span>
                </div>
              )}

              {isReady && !isUploading && (
                <span
                  className="absolute right-1 bottom-1 inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#276132] text-white shadow-xs"
                  title={isGu ? "ફોટો તૈયાર છે" : "Photo ready"}
                >
                  <Check className="h-3 w-3" aria-hidden />
                </span>
              )}

              <button
                type="button"
                disabled={isUploading}
                onClick={() => onRemoveNew(index)}
                aria-label={`Remove ${file.name}`}
                className="absolute -top-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full bg-white text-[#163B22] shadow ring-1 ring-[#276132]/20 hover:bg-[#F3F7F2] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )
        })}

        {total < IMAGE_RULES.maxFiles && (
          <label
            className={`flex h-24 w-24 flex-col items-center justify-center gap-1 rounded border-2 border-dashed border-[#276132]/30 font-['Inter'] text-xs font-semibold text-[#276132] transition-colors focus-within:ring-2 focus-within:ring-[#D9A404] ${
              isUploading
                ? "cursor-not-allowed opacity-50"
                : "cursor-pointer hover:bg-[#F3F7F2]"
            }`}
          >
            {isUploading ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <ImagePlus className="h-5 w-5" />
            )}
            <span>{isGu ? "ફોટો ઉમેરો" : "Add photo"}</span>
            <input
              type="file"
              accept="image/*"
              multiple
              disabled={isUploading}
              onChange={handleChange}
              className="sr-only"
              aria-label="Add photos"
            />
          </label>
        )}
      </div>

      {isUploading && newFiles.length > 0 && (
        <div
          role="status"
          aria-live="polite"
          className="mt-3 flex items-center gap-2 rounded-lg border border-[#276132]/20 bg-[#EAF7DD]/80 px-3 py-2 text-xs font-semibold text-[#163B22]"
        >
          <Loader2 className="h-4 w-4 shrink-0 animate-spin text-[#276132]" />
          <span>
            {isGu
              ? `${newFiles.length} ફોટો(ઓ) સર્વર પર અપલોડ થઈ રહ્યા છે... કૃપા કરીને રાહ જુઓ.`
              : `Uploading ${newFiles.length} photo(s) to the store... Please wait.`}
          </span>
        </div>
      )}

      <p className="mt-2 font-['Inter'] text-xs text-[#3A3229]/60">
        {isGu
          ? `${IMAGE_RULES.maxFiles} માંથી ${total} ફોટા પસંદ કર્યા. દરેક મહત્તમ 5 MB. પહેલો ફોટો મુખ્ય દેખાશે.`
          : `${total} of ${IMAGE_RULES.maxFiles} photos. Each up to 5 MB. The first photo is the main one.`}
      </p>

      {error && (
        <p role="alert" className="mt-1 font-['Inter'] text-xs text-red-700">
          {error}
        </p>
      )}
    </div>
  )
}