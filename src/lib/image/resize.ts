type ResizeOptions = {
  /** Longest side of the output image in pixels. */
  maxSize?: number
  /** JPEG/WebP quality, 0..1. Ignored for PNG. */
  quality?: number
  /** Output mime type. Defaults to JPEG which is small and universally supported. */
  mimeType?: "image/jpeg" | "image/webp" | "image/png"
}

/**
 * Downscales an image client-side via canvas. Preserves aspect ratio and never
 * upscales (`scale > 1` is capped at 1). Returns a new `File` ready to upload.
 *
 * Useful for avatars/thumbnails where a 4000×3000 phone photo is wasteful to
 * upload as-is.
 */
export async function resizeImage(file: File, options: ResizeOptions = {}): Promise<File> {
  const { maxSize = 512, quality = 0.85, mimeType = "image/jpeg" } = options

  const dataUrl = await readAsDataUrl(file)
  const img = await loadImage(dataUrl)

  const ratio = Math.min(maxSize / img.width, maxSize / img.height, 1)
  const width = Math.max(1, Math.round(img.width * ratio))
  const height = Math.max(1, Math.round(img.height * ratio))

  const canvas = document.createElement("canvas")
  canvas.width = width
  canvas.height = height

  const ctx = canvas.getContext("2d")
  if (!ctx) throw new Error("Canvas 2D context unavailable.")
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = "high"
  ctx.drawImage(img, 0, 0, width, height)

  const blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob(resolve, mimeType, quality)
  })
  if (!blob) throw new Error("Image encoding failed.")

  const ext = mimeType.split("/")[1] ?? "jpg"
  const baseName = file.name.replace(/\.[^.]+$/, "")
  return new File([blob], `${baseName}.${ext}`, { type: mimeType })
}

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = () => reject(reader.error ?? new Error("File read failed."))
    reader.readAsDataURL(file)
  })
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error("Image load failed."))
    img.src = src
  })
}
