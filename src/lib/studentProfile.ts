export type StudentProfile = {
  version: 1;
  generalStrengths: string[];
  generalWeaknesses: string[];
  perConcept: Record<string, {
    keyMoments: string[];
    needsFollowup: string[];
    lastUpdated: number;
  }>;
  recentLog: Array<{ ts: number; conceptId: string; summary: string }>;
};

export function emptyProfile(): StudentProfile {
  return {
    version: 1,
    generalStrengths: [],
    generalWeaknesses: [],
    perConcept: {},
    recentLog: [],
  };
}

const STORAGE_KEY = 'math-tutor-student-profile-v1';

export function loadProfile(): StudentProfile {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyProfile();
    const parsed = JSON.parse(raw);
    if (!parsed || parsed.version !== 1) return emptyProfile();
    return {
      version: 1,
      generalStrengths: Array.isArray(parsed.generalStrengths) ? parsed.generalStrengths : [],
      generalWeaknesses: Array.isArray(parsed.generalWeaknesses) ? parsed.generalWeaknesses : [],
      perConcept: (parsed.perConcept && typeof parsed.perConcept === 'object') ? parsed.perConcept : {},
      recentLog: Array.isArray(parsed.recentLog) ? parsed.recentLog : [],
    };
  } catch {
    return emptyProfile();
  }
}

export function saveProfile(p: StudentProfile): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
  } catch {
    // 隐私模式 / 配额满 → 静默忽略
  }
}

const CAP = {
  generalStrengths: 5,
  generalWeaknesses: 5,
  keyMomentsPerConcept: 3,
  followupPerConcept: 3,
  charPerLine: 60,
  perConceptCount: 30,
  recentLogCount: 10,
} as const;

function trimStringArray(arr: string[], maxItems: number, maxChars: number): string[] {
  return arr.slice(0, maxItems).map((s) => (s.length > maxChars ? s.slice(0, maxChars) : s));
}

export function trimProfile(p: StudentProfile): StudentProfile {
  const trimmedPerConcept: StudentProfile['perConcept'] = {};
  const entries = Object.entries(p.perConcept)
    .sort(([, a], [, b]) => b.lastUpdated - a.lastUpdated)   // 新的在前
    .slice(0, CAP.perConceptCount);
  for (const [k, v] of entries) {
    trimmedPerConcept[k] = {
      keyMoments: trimStringArray(v.keyMoments, CAP.keyMomentsPerConcept, CAP.charPerLine),
      needsFollowup: trimStringArray(v.needsFollowup, CAP.followupPerConcept, CAP.charPerLine),
      lastUpdated: v.lastUpdated,
    };
  }
  return {
    version: 1,
    generalStrengths: p.generalStrengths.slice(0, CAP.generalStrengths),
    generalWeaknesses: p.generalWeaknesses.slice(0, CAP.generalWeaknesses),
    perConcept: trimmedPerConcept,
    recentLog: p.recentLog.slice(-CAP.recentLogCount),
  };
}

export type ProfilePatch = {
  generalStrengths?: { add?: string[]; remove?: string[] };
  generalWeaknesses?: { add?: string[]; remove?: string[] };
  perConcept?: Record<string, {
    keyMoments?: string[];
    needsFollowup?: string[];
  }>;
  recentLogEntry?: { conceptId: string; summary: string };
};

function isObj(x: unknown): x is Record<string, unknown> {
  return typeof x === 'object' && x !== null && !Array.isArray(x);
}

function applyAddRemove(base: string[], patch: { add?: string[]; remove?: string[] } | undefined): string[] {
  if (!isObj(patch)) return base;
  let result = [...base];
  if (Array.isArray(patch.remove)) {
    result = result.filter((s) => !patch.remove!.includes(s));
  }
  if (Array.isArray(patch.add)) {
    for (const item of patch.add) {
      if (typeof item === 'string' && !result.includes(item)) result.push(item);
    }
  }
  return result;
}

export function mergeProfile(base: StudentProfile, patch: ProfilePatch): StudentProfile {
  if (!isObj(patch)) return base;

  const next: StudentProfile = {
    version: 1,
    generalStrengths: isObj(patch.generalStrengths)
      ? applyAddRemove(base.generalStrengths, patch.generalStrengths as { add?: string[]; remove?: string[] })
      : base.generalStrengths,
    generalWeaknesses: isObj(patch.generalWeaknesses)
      ? applyAddRemove(base.generalWeaknesses, patch.generalWeaknesses as { add?: string[]; remove?: string[] })
      : base.generalWeaknesses,
    perConcept: { ...base.perConcept },
    recentLog: [...base.recentLog],
  };

  if (isObj(patch.perConcept)) {
    for (const [cid, cpatch] of Object.entries(patch.perConcept)) {
      if (!isObj(cpatch)) continue;
      const existing = next.perConcept[cid] ?? { keyMoments: [], needsFollowup: [], lastUpdated: 0 };
      next.perConcept[cid] = {
        keyMoments: Array.isArray(cpatch.keyMoments) ? cpatch.keyMoments.filter((s) => typeof s === 'string') : existing.keyMoments,
        needsFollowup: Array.isArray(cpatch.needsFollowup) ? cpatch.needsFollowup.filter((s) => typeof s === 'string') : existing.needsFollowup,
        lastUpdated: Date.now(),
      };
    }
  }

  if (isObj(patch.recentLogEntry)) {
    const entry = patch.recentLogEntry as { conceptId?: unknown; summary?: unknown };
    if (typeof entry.conceptId === 'string' && typeof entry.summary === 'string') {
      next.recentLog.push({ ts: Date.now(), conceptId: entry.conceptId, summary: entry.summary });
    }
  }

  return trimProfile(next);
}
