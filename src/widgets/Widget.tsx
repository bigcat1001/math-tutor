import type { WidgetSpec } from '../lib/types';
import { MoneyLedger } from './MoneyLedger';
import { Thermometer } from './Thermometer';
import { ElevatorFloors } from './ElevatorFloors';
import { NumberLine } from './NumberLine';
// M2 会在这里继续 import ScenarioCards

export function Widget({ spec }: { spec: WidgetSpec }) {
  switch (spec.kind) {
    case 'moneyLedger':
      return <MoneyLedger {...spec} />;
    case 'thermometer':
      return <Thermometer {...spec} />;
    case 'elevatorFloors':
      return <ElevatorFloors {...spec} />;
    case 'numberLine':
      return <NumberLine {...spec} />;
    default:
      return <div className="widget widget-error">（这个互动暂时还没做好）</div>;
  }
}
