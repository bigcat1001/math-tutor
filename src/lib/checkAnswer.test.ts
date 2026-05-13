import { normalizeNumberString, checkFill, checkChoice, checkTrueFalse } from './checkAnswer';

test('normalizeNumberString 统一各种负号写法', () => {
  expect(normalizeNumberString('-3')).toBe('-3');      // ASCII 连字符
  expect(normalizeNumberString('−3')).toBe('-3');      // U+2212 减号
  expect(normalizeNumberString('－3')).toBe('-3');      // U+FF0D 全角连字符
  expect(normalizeNumberString('–3')).toBe('-3');      // U+2013 短破折号
});
test('normalizeNumberString 去空格、去前导＋、转全角数字', () => {
  expect(normalizeNumberString('  + 8 ')).toBe('8');
  expect(normalizeNumberString('+8')).toBe('8');
  expect(normalizeNumberString('８')).toBe('8');       // 全角数字
  expect(normalizeNumberString('－１５５')).toBe('-155');
});
test('checkFill 对等价写法判对', () => {
  expect(checkFill('+8', '8')).toBe(true);
  expect(checkFill('8', '+8')).toBe(true);
  expect(checkFill('−155', '-155')).toBe(true);
  expect(checkFill(' -45 ', '-45')).toBe(true);
});
test('checkFill 对不等的判错', () => {
  expect(checkFill('8', '-8')).toBe(false);
  expect(checkFill('15', '155')).toBe(false);
  expect(checkFill('', '0')).toBe(false);
});
test('checkChoice / checkTrueFalse', () => {
  expect(checkChoice(2, 2)).toBe(true);
  expect(checkChoice(1, 2)).toBe(false);
  expect(checkTrueFalse(true, true)).toBe(true);
  expect(checkTrueFalse(false, true)).toBe(false);
});

test('normalizeNumberString strips trailing zeros after decimal point', () => {
  expect(normalizeNumberString('0.20')).toBe('0.2');
  expect(normalizeNumberString('0.200')).toBe('0.2');
  expect(normalizeNumberString('1.500')).toBe('1.5');
  expect(normalizeNumberString('1.0')).toBe('1');
  expect(normalizeNumberString('10.0')).toBe('10');
  expect(normalizeNumberString('10')).toBe('10');     // no decimal — leave alone
  expect(normalizeNumberString('100')).toBe('100');   // integer zeros not trailing-after-decimal
  expect(normalizeNumberString('-0.20')).toBe('-0.2');
  expect(normalizeNumberString('0.0')).toBe('0');
});

test('checkFill treats 0.20 and 0.2 as equivalent', () => {
  expect(checkFill('0.20', '0.2')).toBe(true);
  expect(checkFill('0.2', '0.20')).toBe(true);
  expect(checkFill('1.500', '1.5')).toBe(true);
});
