import type { ExplainBlock } from '../../lib/types';

type Props = Omit<Extract<ExplainBlock, { type: 'thermometerMini' }>, 'type'>;

export function ThermometerMini({ min, max, aboveLabel = '零上(正数)', belowLabel = '零下(负数)', zeroNote }: Props) {
  const zeroPct = ((0 - min) / (max - min)) * 100; // 距底部的高度百分比
  return (
    <div className="figure figure-thermometer-mini" data-testid="figure-thermometerMini"
         style={{ display: 'flex', gap: 16, alignItems: 'stretch', maxWidth: 360, margin: '0 auto' }}>
      <div style={{ position: 'relative', width: 50, height: 180, background: '#f4f4f0', borderRadius: 25, border: '2px solid var(--line)', flexShrink: 0 }}>
        {/* 上方(正数)淡绿带 */}
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: `${zeroPct}%`, top: 0, background: 'rgba(47,125,79,0.10)', borderRadius: '23px 23px 0 0' }} />
        {/* 下方(负数)淡红带 */}
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: `${zeroPct}%`, background: 'rgba(192,57,43,0.10)', borderRadius: '0 0 23px 23px' }} />
        {/* 0℃ 粗分界线 */}
        <div style={{ position: 'absolute', left: -6, right: -6, bottom: `${zeroPct}%`, height: 2, background: '#333', transform: 'translateY(50%)' }} />
        <span style={{ position: 'absolute', left: 'calc(100% + 8px)', bottom: `${zeroPct}%`, transform: 'translateY(50%)', fontSize: 12, fontWeight: 700, whiteSpace: 'nowrap', color: '#333' }}>0℃</span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', fontSize: 13, color: 'var(--muted)', flex: 1, paddingLeft: 36 }}>
        <div style={{ color: 'var(--accent)', fontWeight: 700 }}>↑ {aboveLabel}</div>
        {zeroNote && <div style={{ fontStyle: 'italic', fontSize: 12, color: '#444', textAlign: 'center' }}>{zeroNote}</div>}
        <div style={{ color: 'var(--warn)', fontWeight: 700 }}>↓ {belowLabel}</div>
      </div>
    </div>
  );
}
