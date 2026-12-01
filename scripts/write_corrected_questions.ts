/**
 * Build the question data used by the static exports (exports/), with the
 * text corrections from src/constants/interpretation_updates.ts applied, so the
 * exports match what the app shows.
 *
 * Output uses the Firebase backup layout ({ Templates: [{ ...meta, Questions }] })
 * that scripts/generate_erp_chart_images.ts and scripts/export_erp_questions_pdf.py
 * read.
 *
 * Usage:
 *   npx tsx scripts/write_corrected_questions.ts \
 *     [--base public/backups/firebase-backup-2026-03-30T08-56-42-479Z.json] \
 *     [--questions backups/firestore-questions-<date>.json] \
 *     [--out exports/erp-questions-corrected.json]
 *
 * --base       Firebase backup that supplies template metadata (and questions
 *              when --questions is not given).
 * --questions  Newer Firestore questions snapshot
 *              ({ templates: { <templateId>: { <docId>: question } } }), as
 *              written by backend/scripts/apply-question-corrections.ts.
 *
 * Export pipeline:
 *   npx tsx scripts/write_corrected_questions.ts --questions <snapshot>
 *   npx tsx scripts/generate_erp_chart_images.ts --backup exports/erp-questions-corrected.json
 *   python scripts/render_erp_chart_pngs.py
 *   python scripts/export_erp_questions_pdf.py --backup exports/erp-questions-corrected.json
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { applyInterpretationUpdates } from '../src/constants/interpretation_updates';

type Doc = Record<string, unknown>;

const argValue = (flag: string, fallback: string): string => {
  const i = process.argv.indexOf(flag);
  return i !== -1 && process.argv[i + 1] ? process.argv[i + 1] : fallback;
};

const basePath = resolve(
  argValue(
    '--base',
    'public/backups/firebase-backup-2026-03-30T08-56-42-479Z.json'
  )
);
const questionsPath = argValue('--questions', '');
const outPath = resolve(
  argValue('--out', 'exports/erp-questions-corrected.json')
);

const base = JSON.parse(readFileSync(basePath, 'utf8')) as {
  Templates?: Doc[];
};
const snapshot = questionsPath
  ? (JSON.parse(readFileSync(resolve(questionsPath), 'utf8')) as {
      exportedAt?: string;
      templates?: Record<string, Record<string, Doc>>;
    })
  : null;

const templates = (base.Templates ?? []).map((template) => {
  const templateId = String(template.id);
  const fromSnapshot = snapshot?.templates?.[templateId];
  const questions = fromSnapshot
    ? Object.values(fromSnapshot)
    : ((template.Questions as Doc[] | undefined) ?? []);
  const corrected = applyInterpretationUpdates(questions, templateId).sort(
    (a, b) => Number(a.id) - Number(b.id)
  );
  return { ...template, Questions: corrected };
});

writeFileSync(
  outPath,
  JSON.stringify(
    {
      source: {
        base: basePath.replace(`${process.cwd()}/`, ''),
        questions: questionsPath || null,
        questionsExportedAt: snapshot?.exportedAt ?? null,
        corrections: 'src/constants/interpretation_updates.ts',
      },
      Templates: templates,
    },
    null,
    2
  )
);
console.log(
  `Wrote ${outPath} (${templates
    .map((t) => `${t.id}: ${t.Questions.length} questions`)
    .join(', ')})`
);
