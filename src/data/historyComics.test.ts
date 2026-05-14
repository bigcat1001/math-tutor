import { course } from './index';

test('每个数学单元第一个概念都带数学史小漫画', () => {
  for (const unit of course.units) {
    expect(unit.concepts[0]?.explain.some((block) => block.type === 'historyComic')).toBe(true);
  }
});

