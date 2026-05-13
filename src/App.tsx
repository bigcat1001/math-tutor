import { useEffect, useReducer, useState } from 'react';
import { pilotUnit, conceptsInPilot } from './data';
import { subscribeProgress } from './lib/progress';
import { ProgressBar } from './components/ProgressBar';
import { Sidebar } from './components/Sidebar';
import { ConceptPage } from './components/ConceptPage';

function readHash(): string | null {
  const h = window.location.hash.replace(/^#\/?/, '');
  return h || null;
}

export function App() {
  const ids = conceptsInPilot.map((c) => c.id);
  const [currentId, setCurrentId] = useState<string>(() => {
    const fromHash = readHash();
    return fromHash && ids.includes(fromHash) ? fromHash : ids[0];
  });
  const [, forceRerender] = useReducer((x: number) => x + 1, 0);

  // 进度变化时重渲染（让侧栏的 ✓ / 分数刷新）
  useEffect(() => subscribeProgress(forceRerender), []);

  // currentId 变了 → 写回 hash
  useEffect(() => { window.location.hash = `#/${currentId}`; }, [currentId]);

  // 浏览器前进/后退改了 hash → 跟着切
  useEffect(() => {
    const onHash = () => { const h = readHash(); if (h && ids.includes(h)) setCurrentId(h); };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const index = Math.max(0, ids.indexOf(currentId));
  const concept = conceptsInPilot[index];

  return (
    <div className="app">
      <ProgressBar unitTitle={pilotUnit.title} currentIndex={index} total={conceptsInPilot.length} />
      <div className="app-body">
        <Sidebar concepts={conceptsInPilot} currentId={currentId} onSelect={setCurrentId} />
        <main className="content">
          <ConceptPage
            concept={concept}
            hasPrev={index > 0}
            hasNext={index < conceptsInPilot.length - 1}
            onPrev={() => setCurrentId(ids[index - 1])}
            onNext={() => setCurrentId(ids[index + 1])}
          />
        </main>
      </div>
    </div>
  );
}
