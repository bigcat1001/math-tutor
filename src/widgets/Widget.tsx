import type { WidgetSpec } from '../lib/types';
import { MoneyLedger } from './MoneyLedger';
import { Thermometer } from './Thermometer';
// M2 会在这里继续 import ElevatorFloors / NumberLine / ScenarioCards

export function Widget({ spec }: { spec: WidgetSpec }) {
  switch (spec.kind) {
    case 'moneyLedger':
      return <MoneyLedger {...spec} />;
    case 'thermometer':
      return <Thermometer {...spec} />;
    default:
      return <div className="widget widget-error">（这个互动暂时还没做好）</div>;
  }
}
