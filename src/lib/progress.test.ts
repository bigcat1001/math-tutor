import {
  loadProgress, getConceptProgress, markVisited, recordExercise,
  saveReflection, conceptScore, subscribeProgress,
} from './progress';

test('全新状态：没学过的概念返回默认进度', () => {
  const cp = getConceptProgress('why-negatives');
  expect(cp.visited).toBe(false);
  expect(cp.exercises).toEqual({});
  expect(cp.reflection).toBe('');
});

test('markVisited 标记已访问', () => {
  markVisited('why-negatives');
  expect(getConceptProgress('why-negatives').visited).toBe(true);
});

test('recordExercise：attempts 累加，correct 一旦为 true 就锁定', () => {
  recordExercise('c1', 'q1', false);
  expect(getConceptProgress('c1').exercises['q1']).toEqual({ attempts: 1, correct: false });
  recordExercise('c1', 'q1', true);
  expect(getConceptProgress('c1').exercises['q1']).toEqual({ attempts: 2, correct: true });
  recordExercise('c1', 'q1', false); // 再做错也不会把 correct 改回 false
  expect(getConceptProgress('c1').exercises['q1']).toEqual({ attempts: 3, correct: true });
});

test('saveReflection 存复盘文字', () => {
  saveReflection('c1', '负号表示相反方向');
  expect(getConceptProgress('c1').reflection).toBe('负号表示相反方向');
});

test('conceptScore 统计做对的题数', () => {
  recordExercise('c2', 'a', true);
  recordExercise('c2', 'b', true);
  recordExercise('c2', 'c', false);
  expect(conceptScore('c2', 8)).toEqual({ correct: 2, total: 8 });
});

test('localStorage 损坏时回退到空进度，不抛错', () => {
  localStorage.setItem('math-tutor-progress-v1', '{ 这不是合法 JSON');
  const p = loadProgress();
  expect(p).toEqual({ version: 1, concepts: {} });
});

test('版本号不匹配时也回退到空进度', () => {
  localStorage.setItem('math-tutor-progress-v1', JSON.stringify({ version: 99, concepts: { x: {} } }));
  expect(loadProgress()).toEqual({ version: 1, concepts: {} });
});

test('subscribeProgress：写进度后通知订阅者，退订后不再通知', () => {
  let calls = 0;
  const unsub = subscribeProgress(() => { calls++; });
  markVisited('c3');
  expect(calls).toBe(1);
  recordExercise('c3', 'q', true);
  expect(calls).toBe(2);
  unsub();
  saveReflection('c3', 'x');
  expect(calls).toBe(2);
});
