import { useEffect, useRef, useState } from 'react';

/** 当 target 变化时,在 durationMs 毫秒内用 ease-out 把返回值平滑滑到 target。SSR / jsdom 安全。 */
export function useAnimatedNumber(target: number, durationMs = 400): number {
  const [value, setValue] = useState<number>(target);
  const fromRef = useRef<number>(target);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    // target 变了:从当前显示值缓动到新 target
    fromRef.current = value;
    const from = fromRef.current;
    const to = target;
    let startTime: number | null = null;

    const step = (now: number) => {
      // 第一帧:用 now 本身做起点,保证和 RAF 的时间基准一致
      if (startTime === null) startTime = now;
      const elapsed = now - startTime;
      const p = Math.min(1, elapsed / Math.max(1, durationMs));
      // ease-out cubic
      const eased = 1 - Math.pow(1 - p, 3);
      const next = from + (to - from) * eased;
      setValue(next);
      if (p < 1) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        rafRef.current = null;
      }
    };

    rafRef.current = requestAnimationFrame(step);
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target, durationMs]); // 故意不依赖 value:value 的更新由 RAF 内部驱动,不该重启动画

  return value;
}
