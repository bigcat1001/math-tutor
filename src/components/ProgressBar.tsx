export function ProgressBar({ unitTitle, currentIndex, total }: {
  unitTitle: string; currentIndex: number; total: number;
}) {
  const pct = total > 0 ? Math.round(((currentIndex + 1) / total) * 100) : 0;
  return (
    <div className="topbar">
      <div className="progress-bar-wrap">
        <strong>{unitTitle}</strong>
        <div className="progress-bar-track"><div className="progress-bar-fill" style={{ width: `${pct}%` }} /></div>
        <span>概念 {currentIndex + 1} / {total}</span>
      </div>
    </div>
  );
}
