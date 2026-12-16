// Small wikitext helpers for the fact-check script.

/** Removes refs, comments and markup, keeping link text. */
export function clean(s: string) {
  return s
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<ref[^>]*\/>/g, "")
    .replace(/<ref[\s\S]*?<\/ref>/g, "")
    .replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, "$1")
    .replace(/<br\s*\/?>/gi, "\n");
}

/** Reads the top-level `| key = value` fields of the first infobox (values may span lines). */
export function infobox(text: string): Record<string, string> {
  const start = text.search(/\{\{\s*Infobox/i);
  if (start < 0) return {};
  // Find the infobox's closing braces by counting nesting.
  let depth = 0, end = text.length;
  for (let i = start; i < text.length - 1; i++) {
    if (text[i] === "{" && text[i + 1] === "{") { depth++; i++; }
    else if (text[i] === "}" && text[i + 1] === "}") { depth--; i++; if (depth === 0) { end = i + 1; break; } }
  }
  const body = clean(text.slice(start, end));
  const out: Record<string, string> = {};
  let key: string | null = null;
  for (const line of body.split("\n")) {
    const m = line.match(/^\s*\|\s*([a-z_ ]+?)\s*=(.*)$/i);
    if (m) { key = m[1].toLowerCase().replace(/ /g, "_"); out[key] = m[2]; }
    else if (key) out[key] += "\n" + line;
  }
  return out;
}

/** Four-digit years 1950–2029 found in a field. */
export const years = (s: string) => [...new Set((s.match(/\b(19[5-9]\d|20[0-2]\d)\b/g) ?? []).map(Number))];

/** Person names from a founders field like "{{ubl|A|B}}", "* A\n* B" or "A, B and C". */
export function names(s: string) {
  return [
    ...new Set(
      clean(s)
        .replace(/\{\{\s*(?:ubl|unbulleted list|plainlist|flatlist|hlist|nowrap)\s*\|?/gi, "")
        .replace(/[{}]/g, "")
        .replace(/\([^)]*\)/g, "")
        .split(/\n|\||\*|,|;|\band\b|&/)
        .map((x) => x.replace(/'''?/g, "").trim())
        .filter((x) => x.length >= 3 && x.length <= 60 && /^[\p{L}][\p{L} .'-]+$/u.test(x) && !/=/.test(x)),
    ),
  ];
}
