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
