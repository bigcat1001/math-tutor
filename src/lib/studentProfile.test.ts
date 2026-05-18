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
