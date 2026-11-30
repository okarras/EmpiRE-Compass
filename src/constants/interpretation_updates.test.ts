import { describe, expect, it } from 'vitest';
import {
  INTERPRETATION_UPDATES,
  applyInterpretationUpdates,
} from './interpretation_updates';

describe('INTERPRETATION_UPDATES', () => {
  it('never contains its own find text in the replacement (idempotent)', () => {
    for (const u of INTERPRETATION_UPDATES) {
      expect(u.replace.includes(u.find), u.find).toBe(false);
    }
  });
});

describe('applyInterpretationUpdates', () => {
  const q1Table = (a: string, b: string) =>
    `<td class="tg-c3ow">48.6</td><td class="tg-c3ow">${a}</td><td class="tg-c3ow">${b}</td><td class="tg-c3ow">95.0</td>`;

  it('corrects the Q1 decade averages and is stable when applied twice', () => {
    const stored = [
      {
        id: 1,
        uid: 'query_1',
        dataAnalysisInformation: {
          dataInterpretation: q1Table('69.2', '85.2'),
        },
      },
    ];
    const once = applyInterpretationUpdates(stored, 'R186491');
    const twice = applyInterpretationUpdates(once, 'R186491');

    const expected = q1Table('69.6', '85.3');
    expect(once[0].dataAnalysisInformation.dataInterpretation).toBe(expected);
    expect(twice[0].dataAnalysisInformation.dataInterpretation).toBe(expected);
    // input is not mutated
    expect(stored[0].dataAnalysisInformation.dataInterpretation).toBe(
      q1Table('69.2', '85.2')
    );
  });

  it('retitles the Q16 main and detailed charts as combined counts', () => {
    const [q16] = applyInterpretationUpdates(
      [
        {
          id: 16,
          chartSettings: {
            heading:
              'number of papers using X empirical methods for data collection per year grouped by number of empirical methods',
            detailedChartHeading:
              'number of papers using {label} for data collection per year',
            height: 400,
          },
        },
      ],
      'R186491'
    );
    expect(q16.chartSettings.heading).toBe(
      'number of papers using X empirical methods (data collection and data analysis combined) per year grouped by number of empirical methods'
    );
    expect(q16.chartSettings.detailedChartHeading).toBe(
      'number of papers using {label} (data collection and data analysis combined) per year'
    );
    expect(q16.chartSettings.height).toBe(400);
  });

  it('describes the NLP4RE Q10 offset as fixed, not random', () => {
    const [q10] = applyInterpretationUpdates(
      [
        {
          id: 10,
          dataAnalysisInformation: {
            dataAnalysis:
              'A jitter plot (scatter plot with random noise added to the x-axis) was used to visualize the number of annotators for each NLP task. This visualization technique helps prevent overplotting when multiple studies report the same number of annotators, allowing us to see the density of data points.',
          },
        },
      ],
      'R1544125'
    );
    const text = q10.dataAnalysisInformation.dataAnalysis;
    expect(text).not.toContain('random noise added');
    expect(text).toContain('fixed horizontal band');
    expect(text).toContain('unique combination of contribution');
  });

  it('only touches the matching template and question', () => {
    const other = [
      {
        id: 1,
        dataAnalysisInformation: {
          dataInterpretation: q1Table('69.2', '85.2'),
        },
      },
    ];
    expect(applyInterpretationUpdates(other, 'R1544125')).toEqual(other);
    expect(
      applyInterpretationUpdates([{ id: 2, uid: 'x' }], 'R186491')
    ).toEqual([{ id: 2, uid: 'x' }]);
  });

  it('handles array-valued interpretations and missing fields', () => {
    const [q] = applyInterpretationUpdates(
      [
        {
          id: 1,
          dataAnalysisInformation: {
            dataInterpretation: [q1Table('69.2', '85.2'), 'second tab'],
          },
        },
        { id: 16 },
      ],
      'R186491'
    );
    expect(q.dataAnalysisInformation?.dataInterpretation).toEqual([
      q1Table('69.6', '85.3'),
      'second tab',
    ]);
  });
});
