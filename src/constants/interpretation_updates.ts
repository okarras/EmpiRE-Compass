/**
 * Question texts (interpretations, analysis notes, chart headings) are stored in
 * Firestore, not in the repo constants. This file is the repo-side source of truth
 * for the text corrections needed after the 2026-10-05 data snapshot.
 *
 * `applyInterpretationUpdates` applies every `find` -> `replace` to the questions
 * when they are loaded (see `CRUDQuestions.getQuestions`), so the app shows the
 * corrected text even before the stored Firestore documents are edited. Each
 * replacement is a no-op once the stored text is already correct, and no `replace`
 * contains its own `find`, so applying the list repeatedly is safe.
 */
export const INTERPRETATION_SNAPSHOT_DATE = '2026-10-05';

export const INTERPRETATION_SNAPSHOT_NOTE = `Interpretations reflect the ORKG data snapshot of ${INTERPRETATION_SNAPSHOT_DATE}.`;

/** Dotted path of a text field on a stored question document. */
export type QuestionTextField =
  | 'dataAnalysisInformation.dataInterpretation'
  | 'dataAnalysisInformation.dataAnalysis'
  | 'chartSettings.heading'
  | 'chartSettings.detailedChartHeading';

export interface InterpretationUpdate {
  templateId: 'R186491' | 'R1544125';
  questionId: number;
  /** Defaults to `dataAnalysisInformation.dataInterpretation`. */
  field?: QuestionTextField;
  find: string;
  replace: string;
}

export const INTERPRETATION_UPDATES: InterpretationUpdate[] = [
  // R186491 Q2/Q4: data analysis counts (503 + 105 + 117 + 380 of 581 papers)
  ...[2, 4].flatMap((questionId) =>
    [
      [
        'descriptive statistics</em> (671 times)',
        'descriptive statistics</em> (503 times)',
      ],
      [
        'inferential statistics</em> (125 times)',
        'inferential statistics</em> (105 times)',
      ],
      [
        'machine learning</em> (153 times)',
        'machine learning</em> (117 times)',
      ],
      ['(579 times)', '(380 times)'],
    ].map(([find, replace]) => ({
      templateId: 'R186491' as const,
      questionId,
      find,
      replace,
    }))
  ),
  // R186491 Q4: data collection counts. Every method row counts, as in the
  // EmpiRE-Analysis notebook (978 rows). Reverts an earlier per-paper dedup
  // (889 combinations) that had already been applied to the stored text.
  ...[
    ['<em>case study</em> (230 times)', '<em>case study</em> (242 times)'],
    ['<em>experiment</em> (141 times)', '<em>experiment</em> (155 times)'],
    ['<em>survey</em> (108 times)', '<em>survey</em> (116 times)'],
    [
      '<em>secondary research</em> (111 times)',
      '<em>secondary research</em> (116 times)',
    ],
    ['<em>interview</em> (103 times)', '<em>interview</em> (110 times)'],
    [
      '<em>others</em> as a default category (186 times)',
      '<em>others</em> as a default category (229 times)',
    ],
  ].map(([find, replace]) => ({
    templateId: 'R186491' as const,
    questionId: 4,
    find,
    replace,
  })),
  // R186491 Q15: combined collection + analysis methods, outer merge of both
  // queries as in the notebook (611 papers)
  {
    templateId: 'R186491',
    questionId: 15,
    find: 'three (29.3%) to four (22.6%)',
    replace: 'three (29.1%) to four (22.4%)',
  },
  // NLP4RE
  {
    templateId: 'R1544125',
    questionId: 1,
    find: 'Accuracy</strong> (10; 8.8%)',
    replace: 'Accuracy</strong> (10; 8.6%)',
  },
  {
    templateId: 'R1544125',
    questionId: 7,
    find: 'Information Extraction follows with 19 datasets',
    replace: 'Information Extraction follows with 20 datasets',
  },
  {
    templateId: 'R1544125',
    questionId: 2,
    find: 'only 7 out of 50 made',
    replace: 'only 7 out of 48 made',
  },
  {
    templateId: 'R1544125',
    questionId: 5,
    find: '29 out of 50 NLP4RE ID Cards',
    replace: '29 out of 48 NLP4RE ID Cards',
  },
  {
    templateId: 'R1544125',
    questionId: 6,
    find: '29 out of 50 NLP4RE ID Cards',
    replace: '29 out of 48 NLP4RE ID Cards',
  },
  // R186491 Q1: decade averages of the yearly rates (paper-level, 777 papers).
  // 1993-1999 (48.6) and 2020-2025 (95.0) and all ranges are unchanged.
  {
    templateId: 'R186491',
    questionId: 1,
    find: '<td class="tg-c3ow">69.2</td>',
    replace: '<td class="tg-c3ow">69.6</td>',
  },
  {
    templateId: 'R186491',
    questionId: 1,
    find: '<td class="tg-c3ow">85.2</td>',
    replace: '<td class="tg-c3ow">85.3</td>',
  },
  // R186491 Q15/Q16: the charts count data collection and data analysis methods
  // together (outer merge of both queries), not data collection alone.
  {
    templateId: 'R186491',
    questionId: 15,
    field: 'chartSettings.heading',
    find: 'empirical methods for data collection',
    replace: 'empirical methods (data collection and data analysis combined)',
  },
  {
    templateId: 'R186491',
    questionId: 16,
    field: 'chartSettings.heading',
    find: 'empirical methods for data collection per year',
    replace:
      'empirical methods (data collection and data analysis combined) per year',
  },
  {
    templateId: 'R186491',
    questionId: 16,
    field: 'chartSettings.detailedChartHeading',
    find: '{label} for data collection per year',
    replace: '{label} (data collection and data analysis combined) per year',
  },
  // NLP4RE Q10: points are de-duplicated and spread with a fixed, deterministic
  // offset (Query10DataProcessingFunction), not random noise.
  {
    templateId: 'R1544125',
    questionId: 10,
    field: 'dataAnalysisInformation.dataAnalysis',
    find: 'A jitter plot (scatter plot with random noise added to the x-axis) was used to visualize the number of annotators for each NLP task. This visualization technique helps prevent overplotting when multiple studies report the same number of annotators, allowing us to see the density of data points.',
    replace:
      'A jitter plot was used to visualize the number of annotators for each NLP task. The query returns one row per annotator assignment, expertise, and identity label, so the same data point can appear several times; we therefore keep each unique combination of contribution, NLP task, and number of annotators once. Within each NLP task, these points are spread evenly across a fixed horizontal band around the task position (a deterministic offset, not random noise), so the plot is identical on every render. This prevents overplotting when multiple studies report the same number of annotators and shows the density of data points.',
  },
];

type QuestionDoc = Record<string, unknown>;

const DEFAULT_FIELD: QuestionTextField =
  'dataAnalysisInformation.dataInterpretation';

const replaceInText = (
  value: unknown,
  find: string,
  replace: string
): unknown => {
  if (typeof value === 'string') return value.split(find).join(replace);
  if (Array.isArray(value)) {
    return value.map((v) =>
      typeof v === 'string' ? v.split(find).join(replace) : v
    );
  }
  return value;
};

/**
 * Return copies of `questions` with every update for `templateId` applied.
 * Questions without a matching `id`, or fields that are missing, are left as is.
 */
export const applyInterpretationUpdates = <T>(
  questions: T[],
  templateId: string,
  updates: InterpretationUpdate[] = INTERPRETATION_UPDATES
): T[] => {
  const relevant = updates.filter((u) => u.templateId === templateId);
  if (relevant.length === 0) return questions;

  return questions.map((question) => {
    if (!question || typeof question !== 'object') return question;
    const doc = question as QuestionDoc;
    const forQuestion = relevant.filter((u) => Number(doc.id) === u.questionId);
    if (forQuestion.length === 0) return question;

    const updated: QuestionDoc = { ...doc };
    for (const { field = DEFAULT_FIELD, find, replace } of forQuestion) {
      const [parentKey, childKey] = field.split('.');
      const parent = updated[parentKey];
      if (!parent || typeof parent !== 'object') continue;
      const parentCopy = { ...(parent as QuestionDoc) };
      parentCopy[childKey] = replaceInText(parentCopy[childKey], find, replace);
      updated[parentKey] = parentCopy;
    }
    return updated as T;
  });
};
