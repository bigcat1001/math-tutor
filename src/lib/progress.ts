const KEY = 'math-tutor-progress-v1';

export type ExerciseResult = { attempts: number; correct: boolean };
export type ConceptProgress = {
  visited: boolean;
  exercises: Record<string, ExerciseResult>;
  reflection: string;
  updatedAt: number;
};
export type Progress = { version: 1; concepts: Record<string, ConceptProgress> };

const EMPTY: Progress = { version: 1, concepts: {} };

const listeners = new Set<() => void>();
function notify() { listeners.forEach((cb) => cb()); }
export function subscribeProgress(cb: () => void): () => void {
  listeners.add(cb);
  return () => { listeners.delete(cb); };
}

export function loadProgress(): Progress {
  try {
    const raw = localStorage.getItem(KEY);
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

export function saveProgress(p: Progress): void {
  try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* 隐私模式等：忽略 */ }
  notify();
}

function defaultConcept(): ConceptProgress {
  return { visited: false, exercises: {}, reflection: '', updatedAt: 0 };
}

export function getConceptProgress(conceptId: string): ConceptProgress {
  const p = loadProgress();
  return p.concepts[conceptId] ?? defaultConcept();
}

function mutateConcept(conceptId: string, fn: (cp: ConceptProgress) => void): void {
  const p = loadProgress();
  const cp = p.concepts[conceptId] ?? defaultConcept();
  fn(cp);
  cp.updatedAt = Date.now();
  p.concepts[conceptId] = cp;
  saveProgress(p);
}

export function markVisited(conceptId: string): void {
  mutateConcept(conceptId, (cp) => { cp.visited = true; });
}

export function recordExercise(conceptId: string, exerciseId: string, correct: boolean): void {
  mutateConcept(conceptId, (cp) => {
    const prev = cp.exercises[exerciseId] ?? { attempts: 0, correct: false };
    cp.exercises[exerciseId] = { attempts: prev.attempts + 1, correct: prev.correct || correct };
  });
}

export function saveReflection(conceptId: string, text: string): void {
  mutateConcept(conceptId, (cp) => { cp.reflection = text; });
}

export function conceptScore(conceptId: string, total: number): { correct: number; total: number } {
  const cp = getConceptProgress(conceptId);
  const correct = Object.values(cp.exercises).filter((e) => e.correct).length;
  return { correct, total };
}
