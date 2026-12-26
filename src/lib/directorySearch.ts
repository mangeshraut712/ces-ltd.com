export function normalizeDirectoryText(text: string) {
  return text.trim().replace(/\s+/g, ' ').toLowerCase();
}
