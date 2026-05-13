import { useEffect } from 'react';
import type { Concept } from '../lib/types';
import { markVisited } from '../lib/progress';
import { ScenarioSection } from './ScenarioSection';
import { ExplainSection } from './ExplainSection';
import { DemoSection } from './DemoSection';
import { ExerciseSection } from './ExerciseSection';
import { ReflectionBox } from './ReflectionBox';

type Props = {
  concept: Concept;
  hasPrev: boolean;
  hasNext: boolean;
  onPrev: () => void;
  onNext: () => void;
};

export function ConceptPage({ concept, hasPrev, hasNext, onPrev, onNext }: Props) {
  useEffect(() => { markVisited(concept.id); }, [concept.id]);
  return (
    <article className="concept-page">
      <h2 className="concept-title">{concept.title}</h2>
      <p className="concept-goal">这一节学完，你要会：{concept.goal}</p>
      <ScenarioSection text={concept.scenario.text} />
      <ExplainSection blocks={concept.explain} />
      <DemoSection demo={concept.demo} />
      <ExerciseSection conceptId={concept.id} exercises={concept.exercises} />
      <ReflectionBox conceptId={concept.id} prompt={concept.reflectPrompt} />
      <nav className="concept-nav">
        {hasPrev ? <button onClick={onPrev}>← 上一个</button> : <span />}
        {hasNext ? <button onClick={onNext}>下一个 →</button> : <span />}
      </nav>
    </article>
  );
}
