/**
 * Check the citations in an AI assistant answer against the sources that were
 * actually given to the model (question texts, interpretation, data).
 *
 * The model is told to cite only those sources. This is the enforcement step:
 * - links whose URL is not one of the sources are unlinked and marked,
 * - bare DOIs / URLs that are not one of the sources are marked,
 * - author-year citations ("Smith et al. (2019)", "(Smith, 2019)") whose author
 *   and year do not appear together in the sources are marked,
 * and a short note is appended when anything was marked.
 */

const MARK_OPEN = '<span class="ai-citation-unverified">';
const UNLINKED_OPEN = '<span class="ai-citation-unlinked">';

export const UNVERIFIED_MARK = `${MARK_OPEN}[unverified]</span>`;

export const UNVERIFIED_NOTE_CLASS = 'ai-citation-note';

export interface CitationCheckResult {
  html: string;
  unverified: string[];
}

const TRAILING_PUNCT = /[.,;:!?)\]}'"’”]+$/;

const URL_PATTERN = /https?:\/\/[^\s"'<>]+/gi;
const DOI_PATTERN = /\b10\.\d{4,9}\/[^\s"'<>]+/gi;

const normalizeDoi = (doi: string) =>
  `doi:${decodeSafe(doi).replace(TRAILING_PUNCT, '').toLowerCase()}`;

function decodeSafe(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

/** Normalize a URL (or DOI URL) so equivalent spellings compare equal. */
export const normalizeSourceUrl = (raw: string): string => {
  const url = raw.trim().replace(/&amp;/g, '&').replace(TRAILING_PUNCT, '');
  const doiMatch = url.match(/^(?:https?:\/\/)?(?:dx\.)?doi\.org\/(.+)$/i);
  if (doiMatch) return normalizeDoi(doiMatch[1]);
  return url
    .replace(/^https?:\/\//i, '')
    .replace(/^www\./i, '')
    .replace(/\/+$/, '')
    .toLowerCase();
};

/** All URLs and DOIs that appear in the given source text, normalized. */
export const extractAllowedSources = (sourceText: string): Set<string> => {
  const allowed = new Set<string>();
  for (const url of sourceText.match(URL_PATTERN) ?? []) {
    allowed.add(normalizeSourceUrl(url));
  }
  for (const doi of sourceText.match(DOI_PATTERN) ?? []) {
    allowed.add(normalizeDoi(doi));
  }
  return allowed;
};

/** Human-readable list of the citable URLs in the source text (deduplicated). */
export const listCitableUrls = (sourceText: string): string[] => {
  const seen = new Set<string>();
  const urls: string[] = [];
  for (const raw of sourceText.match(URL_PATTERN) ?? []) {
    const url = raw.replace(/&amp;/g, '&').replace(TRAILING_PUNCT, '');
    const key = normalizeSourceUrl(url);
    if (!seen.has(key)) {
      seen.add(key);
      urls.push(url);
    }
  }
  return urls;
};

const foldText = (value: string) =>
  value
    .replace(/<[^>]+>/g, ' ')
    .replace(/[øØ]/g, 'o')
    .replace(/[æÆ]/g, 'ae')
    .replace(/ß/g, 'ss')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();

/** True when `surname` and `year` occur close together in the source text. */
const authorYearInSources = (
  foldedSources: string,
  surname: string,
  year: string
): boolean => {
  const name = foldText(surname);
  let index = foldedSources.indexOf(name);
  while (index !== -1) {
    const window = foldedSources.slice(
      Math.max(0, index - 200),
      index + name.length + 200
    );
    if (window.includes(year)) return true;
    index = foldedSources.indexOf(name, index + name.length);
  }
  return false;
};

const NAME = "[A-Z\\u00C0-\\u024F][\\p{L}'’-]+";
const AUTHOR_YEAR_PATTERNS: RegExp[] = [
  // Smith et al. (2019) / Smith et al., 2019 / Smith et al. 2019
  new RegExp(
    `\\b(${NAME})\\s+et\\s+al\\.?,?\\s*\\(?((?:19|20)\\d{2})[a-z]?\\)?`,
    'gu'
  ),
  // Smith and Jones (2019) / Smith & Jones (2019)
  new RegExp(
    `\\b(${NAME})\\s+(?:and|&|&amp;)\\s+${NAME}\\s*\\(((?:19|20)\\d{2})[a-z]?\\)`,
    'gu'
  ),
  // (Smith, 2019) / (Smith 2019) / (Smith and Jones, 2019)
  new RegExp(
    `\\((${NAME})(?:\\s+(?:and|&|&amp;)\\s+${NAME})?,?\\s+((?:19|20)\\d{2})[a-z]?\\)`,
    'gu'
  ),
  // Smith (2019)
  new RegExp(`\\b(${NAME})\\s+\\(((?:19|20)\\d{2})[a-z]?\\)`, 'gu'),
];

const ANCHOR_PATTERN =
  /<a\b[^>]*?\bhref\s*=\s*(["'])(.*?)\1[^>]*>([\s\S]*?)<\/a>/gi;

/**
 * Mark every citation in `html` that is not backed by `sourceText`.
 * `sourceText` should be the full context the model was given.
 */
export const checkCitations = (
  html: string,
  sourceText: string
): CitationCheckResult => {
  if (!html) return { html, unverified: [] };
  html = stripCitationNote(html);

  const allowed = extractAllowedSources(sourceText);
  const foldedSources = foldText(sourceText);
  const unverified: string[] = [];

  // 1. Links: keep only those pointing at a source; unlink and mark the rest.
  let result = html.replace(
    ANCHOR_PATTERN,
    (anchor, _quote, href: string, inner: string) => {
      if (!/^https?:\/\//i.test(href.trim())) return anchor;
      if (allowed.has(normalizeSourceUrl(href))) return anchor;
      unverified.push(href);
      return `${UNLINKED_OPEN}${inner}</span> ${UNVERIFIED_MARK}`;
    }
  );

  // 2. Text outside tags and outside the remaining (verified) links.
  //    Text inside our own mark / unlinked spans was handled already.
  const parts = result.split(/(<[^>]+>)/);
  let anchorDepth = 0;
  let skipSpanDepth = 0;
  for (let i = 0; i < parts.length; i++) {
    const part = parts[i];
    if (part.startsWith('<')) {
      if (skipSpanDepth > 0) {
        if (/^<span\b/i.test(part)) skipSpanDepth++;
        else if (/^<\/span>/i.test(part)) skipSpanDepth--;
      } else if (part === MARK_OPEN || part === UNLINKED_OPEN) {
        skipSpanDepth = 1;
      } else if (/^<a\b/i.test(part)) anchorDepth++;
      else if (/^<\/a>/i.test(part)) anchorDepth = Math.max(0, anchorDepth - 1);
      continue;
    }
    if (anchorDepth > 0 || skipSpanDepth > 0 || !part.trim()) continue;

    const flagged: { start: number; end: number; label: string }[] = [];
    const overlaps = (start: number, end: number) =>
      flagged.some((f) => start < f.end && end > f.start);

    for (const match of part.matchAll(URL_PATTERN)) {
      const url = match[0].replace(TRAILING_PUNCT, '');
      const start = match.index ?? 0;
      if (!allowed.has(normalizeSourceUrl(url))) {
        flagged.push({ start, end: start + url.length, label: url });
      } else {
        flagged.push({ start, end: start + url.length, label: '' });
      }
    }
    for (const match of part.matchAll(DOI_PATTERN)) {
      const doi = match[0].replace(TRAILING_PUNCT, '');
      const start = match.index ?? 0;
      const end = start + doi.length;
      if (overlaps(start, end)) continue;
      flagged.push({
        start,
        end,
        label: allowed.has(normalizeDoi(doi)) ? '' : doi,
      });
    }
    for (const pattern of AUTHOR_YEAR_PATTERNS) {
      for (const match of part.matchAll(pattern)) {
        const start = match.index ?? 0;
        const end = start + match[0].length;
        if (overlaps(start, end)) continue;
        const [, surname, year] = match;
        flagged.push({
          start,
          end,
          label: authorYearInSources(foldedSources, surname, year)
            ? ''
            : match[0],
        });
      }
    }

    // A citation at the end of this text that is directly followed by a mark
    // was flagged by an earlier check (e.g. a cached answer).
    const alreadyMarked = (f: { end: number }) =>
      parts[i + 1] === MARK_OPEN && part.slice(f.end).trim() === '';
    const toMark = flagged
      .filter((f) => f.label && !alreadyMarked(f))
      .sort((a, b) => b.end - a.end);
    if (toMark.length === 0) continue;

    let text = part;
    for (const f of toMark) {
      unverified.push(f.label);
      text = `${text.slice(0, f.end)} ${UNVERIFIED_MARK}${text.slice(f.end)}`;
    }
    parts[i] = text;
  }
  result = parts.join('');

  // Count marks in the result so marks kept from an earlier check are included.
  const count = result.split(MARK_OPEN).length - 1;
  if (count > 0) {
    result += `\n<p class="${UNVERIFIED_NOTE_CLASS}"><em>${count} citation${
      count === 1 ? '' : 's'
    } in this answer could not be matched to the sources on this page and ${
      count === 1 ? 'is' : 'are'
    } marked [unverified].</em></p>`;
  }

  return { html: result, unverified };
};

/** Remove a previous check's note so an answer can be re-checked cleanly. */
export const stripCitationNote = (html: string): string =>
  html.replace(
    new RegExp(`\\n?<p class="${UNVERIFIED_NOTE_CLASS}">[\\s\\S]*?</p>`, 'g'),
    ''
  );
