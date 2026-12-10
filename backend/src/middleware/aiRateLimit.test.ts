import { describe, expect, it, vi } from 'vitest';
import type { AuthenticatedRequest } from './auth.js';

// Subject keying is pure. Stub Firestore so this file loads under the root
// `npm test` job, which does not install the backend's firebase-admin.
const firestore = vi.hoisted(() => ({
  deleted: [] as string[],
  expiredIds: [] as string[],
}));

vi.mock('../config/firebase.js', () => {
  const query = {
    where: () => query,
    limit: () => query,
    get: async () => ({
      empty: firestore.expiredIds.length === 0,
      size: firestore.expiredIds.length,
      docs: firestore.expiredIds.map((id) => ({ ref: id })),
    }),
  };
  return {
    db: {
      collection: () => query,
      batch: () => ({
        delete: (ref: string) => firestore.deleted.push(ref),
        commit: async () => undefined,
      }),
    },
  };
});

import {
  getAiRateLimitSubject,
  hashClientIp,
  purgeExpiredRateLimits,
} from './aiRateLimit.js';
import type { Timestamp } from 'firebase-admin/firestore';

describe('getAiRateLimitSubject', () => {
  it('keys signed-in callers by user id', () => {
    const req = { userId: 'user-1', ip: '203.0.113.8' } as AuthenticatedRequest;
    expect(getAiRateLimitSubject(req)).toBe('user-1');
  });

  it('keys anonymous callers by a hash of the client IP, never the raw IP', () => {
    const req = { ip: '203.0.113.8' } as AuthenticatedRequest;
    const subject = getAiRateLimitSubject(req);
    expect(subject).toMatch(/^anon_[0-9a-f]{32}$/);
    expect(subject).not.toContain('203.0.113.8');
  });

  it('gives the same IP the same key and different IPs different keys', () => {
    const a = { ip: '203.0.113.8' } as AuthenticatedRequest;
    const b = { ip: '203.0.113.9' } as AuthenticatedRequest;
    expect(getAiRateLimitSubject(a)).toBe(getAiRateLimitSubject({ ...a }));
    expect(getAiRateLimitSubject(a)).not.toBe(getAiRateLimitSubject(b));
  });

  it('falls back when the client IP is missing', () => {
    const req = {} as AuthenticatedRequest;
    expect(getAiRateLimitSubject(req)).toBe(`anon_${hashClientIp('unknown')}`);
  });
});

describe('purgeExpiredRateLimits', () => {
  const at = (ms: number) => ({ toMillis: () => ms }) as unknown as Timestamp;

  it('deletes expired counters at most once per hour', async () => {
    firestore.expiredIds = ['anon_203.0.113.8', 'user-1'];
    const start = 10 * 60 * 60 * 1000;

    expect(await purgeExpiredRateLimits(at(start))).toBe(2);
    expect(firestore.deleted).toEqual(['anon_203.0.113.8', 'user-1']);

    // Within the hour: skipped.
    expect(await purgeExpiredRateLimits(at(start + 30 * 60 * 1000))).toBe(0);
    expect(firestore.deleted).toHaveLength(2);

    // After the hour: runs again.
    expect(await purgeExpiredRateLimits(at(start + 61 * 60 * 1000))).toBe(2);
  });
});
