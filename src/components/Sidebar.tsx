import type { Concept } from '../lib/types';
import { getConceptProgress, conceptScore } from '../lib/progress';

export function Sidebar({ concepts, currentId, onSelect }: {
  concepts: Concept[]; currentId: string; onSelect: (id: string) => void;
}) {
  return (
    <nav className="sidebar">
      <h2>这个单元有这些</h2>
      <ul>
        {concepts.map((c) => {
          const visited = getConceptProgress(c.id).visited;
          const { correct, total } = conceptScore(c.id, c.exercises.length);
          return (
            <li key={c.id} className={c.id === currentId ? 'current' : ''}>
              <button onClick={() => onSelect(c.id)}>
                <span className="check">{visited ? '✓' : '○'}</span>
                <span className="title">{c.title}</span>
                {total > 0 && <span className="score">{correct}/{total}</span>}
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
