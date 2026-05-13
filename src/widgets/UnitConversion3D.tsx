import type { WidgetSpec } from '../lib/types';
import { UnitConversion3D as Figure } from '../components/figures/UnitConversion3D';

type Props = Omit<Extract<WidgetSpec, { kind: 'unitConversion3D' }>, 'kind'>;

export function UnitConversion3D(props: Props) {
  return (
    <div className="widget" data-testid="widget-unit-conversion-3d">
      <Figure {...props} />
    </div>
  );
}
