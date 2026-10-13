/**
 * CSV / Excel Export Utility for SunuPost
 * Designed to ensure full compatibility with Microsoft Excel (Windows & Mac),
 * LibreOffice, and Google Sheets, preserving French accents with UTF-8 BOM (\uFEFF)
 * and semicolons as standard European / African separators.
 */

export function sanitizeCsvField(value: any): string {
  if (value === null || value === undefined) {
    return '""';
  }
  const str = String(value).trim();
  // Escape internal double quotes by doubling them
  const escaped = str.replace(/"/g, '""');
  return `"${escaped}"`;
}

export function exportToCsv(filename: string, headers: string[], rows: (string | number | boolean | null | undefined)[][]): void {
  // Semicolon separator for European/African Excel standards
  const separator = ';';
  
  const headerLine = headers.map(sanitizeCsvField).join(separator);
  const dataLines = rows.map(row => row.map(sanitizeCsvField).join(separator));
  
  // Prepend UTF-8 BOM \uFEFF so Excel automatically opens UTF-8 without garbled accents
  const csvContent = '\uFEFF' + [headerLine, ...dataLines].join('\r\n');
  
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename.endsWith('.csv') ? filename : `${filename}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
