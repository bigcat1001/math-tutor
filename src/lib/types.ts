// 辅助类型:方向终端、数轴标记
export type DirectionEnd = { arrowText?: string; label: string; tone: 'pos' | 'neg' | 'neutral' };
export type NumberLineMark = { value: number; label?: string; tone?: 'pos' | 'neg' | 'neutral' };

// 一个讲解块:普通段落 / 高亮提醒框 / 表格 / 小插图
export type ExplainBlock =
  | { type: 'p'; text: string }
  | { type: 'callout'; text: string }
  | { type: 'table'; headers: string[]; rows: string[][] }
  | { type: 'directionPair'; centerLabel: string; left: DirectionEnd; right: DirectionEnd }
  | { type: 'thermometerMini'; min: number; max: number; aboveLabel?: string; belowLabel?: string; zeroNote?: string }
  | { type: 'numberLineMini'; min: number; max: number; step?: number; marks: NumberLineMark[]; connectors?: { from: number; to: number; label?: string }[]; directionLabels?: { left?: string; right?: string } }
  | { type: 'altitudeMini'; items: { value: number; label: string; shape: 'peak' | 'basin' | 'flat' }[]; seaLevelLabel?: string }
  | { type: 'decimalAreaMini'; columns: number; rows: number; xCount: number; yCount: number; xLabel: string; yLabel: string; resultLabel: string }
  | { type: 'equationFlowMini'; steps: { label: string; text: string }[] }
  | { type: 'probabilityBagMini'; title: string; balls: { label: string; color: string; count: number }[]; targetLabel: string; fraction: string }
  | { type: 'frequencyBarsMini'; title: string; bars: { label: string; value: number; max: number; color: string; note?: string }[] }
  | { type: 'cuboid3D';
      length: number; width: number; height: number;
      unit?: string;
      showFormula?: boolean;
    }
  | { type: 'cubeStacking';
      rows: number; cols: number; layers: number;
      unit: string;
      label?: string;
    }
  | { type: 'unitConversion3D';
      bigSide: number; bigUnit: string;
      smallSide: number; smallUnit: string;
      label?: string;
    }
  | { type: 'journeyAnimator';
      mode: 'meeting' | 'chasing' | 'oneWay';
      carA: { name: string; startX: number; speed: number; direction: 1 | -1 };
      carB?: { name: string; startX: number; speed: number; direction: 1 | -1 };
      durationSec: number;
      trackLength: number;
      unit?: string;
    }
  | { type: 'signedJumpMini';
      // 一个简化版数轴跳,只展示一步
      min: number; max: number;
      start: number;
      delta: number;
      label?: string;  // "+3"、"−5"
    }
  | { type: 'algebraTreeMini';
      // 简化版表达式可视化,仅静态展示(可选 ▶ 高亮逐步)
      expression: string;
      varName: string;
      varValue: number;
      result: string;  // 最终值
    }
  | { type: 'percentBar';
      total: number;
      parts: { label: string; value: number; color: string }[];
    }
  | { type: 'circleMini';
      radius: number;
      showDiameter?: boolean;
      showCircumference?: boolean;
      centerLabel?: string;
    }
  | { type: 'termGrid';
      rows: string[];
      cols: string[];
      cells: string[][];
    }
  | { type: 'angleConditionMini';
      pairs: { angle1: number; angle2: number; label: string }[];
    }
  | { type: 'coordinateMini';
      points: { x: number; y: number; label: string; color?: string }[];
    };

// 交互演示组件的配置（判别联合，kind 决定用哪个组件）
export type WidgetSpec =
  | { kind: 'moneyLedger'; start: number; actions: { label: string; delta: number }[] }
  | { kind: 'thermometer'; min: number; max: number; start: number; markers?: ReadonlyArray<{ readonly value: number; readonly label: string }> }
  | { kind: 'elevatorFloors'; minFloor: number; maxFloor: number; start: number }
  | { kind: 'numberLine'; min: number; max: number; step: number; target?: number }
  | { kind: 'scenarioCards'; cards: { prompt: string; sign: '+' | '-'; value: number; unit: string }[] }
  | { kind: 'shapeMorph';
      mode: 'parallelogramToRect' | 'triangleDoubled' | 'trapezoidDoubled';
      base: number;           // 底(SVG 单位)
      height: number;         // 高
      topBase?: number;       // 仅梯形:上底
      slant?: number;         // 平行四边形/梯形的倾斜偏移
      labelBase?: string;     // "底 = 5 cm"
      labelHeight?: string;   // "高 = 3 cm"
      labelTopBase?: string;  // "上底 = 4 cm"
    }
  | { kind: 'areaUnitGrid';
      // 默认展示 1m × 1m → 100×100 cm 网格;参数化以便复用
      bigSide: number;        // 大格边长(用户能读懂的值,如 1)
      bigUnit: string;        // 大格单位,如 'm'
      bigAreaLabel: string;   // 大格面积说明,如 '1 m² (1m × 1m)'
      smallSide: number;      // 小格边长,如 100
      smallUnit: string;      // 小格单位,如 'cm'
      smallAreaLabel: string; // '10 000 cm² (100 × 100 个 1 cm²)'
      gridLinesPerSide: number; // 渲染用 grid 线条数,通常 10(不渲染 100 线,密度太高)
    }
  | { kind: 'balanceScale';
      initialLeftXs: number;    // 左边 x 块数量(每个代表 1 个 x)
      initialLeftNum: number;   // 左边数字部分
      initialRightXs: number;
      initialRightNum: number;
      ops: { label: string; type: 'add' | 'subtract'; value: number }[];
    }
  | { kind: 'equationSteps';
      steps: { equation: string; note?: string }[];
    }
  | { kind: 'decimalPointShifter';
      initial: string;
      ops: { label: string; type: 'mult10' | 'div10' | 'mult100' | 'div100' | 'reset' }[];
    }
  | { kind: 'longDivision';
      dividend: number;
      divisor: number;
      maxDigits: number;
    }
  | { kind: 'spinner';
      sectors: { label: string; color: string; weight: number }[];
      showFrequency?: boolean;
    }
  | { kind: 'diceRoller';
      faces: number;
    }
  | { kind: 'cuboid3D';
      length: number; width: number; height: number;
      unit?: string;
      showUnitCubes?: boolean;
      showFormula?: boolean;
    }
  | { kind: 'boxNet';
      length: number; width: number; height: number;
      unit?: string;
    }
  | { kind: 'volumeFill';
      container: { length: number; width: number; height: number };
      fillType: 'water' | 'cubes';
      unit?: string;
    }
  | { kind: 'journeyAnimator';
      mode: 'meeting' | 'chasing' | 'oneWay';
      carA: { name: string; startX: number; speed: number; direction: 1 | -1 };
      carB?: { name: string; startX: number; speed: number; direction: 1 | -1 };
      durationSec: number;
      trackLength: number;
      unit?: string;
    }
  | { kind: 'unitConversion3D';
      bigSide: number; bigUnit: string;
      smallSide: number; smallUnit: string;
      label?: string;
    }
  | { kind: 'signedAddition';
      // 数轴范围
      min: number; max: number;
      // 第一个加数(起点)
      a: number;
      // 第二个加数(可正可负,带方向箭头跳)
      b: number;
      labelA?: string;   // 比如 "起点 +3"
      labelB?: string;   // 比如 "再 −5"
    }
  | { kind: 'algebraTree';
      // 表达式字符串(展示用),如 "3a + 5"
      expression: string;
      // 变量名 → 替换值(用户可调),如 { a: 2 }
      vars: { name: string; value: number; min: number; max: number }[];
      // 计算过程拆解(逐步替换/计算)
      steps: { highlight: string; result: string; note?: string }[];
    }
  | { kind: 'termCombiner';
      // 表达式 token 列表;同 termKey 的会被合并
      tokens: { display: string; coef: number; termKey: string; color: string }[];
      // 期望结果(合并后) display
      result: string;
    }
  | { kind: 'anglePlay';
      // 起始角度
      startAngle: number;
      // 是否显示量角器刻度
      showProtractor?: boolean;
      // 关键角标注:90/180/360 出现时高亮
      milestones?: number[];
    }
  | { kind: 'circleAnimator';
      radius: number;
      slices?: number;
      showRearrange?: boolean;
    }
  | { kind: 'sectorViewer';
      radius: number;
      startAngle: number;
      showFormula?: boolean;
    }
  | { kind: 'cylinder3D';
      radius: number; height: number;
      unit?: string;
      showFormula?: boolean;
    }
  | { kind: 'cylinderUnfold';
      radius: number; height: number;
      unit?: string;
    }
  | { kind: 'cone3D';
      radius: number; height: number;
      unit?: string;
      showFormula?: boolean;
    }
  | { kind: 'systemEquationSolver';
      equations: [string, string];
      method: 'substitution' | 'elimination';
      steps: { equation: string; note?: string }[];
    }
  | { kind: 'polynomialMultiplier';
      left: string[];
      right: string[];
      cells: string[][];
    }
  | { kind: 'factoringTree';
      original: string;
      steps: { expression: string; note?: string }[];
      result: string;
    }
  | { kind: 'transformVisualizer';
      mode: 'translation' | 'rotation' | 'axisSymmetry' | 'centerSymmetry';
      points: [number, number][];
      config: { dx?: number; dy?: number; angle?: number; axis?: 'x' | 'y' | 'line'; center?: [number, number] };
    }
  | { kind: 'inequalityNumberLine';
      min: number; max: number;
      conditions: { op: '>' | '<' | '>=' | '<='; value: number }[];
    }
  | { kind: 'parallelLineAngles';
      angle: number;
    }
  | { kind: 'triangleCongruence';
      mode: 'SSS' | 'SAS' | 'ASA' | 'AAS';
      t1: [number, number][];
      t2: [number, number][];
    }
  | { kind: 'realNumberLine';
      min: number; max: number;
      marks: { value: number; label: string; isIrrational?: boolean }[];
    }
  | { kind: 'radicalSimplifier';
      original: string;
      steps: { expression: string; note?: string }[];
      result: string;
    }
  | { kind: 'quadraticSolver';
      equation: string;
      method: 'directSquareRoot' | 'completeSquare' | 'formula' | 'factoring';
      steps: { equation: string; note?: string }[];
      roots: string;
    }
  | { kind: 'pythagorasVisual';
      a: number; b: number;
    }
  | { kind: 'coordinatePlane';
      xMin: number; xMax: number; yMin: number; yMax: number;
      points: { x: number; y: number; label: string; color?: string }[];
      showGrid?: boolean;
      showAxes?: boolean;
    }
  | { kind: 'linearFunctionPlotter';
      initialK: number;
      initialB: number;
      showAnnotations?: boolean;
    }
  | { kind: 'inverseFunctionPlotter';
      initialK: number;
    }
  | { kind: 'similarTriangles';
      ratio: number;
      t1: [number, number][];
    }
  | { kind: 'quadraticPlotter';
      a: number; b: number; c: number;
      showVertex?: boolean;
      showAxis?: boolean;
    }
  | { kind: 'circleTheorems';
      centerAngle?: number;
    };

// 一道练习题
export type ExerciseBase = {
  id: string;
  level: 'base' | 'plus';   // 基础题 / 提高题
  stem: string;             // 题干
  explain: string;          // "为什么"（答完显示，可多行，用 \n 分行）
};
export type Exercise = ExerciseBase & (
  | { kind: 'choice'; options: string[]; answerIndex: number }
  | { kind: 'fill'; answer: string }            // 文本输入，判题时做等价归一化
  | { kind: 'truefalse'; answer: boolean }
);

// 一个概念（≈ 一节课）
export type Concept = {
  id: string;
  title: string;
  goal: string;                          // "学完要会"，一句话
  scenario: { text: string };            // 情境导入（纯文字）
  explain: ExplainBlock[];               // 讲解
  demo: { intro: string; widget: WidgetSpec };  // 核心交互演示
  exercises: Exercise[];                  // 6 基础 + 2 提高
  reflectPrompt: string;                  // 小老师复盘的提示语
};

export type Unit = {
  id: string;
  title: string;
  intro: string;
  concepts: Concept[];
};

export type Course = {
  id: string;
  title: string;
  units: Unit[];
};
