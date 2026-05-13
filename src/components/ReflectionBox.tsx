import { useState } from 'react';
import { getConceptProgress, saveReflection } from '../lib/progress';

export function ReflectionBox({ conceptId, prompt }: { conceptId: string; prompt: string }) {
  const [text, setText] = useState(() => getConceptProgress(conceptId).reflection);
  return (
    <section className="section reflection">
      <h3>当回小老师</h3>
      <p style={{ whiteSpace: 'pre-line' }}>{prompt}</p>
      <textarea
        value={text}
        onChange={(e) => { setText(e.target.value); saveReflection(conceptId, e.target.value); }}
        aria-label="小老师复盘"
        placeholder="用你自己的话写一两句…（也可以说给爸爸妈妈听，让他们帮你记）"
      />
    </section>
  );
}
