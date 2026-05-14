import { useEffect, useMemo, useReducer, useState } from 'react';
import { subjects, subjectById } from './data';
import type { SubjectId } from './lib/types';
import { subscribeProgress } from './lib/progress';
import { ProgressBar } from './components/ProgressBar';
import { Sidebar } from './components/Sidebar';
import { ConceptPage } from './components/ConceptPage';
import { UnitTabs } from './components/UnitTabs';
import { SubjectTabs } from './components/SubjectTabs';

// hash 形如:
//   `#/math/unit-id/concept-id`(新,带科目)
//   `#/unit-id/concept-id`(旧版兼容,默认 math)
//   `#/concept-id`(更旧兼容)
type Parsed = { subject: SubjectId | null; unitId: string | null; conceptId: string | null };
function readHash(): Parsed {
  const raw = window.location.hash.replace(/^#\/?/, '');
  if (!raw) return { subject: null, unitId: null, conceptId: null };
  const parts = raw.split('/');
  // 检查第一段是不是科目 id
  if (parts[0] === 'math' || parts[0] === 'phy') {
    return {
      subject: parts[0] as SubjectId,
      unitId: parts[1] || null,
      conceptId: parts[2] || null,
    };
  }
  // 旧 hash:`#/unit-id/concept-id` 或 `#/concept-id`
  if (parts.length === 1) return { subject: null, unitId: null, conceptId: parts[0] || null };
  return { subject: null, unitId: parts[0] || null, conceptId: parts[1] || null };
}

export function App() {
  // 1) 解析初始 subject
  const initialSubject: SubjectId = (() => {
    const { subject, unitId, conceptId } = readHash();
    if (subject) return subject;
    // 旧 hash 兼容:看 unitId 在哪个 subject 里
    for (const s of subjects) {
      if (unitId && s.course.units.some((u) => u.id === unitId)) return s.id;
      if (conceptId && s.course.units.some((u) => u.concepts.some((c) => c.id === conceptId))) return s.id;
    }
    return 'math';
  })();
  const [selectedSubjectId, setSelectedSubjectId] = useState<SubjectId>(initialSubject);

  const subject = subjectById(selectedSubjectId);
  const course = subject.course;
  const hasUnits = course.units.length > 0;

  // 2) 在当前 subject 下解析 unit
  const initialUnitId = (() => {
    const { unitId, conceptId } = readHash();
    if (unitId && course.units.some((u) => u.id === unitId)) return unitId;
    if (conceptId) {
      const u = course.units.find((u) => u.concepts.some((c) => c.id === conceptId));
      if (u) return u.id;
    }
    return course.units[0]?.id ?? '';
  })();
  const [selectedUnitId, setSelectedUnitId] = useState<string>(initialUnitId);

  const currentUnit = course.units.find((u) => u.id === selectedUnitId) ?? course.units[0];
  const conceptIds = useMemo(() => currentUnit?.concepts.map((c) => c.id) ?? [], [currentUnit]);

  const initialConceptId = (() => {
    const { conceptId } = readHash();
    if (conceptId && conceptIds.includes(conceptId)) return conceptId;
    return conceptIds[0] ?? '';
  })();
  const [currentConceptId, setCurrentConceptId] = useState<string>(initialConceptId);

  const [, forceRerender] = useReducer((x: number) => x + 1, 0);
  useEffect(() => subscribeProgress(forceRerender), []);

  // 科目切换
  function selectSubject(id: SubjectId) {
    if (id === selectedSubjectId) return;
    const newSubject = subjectById(id);
    setSelectedSubjectId(id);
    const firstUnit = newSubject.course.units[0];
    if (firstUnit) {
      setSelectedUnitId(firstUnit.id);
      setCurrentConceptId(firstUnit.concepts[0]?.id ?? '');
    } else {
      setSelectedUnitId('');
      setCurrentConceptId('');
    }
  }

  // 单元切换:重置到该单元第一个概念
  function selectUnit(id: string) {
    const u = course.units.find((u) => u.id === id);
    if (!u) return;
    setSelectedUnitId(id);
    setCurrentConceptId(u.concepts[0]?.id ?? '');
  }

  // hash 同步
  useEffect(() => {
    if (selectedUnitId && currentConceptId) {
      window.location.hash = `#/${selectedSubjectId}/${selectedUnitId}/${currentConceptId}`;
    } else {
      window.location.hash = `#/${selectedSubjectId}`;
    }
  }, [selectedSubjectId, selectedUnitId, currentConceptId]);

  useEffect(() => {
    const onHash = () => {
      const { subject: hashSubject, unitId, conceptId } = readHash();
      if (hashSubject && hashSubject !== selectedSubjectId) {
        selectSubject(hashSubject);
        return;
      }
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
  }, [selectedSubjectId, course]);

  // 物理 course 还没建好的占位
  if (!hasUnits) {
    return (
      <div className="app">
        <SubjectTabs subjects={subjects} currentId={selectedSubjectId} onSelect={selectSubject} />
        <div className="app-body">
          <main className="content">
            <div style={{ padding: 40, textAlign: 'center' }}>
              <div style={{ fontSize: 64 }}>{subject.emoji}</div>
              <h2>{subject.title}模块开发中</h2>
              <p style={{ color: 'var(--muted)' }}>很快上线 — 切回另一个科目继续学吧。</p>
            </div>
          </main>
        </div>
      </div>
    );
  }

  if (currentUnit.concepts.length === 0) {
    return (
      <div className="app">
        <SubjectTabs subjects={subjects} currentId={selectedSubjectId} onSelect={selectSubject} />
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
      <SubjectTabs subjects={subjects} currentId={selectedSubjectId} onSelect={selectSubject} />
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
