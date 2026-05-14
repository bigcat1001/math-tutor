import type { ExplainBlock, Unit } from '../lib/types';

type HistoryComic = Extract<ExplainBlock, { type: 'historyComic' }>;

const panelSet = (scene: HistoryComic['panels'][number]['scene'], a: string, b: string, c: string, s1 = '先遇到问题。', s2 = '找规律试试。', s3 = '数学帮上忙了。'): HistoryComic['panels'] => [
  { scene, caption: a, speech: s1 },
  { scene, caption: b, speech: s2 },
  { scene, caption: c, speech: s3 },
];

const H: Record<string, HistoryComic> = {
  negatives: {
    type: 'historyComic', title: '古代账房为什么需要负数', time: '古代商业账本',
    problem: '商人要记录收入、支出、欠款。如果只写一个数,看不出钱是进来还是出去。',
    mathIdea: '用正负号表示相反方向:收入记正,支出或欠款记负。',
    panels: panelSet('trade', '卖出货物,账本增加收入。', '买货欠款,账本不能也写成收入。', '正负数把进和出分清楚。', '今天收了钱。', '欠款要反着记。', '+ 是进,- 是出。'),
  },
  geometry: {
    type: 'historyComic', title: '洪水退后怎样重新分地', time: '古埃及测地',
    problem: '尼罗河涨水后,田地边界会被冲掉,人们需要重新丈量土地。',
    mathIdea: '把斜着的图形割补成规则图形,面积就能算清楚。',
    panels: panelSet('land', '洪水退去,田界不清。', '测量员拉绳量底和高。', '割补后面积变好算。', '这块地多大?', '先量底和高。', '拼成长方形。'),
  },
  equations: {
    type: 'historyComic', title: '未知数帮人解决不知道多少', time: '古代算术到代数学',
    problem: '人们常知道总数和关系,却不知道其中一个量。',
    mathIdea: '把不知道的量先叫作 x,再用等式一步步还原。',
    panels: panelSet('balance', '天平两边一样重。', '两边同时拿走同样多。', '最后只剩未知量。', '左右相等。', '两边同减。', 'x 出来了!'),
  },
  decimals: {
    type: 'historyComic', title: '小数点让买卖更省事', time: '近代商贸与测量',
    problem: '长度、重量、钱数常常不是整数,写成分数很麻烦。',
    mathIdea: '十进小数把十分之一、百分之一排在同一条数位线上。',
    panels: panelSet('decimal', '布料常常不是整米。', '小数把零碎量写整齐。', '小数点帮结果定位。', '0.4 米怎么算?', '按十进位写。', '点回小数点。'),
  },
  probability: {
    type: 'historyComic', title: '骰子游戏为什么要算公平', time: '17 世纪概率问题',
    problem: '游戏没玩完就要分奖金,只靠感觉容易争吵。',
    mathIdea: '列出所有等可能结果,比较每个人的有利结果数。',
    panels: panelSet('chance', '游戏还没结束。', '把可能结果列出来。', '公平可以计算。', '奖金怎么分?', '先数总数。', '用分数比较。'),
  },
  'g5b-review': {
    type: 'historyComic', title: '商队账本为什么要按顺序算', time: '古代商队记账',
    problem: '多笔买卖、折扣、运费混在一起,先算什么会影响结果。',
    mathIdea: '运算顺序和括号让复杂账目按统一规则计算。',
    panels: panelSet('trade', '货物、运费、折扣写在一起。', '账房先分清每一项。', '按顺序算,账才不会乱。', '先算哪一笔?', '括号先处理。', '总价清楚了。'),
  },
  'g5b-negatives2': {
    type: 'historyComic', title: '海拔表为什么有正有负', time: '地理测量',
    problem: '山峰、盆地、地下空间都要放在同一个高度标准里比较。',
    mathIdea: '把海平面当 0,高于海平面记正,低于海平面记负。',
    panels: panelSet('land', '山峰比海平面高。', '盆地比海平面低。', '同一条数轴能比较高度。', '哪里是 0?', '海平面作基准。', '高低都能记。'),
  },
  'g5b-equation-apps': {
    type: 'historyComic', title: '工程师怎样算还缺多少人', time: '古代工程分工',
    problem: '修路、运石、分工时,常常要根据总任务反推人数或时间。',
    mathIdea: '设未知数,用工作量相等关系列方程。',
    panels: panelSet('balance', '工程有总任务。', '人数和时间互相关联。', '方程反推出缺口。', '还差多少?', '设 x 人。', '列式求出来。'),
  },
  'g5b-volume': {
    type: 'historyComic', title: '仓库能装多少箱', time: '仓储与运输',
    problem: '粮仓、货柜、仓库都要预先知道能装多少东西。',
    mathIdea: '把空间看成一层层单位小方块,体积 = 长 × 宽 × 高。',
    panels: panelSet('land', '箱子一排排摆。', '一层有几个先数清。', '层数相乘得体积。', '能装多少?', '先数一层。', '再乘层数。'),
  },
  'g5b-problems': {
    type: 'historyComic', title: '驿站送信怎样安排相遇', time: '古代交通',
    problem: '两名信使相向而行或追赶时,需要估计多久相遇。',
    mathIdea: '用速度、时间、路程之间的关系建模。',
    panels: panelSet('land', '两人从不同驿站出发。', '路程每天都在变化。', '速度关系算出相遇时间。', '多久碰面?', '画线段图。', '时间算出来。'),
  },
  'g5b-review-final': {
    type: 'historyComic', title: '数学像一张工具地图', time: '学习复盘',
    problem: '遇到问题时,孩子常不知道该用数、式、图还是统计。',
    mathIdea: '总复习把工具分类,让不同问题找到合适方法。',
    panels: panelSet('decimal', '题目看起来都不一样。', '先判断是哪类问题。', '选对工具再动手。', '用哪个方法?', '先分类。', '工具找到了。'),
  },
  'unit-g6a-rationals': {
    type: 'historyComic', title: '从温度债务到完整的数', time: '数的扩展',
    problem: '低温、亏损、地下层、分数数量都需要放进同一套数里。',
    mathIdea: '有理数把整数、分数、小数和正负方向统一起来。',
    panels: panelSet('trade', '账本有赚也有亏。', '温度有零上零下。', '有理数把它们放一起。', '数不够用了。', '加上方向。', '同一套规则。'),
  },
  'unit-g6a-algebra-exprs': {
    type: 'historyComic', title: '为什么用字母写规律', time: '代数学发展',
    problem: '同一条规律换很多数字时,每次重写太麻烦。',
    mathIdea: '用字母表示会变化的数,一个式子代表一类问题。',
    panels: panelSet('balance', '订单数量每天变。', '规则却一直一样。', '字母把规律写出来。', '今天几个?', '用 n 表示。', '一个式子通用。'),
  },
  'unit-g6a-linear-equations': {
    type: 'historyComic', title: '天平上的神秘盒子', time: '方程思想',
    problem: '盒子重量未知,但和砝码放在一起能保持平衡。',
    mathIdea: '等式两边做同样操作,就能求出未知量。',
    panels: panelSet('balance', '盒子和砝码平衡。', '两边同减砝码。', '盒子重量出现了。', '盒子多重?', '两边同减。', '答案出来。'),
  },
  'unit-g6a-segments-angles': {
    type: 'historyComic', title: '古人怎样用角观察星空', time: '天文与航海',
    problem: '建筑、航海、观星都需要准确描述方向和开合大小。',
    mathIdea: '线段和角让位置、方向、距离能被测量和比较。',
    panels: panelSet('land', '观察星星的位置。', '用角记录方向。', '路线和建筑更准确。', '星在哪里?', '量出角度。', '方向确定。'),
  },
  'unit-g6b-ratio': {
    type: 'historyComic', title: '配方为什么要看比例', time: '药房与染布',
    problem: '药、颜料、食材不能只看总量,还要看各部分关系。',
    mathIdea: '比和比例保持配方不变,放大缩小都能用。',
    panels: panelSet('decimal', '一小锅颜色正好。', '要做一大锅。', '比例不变味道才对。', '怎么放大?', '按比例乘。', '颜色一样。'),
  },
  'unit-g6b-circle': {
    type: 'historyComic', title: '车轮滚一圈走多远', time: '车轮与圆周率',
    problem: '轮子、井口、圆形土地都要知道圆一圈有多长。',
    mathIdea: '圆周率连接直径和周长。',
    panels: panelSet('land', '车轮滚动一圈。', '绳子绕圆量周长。', 'π 帮我们快速计算。', '走了多远?', '量直径。', '乘 π。'),
  },
  'unit-g6b-stat': {
    type: 'historyComic', title: '医生为什么记录很多数据', time: '统计记录',
    problem: '只看一个人的数据不够,需要看一群人的整体情况。',
    mathIdea: '收集、整理、画统计图,让变化和差异更清楚。',
    panels: panelSet('chance', '记录许多人的体温。', '整理成表和图。', '整体趋势看出来。', '一个数不够。', '画成图。', '变化清楚。'),
  },
  'unit-g6b-cyl-cone': {
    type: 'historyComic', title: '粮仓和水桶能装多少', time: '容器制造',
    problem: '圆柱形粮仓、水桶、罐子都要预估容量。',
    mathIdea: '底面积乘高得到圆柱体积,圆锥体积与圆柱比较。',
    panels: panelSet('land', '粮仓要装粮。', '先算圆形底面。', '再乘高度得容量。', '能装多少?', '底面积先算。', '乘高。'),
  },
  'unit-g6b-2eq-system': {
    type: 'historyComic', title: '鸡兔同笼为什么要两个条件', time: '古代算题',
    problem: '只知道总数不够,还要知道脚数等第二个条件。',
    mathIdea: '两个未知数通常需要两个等量关系共同确定。',
    panels: panelSet('balance', '笼里有鸡也有兔。', '头数和脚数一起用。', '两个方程锁定答案。', '各有几只?', '列两条关系。', '一起解。'),
  },
  'unit-g7a-poly-addsub': {
    type: 'historyComic', title: '仓库清点不能乱合并', time: '分类记账',
    problem: '苹果、箱子、袋子不是同一种东西,不能直接相加。',
    mathIdea: '同类项才能合并,不同类项要分开记录。',
    panels: panelSet('trade', '仓库里货物很多。', '先按种类贴标签。', '同类才能合并。', '都加起来?', '先分类。', '同类相加。'),
  },
  'unit-g7a-poly-multdiv': {
    type: 'historyComic', title: '扩建院子怎样快速算面积', time: '建筑测量',
    problem: '长和宽都变化时,新面积直接算容易漏项。',
    mathIdea: '面积模型解释整式乘法和乘法公式。',
    panels: panelSet('land', '院子要加长加宽。', '拆成四块面积。', '合起来就是公式。', '多了多少?', '分块算。', '公式出现。'),
  },
  'unit-g7a-factoring': {
    type: 'historyComic', title: '工匠为什么先找共同零件', time: '木工与结构',
    problem: '复杂结构如果能拆出共同部分,制作和检查都更快。',
    mathIdea: '因式分解把整式拆成更简单的乘积结构。',
    panels: panelSet('balance', '零件看起来复杂。', '先找共同部分。', '拆开后结构清楚。', '哪里一样?', '提出来。', '更好算。'),
  },
  'unit-g7a-fractions': {
    type: 'historyComic', title: '速度效率为什么常写成分式', time: '行程与工作',
    problem: '平均速度、效率、单价都来自总量除以份数。',
    mathIdea: '分式表达两个量的比,也能继续运算。',
    panels: panelSet('decimal', '路程和时间都知道。', '平均速度是相除。', '分式保存关系。', '每小时多少?', '写成比。', '继续计算。'),
  },
  'unit-g7a-transform': {
    type: 'historyComic', title: '窗花和地砖怎样复制图案', time: '图案设计',
    problem: '建筑和装饰需要把同一图形移动、旋转、翻折。',
    mathIdea: '平移、旋转、轴对称描述图形运动。',
    panels: panelSet('land', '一块图案很好看。', '复制到整面墙。', '运动规则保持形状。', '怎么铺满?', '平移旋转。', '图案整齐。'),
  },
  'unit-g7b-inequalities': {
    type: 'historyComic', title: '桥梁限重牌为什么写不超过', time: '工程安全',
    problem: '现实中很多答案不是一个数,而是一个安全范围。',
    mathIdea: '不等式表示限制条件和可行范围。',
    panels: panelSet('trade', '车辆要过桥。', '重量必须在范围内。', '不等式写出限制。', '能不能过?', '不能超过。', '范围出现。'),
  },
  'unit-g7b-parallel': {
    type: 'historyComic', title: '铁路怎样保持两条轨道平行', time: '工程测量',
    problem: '两条轨道如果角度不对,距离会越来越偏。',
    mathIdea: '平行线的角关系能检查是否平行。',
    panels: panelSet('land', '铺两条轨道。', '测角检查方向。', '角相等,轨道平行。', '会不会歪?', '量角。', '保持平行。'),
  },
  'unit-g7b-triangles': {
    type: 'historyComic', title: '三根木条能不能搭屋架', time: '建筑结构',
    problem: '不是任意三根木条都能围成三角形。',
    mathIdea: '三角形三边关系判断能否成形。',
    panels: panelSet('land', '工匠拿来三根木条。', '太短的一根围不起来。', '三边关系先检查。', '能搭吗?', '比一比。', '条件满足。'),
  },
  'unit-g7b-isoceles': {
    type: 'historyComic', title: '对称屋顶为什么稳', time: '建筑与桥架',
    problem: '屋顶和桥架常用对称结构,方便受力和施工。',
    mathIdea: '等腰三角形的边角关系让对称结构可计算。',
    panels: panelSet('land', '屋顶两边一样长。', '底角也相等。', '结构更好检查。', '左右一样吗?', '边相等。', '角也对应。'),
  },
  'unit-g8a-real-numbers': {
    type: 'historyComic', title: '正方形对角线有多长', time: '古希腊几何',
    problem: '边长 1 的正方形对角线不能用普通分数精确表示。',
    mathIdea: '无理数扩展了数轴,让这类长度也有位置。',
    panels: panelSet('land', '画一个边长 1 的正方形。', '对角线长度很特别。', '数轴需要新成员。', '是多少?', '不是分数。', '根号出现。'),
  },
  'unit-g8a-radicals': {
    type: 'historyComic', title: '图纸上的斜边怎样写准确', time: '工程图纸',
    problem: '斜边和距离常常不是整数,但工程图纸需要准确表达。',
    mathIdea: '二次根式保留精确长度,还能化简计算。',
    panels: panelSet('decimal', '量到一条斜边。', '小数近似不够精确。', '根式保留准确值。', '写几位?', '用根号。', '准确又简洁。'),
  },
  'unit-g8a-quadratic': {
    type: 'historyComic', title: '古人怎样解面积反推问题', time: '巴比伦和几何代数',
    problem: '知道面积和边长关系,要反推出未知边长。',
    mathIdea: '一元二次方程把面积关系转成可求的等式。',
    panels: panelSet('balance', '土地面积已知。', '边长关系含未知量。', '配方或公式求出边。', '边多长?', '列二次方程。', '解出来。'),
  },
  'unit-g8a-right-triangle': {
    type: 'historyComic', title: '工匠怎样检查墙角直不直', time: '古代建筑放线',
    problem: '造房子要检查直角,光靠眼睛看不准。',
    mathIdea: '勾股定理用边长关系验证直角。',
    panels: panelSet('land', '墙角需要成直角。', '用绳结量 3-4-5。', '边长关系确认直角。', '直不直?', '量三边。', '勾股验证。'),
  },
  'unit-g8b-quadrilaterals': {
    type: 'historyComic', title: '桥梁和窗框里的四边形', time: '工程结构',
    problem: '框架结构要判断什么时候平行、垂直、相等。',
    mathIdea: '四边形性质和判定让结构检查有依据。',
    panels: panelSet('land', '搭一个四边形框。', '检查边和角的关系。', '性质判定帮助验收。', '稳不稳?', '看边角。', '判定形状。'),
  },
  'unit-g8b-coordinate-plane': {
    type: 'historyComic', title: '城市地图怎样用两个数字定位', time: '坐标思想',
    problem: '只说往东往北不够准确,需要精确定位。',
    mathIdea: '平面直角坐标系用横纵两个数表示位置。',
    panels: panelSet('land', '城市画成网格。', '横向和纵向各读一个数。', '一个点就定位了。', '在哪儿?', '读 x 和 y。', '坐标确定。'),
  },
  'unit-g8b-linear-function': {
    type: 'historyComic', title: '出租车费用为什么是一条直线', time: '现代计价模型',
    problem: '起步价加每公里费用,路程变了总价也跟着变。',
    mathIdea: '一次函数表示固定部分加变化部分。',
    panels: panelSet('decimal', '上车先有起步价。', '每多一公里加钱。', '费用图像是一条直线。', '多少钱?', '起步价+里程。', '直线模型。'),
  },
  'unit-g8b-inverse-function': {
    type: 'historyComic', title: '路程固定时速度越快时间越短', time: '交通安排',
    problem: '同一段路,速度和时间互相牵制。',
    mathIdea: '反比例函数描述一个量变大、另一个量变小的关系。',
    panels: panelSet('decimal', '路程固定不变。', '速度变快。', '所需时间变短。', '赶得上吗?', 'v 变大。', 't 变小。'),
  },
  'unit-g9a-similar-triangles': {
    type: 'historyComic', title: '怎样量一棵够不到的树', time: '测量与相似',
    problem: '不用爬树,也想知道树有多高。',
    mathIdea: '用影子和相似三角形建立比例。',
    panels: panelSet('land', '树太高够不到。', '量树影和人影。', '相似比例算高度。', '怎么量?', '影子成比例。', '高度出来。'),
  },
  'unit-g9a-trig': {
    type: 'historyComic', title: '航海员怎样估灯塔距离', time: '航海测量',
    problem: '船不能开到灯塔脚下,但需要估计距离。',
    mathIdea: '三角比用角度和一条边求另一条边。',
    panels: panelSet('land', '远处看到灯塔。', '测出角度。', '三角比估距离。', '离多远?', '测角。', '算边长。'),
  },
  'unit-g9a-quadratic-fn': {
    type: 'historyComic', title: '篮球和喷泉为什么画出弧线', time: '运动轨迹',
    problem: '人们想知道物体飞到多高、落在哪里。',
    mathIdea: '二次函数描述抛物线、顶点和落点。',
    panels: panelSet('land', '篮球飞出弧线。', '最高点最关键。', '二次函数找顶点。', '能进吗?', '画抛物线。', '看顶点落点。'),
  },
  'unit-g9b-circle': {
    type: 'historyComic', title: '车轮和地面为什么只接触一点', time: '圆与机械',
    problem: '轮子、齿轮、圆形轨迹都要理解接触关系。',
    mathIdea: '切线和半径垂直,帮助分析圆的接触。',
    panels: panelSet('land', '车轮碰到地面。', '连圆心到接点。', '半径垂直切线。', '接在哪里?', '连半径。', '形成直角。'),
  },
  'unit-g9b-stat-final': {
    type: 'historyComic', title: '只看平均分为什么会误判', time: '现代统计',
    problem: '两组平均数可能一样,但稳定程度完全不同。',
    mathIdea: '方差和分布帮助判断数据波动。',
    panels: panelSet('chance', '两张成绩单平均一样。', '一组稳定一组波动大。', '统计量看出差别。', '谁更稳定?', '看波动。', '方差帮忙。'),
  },
};

function withHistory(unit: Unit): Unit {
  const comic = H[unit.id];
  if (!comic || unit.concepts.length === 0) return unit;
  const [first, ...rest] = unit.concepts;
  const alreadyHasComic = first.explain.some((block) => block.type === 'historyComic');
  if (alreadyHasComic) return unit;
  return {
    ...unit,
    concepts: [
      {
        ...first,
        explain: [comic, ...first.explain],
      },
      ...rest,
    ],
  };
}

export function withHistoryComics(units: Unit[]): Unit[] {
  return units.map(withHistory);
}

