import { describe, expect, it } from 'vitest';
import {
  UNVERIFIED_MARK,
  checkCitations,
  listCitableUrls,
  normalizeSourceUrl,
} from './aiCitationCheck';

const SOURCES = `Question Explanation: <p>According to <a href="https://doi.org/10.1109/FOSE.2007.30" target="_blank">Sjøberg et al. (2007)</a>, the "current" state of practice (2007) shows few empirical studies.</p>
Data Interpretation: see <a href="https://www.springer.com/journal/10664">Empirical Software Engineering Journal</a>.
Data: [{"year": 2019, "count": 12}]`;

describe('normalizeSourceUrl', () => {
  it('treats DOI spellings and URL variants as equal', () => {
    expect(normalizeSourceUrl('https://doi.org/10.1109/FOSE.2007.30')).toBe(
      normalizeSourceUrl('http://dx.doi.org/10.1109/fose.2007.30.')
    );
    expect(normalizeSourceUrl('https://www.springer.com/journal/10664/')).toBe(
      normalizeSourceUrl('http://springer.com/journal/10664')
    );
  });
});

describe('checkCitations', () => {
  it('keeps citations that are in the sources', () => {
    const html =
      '<p>As <a href="https://dx.doi.org/10.1109/fose.2007.30">Sjoberg et al. (2007)</a> predicted, and as Sjøberg et al. (2007) wrote (doi 10.1109/FOSE.2007.30).</p>';
    const { html: out, unverified } = checkCitations(html, SOURCES);
    expect(unverified).toEqual([]);
    expect(out).toBe(html);
  });

  it('unlinks and marks links that are not in the sources', () => {
    const html =
      '<p>See <a href="https://doi.org/10.1145/9999999">Smith, J. (2019). Made up.</a> for details.</p>';
    const { html: out, unverified } = checkCitations(html, SOURCES);
    expect(unverified).toEqual(['https://doi.org/10.1145/9999999']);
    expect(out).not.toContain('href="https://doi.org/10.1145/9999999"');
    expect(out).toContain(
      `Smith, J. (2019). Made up.</span> ${UNVERIFIED_MARK}`
    );
    expect(out).toContain('1 citation in this answer could not be matched');
  });

  it('marks unknown author-year citations, bare DOIs and URLs', () => {
    const html =
      '<p>Smith et al. (2019) and (Jones, 2018) disagree; see 10.1000/xyz123 and https://example.org/paper.</p>';
    const { html: out, unverified } = checkCitations(html, SOURCES);
    expect(unverified).toHaveLength(4);
    expect(out).toContain(`Smith et al. (2019) ${UNVERIFIED_MARK}`);
    expect(out).toContain(`(Jones, 2018) ${UNVERIFIED_MARK}`);
    expect(out).toContain(`10.1000/xyz123 ${UNVERIFIED_MARK}`);
    expect(out).toContain(`https://example.org/paper ${UNVERIFIED_MARK}`);
    expect(out).toContain('4 citations in this answer');
  });

  it('flags a known author with the wrong year', () => {
    const { unverified } = checkCitations(
      '<p>Sjøberg et al. (2012) showed this.</p>',
      SOURCES
    );
    expect(unverified).toEqual(['Sjøberg et al. (2012)']);
  });

  it('does not flag plain years or year ranges', () => {
    const html =
      '<p>In 2019 the target state (2020–2025) was met; Experiments rose in the 2010s.</p>';
    expect(checkCitations(html, SOURCES).html).toBe(html);
  });

  it('is stable when an answer is checked again (cached answers)', () => {
    const html =
      '<p>See <a href="https://doi.org/10.1145/9999999">Smith et al. (2019)</a>. Also Brown et al. (2020).</p>';
    const once = checkCitations(html, SOURCES).html;
    const twice = checkCitations(once, SOURCES).html;
    expect(twice).toBe(once);
    expect(twice.split(UNVERIFIED_MARK)).toHaveLength(3);
    expect(twice).toContain('2 citations in this answer');
  });
});

describe('listCitableUrls', () => {
  it('lists each source URL once', () => {
    expect(
      listCitableUrls(`${SOURCES} https://doi.org/10.1109/FOSE.2007.30`)
    ).toEqual([
      'https://doi.org/10.1109/FOSE.2007.30',
      'https://www.springer.com/journal/10664',
    ]);
  });
});
