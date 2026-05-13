import type { Unit } from '../lib/types';

export function UnitTabs({ units, currentId, onSelect }: {
  units: Unit[];
  currentId: string;
  onSelect: (id: string) => void;
}) {
  return (
    <nav className="unit-tabs" aria-label="选择单元">
      {units.map((u) => (
        <button
          key={u.id}
          className={`unit-tab${u.id === currentId ? ' current' : ''}`}
          onClick={() => onSelect(u.id)}
        >
          {u.title}
        </button>
      ))}
    </nav>
  );
}
