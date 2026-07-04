// ─────────────────────────────────────────────────────────────────────────────
// simple-pdf — builds a minimal, valid, single-page PDF from plain text lines
// without pulling in a PDF-rendering dependency. Good enough for a bundled
// README inside generated white-label ZIPs.
// ─────────────────────────────────────────────────────────────────────────────

function escapePdfText(text: string): string {
  return text.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)")
}

export function buildSimplePdf(title: string, lines: string[]): Buffer {
  const fontSize = 11
  const leading = 16
  let y = 730

  const content: string[] = [
    `BT /F1 18 Tf 50 770 Td (${escapePdfText(title)}) Tj ET`,
  ]

  for (const raw of lines) {
    const line = raw.length > 95 ? raw.slice(0, 95) : raw
    if (y < 50) break // single page is enough for a README summary
    content.push(`BT /F1 ${fontSize} Tf 50 ${y} Td (${escapePdfText(line)}) Tj ET`)
    y -= leading
  }

  const streamBody = content.join("\n")

  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /Resources << /Font << /F1 5 0 R >> >> /MediaBox [0 0 612 792] /Contents 4 0 R >>",
    `<< /Length ${streamBody.length} >>\nstream\n${streamBody}\nendstream`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
  ]

  let pdf = "%PDF-1.4\n"
  const offsets: number[] = []

  objects.forEach((obj, i) => {
    offsets.push(pdf.length)
    pdf += `${i + 1} 0 obj\n${obj}\nendobj\n`
  })

  const xrefStart = pdf.length
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`
  offsets.forEach((off) => {
    pdf += `${String(off).padStart(10, "0")} 00000 n \n`
  })
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`

  return Buffer.from(pdf, "latin1")
}
