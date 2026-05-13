import { useEffect, useReducer, useState } from 'react';
import { course } from './data';
import { subscribeProgress } from './lib/progress';
import { ProgressBar } from './components/ProgressBar';
import { Sidebar } from './components/Sidebar';
import { ConceptPage } from './components/ConceptPage';
import { UnitTabs } from './components/UnitTabs';

// hash 形如 `#/unit-id/concept-id`;向后兼容旧版只有 concept-id 的 hash
function readHash(): { unitId: string | null; conceptId: string | null } {
  const raw = window.location.hash.replace(/^#\/?/, '');
  if (!raw) return { unitId: null, conceptId: null };
  const parts = raw.split('/');
  if (parts.length === 1) return { unitId: null, conceptId: parts[0] || null };
  return { unitId: parts[0] || null, conceptId: parts[1] || null };
}

export function App() {
  const initialUnitId = (() => {
    const { unitId, conceptId } = readHash();
    if (unitId && course.units.some((u) => u.id === unitId)) return unitId;
    // 旧 hash:只给了 concept-id,找哪个 unit 含这个 concept
    if (conceptId) {
      const u = course.units.find((u) => u.concepts.some((c) => c.id === conceptId));
      if (u) return u.id;
    }
    return course.units[0].id;
  })();
  const [selectedUnitId, setSelectedUnitId] = useState<string>(initialUnitId);

  const currentUnit = course.units.find((u) => u.id === selectedUnitId) ?? course.units[0];
  const conceptIds = currentUnit.concepts.map((c) => c.id);

  const initialConceptId = (() => {
    const { conceptId } = readHash();
    if (conceptId && conceptIds.includes(conceptId)) return conceptId;
    return conceptIds[0] ?? '';
  })();
  const [currentConceptId, setCurrentConceptId] = useState<string>(initialConceptId);

  const [, forceRerender] = useReducer((x: number) => x + 1, 0);
  useEffect(() => subscribeProgress(forceRerender), []);

  // 单元切换:重置到该单元第一个概念
  function selectUnit(id: string) {
    const u = course.units.find((u) => u.id === id);
    if (!u) return;
    setSelectedUnitId(id);
    setCurrentConceptId(u.concepts[0]?.id ?? '');
  }

  // hash 同步
  useEffect(() => {
    window.location.hash = `#/${selectedUnitId}/${currentConceptId}`;
  }, [selectedUnitId, currentConceptId]);

  useEffect(() => {
    const onHash = () => {
      const { unitId, conceptId } = readHash();
      if (unitId && course.units.some((u) => u.id === unitId)) {
        const u = course.units.find((u) => u.id === unitId)!;
        setSelectedUnitId(unitId);
        if (conceptId && u.concepts.some((c) => c.id === conceptId)) {
          setCurrentConceptId(conceptId);
        }
      }
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (currentUnit.concepts.length === 0) {
    return (
      <div className="app">
        <UnitTabs units={course.units} currentId={selectedUnitId} onSelect={selectUnit} />
        <div className="app-body">
          <main className="content">
            <p style={{ padding: 24, color: 'var(--muted)' }}>这个单元还没有内容(开发中)。换一个单元试试。</p>
          </main>
        </div>
      </div>
    );
  }

  const index = Math.max(0, conceptIds.indexOf(currentConceptId));
  const concept = currentUnit.concepts[index];

  return (
    <div className="app">
      <ProgressBar unitTitle={currentUnit.title} currentIndex={index} total={currentUnit.concepts.length} />
      <UnitTabs units={course.units} currentId={selectedUnitId} onSelect={selectUnit} />
      <div className="app-body">
        <Sidebar concepts={currentUnit.concepts} currentId={currentConceptId} onSelect={setCurrentConceptId} />
        <main className="content">
          <ConceptPage
            concept={concept}
            hasPrev={index > 0}
            hasNext={index < currentUnit.concepts.length - 1}
            onPrev={() => setCurrentConceptId(conceptIds[index - 1])}
            onNext={() => setCurrentConceptId(conceptIds[index + 1])}
          />
        </main>
      </div>
    </div>
  );
}
