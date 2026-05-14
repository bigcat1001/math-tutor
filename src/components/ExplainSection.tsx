import type { ExplainBlock } from '../lib/types';
import { DirectionPair } from './figures/DirectionPair';
import { ThermometerMini } from './figures/ThermometerMini';
import { NumberLineMini } from './figures/NumberLineMini';
import { AltitudeMini } from './figures/AltitudeMini';
import { DecimalAreaMini } from './figures/DecimalAreaMini';
import { EquationFlowMini } from './figures/EquationFlowMini';
import { ProbabilityBagMini } from './figures/ProbabilityBagMini';
import { FrequencyBarsMini } from './figures/FrequencyBarsMini';
import { CubeStacking } from './figures/CubeStacking';
import { UnitConversion3D } from './figures/UnitConversion3D';
import { JourneyAnimator } from '../widgets/JourneyAnimator';
import { Cuboid3D } from '../widgets/Cuboid3D';
import { SignedJumpMini } from './figures/SignedJumpMini';
import { AlgebraTreeMini } from './figures/AlgebraTreeMini';
import { PercentBar } from './figures/PercentBar';
import { CircleMini } from './figures/CircleMini';
import { TermGrid } from './figures/TermGrid';
import { AngleConditionMini } from './figures/AngleConditionMini';
import { CoordinateMini } from './figures/CoordinateMini';
import { HistoryComic } from './figures/HistoryComic';
import { ScientistSay } from './figures/ScientistSay';
import { ForceArrowMini } from './figures/ForceArrowMini';
import { CircuitMini } from './figures/CircuitMini';
import { WaveMini } from './figures/WaveMini';
import { LightPathMini } from './figures/LightPathMini';
import { MagneticLineMini } from './figures/MagneticLineMini';
import { ThermometerPhysMini } from './figures/ThermometerPhysMini';
import { MoleculeMini } from './figures/MoleculeMini';

export function ExplainSection({ blocks }: { blocks: ExplainBlock[] }) {
  return (
    <section className="section explain">
      <h3>我们来弄明白</h3>
      {blocks.map((b, i) => {
        switch (b.type) {
          case 'p':
            return <p key={i} style={{ whiteSpace: 'pre-line' }}>{b.text}</p>;
          case 'callout':
            return <div key={i} className="callout" style={{ whiteSpace: 'pre-line' }}>{b.text}</div>;
          case 'table':
            return (
              <table key={i}>
                <thead><tr>{b.headers.map((h, j) => <th key={j}>{h}</th>)}</tr></thead>
                <tbody>{b.rows.map((row, j) => <tr key={j}>{row.map((cell, k) => <td key={k}>{cell}</td>)}</tr>)}</tbody>
              </table>
            );
          case 'directionPair':
            return <DirectionPair key={i} centerLabel={b.centerLabel} left={b.left} right={b.right} />;
          case 'thermometerMini':
            return <ThermometerMini key={i} min={b.min} max={b.max} aboveLabel={b.aboveLabel} belowLabel={b.belowLabel} zeroNote={b.zeroNote} />;
          case 'numberLineMini':
            return <NumberLineMini key={i} min={b.min} max={b.max} step={b.step} marks={b.marks} connectors={b.connectors} directionLabels={b.directionLabels} />;
          case 'altitudeMini':
            return <AltitudeMini key={i} items={b.items} seaLevelLabel={b.seaLevelLabel} />;
          case 'decimalAreaMini':
            return <DecimalAreaMini key={i} columns={b.columns} rows={b.rows} xCount={b.xCount} yCount={b.yCount} xLabel={b.xLabel} yLabel={b.yLabel} resultLabel={b.resultLabel} />;
          case 'equationFlowMini':
            return <EquationFlowMini key={i} steps={b.steps} />;
          case 'probabilityBagMini':
            return <ProbabilityBagMini key={i} title={b.title} balls={b.balls} targetLabel={b.targetLabel} fraction={b.fraction} />;
          case 'frequencyBarsMini':
            return <FrequencyBarsMini key={i} title={b.title} bars={b.bars} />;
          case 'cuboid3D':
            return <Cuboid3D key={i} length={b.length} width={b.width} height={b.height} unit={b.unit} showFormula={b.showFormula} />;
          case 'cubeStacking':
            return <CubeStacking key={i} rows={b.rows} cols={b.cols} layers={b.layers} unit={b.unit} label={b.label} />;
          case 'unitConversion3D':
            return <UnitConversion3D key={i} bigSide={b.bigSide} bigUnit={b.bigUnit} smallSide={b.smallSide} smallUnit={b.smallUnit} label={b.label} />;
          case 'journeyAnimator':
            return <JourneyAnimator key={i} mode={b.mode} carA={b.carA} carB={b.carB} durationSec={b.durationSec} trackLength={b.trackLength} unit={b.unit} />;
          case 'signedJumpMini':
            return <SignedJumpMini key={i} min={b.min} max={b.max} start={b.start} delta={b.delta} label={b.label} />;
          case 'algebraTreeMini':
            return <AlgebraTreeMini key={i} expression={b.expression} varName={b.varName} varValue={b.varValue} result={b.result} />;
          case 'percentBar':
            return <PercentBar key={i} total={b.total} parts={b.parts} />;
          case 'circleMini':
            return <CircleMini key={i} radius={b.radius} showDiameter={b.showDiameter} showCircumference={b.showCircumference} centerLabel={b.centerLabel} />;
          case 'termGrid':
            return <TermGrid key={i} rows={b.rows} cols={b.cols} cells={b.cells} />;
          case 'angleConditionMini':
            return <AngleConditionMini key={i} pairs={b.pairs} />;
          case 'coordinateMini':
            return <CoordinateMini key={i} points={b.points} />;
          case 'historyComic':
            return <HistoryComic key={i} title={b.title} time={b.time} problem={b.problem} mathIdea={b.mathIdea} panels={b.panels} />;
          case 'scientistSay':
            return <ScientistSay key={i} expression={b.expression} text={b.text} />;
          case 'forceArrowMini':
            return <ForceArrowMini key={i} arrows={b.arrows} objectLabel={b.objectLabel} />;
          case 'circuitMini':
            return <CircuitMini key={i} components={b.components} isClosed={b.isClosed} />;
          case 'waveMini':
            return <WaveMini key={i} frequency={b.frequency} amplitude={b.amplitude} label={b.label} color={b.color} />;
          case 'lightPathMini':
            return <LightPathMini key={i} mode={b.mode} incidentAngle={b.incidentAngle} />;
          case 'magneticLineMini':
            return <MagneticLineMini key={i} magnetType={b.magnetType} />;
          case 'thermometerPhysMini':
            return <ThermometerPhysMini key={i} tempC={b.tempC} stateLabel={b.stateLabel} />;
          case 'moleculeMini':
            return <MoleculeMini key={i} state={b.state} />;
        }
      })}
    </section>
  );
}
