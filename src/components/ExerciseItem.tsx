import { useState } from 'react';
import type { Exercise } from '../lib/types';
import { checkChoice, checkFill, checkTrueFalse } from '../lib/checkAnswer';
import { recordExercise } from '../lib/progress';

type Phase = 'answering' | 'done';

export function ExerciseItem({ conceptId, exercise }: { conceptId: string; exercise: Exercise }) {
  const [phase, setPhase] = useState<Phase>('answering');
  const [correct, setCorrect] = useState(false);
  // 当前作答状态
  const [choiceIdx, setChoiceIdx] = useState<number | null>(null);
  const [fillText, setFillText] = useState('');
  const [tfValue, setTfValue] = useState<boolean | null>(null);

  function canSubmit(): boolean {
    if (exercise.kind === 'choice') return choiceIdx !== null;
    if (exercise.kind === 'fill') return fillText.trim() !== '';
    return tfValue !== null;
  }

  function submit() {
    let ok = false;
    if (exercise.kind === 'choice') ok = checkChoice(choiceIdx!, exercise.answerIndex);
    else if (exercise.kind === 'fill') ok = checkFill(fillText, exercise.answer);
    else ok = checkTrueFalse(tfValue!, exercise.answer);
    setCorrect(ok);
    setPhase('done');
    recordExercise(conceptId, exercise.id, ok);
  }

  function retry() {
    setPhase('answering');
    setChoiceIdx(null);
    setFillText('');
    setTfValue(null);
  }

  return (
    <div className="exercise">
      <div className="stem">{exercise.stem}</div>

      {exercise.kind === 'choice' && (
        <div className="options">
          {exercise.options.map((opt, i) => (
            <button
              key={i}
              className={choiceIdx === i ? 'chosen' : ''}
              disabled={phase === 'done'}
              onClick={() => setChoiceIdx(i)}
            >
              {opt}
            </button>
          ))}
        </div>
      )}

      {exercise.kind === 'fill' && (
        <p>
          <input
            type="text"
            value={fillText}
            disabled={phase === 'done'}
            onChange={(e) => setFillText(e.target.value)}
            aria-label="填空"
          />
        </p>
      )}

      {exercise.kind === 'truefalse' && (
        <div className="options">
          <button className={tfValue === true ? 'chosen' : ''} disabled={phase === 'done'} onClick={() => setTfValue(true)}>对</button>
          <button className={tfValue === false ? 'chosen' : ''} disabled={phase === 'done'} onClick={() => setTfValue(false)}>错</button>
        </div>
      )}

      {phase === 'answering' && (
        <button onClick={submit} disabled={!canSubmit()}>提交</button>
      )}

      {phase === 'done' && (
        <div className={`feedback ${correct ? 'right' : 'wrong'}`}>
          <strong>{correct ? '✓ 答对了！' : '✗ 再想想——'}</strong>
          <div className="why">{exercise.explain}</div>
          {!correct && <button onClick={retry}>再做一遍</button>}
        </div>
      )}
    </div>
  );
}
