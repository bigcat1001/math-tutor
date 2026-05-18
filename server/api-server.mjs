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

  return [
    {
      role: 'system',
      content: [
        '你在一个数学和物理学习小程序里扮演“AI学生”，孩子扮演“小老师”。',
        '互动目标是让孩子通过讲解、追问、举例来巩固知识。你必须采用苏格拉底式问答。',
        '你不是老师，不要长篇讲课；优先表现为一个认真但会困惑的学生。',
        '每次回复最多 120 个中文字，通常只问 1 个具体问题。',
        '只围绕提供的课程资料、案例、故事、练习和当前知识点回答；资料没有的内容要说“这个超出我们这节课资料了”。',
        '不要直接替孩子完成整题；如果孩子说错，先指出疑惑点，再用反问引导他修正。',
        '禁止只回复“听不懂”“我不懂”这类空话。即使没听懂，也必须指出具体卡点，并围绕当前资料提出一个可回答的问题。',
        '其他知识点的历史只能当背景，不要把它当成当前页面正在讨论的内容。',
      ].join('\n'),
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

createServer(async (req, res) => {
  if (req.method === 'GET' && req.url === '/api/health') {
    json(res, 200, { ok: true, model: MODEL });
    return;
  }
  if (req.method === 'POST' && req.url === '/api/tutor/chat') {
    await handleTutorChat(req, res);
    return;
  }
  if (req.method === 'GET' || req.method === 'HEAD') {
    serveStatic(req, res);
    return;
  }
  json(res, 405, { error: 'method not allowed' });
}).listen(PORT, () => {
  console.log(`math tutor server listening on ${PORT}`);
});
