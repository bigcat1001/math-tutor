import type { SubjectId } from './types';

// localStorage 按科目分隔,key = math-tutor-progress-v1 (math, 旧版数据继续兼容) / math-tutor-progress-v1-phy (新)
const baseKey = 'math-tutor-progress-v1';
function keyOf(subject: SubjectId): string {
  return subject === 'math' ? baseKey : `${baseKey}-${subject}`;
}

export type ExerciseResult = { attempts: number; correct: boolean };
export type ConceptProgress = {
  visited: boolean;
  exercises: Record<string, ExerciseResult>;
  reflection: string;
  updatedAt: number;
};
export type Progress = { version: 1; concepts: Record<string, ConceptProgress> };

const listeners = new Set<() => void>();
function notify() { listeners.forEach((cb) => cb()); }
export function subscribeProgress(cb: () => void): () => void {
  listeners.add(cb);
  return () => { listeners.delete(cb); };
}

export function loadProgress(subject: SubjectId = 'math'): Progress {
  try {
    const raw = localStorage.getItem(keyOf(subject));
    if (!raw) return { version: 1, concepts: {} };
    const parsed = JSON.parse(raw);
    if (!parsed || parsed.version !== 1 || typeof parsed.concepts !== 'object') {
      return { version: 1, concepts: {} };
    }
    return parsed as Progress;
  } catch {
    return { version: 1, concepts: {} };
  }
}

export function saveProgress(p: Progress, subject: SubjectId = 'math'): void {
  try { localStorage.setItem(keyOf(subject), JSON.stringify(p)); } catch { /* 隐私模式等：忽略 */ }
  notify();
}

function defaultConcept(): ConceptProgress {
  return { visited: false, exercises: {}, reflection: '', updatedAt: 0 };
}

export function getConceptProgress(conceptId: string, subject: SubjectId = 'math'): ConceptProgress {
  const p = loadProgress(subject);
  return p.concepts[conceptId] ?? defaultConcept();
}

function mutateConcept(conceptId: string, fn: (cp: ConceptProgress) => void, subject: SubjectId = 'math'): void {
  const p = loadProgress(subject);
  const cp = p.concepts[conceptId] ?? defaultConcept();
  fn(cp);
  cp.updatedAt = Date.now();
  p.concepts[conceptId] = cp;
  saveProgress(p, subject);
}

export function markVisited(conceptId: string, subject: SubjectId = 'math'): void {
  mutateConcept(conceptId, (cp) => { cp.visited = true; }, subject);
}

export function recordExercise(conceptId: string, exerciseId: string, correct: boolean, subject: SubjectId = 'math'): void {
  mutateConcept(conceptId, (cp) => {
    const prev = cp.exercises[exerciseId] ?? { attempts: 0, correct: false };
    cp.exercises[exerciseId] = { attempts: prev.attempts + 1, correct: prev.correct || correct };
  }, subject);
}

export function saveReflection(conceptId: string, text: string, subject: SubjectId = 'math'): void {
  mutateConcept(conceptId, (cp) => { cp.reflection = text; }, subject);
}

export function conceptScore(conceptId: string, total: number, subject: SubjectId = 'math'): { correct: number; total: number } {
  const cp = getConceptProgress(conceptId, subject);
  const correct = Object.values(cp.exercises).filter((e) => e.correct).length;
  return { correct, total };
}
