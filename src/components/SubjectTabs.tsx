import type { Subject, SubjectId } from '../lib/types';

export function SubjectTabs({ subjects, currentId, onSelect }: {
  subjects: Subject[];
  currentId: SubjectId;
  onSelect: (id: SubjectId) => void;
}) {
  return (
    <nav className="subject-tabs" aria-label="选择科目" data-testid="subject-tabs">
      {subjects.map((s) => (
        <button
          key={s.id}
          className={`subject-tab${s.id === currentId ? ' current' : ''}`}
          onClick={() => onSelect(s.id)}
          data-testid={`subject-tab-${s.id}`}
        >
          <span className="subject-emoji" aria-hidden="true">{s.emoji}</span>
          <span className="subject-title">{s.title}</span>
        </button>
      ))}
    </nav>
  );
}
