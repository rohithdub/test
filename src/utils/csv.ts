const FORMULA_PREFIX_PATTERN = /^[\t\r\n ]*[=+\-@]|^[\t\r]/

/**
 * Sanitizes a single CSV cell against spreadsheet formula injection and
 * escapes embedded double quotes per RFC 4180.
 */
export function sanitizeCsvCell(value: string): string {
  const neutralized = FORMULA_PREFIX_PATTERN.test(value) ? `'${value}` : value
  const escaped = neutralized.replace(/"/g, '""')
  return `"${escaped}"`
}

export function buildCsv(headers: readonly string[], rows: readonly (readonly string[])[]): string {
  const headerLine = headers.map((cell) => sanitizeCsvCell(String(cell))).join(',')
  const bodyLines = rows.map((row) => row.map((cell) => sanitizeCsvCell(String(cell))).join(','))
  return [headerLine, ...bodyLines].join('\n')
}
