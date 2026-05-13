test('测试管道能跑', () => {
  expect(1 + 1).toBe(2);
});
test('jsdom 提供 localStorage', () => {
  localStorage.setItem('k', 'v');
  expect(localStorage.getItem('k')).toBe('v');
});
