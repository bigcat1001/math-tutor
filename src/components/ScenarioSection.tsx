export function ScenarioSection({ text }: { text: string }) {
  return (
    <section className="section">
      <h3>先看个问题</h3>
      <div className="scenario" style={{ whiteSpace: 'pre-line' }}>{text}</div>
    </section>
  );
}
