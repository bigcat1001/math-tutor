import { describe, test, expect } from 'vitest';
import { emptyProfile, type StudentProfile } from './studentProfile';

describe('emptyProfile', () => {
  test('返回正确形状', () => {
    const p: StudentProfile = emptyProfile();
    expect(p.version).toBe(1);
    expect(p.generalStrengths).toEqual([]);
    expect(p.generalWeaknesses).toEqual([]);
    expect(p.perConcept).toEqual({});
    expect(p.recentLog).toEqual([]);
  });
});
