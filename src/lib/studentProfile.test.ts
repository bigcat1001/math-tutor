import { describe, test, expect, beforeEach } from 'vitest';
import { emptyProfile, loadProfile, saveProfile, type StudentProfile } from './studentProfile';

describe('emptyProfile', () => {
  test('返回正确形状', () => {
    const p: StudentProfile = emptyProfile();
    expect(p.version).toBe(1);
    expect(p.generalStrengths).toEqual([]);
    expect(p.generalWeaknesses).toEqual([]);
    expect(p.perConcept).toEqual({});
    expect(p.recentLog).toEqual([]);
  });

  test('每次调用 emptyProfile 返回独立实例', () => {
    const a = emptyProfile();
    const b = emptyProfile();
    a.generalStrengths.push('test');
    expect(b.generalStrengths).toHaveLength(0);
  });
});

describe('load/save', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test('loadProfile 在 localStorage 空时返回 emptyProfile', () => {
    expect(loadProfile()).toEqual(emptyProfile());
  });

  test('loadProfile 在 JSON 损坏时返回 emptyProfile,不抛错', () => {
    localStorage.setItem('math-tutor-student-profile-v1', '{not-json');
    expect(loadProfile()).toEqual(emptyProfile());
  });

  test('loadProfile 在 version 不对时返回 emptyProfile', () => {
    localStorage.setItem('math-tutor-student-profile-v1', JSON.stringify({ version: 99 }));
    expect(loadProfile()).toEqual(emptyProfile());
  });

  test('saveProfile + loadProfile round-trip', () => {
    const p: StudentProfile = {
      ...emptyProfile(),
      generalStrengths: ['会用生活例子'],
    };
    saveProfile(p);
    expect(loadProfile()).toEqual(p);
  });
});

import { trimProfile } from './studentProfile';

describe('trimProfile', () => {
  test('generalStrengths 超 5 条被截到 5', () => {
    const p = { ...emptyProfile(), generalStrengths: ['a','b','c','d','e','f','g'] };
    expect(trimProfile(p).generalStrengths).toHaveLength(5);
    expect(trimProfile(p).generalStrengths).toEqual(['a','b','c','d','e']);
  });

  test('generalWeaknesses 超 5 条被截到 5', () => {
    const p = { ...emptyProfile(), generalWeaknesses: ['1','2','3','4','5','6'] };
    expect(trimProfile(p).generalWeaknesses).toHaveLength(5);
  });

  test('keyMoments/needsFollowup 每条 ≤ 60 字,每数组 ≤ 3 条', () => {
    const long = 'x'.repeat(80);
    const p = {
      ...emptyProfile(),
      perConcept: {
        'a/b/c': {
          keyMoments: [long, 'short', 'x', 'overflow'],
          needsFollowup: [long, long, long, long],
          lastUpdated: 1,
        },
      },
    };
    const t = trimProfile(p);
    expect(t.perConcept['a/b/c'].keyMoments).toHaveLength(3);
    expect(t.perConcept['a/b/c'].keyMoments[0].length).toBe(60);
    expect(t.perConcept['a/b/c'].needsFollowup).toHaveLength(3);
  });

  test('perConcept 超 30 entry 按 lastUpdated 旧的先删', () => {
    const perConcept: StudentProfile['perConcept'] = {};
    for (let i = 0; i < 35; i++) {
      perConcept[`k${i}`] = { keyMoments: [], needsFollowup: [], lastUpdated: i };
    }
    const trimmed = trimProfile({ ...emptyProfile(), perConcept });
    const keys = Object.keys(trimmed.perConcept);
    expect(keys.length).toBe(30);
    expect(keys).not.toContain('k0');
    expect(keys).toContain('k34');
  });

  test('recentLog 超 10 条被截到最近 10 条', () => {
    const recentLog = Array.from({ length: 15 }, (_, i) => ({
      ts: i, conceptId: `c${i}`, summary: `s${i}`,
    }));
    const trimmed = trimProfile({ ...emptyProfile(), recentLog });
    expect(trimmed.recentLog).toHaveLength(10);
    expect(trimmed.recentLog[0].conceptId).toBe('c5');
    expect(trimmed.recentLog[9].conceptId).toBe('c14');
  });
});
