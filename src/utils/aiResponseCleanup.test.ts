import { describe, expect, it } from 'vitest';
import {
  cleanAiHtmlResponse,
  splitAiChartCode,
  stripEchoedQuestion,
  stripPromptLeaks,
} from './aiResponseCleanup';

describe('stripPromptLeaks', () => {
  it('removes an echoed "User Question:" line at the start', () => {
    expect(
      stripPromptLeaks(
        'User Question: How has the proportion evolved?\n<p>It increased.</p>'
      )
    ).toBe('<p>It increased.</p>');
  });

  it('removes an echoed label wrapped in a paragraph', () => {
    expect(
      stripPromptLeaks(
        '<p><strong>User Question:</strong> How has it evolved?</p>\n<p>It increased.</p>'
      )
    ).toBe('<p>It increased.</p>');
  });

  it('keeps answers that merely mention questions', () => {
    const html =
      '<h2>Question Overview</h2><p>The user question is about trends.</p>';
    expect(stripPromptLeaks(html)).toBe(html);
  });
});

describe('cleanAiHtmlResponse', () => {
  it('strips the echo and converts markdown links', () => {
    expect(
      cleanAiHtmlResponse(
        'User Question: why?\nSee [Sjøberg et al. (2007)](https://doi.org/10.1109/FOSE.2007.30).'
      )
    ).toBe(
      'See <a href="https://doi.org/10.1109/FOSE.2007.30" target="_blank" rel="noopener noreferrer">Sjøberg et al. (2007)</a>.'
    );
  });
});

describe('stripEchoedQuestion', () => {
  it('only removes the label at the very start', () => {
    expect(stripEchoedQuestion('User Question: x\n<p>a</p>')).toBe('<p>a</p>');
    expect(stripEchoedQuestion('<p>a</p>\nUser Question: x')).toBe(
      '<p>a</p>\nUser Question: x'
    );
  });
});

describe('splitAiChartCode', () => {
  it('extracts fenced chart code and cleans the prose', () => {
    const raw =
      'User Question: chart?\n<p>Trend rises.</p>\n```javascript\nconst config = { type: "bar" };\nreturn config;\n```\n<p>Done.</p>\n```js\nreturn { type: "line" };\n```';
    const { prose, codeBlocks } = splitAiChartCode(raw);
    expect(codeBlocks).toEqual([
      'const config = { type: "bar" };\nreturn config;',
      'return { type: "line" };',
    ]);
    expect(prose).toBe('<p>Trend rises.</p>\n\n<p>Done.</p>');
    expect(new Function('inputData', codeBlocks[0])([])).toEqual({
      type: 'bar',
    });
  });

  it('returns no code when there is none', () => {
    expect(splitAiChartCode('<p>No chart.</p>')).toEqual({
      prose: '<p>No chart.</p>',
      codeBlocks: [],
    });
  });
});
