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
