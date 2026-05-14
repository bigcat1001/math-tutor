import { useState } from 'react';
import type { WidgetSpec } from '../lib/types';

type Expression = 'curious' | 'aha' | 'wow' | 'excited' | 'thinking';
type Props = Omit<Extract<WidgetSpec, { kind: 'scientistCharacter' }>, 'kind'>;

interface FaceParams {
  leftEyeRy: number;
  rightEyeRy: number;
  leftBrow: string;
  rightBrow: string;
  mouth: string;
  bodyTransform: string;
  extra?: React.ReactNode;
}

function getFaceParams(expr: Expression): FaceParams {
  switch (expr) {
    case 'curious':
      return {
        leftEyeRy: 7,
        rightEyeRy: 5,
        leftBrow: 'M 28 38 Q 35 32 42 36',
        rightBrow: 'M 58 40 Q 65 36 72 40',
        mouth: 'M 40 62 Q 50 70 60 62',
        bodyTransform: 'rotate(-6, 50, 90)',
        extra: null,
      };
    case 'aha':
      return {
        leftEyeRy: 9,
        rightEyeRy: 9,
        leftBrow: 'M 28 34 Q 35 30 42 34',
        rightBrow: 'M 58 34 Q 65 30 72 34',
        mouth: 'M 38 62 Q 50 72 62 62',
        bodyTransform: '',
        extra: (
          <>
            <ellipse cx="50" cy="14" rx="8" ry="11" fill="#fffde7" stroke="#fdd835" strokeWidth="2" />
            <line x1="50" y1="3" x2="50" y2="0" stroke="#fdd835" strokeWidth="2" />
            <line x1="42" y1="6" x2="40" y2="3" stroke="#fdd835" strokeWidth="2" />
            <line x1="58" y1="6" x2="60" y2="3" stroke="#fdd835" strokeWidth="2" />
          </>
        ),
      };
    case 'wow':
      return {
        leftEyeRy: 10,
        rightEyeRy: 10,
        leftBrow: 'M 28 32 Q 35 26 42 32',
        rightBrow: 'M 58 32 Q 65 26 72 32',
        mouth: 'M 44 62 Q 50 74 56 62',
        bodyTransform: '',
        extra: null,
      };
    case 'excited':
      return {
        leftEyeRy: 3,
        rightEyeRy: 3,
        leftBrow: 'M 28 36 Q 35 32 42 36',
        rightBrow: 'M 58 36 Q 65 32 72 36',
        mouth: 'M 36 60 Q 50 76 64 60',
        bodyTransform: '',
        extra: (
          <>
            <line x1="15" y1="100" x2="8" y2="82" stroke="#4caf50" strokeWidth="3" strokeLinecap="round" />
            <line x1="85" y1="100" x2="92" y2="82" stroke="#4caf50" strokeWidth="3" strokeLinecap="round" />
          </>
        ),
      };
    case 'thinking':
      return {
        leftEyeRy: 1,
        rightEyeRy: 1,
        leftBrow: 'M 28 38 Q 35 34 42 38',
        rightBrow: 'M 58 38 Q 65 34 72 38',
        mouth: 'M 42 66 Q 50 62 58 66',
        bodyTransform: '',
        extra: (
          <>
            <line x1="15" y1="100" x2="20" y2="115" stroke="#4caf50" strokeWidth="3" strokeLinecap="round" />
            <ellipse cx="26" cy="121" rx="8" ry="5" fill="#4caf50" />
          </>
        ),
      };
  }
}

function ScientistSVG({ expression }: { expression: Expression }) {
  const p = getFaceParams(expression);
  return (
    <svg viewBox="0 0 100 180" width="110" height="198" aria-label={`小科学家 ${expression}`}>
      {/* Body / coat */}
      <rect x="18" y="110" width="64" height="60" rx="10" fill="white" stroke="#bbb" strokeWidth="2" />
      <rect x="30" y="110" width="40" height="60" fill="#e3f2fd" rx="4" />
      {/* Coat pocket */}
      <rect x="58" y="130" width="16" height="12" rx="3" fill="none" stroke="#90caf9" strokeWidth="1.5" />
      {/* Neck */}
      <rect x="42" y="100" width="16" height="14" rx="4" fill="#ffcc80" />
      {/* Head */}
      <ellipse cx="50" cy="68" rx="32" ry="34" fill="#ffcc80" />
      {/* Glasses frame */}
      <rect x="24" y="54" width="18" height="14" rx="5" fill="none" stroke="#555" strokeWidth="2" />
      <rect x="58" y="54" width="18" height="14" rx="5" fill="none" stroke="#555" strokeWidth="2" />
      <line x1="42" y1="61" x2="58" y2="61" stroke="#555" strokeWidth="2" />
      <line x1="14" y1="61" x2="24" y2="61" stroke="#555" strokeWidth="2" />
      <line x1="76" y1="61" x2="86" y2="61" stroke="#555" strokeWidth="2" />
      {/* Eyes */}
      <ellipse cx="33" cy="61" rx="5" ry={p.leftEyeRy} fill="#333" />
      <ellipse cx="67" cy="61" rx="5" ry={p.rightEyeRy} fill="#333" />
      {/* Eyebrows */}
      <path d={p.leftBrow} stroke="#6d4c41" strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d={p.rightBrow} stroke="#6d4c41" strokeWidth="2" fill="none" strokeLinecap="round" />
      {/* Mouth */}
      <path d={p.mouth} stroke="#c62828" strokeWidth="2" fill="none" strokeLinecap="round" />
      {/* Hair */}
      <path d="M 20 54 Q 25 30 50 28 Q 75 30 80 54" fill="#5d4037" />
      {/* Arms (default down unless excited) */}
      {expression !== 'excited' && expression !== 'thinking' && (
        <>
          <line x1="18" y1="118" x2="8" y2="148" stroke="#4caf50" strokeWidth="6" strokeLinecap="round" />
          <line x1="82" y1="118" x2="92" y2="148" stroke="#4caf50" strokeWidth="6" strokeLinecap="round" />
        </>
      )}
      {/* Expression-specific extras */}
      <g transform={p.bodyTransform}>{p.extra}</g>
    </svg>
  );
}

export function ScientistCharacter({ initialExpression, sayings }: Props) {
  const [index, setIndex] = useState(0);

  const currentExpression: Expression =
    sayings.length > 0 ? sayings[index]!.expression : initialExpression;
  const currentText = sayings.length > 0 ? sayings[index]!.text : '';

  const handlePrev = () => setIndex(i => Math.max(0, i - 1));
  const handleNext = () => setIndex(i => Math.min(sayings.length - 1, i + 1));

  return (
    <div
      data-testid="scientist-character"
      className="widget"
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 8,
        padding: '16px 12px',
        userSelect: 'none',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8, width: '100%', maxWidth: 400 }}>
        {/* Scientist SVG */}
        <div style={{ flexShrink: 0 }}>
          <ScientistSVG expression={currentExpression} />
        </div>
        {/* Speech bubble */}
        <div style={{ flex: 1, position: 'relative', marginTop: 24 }}>
          <svg
            viewBox="0 0 220 100"
            style={{ width: '100%', maxWidth: 220, display: 'block' }}
            aria-hidden="true"
          >
            <rect x="4" y="4" width="210" height="86" rx="14" ry="14"
              fill="#fffde7" stroke="#f9a825" strokeWidth="2.5" />
            <polygon points="4,40 0,54 14,44" fill="#fffde7" stroke="#f9a825" strokeWidth="2.5"
              strokeLinejoin="round" />
            <polygon points="4,40 0,54 14,44" fill="#fffde7" />
          </svg>
          <div
            data-testid="saying-text"
            style={{
              position: 'absolute',
              top: 12,
              left: 18,
              right: 10,
              bottom: 6,
              fontSize: 15,
              lineHeight: 1.45,
              color: '#333',
              display: 'flex',
              alignItems: 'center',
            }}
          >
            {currentText}
          </div>
        </div>
      </div>

      {/* Navigation buttons */}
      {sayings.length > 1 && (
        <div style={{ display: 'flex', gap: 16, marginTop: 4 }}>
          <button
            onClick={handlePrev}
            disabled={index === 0}
            style={{
              fontSize: 18,
              padding: '4px 16px',
              borderRadius: 8,
              border: '2px solid #f9a825',
              background: index === 0 ? '#f5f5f5' : '#fffde7',
              cursor: index === 0 ? 'default' : 'pointer',
              opacity: index === 0 ? 0.4 : 1,
            }}
          >
            ◀
          </button>
          <span style={{ fontSize: 13, color: '#888', alignSelf: 'center' }}>
            {index + 1} / {sayings.length}
          </span>
          <button
            onClick={handleNext}
            disabled={index === sayings.length - 1}
            style={{
              fontSize: 18,
              padding: '4px 16px',
              borderRadius: 8,
              border: '2px solid #f9a825',
              background: index === sayings.length - 1 ? '#f5f5f5' : '#fffde7',
              cursor: index === sayings.length - 1 ? 'default' : 'pointer',
              opacity: index === sayings.length - 1 ? 0.4 : 1,
            }}
          >
            ▶
          </button>
        </div>
      )}
    </div>
  );
}
