import type { Concept } from '../lib/types';
import { Widget } from '../widgets/Widget';

export function DemoSection({ demo }: { demo: Concept['demo'] }) {
  return (
    <section className="section">
      <h3>动手玩一玩</h3>
      <p style={{ whiteSpace: 'pre-line' }}>{demo.intro}</p>
      <Widget spec={demo.widget} />
    </section>
  );
}
