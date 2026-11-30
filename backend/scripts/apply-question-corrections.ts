/**
 * Write the text corrections from `src/constants/interpretation_updates.ts` into
 * Firestore, so the stored documents match what the app shows.
 *
 * The app already applies these corrections when it loads questions; this
 * script makes the stored data consistent (exports, backups, admin editing).
 *
 * Touches:
 *   - Templates/{templateId}/Questions/{doc}: fields updated in place.
 *   - QuestionOverrides/{uid}: if the latest version still holds old text, a
 *     new version with the corrected text is added (history is kept).
 *
 * Always writes a JSON backup of every document it reads before changing
 * anything. Dry run by default.
 *
 * Usage (from backend/, so firebase-admin resolves):
 *   npx tsx scripts/apply-question-corrections.ts            # dry run
 *   npx tsx scripts/apply-question-corrections.ts --write    # apply
 *
 * Credentials: FIREBASE_SERVICE_ACCOUNT_KEY (JSON string) or
 * --credentials <path to service account JSON>.
 */

import * as fs from 'fs';
import * as path from 'path';
import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import {
  INTERPRETATION_UPDATES,
  applyInterpretationUpdates,
} from '../../src/constants/interpretation_updates';

type Doc = Record<string, unknown>;

const TEMPLATE_IDS = [
  ...new Set(INTERPRETATION_UPDATES.map((u) => u.templateId)),
];

const argValue = (flag: string): string | undefined => {
  const i = process.argv.indexOf(flag);
  return i !== -1 ? process.argv[i + 1] : undefined;
};

const loadCredentials = (): Doc => {
  const file = argValue('--credentials');
  if (file) return JSON.parse(fs.readFileSync(file, 'utf8')) as Doc;
  const env = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;
  if (env) return JSON.parse(env) as Doc;
  throw new Error(
    'Pass --credentials <file> or set FIREBASE_SERVICE_ACCOUNT_KEY'
  );
};

/** Field paths whose value differs between two documents (top two levels). */
const changedFields = (before: Doc, after: Doc): string[] => {
  const changed: string[] = [];
  for (const key of Object.keys(after)) {
    const a = before[key];
    const b = after[key];
    if (JSON.stringify(a) === JSON.stringify(b)) continue;
    if (a && b && typeof a === 'object' && typeof b === 'object') {
      for (const sub of Object.keys(b as Doc)) {
        if (
          JSON.stringify((a as Doc)[sub]) !== JSON.stringify((b as Doc)[sub])
        ) {
          changed.push(`${key}.${sub}`);
        }
      }
    } else {
      changed.push(key);
    }
  }
  return changed;
};

const pick = (doc: Doc, fieldPath: string): unknown => {
  const [a, b] = fieldPath.split('.');
  const parent = doc[a];
  return b === undefined
    ? parent
    : parent && typeof parent === 'object'
      ? (parent as Doc)[b]
      : undefined;
};

/** The override's questionId is the number in its uid (query_10 -> 10). */
const questionIdFromUid = (uid: string): number | null => {
  const match = uid.match(/^query_(\d+)/);
  return match ? Number(match[1]) : null;
};

async function main() {
  const write = process.argv.includes('--write');
  const credentials = loadCredentials();
  if (!getApps().length) {
    initializeApp({
      credential: cert(credentials as Parameters<typeof cert>[0]),
    });
  }
  const db = getFirestore();
  const projectId = String(credentials.project_id ?? 'unknown');
  console.log(`Project: ${projectId}  Mode: ${write ? 'WRITE' : 'dry run'}`);

  const backup: Doc = {
    exportedAt: new Date().toISOString(),
    projectId,
    templates: {},
    questionOverrides: {},
  };
  const questionWrites: {
    ref: FirebaseFirestore.DocumentReference;
    data: Doc;
  }[] = [];
  const overrideWrites: {
    ref: FirebaseFirestore.DocumentReference;
    version: Doc;
    versions: Doc[];
  }[] = [];

  for (const templateId of TEMPLATE_IDS) {
    const snap = await db
      .collection('Templates')
      .doc(templateId)
      .collection('Questions')
      .get();
    const stored: Doc = {};
    for (const docSnap of snap.docs) {
      const before = docSnap.data() as Doc;
      stored[docSnap.id] = before;
      const [after] = applyInterpretationUpdates([before], templateId);
      const fields = changedFields(before, after);
      if (fields.length === 0) continue;
      console.log(`  ${templateId}/${docSnap.id}: ${fields.join(', ')}`);
      const data: Doc = {};
      for (const f of fields) data[f] = pick(after, f);
      questionWrites.push({ ref: docSnap.ref, data });
    }
    (backup.templates as Doc)[templateId] = stored;
  }

  // Overrides are keyed by uid only (shared by both templates). Apply the
  // corrections of every template for that question number; each `find` text
  // is specific to one template, so only the matching ones change anything.
  const overridesSnap = await db.collection('QuestionOverrides').get();
  for (const docSnap of overridesSnap.docs) {
    const data = docSnap.data() as Doc;
    (backup.questionOverrides as Doc)[docSnap.id] = data;
    const latest = data.latestVersion as Doc | undefined;
    const questionId = questionIdFromUid(docSnap.id);
    if (!latest || questionId === null) continue;

    let corrected: Doc = { ...latest, id: questionId };
    for (const templateId of TEMPLATE_IDS) {
      [corrected] = applyInterpretationUpdates([corrected], templateId);
    }
    if ('id' in latest) corrected.id = latest.id;
    else delete corrected.id;
    const fields = changedFields(latest, corrected);
    if (fields.length === 0) continue;
    console.log(`  QuestionOverrides/${docSnap.id}: ${fields.join(', ')}`);
    overrideWrites.push({
      ref: docSnap.ref,
      version: {
        ...corrected,
        versionId: `v_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        timestamp: Date.now(),
        authorId: 'system',
        authorName: 'apply-question-corrections',
        changeDescription:
          'Apply data snapshot text corrections (interpretation_updates.ts)',
      },
      versions: (data.versions as Doc[] | undefined) ?? [],
    });
  }

  // Run from backend/; backups/ at the repo root is gitignored.
  const backupDir = path.resolve(argValue('--backup-dir') ?? '../backups');
  fs.mkdirSync(backupDir, { recursive: true });
  const backupPath = path.join(
    backupDir,
    `firestore-questions-${new Date().toISOString().replace(/[:.]/g, '-')}-pre-corrections.json`
  );
  fs.writeFileSync(backupPath, JSON.stringify(backup, null, 2));
  console.log(`Backup: ${backupPath}`);
  console.log(
    `${questionWrites.length} question document(s), ${overrideWrites.length} override(s) to update`
  );

  if (!write) {
    console.log('Dry run: nothing written. Re-run with --write to apply.');
    return;
  }

  for (const { ref, data } of questionWrites) {
    await ref.update(data);
  }
  for (const { ref, version, versions } of overrideWrites) {
    await ref.set(
      { latestVersion: version, versions: [version, ...versions].slice(0, 50) },
      { merge: true }
    );
  }
  console.log('Written.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
