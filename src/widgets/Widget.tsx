import type { WidgetSpec } from '../lib/types';
import { CircleAnimator } from './CircleAnimator';
import { SectorViewer } from './SectorViewer';
import { Cylinder3D } from './Cylinder3D';
import { CylinderUnfold } from './CylinderUnfold';
import { Cone3D } from './Cone3D';
import { SystemEquationSolver } from './SystemEquationSolver';
import { MoneyLedger } from './MoneyLedger';
import { Thermometer } from './Thermometer';
import { ElevatorFloors } from './ElevatorFloors';
import { NumberLine } from './NumberLine';
import { ScenarioCards } from './ScenarioCards';
import { ShapeMorph } from './ShapeMorph';
import { AreaUnitGrid } from './AreaUnitGrid';
import { BalanceScale } from './BalanceScale';
import { EquationSteps } from './EquationSteps';
import { DecimalPointShifter } from './DecimalPointShifter';
import { LongDivision } from './LongDivision';
import { Spinner } from './Spinner';
import { DiceRoller } from './DiceRoller';
import { Cuboid3D } from './Cuboid3D';
import { BoxNet } from './BoxNet';
import { VolumeFill } from './VolumeFill';
import { JourneyAnimator } from './JourneyAnimator';
import { UnitConversion3D } from './UnitConversion3D';
import { SignedAddition } from './SignedAddition';
import { AlgebraTree } from './AlgebraTree';
import { TermCombiner } from './TermCombiner';
import { AnglePlay } from './AnglePlay';
import { PolynomialMultiplier } from './PolynomialMultiplier';
import { FactoringTree } from './FactoringTree';
import { TransformVisualizer } from './TransformVisualizer';
import { InequalityNumberLine } from './InequalityNumberLine';
import { ParallelLineAngles } from './ParallelLineAngles';
import { TriangleCongruence } from './TriangleCongruence';
import { RealNumberLine } from './RealNumberLine';
import { RadicalSimplifier } from './RadicalSimplifier';
import { QuadraticSolver } from './QuadraticSolver';
import { PythagorasVisual } from './PythagorasVisual';
import { CoordinatePlane } from './CoordinatePlane';
import { LinearFunctionPlotter } from './LinearFunctionPlotter';
import { InverseFunctionPlotter } from './InverseFunctionPlotter';
import { SimilarTriangles } from './SimilarTriangles';
import { QuadraticPlotter } from './QuadraticPlotter';
import { CircleTheorems } from './CircleTheorems';
import { ScientistCharacter } from './ScientistCharacter';
import { SpeedDistanceTime } from './SpeedDistanceTime';
import { ForceVectors } from './ForceVectors';
import { FrictionDemo } from './FrictionDemo';
import { LeverBalance } from './LeverBalance';
import { PulleySystem } from './PulleySystem';
import { BuoyancyTank } from './BuoyancyTank';
import { PressureColumn } from './PressureColumn';
import { WaveAnimator } from './WaveAnimator';
import { LightRefractor } from './LightRefractor';
import { LensRayDiagram } from './LensRayDiagram';
import { TemperatureSimulator } from './TemperatureSimulator';
import { DensityBalance } from './DensityBalance';
import { HeatExchange } from './HeatExchange';
import { CircuitBuilder } from './CircuitBuilder';
import { OhmsLaw } from './OhmsLaw';
import { PowerCalculator } from './PowerCalculator';
import { MagneticField } from './MagneticField';
import { ElectromagneticInduction } from './ElectromagneticInduction';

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
    case 'scenarioCards':
      return <ScenarioCards {...spec} />;
    case 'shapeMorph':
      return <ShapeMorph {...spec} />;
    case 'areaUnitGrid':
      return <AreaUnitGrid {...spec} />;
    case 'balanceScale':
      return <BalanceScale {...spec} />;
    case 'equationSteps':
      return <EquationSteps {...spec} />;
    case 'decimalPointShifter':
      return <DecimalPointShifter {...spec} />;
    case 'longDivision':
      return <LongDivision {...spec} />;
    case 'spinner':
      return <Spinner {...spec} />;
    case 'diceRoller':
      return <DiceRoller {...spec} />;
    case 'cuboid3D':
      return <Cuboid3D {...spec} />;
    case 'boxNet':
      return <BoxNet {...spec} />;
    case 'volumeFill':
      return <VolumeFill {...spec} />;
    case 'journeyAnimator':
      return <JourneyAnimator {...spec} />;
    case 'unitConversion3D':
      return <UnitConversion3D {...spec} />;
    case 'signedAddition':
      return <SignedAddition {...spec} />;
    case 'algebraTree':
      return <AlgebraTree {...spec} />;
    case 'termCombiner':
      return <TermCombiner {...spec} />;
    case 'anglePlay':
      return <AnglePlay {...spec} />;
    case 'circleAnimator':
      return <CircleAnimator {...spec} />;
    case 'sectorViewer':
      return <SectorViewer {...spec} />;
    case 'cylinder3D':
      return <Cylinder3D {...spec} />;
    case 'cylinderUnfold':
      return <CylinderUnfold {...spec} />;
    case 'cone3D':
      return <Cone3D {...spec} />;
    case 'systemEquationSolver':
      return <SystemEquationSolver {...spec} />;
    case 'polynomialMultiplier':
      return <PolynomialMultiplier {...spec} />;
    case 'factoringTree':
      return <FactoringTree {...spec} />;
    case 'transformVisualizer':
      return <TransformVisualizer {...spec} />;
    case 'inequalityNumberLine':
      return <InequalityNumberLine {...spec} />;
    case 'parallelLineAngles':
      return <ParallelLineAngles {...spec} />;
    case 'triangleCongruence':
      return <TriangleCongruence {...spec} />;
    case 'realNumberLine':
      return <RealNumberLine {...spec} />;
    case 'radicalSimplifier':
      return <RadicalSimplifier {...spec} />;
    case 'quadraticSolver':
      return <QuadraticSolver {...spec} />;
    case 'pythagorasVisual':
      return <PythagorasVisual {...spec} />;
    case 'coordinatePlane':
      return <CoordinatePlane {...spec} />;
    case 'linearFunctionPlotter':
      return <LinearFunctionPlotter {...spec} />;
    case 'inverseFunctionPlotter':
      return <InverseFunctionPlotter {...spec} />;
    case 'similarTriangles':
      return <SimilarTriangles {...spec} />;
    case 'quadraticPlotter':
      return <QuadraticPlotter {...spec} />;
    case 'circleTheorems':
      return <CircleTheorems {...spec} />;
    case 'scientistCharacter':
      return <ScientistCharacter {...spec} />;
    case 'speedDistanceTime':
      return <SpeedDistanceTime {...spec} />;
    case 'forceVectors':
      return <ForceVectors {...spec} />;
    case 'frictionDemo':
      return <FrictionDemo {...spec} />;
    case 'leverBalance':
      return <LeverBalance {...spec} />;
    case 'pulleySystem':
      return <PulleySystem {...spec} />;
    case 'buoyancyTank':
      return <BuoyancyTank {...spec} />;
    case 'pressureColumn':
      return <PressureColumn {...spec} />;
    case 'waveAnimator':
      return <WaveAnimator {...spec} />;
    case 'lightRefractor':
      return <LightRefractor {...spec} />;
    case 'lensRayDiagram':
      return <LensRayDiagram {...spec} />;
    case 'temperatureSimulator':
      return <TemperatureSimulator {...spec} />;
    case 'densityBalance':
      return <DensityBalance {...spec} />;
    case 'heatExchange':
      return <HeatExchange {...spec} />;
    case 'circuitBuilder':
      return <CircuitBuilder {...spec} />;
    case 'ohmsLaw':
      return <OhmsLaw {...spec} />;
    case 'powerCalculator':
      return <PowerCalculator {...spec} />;
    case 'magneticField':
      return <MagneticField {...spec} />;
    case 'electromagneticInduction':
      return <ElectromagneticInduction {...spec} />;
    default:
      return <div className="widget widget-error">（这个互动暂时还没做好）</div>;
  }
}
