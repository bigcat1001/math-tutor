// 辅助类型:方向终端、数轴标记
export type DirectionEnd = { arrowText?: string; label: string; tone: 'pos' | 'neg' | 'neutral' };
export type NumberLineMark = { value: number; label?: string; tone?: 'pos' | 'neg' | 'neutral' };

// 一个讲解块:普通段落 / 高亮提醒框 / 表格 / 4 种小插图
export type ExplainBlock =
  | { type: 'p'; text: string }
  | { type: 'callout'; text: string }
  | { type: 'table'; headers: string[]; rows: string[][] }
  | { type: 'directionPair'; centerLabel: string; left: DirectionEnd; right: DirectionEnd }
  | { type: 'thermometerMini'; min: number; max: number; aboveLabel?: string; belowLabel?: string; zeroNote?: string }
  | { type: 'numberLineMini'; min: number; max: number; step?: number; marks: NumberLineMark[]; connectors?: { from: number; to: number; label?: string }[]; directionLabels?: { left?: string; right?: string } }
  | { type: 'altitudeMini'; items: { value: number; label: string; shape: 'peak' | 'basin' | 'flat' }[]; seaLevelLabel?: string };

// 交互演示组件的配置（判别联合，kind 决定用哪个组件）
export type WidgetSpec =
  | { kind: 'moneyLedger'; start: number; actions: { label: string; delta: number }[] }
  | { kind: 'thermometer'; min: number; max: number; start: number; markers?: ReadonlyArray<{ readonly value: number; readonly label: string }> }
  | { kind: 'elevatorFloors'; minFloor: number; maxFloor: number; start: number }
  | { kind: 'numberLine'; min: number; max: number; step: number; target?: number }
  | { kind: 'scenarioCards'; cards: { prompt: string; sign: '+' | '-'; value: number; unit: string }[] };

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
