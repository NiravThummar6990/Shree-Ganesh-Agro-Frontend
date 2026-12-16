import { useEffect, useMemo, type ChangeEvent } from "react"
import { ImagePlus, Undo2, X } from "lucide-react"

import { IMAGE_RULES } from "@/features/admin/product-form"
import type { ApiProductImage } from "@/features/products/product.types"

type ImagePickerProps = {
  existing: ApiProductImage[]
  removedIds: string[]
  newFiles: File[]
  error?: string
  onToggleRemove: (publicId: string) => void
  onAddFiles: (files: File[]) => void
  onRemoveNew: (index: number) => void
}

export default function ImagePicker({
  existing,
  removedIds,
  newFiles,
  error,
  onToggleRemove,
  onAddFiles,
  onRemoveNew,
}: ImagePickerProps) {
  // Preview addresses for the files that are not uploaded yet
  const previews = useMemo(
    () => newFiles.map((file) => URL.createObjectURL(file)),
    [newFiles]
  )

  useEffect(
    () => () => previews.forEach((url) => URL.revokeObjectURL(url)),
    [previews]
  )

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
                onClick={() => onToggleRemove(image.public_id)}
                aria-label={isRemoved ? "Keep this image" : "Remove this image"}
                className="absolute -top-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full bg-white text-[#163B22] shadow ring-1 ring-[#276132]/20 hover:bg-[#F3F7F2]"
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

        {newFiles.map((file, index) => (
          <div key={`${file.name}-${index}`} className="relative">
            <img
              src={previews[index]}
              alt={`New: ${file.name}`}
              className="h-24 w-24 rounded border-2 border-dashed border-[#D9A404] object-cover"
            />

            <button
              type="button"
              onClick={() => onRemoveNew(index)}
              aria-label={`Remove ${file.name}`}
              className="absolute -top-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full bg-white text-[#163B22] shadow ring-1 ring-[#276132]/20 hover:bg-[#F3F7F2]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}

        {total < IMAGE_RULES.maxFiles && (
          <label className="flex h-24 w-24 cursor-pointer flex-col items-center justify-center gap-1 rounded border-2 border-dashed border-[#276132]/30 font-['Inter'] text-xs font-semibold text-[#276132] transition-colors hover:bg-[#F3F7F2] focus-within:ring-2 focus-within:ring-[#D9A404]">
            <ImagePlus className="h-5 w-5" />
            Add photo
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleChange}
              className="sr-only"
              aria-label="Add photos"
            />
          </label>
        )}
      </div>

      <p className="mt-2 font-['Inter'] text-xs text-[#3A3229]/60">
        {total} of {IMAGE_RULES.maxFiles} photos. Each up to 5 MB. The first
        photo is the main one.
      </p>

      {error && (
        <p role="alert" className="mt-1 font-['Inter'] text-xs text-red-700">
          {error}
        </p>
      )}
    </div>
  )
}