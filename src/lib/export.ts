import ExcelJS from 'exceljs'
import PDFDocument from 'pdfkit'

export type Table = { title: string; columns: string[]; rows: (string | number | null)[][] }
export type Format = 'csv' | 'xlsx' | 'pdf'

/** Spreadsheet formula-injection guard: cells starting with = + - @ are prefixed so Excel/Sheets never evaluate them. */
const safe = (v: string | number | null): string | number => (v === null || v === undefined ? '' : typeof v === 'number' ? v : /^[=+\-@\t\r]/.test(v) ? `'${v}` : v)

export function toCsv(tables: Table[]) {
  const esc = (v: string | number) => { const s = String(v); return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s }
  return '\uFEFF' + tables.map((t) => [t.title, t.columns.map(esc).join(','), ...t.rows.map((r) => r.map((c) => esc(safe(c))).join(','))].join('\r\n')).join('\r\n\r\n')
}

export async function toXlsx(tables: Table[]) {
  const wb = new ExcelJS.Workbook(); wb.creator = 'AFRIVIA INC.'
  for (const [i, t] of tables.entries()) {
    const ws = wb.addWorksheet((t.title.replace(/[\\/?*[\]:]/g, ' ').slice(0, 28) || `Sheet ${i + 1}`))
    ws.addRow(t.columns).font = { bold: true }
    for (const r of t.rows) ws.addRow(r.map(safe))
    ws.columns.forEach((c) => { c.width = 22 })
  }
  return Buffer.from(await wb.xlsx.writeBuffer())
}

export function toPdf(heading: string, tables: Table[]) {
  return new Promise<Buffer>((resolve, reject) => {
    try {
      const doc = new PDFDocument({ size: 'A4', layout: 'landscape', margin: 36 }); const chunks: Buffer[] = []
      doc.on('data', (c: Buffer) => chunks.push(c)); doc.on('end', () => resolve(Buffer.concat(chunks)))
      doc.fontSize(16).fillColor('#0B2545').text(`AFRIVIA INC. — ${heading}`); doc.fontSize(8).fillColor('#666').text(`Generated ${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC`).moveDown()
      for (const t of tables) {
        doc.fontSize(11).fillColor('#0B2545').text(t.title).moveDown(0.3)
        const w = (doc.page.width - 72) / Math.max(1, t.columns.length)
        const row = (cells: (string | number)[], bold: boolean) => {
          if (doc.y > doc.page.height - 60) doc.addPage()
          const y = doc.y; let h = 12
          cells.forEach((c, i) => { doc.font(bold ? 'Helvetica-Bold' : 'Helvetica').fontSize(7).fillColor('#111'); h = Math.max(h, doc.heightOfString(String(c), { width: w - 4 })); doc.text(String(c), 36 + i * w, y, { width: w - 4 }) })
          doc.y = y + h + 3
        }
        row(t.columns, true); t.rows.forEach((r) => row(r.map((c) => (c === null ? '' : c)), false)); doc.moveDown()
      }
      doc.end()
    } catch (e) { reject(e) }
  })
}

export async function respond(format: Format, filename: string, heading: string, tables: Table[]) {
  const body = format === 'csv' ? toCsv(tables) : format === 'xlsx' ? await toXlsx(tables) : await toPdf(heading, tables)
  const type = { csv: 'text/csv; charset=utf-8', xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', pdf: 'application/pdf' }[format]
  return new Response(typeof body === 'string' ? body : new Uint8Array(body), { headers: { 'Content-Type': type, 'Content-Disposition': `attachment; filename="${filename}.${format}"`, 'Cache-Control': 'private, no-store' } })
}
