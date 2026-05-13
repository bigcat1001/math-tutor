import { useState } from 'react';
import type { WidgetSpec } from '../lib/types';

type Props = Omit<Extract<WidgetSpec, { kind: 'scenarioCards' }>, 'kind'>;
type Phase = 'answering' | 'checked' | 'finished';

export function ScenarioCards({ cards }: Props) {
  const [idx, setIdx] = useState(0);
  const [phase, setPhase] = useState<Phase>('answering');
  const [sign, setSign] = useState<'+' | '-' | null>(null);
  const [num, setNum] = useState('');
  const [right, setRight] = useState(false);

  if (phase === 'finished') {
    return <div className="widget scenario-cards"><p>🎉 这一组情境卡都做完了！</p></div>;
  }

  const card = cards[idx];
  const correctAnswer = `${card.sign === '-' ? '-' : ''}${card.value}`;

  function check() {
    const ok = sign === card.sign && Number(num) === card.value;
    setRight(ok);
    setPhase('checked');
  }
  function next() {
    if (idx + 1 >= cards.length) { setPhase('finished'); return; }
    setIdx(idx + 1);
    setPhase('answering'); setSign(null); setNum(''); setRight(false);
  }

  return (
    <div className="widget scenario-cards">
      <p className="progress-dots">第 {idx + 1} 张 / 共 {cards.length} 张</p>
      <div className="card" key={idx}>{card.prompt}</div>
      <div className="controls">
        <span>这个数是：</span>
        <button className={sign === '+' ? 'chosen' : ''} disabled={phase === 'checked'} onClick={() => setSign('+')}>正数（＋）</button>
        <button className={sign === '-' ? 'chosen' : ''} disabled={phase === 'checked'} onClick={() => setSign('-')}>负数（－）</button>
        <input type="number" value={num} disabled={phase === 'checked'} onChange={(e) => setNum(e.target.value)} aria-label="数值" style={{ width: 90 }} />
        <span>{card.unit}</span>
      </div>
      {phase === 'answering' && <button disabled={sign === null || num.trim() === ''} onClick={check}>确认</button>}
      {phase === 'checked' && (
        <div className={`feedback ${right ? 'right' : 'wrong'}`}>
          <strong>{right ? '✓ 答对了！' : '✗ 再想想——'}</strong> 正确答案是 {correctAnswer} {card.unit}。
          <div><button onClick={next}>{idx + 1 >= cards.length ? '完成' : '下一张 →'}</button></div>
        </div>
      )}
    </div>
  );
}
