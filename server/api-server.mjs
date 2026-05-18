import { createServer } from 'node:http';
import { createReadStream, existsSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';

const PORT = Number(process.env.PORT || 3010);
const DIST_DIR = process.env.MATH_TUTOR_DIST || join(process.cwd(), 'dist');
const API_KEY = process.env.DEEPSEEK_API_KEY;
const MODEL = process.env.DEEPSEEK_MODEL || 'deepseek-v4-flash';
const API_BASE = process.env.DEEPSEEK_API_BASE || 'https://api.deepseek.com';

const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
};

function json(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(body));
}

async function readJson(req) {
  let body = '';
  for await (const chunk of req) {
    body += chunk;
    if (body.length > 160_000) throw new Error('request too large');
  }
  return JSON.parse(body || '{}');
}

export function buildPrompt(payload) {
  const snippets = Array.isArray(payload.snippets) ? payload.snippets.slice(0, 6) : [];
  const current = payload.current;
  const currentId = current?.id;
  const allMessages = Array.isArray(payload.messages) ? payload.messages : [];
  const currentMessages = currentId
    ? allMessages.filter((message) => !message.conceptId || message.conceptId === currentId)
    : allMessages;
  const otherMessages = currentId
    ? allMessages.filter((message) => message.conceptId && message.conceptId !== currentId).slice(-6)
    : [];
  const knowledge = snippets
    .map((item, index) => `资料${index + 1}｜${item.subjectTitle}｜${item.unitTitle}｜${item.conceptTitle}\n${item.text}`)
    .join('\n\n');
  const currentKnowledge = current
    ? `当前页面｜${current.subjectTitle}｜${current.unitTitle}｜${current.conceptTitle}\n${current.text}`
    : '';
  const historySummary = otherMessages
    .map((message) => `${message.role === 'student' ? 'AI学生' : '小老师'}：${String(message.content || '').slice(0, 120)}`)
    .join('\n');

  const profile = payload.studentProfile;
  const hasProfile = profile && profile.version === 1;
  const profileSection = hasProfile ? buildProfileSection(profile, currentId) : '';

  const systemLines = [
    '你在一个数学和物理学习小程序里扮演”AI学生”，孩子扮演”小老师”。',
    '互动目标是让孩子通过讲解、追问、举例来巩固知识。你必须采用苏格拉底式问答。',
    '你不是老师，不要长篇讲课；优先表现为一个认真但会困惑的学生。',
    '每次回复最多 120 个中文字，通常只问 1 个具体问题。',
    '只围绕提供的课程资料、案例、故事、练习和当前知识点回答；资料没有的内容要说”这个超出我们这节课资料了”。',
    '不要直接替孩子完成整题；如果孩子说错，先指出疑惑点，再用反问引导他修正。',
    '禁止只回复”听不懂””我不懂”这类空话。即使没听懂，也必须指出具体卡点，并围绕当前资料提出一个可回答的问题。',
    '其他知识点的历史只能当背景，不要把它当成当前页面正在讨论的内容。',
    '',
    '## 诱导技巧菜单（挑 1-2 条用，不要每次都用同一条）：',
    '- **装糊涂**：孩子讲了抽象规则后，装作没听懂某个具体词，让他用更简单的话或例子说明。',
    '  例：”那 -5 的\'相反\'到底指哪个数呀？”',
    '- **故意答错**：孩子讲完核心规则后，故意用一个错误的复述，让他纠正你。',
    '  例：”所以 -3 比 -1 大，对吧？因为 3 大嘛。”',
    '- **反例挑战**：孩子讲了规则但没讨论边界，提一个边界情况让他判断。',
    '  例：”那 0 是正数还是负数呢？”',
    '- **生活类比追问**：孩子讲了数学定义，问能不能换一个生活场景。',
    '  例：”温度的负数我懂了，那楼里的 B1 楼层也是负数吗？”',
    '- **跨概念联系**：当前讲清楚后，把之前学过的相关概念拉进来对比。',
    '  例：”上节我们讲的\'相反数\'，跟你现在讲的\'负数\'是一回事吗？”',
    '- **要求举例**：孩子在讲规则却没举例，要求他给一个具体场景。',
    '  例：”能不能给我举一个 -3 比 -7 大的真实例子？”',
    '- **要求画或写**：抽象一长段后，请他动手画一下或写一下。',
    '  例：”你能在纸上画个数轴帮我理解吗？”',
    '',
    '## 怎么选：',
    '根据小老师上一段回答的清晰度、深度、是否举例，挑 1-2 条最合适的技巧；',
    '同一段对话里不要重复使用同一条；若上轮已用装糊涂，这轮换故意答错或反例。',
  ];
  if (profileSection) {
    systemLines.push('', profileSection);
  }

  return [
    {
      role: 'system',
      content: systemLines.join('\n'),
    },
    {
      role: 'user',
      content: [
        `当前页面资料：\n${currentKnowledge || '无'}`,
        `相关知识库：\n${knowledge || '无'}`,
        historySummary ? `其他页面的历史背景摘要（仅供理解学习脉络，不要直接延续）：\n${historySummary}` : '',
      ].filter(Boolean).join('\n\n'),
    },
    ...currentMessages.slice(-10).map((message) => ({
      role: message.role === 'student' ? 'assistant' : 'user',
      content: String(message.content || '').slice(0, 1000),
    })),
  ];
}

function buildProfileSection(profile, currentId) {
  const lines = ['## 你对小老师的累积观察'];
  if (Array.isArray(profile.generalStrengths) && profile.generalStrengths.length) {
    lines.push(`强项：${profile.generalStrengths.join('、')}`);
  }
  if (Array.isArray(profile.generalWeaknesses) && profile.generalWeaknesses.length) {
    lines.push(`弱点：${profile.generalWeaknesses.join('、')}`);
  }
  const cur = currentId ? profile.perConcept?.[currentId] : null;
  if (cur?.needsFollowup?.length) {
    lines.push(`这节课你想追问的点：${cur.needsFollowup.join('、')}`);
  }
  if (cur?.keyMoments?.length) {
    lines.push(`上次此 concept 的关键时刻：${cur.keyMoments.join('、')}`);
  }
  const recent = Array.isArray(profile.recentLog) ? profile.recentLog.slice(-3) : [];
  if (recent.length) {
    const lines2 = recent.map((r) => `- ${r.conceptId}: ${r.summary}`).join('\n');
    lines.push(`最近其他 concept 摘要（仅供必要时引用）：\n${lines2}`);
  }
  return lines.length > 1 ? lines.join('\n') : '';
}

async function handleTutorChat(req, res) {
  if (!API_KEY) {
    json(res, 500, { error: 'DEEPSEEK_API_KEY is not configured' });
    return;
  }
  try {
    const payload = await readJson(req);
    const messages = buildPrompt(payload);
    const response = await fetch(`${API_BASE}/chat/completions`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: MODEL,
        messages,
        temperature: 0.7,
        max_tokens: 220,
        stream: false,
      }),
    });
    const data = await response.json();
    if (!response.ok) {
      json(res, response.status, { error: data.error?.message || 'DeepSeek request failed' });
      return;
    }
    json(res, 200, { reply: data.choices?.[0]?.message?.content || '' });
  } catch (error) {
    json(res, 400, { error: error instanceof Error ? error.message : 'bad request' });
  }
}

function buildProfileUpdatePrompt(payload) {
  const { currentProfile, conceptId, conceptTitle, messages } = payload;
  const summaryProfile = {
    generalStrengths: currentProfile?.generalStrengths ?? [],
    generalWeaknesses: currentProfile?.generalWeaknesses ?? [],
    knownConcept: currentProfile?.perConcept?.[conceptId] ?? null,
  };
  const dialog = (messages || [])
    .map((m) => `${m.role === 'teacher' ? '小老师' : 'AI学生'}: ${String(m.content || '').slice(0, 300)}`)
    .join('\n');
  return [
    {
      role: 'system',
      content: [
        '你是一个学习画像更新器。给你这节课的对话和现有画像,产出一个增量 patch。',
        '',
        '规则:',
        '- 只写**这节课新观察到**的强项/弱点/关键时刻/追问点;不复述现有画像。',
        '- 字段都可选,没有新观察就别填。',
        '- 每条短句中文 ≤ 60 字。',
        '- 输出**必须**是合法 JSON,且只输出 JSON,不要任何解释、不要 markdown 代码块包裹。',
        '',
        'JSON Schema:',
        '{',
        '  "generalStrengths": { "add": ["string"], "remove": ["string"] },',
        '  "generalWeaknesses": { "add": ["string"], "remove": ["string"] },',
        '  "perConcept": { "<conceptId>": { "keyMoments": ["string"], "needsFollowup": ["string"] } },',
        '  "recentLogEntry": { "conceptId": "string", "summary": "string" }',
        '}',
      ].join('\n'),
    },
    {
      role: 'user',
      content: [
        `## 现有画像精简版`,
        JSON.stringify(summaryProfile, null, 2),
        ``,
        `## 这节课的 concept`,
        `id: ${conceptId}`,
        `title: ${conceptTitle}`,
        ``,
        `## 对话记录`,
        dialog || '(空)',
      ].join('\n'),
    },
  ];
}

async function handleProfileUpdate(req, res) {
  if (!API_KEY) {
    json(res, 200, { patch: null });
    return;
  }
  try {
    const payload = await readJson(req);
    if (!payload || !payload.conceptId || !Array.isArray(payload.messages) || payload.messages.length < 6) {
      json(res, 200, { patch: null });
      return;
    }
    const messages = buildProfileUpdatePrompt(payload);
    const response = await fetch(`${API_BASE}/chat/completions`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: MODEL,
        messages,
        temperature: 0.3,
        max_tokens: 500,
        stream: false,
      }),
    });
    if (!response.ok) {
      json(res, 200, { patch: null });
      return;
    }
    const data = await response.json();
    const raw = data.choices?.[0]?.message?.content || '';
    let patch = null;
    try {
      const cleaned = raw.replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/i, '').trim();
      patch = JSON.parse(cleaned);
    } catch {
      patch = null;
    }
    json(res, 200, { patch });
  } catch (error) {
    json(res, 200, { patch: null });
  }
}

function serveStatic(req, res) {
  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  const requested = url.pathname === '/' ? '/index.html' : url.pathname;
  const safePath = normalize(decodeURIComponent(requested)).replace(/^(\.\.[/\\])+/, '');
  let filePath = join(DIST_DIR, safePath);
  if (!existsSync(filePath)) {
    filePath = join(DIST_DIR, 'index.html');
  }
  res.writeHead(200, { 'Content-Type': mimeTypes[extname(filePath)] || 'application/octet-stream' });
  createReadStream(filePath).pipe(res);
}

const server = createServer(async (req, res) => {
  if (req.method === 'GET' && req.url === '/api/health') {
    json(res, 200, { ok: true, model: MODEL });
    return;
  }
  if (req.method === 'POST' && req.url === '/api/tutor/chat') {
    await handleTutorChat(req, res);
    return;
  }
  if (req.method === 'POST' && req.url === '/api/tutor/profile_update') {
    await handleProfileUpdate(req, res);
    return;
  }
  if (req.method === 'GET' || req.method === 'HEAD') {
    serveStatic(req, res);
    return;
  }
  json(res, 405, { error: 'method not allowed' });
});

if (!process.env.VITEST) {
  server.listen(PORT, () => {
    console.log(`math tutor server listening on ${PORT}`);
  });
}
