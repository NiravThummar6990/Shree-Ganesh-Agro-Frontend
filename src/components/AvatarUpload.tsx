import { useState } from "react"
import { updateUserAvatar } from "../features/auth/auth.api"
import { getErrorMessage } from "../lib/errors"

type Props = {
  currentAvatar?: string
  onAvatarUpdated: (url: string) => void
}

export default function AvatarUpload({
  currentAvatar,
  onAvatarUpdated,
}: Props) {
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState(currentAvatar ?? "")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const handleFileChange = (selectedFile?: File) => {
    if (!selectedFile) return

    if (!selectedFile.type.startsWith("image/")) {
      setError("Please select an image.")
      return
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      setError("Image size must be 5 MB or less.")
      return
    }

    setError("")
    setFile(selectedFile)
    setPreview(URL.createObjectURL(selectedFile))
  }

  const handleUpload = async () => {
    if (!file) {
      setError("Please select an image first.")
      return
    }

    try {
      setLoading(true)
      setError("")

      const data = await updateUserAvatar(file)
      const url = data.Avatar.url

      setPreview(url)
      onAvatarUpdated(url)
      setFile(null)
    } catch (err) {
      setError(getErrorMessage(err, "Avatar upload failed."))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-3">
      <img
        src={preview || "/default-avatar.svg"}
        alt="User avatar"
        className="h-24 w-24 rounded-full object-cover"
      />

      <input
        type="file"
        accept="image/*"
        onChange={(event) => handleFileChange(event.target.files?.[0])}
      />

      <button
        type="button"
        onClick={handleUpload}
        disabled={!file || loading}
        className="rounded-md bg-green-700 px-4 py-2 text-white disabled:opacity-50"
      >
        {loading ? "Uploading..." : "Upload Avatar"}
      </button>

      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  )
}