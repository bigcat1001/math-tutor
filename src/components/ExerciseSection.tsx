import type { Exercise } from '../lib/types';
import { ExerciseItem } from './ExerciseItem';
import { conceptScore } from '../lib/progress';

export function ExerciseSection({ conceptId, exercises }: { conceptId: string; exercises: Exercise[] }) {
  const base = exercises.filter((e) => e.level === 'base');
  const plus = exercises.filter((e) => e.level === 'plus');
  const { correct, total } = conceptScore(conceptId, exercises.length);
  return (
    <section className="section exercise-section">
      <h3>练一练</h3>
      <p className="exercise-score">本概念已做对 {correct} / {total} 题（做对 ≥70% 就算过关啦，不用反复刷同样的题）</p>
      {base.length > 0 && (
        <div className="exercise-group">
          <h4>基础题</h4>
          {base.map((ex) => <ExerciseItem key={ex.id} conceptId={conceptId} exercise={ex} />)}
        </div>
      )}
      {plus.length > 0 && (
        <div className="exercise-group">
          <h4>提高题（想挑战一下的话再做）</h4>
          {plus.map((ex) => <ExerciseItem key={ex.id} conceptId={conceptId} exercise={ex} />)}
        </div>
      )}
    </section>
  );
}
