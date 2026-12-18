// Lightweight zero-dependency PDF 1.4 generator supporting multi-page reports & invoices,
// with automatic high-DPI Canvas rendering for Unicode / Gujarati script and ₹ symbols.

const PAGE_WIDTH = 595.28 // A4 width in pt
const PAGE_HEIGHT = 841.89 // A4 height in pt
const MARGIN_X = 40
const TOP_Y = PAGE_HEIGHT - 44
const BOTTOM_Y = 48
const RASTER_SCALE = 2.2

export const toPdfAscii = (value: string): string =>
  value
    .replaceAll("₹", "Rs. ")
    .replaceAll("–", "-")
    .replaceAll("—", "-")
    .replaceAll("•", "*")
    .replaceAll("›", ">")
    .replaceAll("×", "x")
    .replace(/[^\x20-\x7E]/g, " ")

const hasNonAsciiForType1 = (value: string): boolean => {
  const normalized = value
    .replaceAll("₹", "Rs. ")
    .replaceAll("–", "-")
    .replaceAll("—", "-")
    .replaceAll("•", "*")
    .replaceAll("›", ">")
    .replaceAll("×", "x")
  return /[^\x20-\x7E]/.test(normalized)
}

const escapePdfText = (value: string): string =>
  toPdfAscii(value)
    .replaceAll("\\", "\\\\")
    .replaceAll("(", "\\(")
    .replaceAll(")", "\\)")

const estimateTextWidth = (text: string, fontSize: number, bold = false) =>
  text.length * fontSize * (bold ? 0.56 : 0.51)

type DrawCommand =
  | {
      kind: "text"
      value: string
      x: number
      y: number
      size: number
      bold: boolean
      color: [number, number, number]
      align: "left" | "right"
    }
  | {
      kind: "rect"
      x: number
      y: number
      width: number
      height: number
      fillRgb: [number, number, number]
    }
  | {
      kind: "line"
      x1: number
      y1: number
      x2: number
      y2: number
      rgb: [number, number, number]
      width: number
    }

let sharedMeasureCtx: CanvasRenderingContext2D | null = null

function getMeasureContext(): CanvasRenderingContext2D | null {
  if (typeof document === "undefined") return null
  if (!sharedMeasureCtx) {
    const canvas = document.createElement("canvas")
    sharedMeasureCtx = canvas.getContext("2d")
  }
  return sharedMeasureCtx
}

function rgbToCss([r, g, b]: [number, number, number]): string {
  return `rgb(${Math.round(r * 255)}, ${Math.round(g * 255)}, ${Math.round(b * 255)})`
}

function dataUrlToBytes(dataUrl: string): Uint8Array {
  const base64 = dataUrl.split(",")[1] ?? ""
  const binary = atob(base64)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i)
  }
  return bytes
}

export class SimplePdfDocument {
  private pages: DrawCommand[][] = [[]]
  private unicodeDetected = false
  public y = TOP_Y

  constructor(options: { unicode?: boolean } = {}) {
    if (options.unicode) {
      this.unicodeDetected = true
    }
  }

  private get pageCommands(): DrawCommand[] {
    return this.pages[this.pages.length - 1]
  }

  ensureSpace(neededHeight: number) {
    if (this.y - neededHeight < BOTTOM_Y) {
      this.pages.push([])
      this.y = TOP_Y
    }
  }

  text(
    value: string,
    x: number,
    y: number,
    options: {
      size?: number
      bold?: boolean
      color?: [number, number, number]
      align?: "left" | "right"
    } = {}
  ) {
    if (hasNonAsciiForType1(value)) {
      this.unicodeDetected = true
    }

    this.pageCommands.push({
      kind: "text",
      value,
      x,
      y,
      size: options.size ?? 10,
      bold: options.bold ?? false,
      color: options.color ?? [0.1, 0.12, 0.1],
      align: options.align ?? "left",
    })
  }

  rect(
    x: number,
    y: number,
    width: number,
    height: number,
    fillRgb: [number, number, number]
  ) {
    this.pageCommands.push({
      kind: "rect",
      x,
      y,
      width,
      height,
      fillRgb,
    })
  }

  line(
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    rgb: [number, number, number] = [0.82, 0.87, 0.82],
    width = 0.6
  ) {
    this.pageCommands.push({
      kind: "line",
      x1,
      y1,
      x2,
      y2,
      rgb,
      width,
    })
  }

  wrapText(value: string, maxChars: number, fontSize = 9): string[] {
    const raw = value.trim()
    if (!raw) return [""]

    if (hasNonAsciiForType1(raw) || this.unicodeDetected) {
      const ctx = getMeasureContext()
      if (ctx) {
        ctx.font = `400 ${fontSize}px "Noto Sans Gujarati", "Noto Sans Variable", "Inter", sans-serif`
        const maxPx = maxChars * 5.1
        const words = raw.split(/\s+/).filter(Boolean)
        const lines: string[] = []
        let current = ""

        for (const word of words) {
          const candidate = current ? `${current} ${word}` : word
          if (!current || ctx.measureText(candidate).width <= maxPx) {
            current = candidate
          } else {
            lines.push(current)
            current = word
          }
        }
        if (current) lines.push(current)
        return lines.length > 0 ? lines : [""]
      }
    }

    const words = toPdfAscii(raw).trim().split(/\s+/).filter(Boolean)
    if (words.length === 0) return [""]

    const lines: string[] = []
    let current = ""

    for (const word of words) {
      if (!current) {
        current = word
      } else if (current.length + 1 + word.length <= maxChars) {
        current = `${current} ${word}`
      } else {
        lines.push(current)
        current = word
      }
    }
    if (current) lines.push(current)
    return lines
  }

  private renderPageToJpegBytes(commands: DrawCommand[]): {
    bytes: Uint8Array
    width: number
    height: number
  } {
    const width = Math.round(PAGE_WIDTH * RASTER_SCALE)
    const height = Math.round(PAGE_HEIGHT * RASTER_SCALE)
    const canvas = document.createElement("canvas")
    canvas.width = width
    canvas.height = height

    const ctx = canvas.getContext("2d")
    if (!ctx) {
      return { bytes: new Uint8Array(), width, height }
    }

    // White paper base
    ctx.fillStyle = "#ffffff"
    ctx.fillRect(0, 0, width, height)
    ctx.textBaseline = "alphabetic"

    for (const cmd of commands) {
      if (cmd.kind === "rect") {
        ctx.fillStyle = rgbToCss(cmd.fillRgb)
        const canvasTopY = PAGE_HEIGHT - (cmd.y + cmd.height)
        ctx.fillRect(
          cmd.x * RASTER_SCALE,
          canvasTopY * RASTER_SCALE,
          cmd.width * RASTER_SCALE,
          cmd.height * RASTER_SCALE
        )
      } else if (cmd.kind === "line") {
        ctx.strokeStyle = rgbToCss(cmd.rgb)
        ctx.lineWidth = cmd.width * RASTER_SCALE
        ctx.beginPath()
        ctx.moveTo(cmd.x1 * RASTER_SCALE, (PAGE_HEIGHT - cmd.y1) * RASTER_SCALE)
        ctx.lineTo(cmd.x2 * RASTER_SCALE, (PAGE_HEIGHT - cmd.y2) * RASTER_SCALE)
        ctx.stroke()
      } else {
        ctx.fillStyle = rgbToCss(cmd.color)
        ctx.font = `${cmd.bold ? "700" : "400"} ${cmd.size * RASTER_SCALE}px "Noto Sans Gujarati", "Noto Sans Variable", "Inter", sans-serif`
        ctx.textAlign = cmd.align === "right" ? "right" : "left"
        ctx.fillText(
          cmd.value,
          cmd.x * RASTER_SCALE,
          (PAGE_HEIGHT - cmd.y) * RASTER_SCALE
        )
      }
    }

    const dataUrl = canvas.toDataURL("image/jpeg", 0.92)
    return {
      bytes: dataUrlToBytes(dataUrl),
      width,
      height,
    }
  }

  private toRasterUnicodeBlob(): Blob {
    const encoder = new TextEncoder()
    const chunks: Uint8Array[] = []
    const offsets: number[] = [0]
    let totalBytes = 0

    const pushBytes = (bytes: Uint8Array) => {
      chunks.push(bytes)
      totalBytes += bytes.length
    }
    const pushStr = (str: string) => pushBytes(encoder.encode(str))

    const pageCount = this.pages.length
    const firstPageObj = 3
    const pageIds: number[] = []
    for (let i = 0; i < pageCount; i++) {
      pageIds.push(firstPageObj + i * 3)
    }

    const renderedPages = this.pages.map((cmds) => this.renderPageToJpegBytes(cmds))

    pushStr("%PDF-1.4\n")

    const recordObj = (fn: () => void) => {
      offsets.push(totalBytes)
      fn()
    }

    recordObj(() =>
      pushStr("1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n")
    )
    recordObj(() =>
      pushStr(
        `2 0 obj\n<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(" ")}] /Count ${pageCount} >>\nendobj\n`
      )
    )

    for (let i = 0; i < pageCount; i++) {
      const pageObjId = firstPageObj + i * 3
      const contentObjId = pageObjId + 1
      const imageObjId = pageObjId + 2
      const img = renderedPages[i]

      const contentStream = `q ${PAGE_WIDTH.toFixed(2)} 0 0 ${PAGE_HEIGHT.toFixed(2)} 0 0 cm /Im0 Do Q\n`
      const contentLen = encoder.encode(contentStream).length

      recordObj(() =>
        pushStr(
          `${pageObjId} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_WIDTH} ${PAGE_HEIGHT}] /Resources << /XObject << /Im0 ${imageObjId} 0 R >> >> /Contents ${contentObjId} 0 R >>\nendobj\n`
        )
      )
      recordObj(() =>
        pushStr(
          `${contentObjId} 0 obj\n<< /Length ${contentLen} >>\nstream\n${contentStream}endstream\nendobj\n`
        )
      )
      recordObj(() => {
        pushStr(
          `${imageObjId} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${img.width} /Height ${img.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${img.bytes.length} >>\nstream\n`
        )
        pushBytes(img.bytes)
        pushStr("\nendstream\nendobj\n")
      })
    }

    const objCount = offsets.length - 1
    const xrefStart = totalBytes
    pushStr(`xref\n0 ${objCount + 1}\n`)
    pushStr("0000000000 65535 f \n")
    for (let i = 1; i <= objCount; i++) {
      pushStr(`${String(offsets[i]).padStart(10, "0")} 00000 n \n`)
    }
    pushStr(
      `trailer\n<< /Size ${objCount + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`
    )

    const merged = new Uint8Array(totalBytes)
    let cursor = 0
    for (const chunk of chunks) {
      merged.set(chunk, cursor)
      cursor += chunk.length
    }

    return new Blob([merged], { type: "application/pdf" })
  }

  private toType1AsciiBlob(): Blob {
    const encoder = new TextEncoder()
    const objects: string[] = []

    const pageCount = this.pages.length
    const fontRegularObj = 3
    const fontBoldObj = 4
    const firstPageObj = 5

    const pageIds: number[] = []
    for (let i = 0; i < pageCount; i++) {
      pageIds.push(firstPageObj + i * 2)
    }

    objects.push("1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n")
    objects.push(
      `2 0 obj\n<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(" ")}] /Count ${pageCount} >>\nendobj\n`
    )
    objects.push(
      `${fontRegularObj} 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>\nendobj\n`
    )
    objects.push(
      `${fontBoldObj} 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>\nendobj\n`
    )

    for (let i = 0; i < pageCount; i++) {
      const pageObjId = firstPageObj + i * 2
      const contentObjId = pageObjId + 1
      const streamLines = this.pages[i].map((cmd) => {
        if (cmd.kind === "rect") {
          const [r, g, b] = cmd.fillRgb
          return `${r.toFixed(3)} ${g.toFixed(3)} ${b.toFixed(3)} rg ${cmd.x.toFixed(2)} ${cmd.y.toFixed(2)} ${cmd.width.toFixed(2)} ${cmd.height.toFixed(2)} re f`
        }
        if (cmd.kind === "line") {
          const [r, g, b] = cmd.rgb
          return `${cmd.width.toFixed(2)} w ${r.toFixed(3)} ${g.toFixed(3)} ${b.toFixed(3)} RG ${cmd.x1.toFixed(2)} ${cmd.y1.toFixed(2)} m ${cmd.x2.toFixed(2)} ${cmd.y2.toFixed(2)} l S`
        }
        const clean = toPdfAscii(cmd.value)
        const [r, g, b] = cmd.color
        const drawX =
          cmd.align === "right"
            ? Math.max(MARGIN_X, cmd.x - estimateTextWidth(clean, cmd.size, cmd.bold))
            : cmd.x
        return `BT /${cmd.bold ? "F2" : "F1"} ${cmd.size} Tf ${r.toFixed(3)} ${g.toFixed(3)} ${b.toFixed(3)} rg 1 0 0 1 ${drawX.toFixed(2)} ${cmd.y.toFixed(2)} Tm (${escapePdfText(clean)}) Tj ET`
      })
      const contentBody = streamLines.join("\n") + "\n"
      const contentLen = encoder.encode(contentBody).length

      objects.push(
        `${pageObjId} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_WIDTH} ${PAGE_HEIGHT}] /Resources << /Font << /F1 ${fontRegularObj} 0 R /F2 ${fontBoldObj} 0 R >> >> /Contents ${contentObjId} 0 R >>\nendobj\n`
      )
      objects.push(
        `${contentObjId} 0 obj\n<< /Length ${contentLen} >>\nstream\n${contentBody}endstream\nendobj\n`
      )
    }

    const parts: Uint8Array[] = []
    const offsets: number[] = [0]
    let totalBytes = 0

    const pushChunk = (str: string) => {
      const bytes = encoder.encode(str)
      parts.push(bytes)
      totalBytes += bytes.length
    }

    pushChunk("%PDF-1.4\n")
    for (const obj of objects) {
      offsets.push(totalBytes)
      pushChunk(obj)
    }

    const xrefStart = totalBytes
    pushChunk(`xref\n0 ${objects.length + 1}\n`)
    pushChunk("0000000000 65535 f \n")
    for (let i = 1; i <= objects.length; i++) {
      pushChunk(`${String(offsets[i]).padStart(10, "0")} 00000 n \n`)
    }
    pushChunk(
      `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`
    )

    const merged = new Uint8Array(totalBytes)
    let cursor = 0
    for (const chunk of parts) {
      merged.set(chunk, cursor)
      cursor += chunk.length
    }

    return new Blob([merged], { type: "application/pdf" })
  }

  toBlob(): Blob {
    if (this.unicodeDetected && typeof document !== "undefined") {
      return this.toRasterUnicodeBlob()
    }
    return this.toType1AsciiBlob()
  }
}

export const PDF_LAYOUT = {
  MARGIN_X,
  PAGE_WIDTH,
  RIGHT_X: PAGE_WIDTH - MARGIN_X,
  CONTENT_WIDTH: PAGE_WIDTH - MARGIN_X * 2,
}

export function triggerFileDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement("a")
  anchor.href = url
  anchor.download = filename
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
