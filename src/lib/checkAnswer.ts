const MINUS_VARIANTS = /[−－–—]/g; // − ， － ， – ， —  → -
const FULLWIDTH_DIGITS = /[０-９]/g;          // ０-９

export function normalizeNumberString(s: string): string {
  let t = (s ?? '').trim();
  t = t.replace(MINUS_VARIANTS, '-');
  t = t.replace(FULLWIDTH_DIGITS, (c) => String(c.charCodeAt(0) - 0xff10));
  t = t.replace(/\s+/g, '');
  t = t.replace(/^\+/, '');   // 去掉一个前导加号（+8 == 8）
  if (t.includes('.')) {
    t = t.replace(/0+$/, '');  // strip trailing zeros after decimal point
    t = t.replace(/\.$/, '');  // strip a trailing dot if no fractional digits remain
  }
  return t;
}

export function checkFill(userAnswer: string, correctAnswer: string): boolean {
  const u = normalizeNumberString(userAnswer);
  if (u === '') return false;
  return u === normalizeNumberString(correctAnswer);
}

export function checkChoice(userIndex: number, answerIndex: number): boolean {
  return userIndex === answerIndex;
}

export function checkTrueFalse(userValue: boolean, answer: boolean): boolean {
  return userValue === answer;
}
