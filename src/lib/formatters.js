/**
 * Strips seed/test bracket prefixes like [DEMO] or [TEST QA] for clean citizen & staff UI presentation.
 */
export function cleanOutageTitle(title) {
  if (!title) return '';
  return String(title)
    .replace(/^\[(DEMO|TEST|TEST\s*QA)\]\s*/i, '')
    .trim();
}

/**
 * Strips [DEMO UPDATE] / [TEST UPDATE] prefixes in timeline updates.
 */
export function cleanUpdateMessage(message) {
  if (!message) return '';
  return String(message)
    .replace(/^\[(DEMO|TEST)\s*UPDATE\]\s*/i, '')
    .trim();
}

export function formatIndianDateTime(dateStr, style = 'medium') {
  if (!dateStr) return 'N/A';
  try {
    return new Date(dateStr).toLocaleString('en-IN', {
      dateStyle: style,
      timeStyle: 'short',
      timeZone: 'Asia/Kolkata',
    });
  } catch {
    return dateStr;
  }
}

