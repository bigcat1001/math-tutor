import { renderHook, waitFor } from '@testing-library/react';
import { useAnimatedNumber } from './useAnimatedNumber';

test('初始值等于 target', () => {
  const { result } = renderHook(({ target }) => useAnimatedNumber(target, 100), { initialProps: { target: 0 } });
  expect(result.current).toBe(0);
});

test('target 改变后,值最终收敛到新 target', async () => {
  const { result, rerender } = renderHook(({ target }) => useAnimatedNumber(target, 80), { initialProps: { target: 0 } });
  rerender({ target: 50 });
  await waitFor(() => expect(result.current).toBeCloseTo(50, 1), { timeout: 1000 });
});

test('动画途中,值在 from 和 target 之间', async () => {
  const { result, rerender } = renderHook(({ target }) => useAnimatedNumber(target, 200), { initialProps: { target: 0 } });
  rerender({ target: 100 });
  // 立刻读一帧:可能还是 0,也可能已经迈了一步,但应该在 [0, 100] 之间
  await waitFor(() => expect(result.current).toBeGreaterThan(0));
  expect(result.current).toBeLessThanOrEqual(100);
  await waitFor(() => expect(result.current).toBeCloseTo(100, 1), { timeout: 1000 });
});

test('连续切换 target 时,新动画从当前值开始(不会跳回 0)', async () => {
  const { result, rerender } = renderHook(({ target }) => useAnimatedNumber(target, 60), { initialProps: { target: 0 } });
  rerender({ target: 100 });
  await waitFor(() => expect(result.current).toBeCloseTo(100, 1), { timeout: 1000 });
  rerender({ target: 50 });
  // 这里值应该从 100 缓动到 50,不会突然回 0
  expect(result.current).toBeGreaterThanOrEqual(50);
  await waitFor(() => expect(result.current).toBeCloseTo(50, 1), { timeout: 1000 });
});
