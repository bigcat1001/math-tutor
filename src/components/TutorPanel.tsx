import { useEffect, useMemo, useRef, useState } from 'react';
import { subjects } from '../data';
import type { Concept, Subject, Unit } from '../lib/types';
import { collectTutorSnippets, conceptToSnippet } from '../lib/tutorKnowledge';
import { loadProfile, saveProfile, mergeProfile, type ProfilePatch } from '../lib/studentProfile';

type Props = {
  subject: Subject;
  unit: Unit;
  concept: Concept;
};

type Message = {
  role: 'teacher' | 'student';
  content: string;
  conceptId?: string;
};

async function triggerProfileUpdate(args: {
  currentProfile: ReturnType<typeof loadProfile>;
  conceptId: string;
  conceptTitle: string;
  messages: Array<{ role: 'teacher' | 'student'; content: string }>;
}): Promise<void> {
  if (args.messages.length < 6) return;
  try {
    const response = await fetch('/api/tutor/profile_update', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(args),
    });
    if (!response.ok) return;
    const data = await response.json() as { patch: ProfilePatch | null };
    if (!data.patch) return;
    const merged = mergeProfile(loadProfile(), data.patch);
    saveProfile(merged);
  } catch {
    // 静默失败:不影响主聊天
  }
}

function makeInitialQuestion(concept: Concept): string {
  const firstExercise = concept.exercises[0]?.stem;
  const scenario = concept.scenario.text.split(/[。？！\n]/).find((part) => part.trim().length > 8)?.trim();
  const prompts = [
    `小老师，我先提问：这节“${concept.title}”的目标是“${concept.goal}”。你能先用一句话告诉我，为什么要学它吗？`,
    `小老师，我有个问题：课里这个情境“${scenario || concept.title}”，和“${concept.title}”有什么关系？`,
    `小老师，我想挑战你：如果遇到“${firstExercise || concept.reflectPrompt}”，第一步应该怎么想？为什么？`,
    `小老师，你能用课里的例子解释“${concept.title}”吗？我想先听你讲，再问你哪里我没懂。`,
  ];
  let total = 0;
  for (const char of concept.id) total += char.charCodeAt(0);
  return prompts[total % prompts.length];
}

export function TutorPanel({ subject, unit, concept }: Props) {
  const currentId = `${subject.id}/${unit.id}/${concept.id}`;
  const storageKey = 'math-physics-ai-tutor:shared-thread';
  const initialMessages = useMemo<Message[]>(() => [
    { role: 'student', content: makeInitialQuestion(concept), conceptId: currentId },
  ], [concept, currentId]);
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [draft, setDraft] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const currentSnippet = useMemo(() => conceptToSnippet(subject, unit, concept), [subject, unit, concept]);

  const messagesRef = useRef<Message[]>([]);
  useEffect(() => { messagesRef.current = messages; }, [messages]);

  const lastConceptRef = useRef<{ id: string; title: string } | null>(null);

  useEffect(() => {
    const prev = lastConceptRef.current;
    if (prev && prev.id !== currentId) {
      const prevConceptMessages = messagesRef.current
        .filter((m) => m.conceptId === prev.id)
        .map((m) => ({ role: m.role, content: m.content }));
      void triggerProfileUpdate({
        currentProfile: loadProfile(),
        conceptId: prev.id,
        conceptTitle: prev.title,
        messages: prevConceptMessages,
      });
    }
    lastConceptRef.current = { id: currentId, title: concept.title };
  }, [currentId, concept.title]);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(storageKey);
      const parsed = saved ? JSON.parse(saved) as Message[] : [];
      if (parsed.length === 0) {
        setMessages(initialMessages);
      } else if (parsed.some((message) => message.conceptId === currentId)) {
        setMessages(parsed);
      } else {
        setMessages([...parsed, initialMessages[0]]);
      }
    } catch {
      setMessages(initialMessages);
    }
    setDraft('');
    setError('');
  }, [storageKey, currentId, initialMessages]);

  useEffect(() => {
    window.localStorage.setItem(storageKey, JSON.stringify(messages));
  }, [storageKey, messages]);

  const visibleMessages = messages.filter((message) => message.conceptId === currentId);

  function clearThread() {
    const conceptMessages = messages
      .filter((m) => m.conceptId === currentId)
      .map((m) => ({ role: m.role, content: m.content }));
    void triggerProfileUpdate({
      currentProfile: loadProfile(),
      conceptId: currentId,
      conceptTitle: concept.title,
      messages: conceptMessages,
    });
    window.localStorage.removeItem(storageKey);
    setMessages(initialMessages);
    setDraft('');
    setError('');
  }

  async function send() {
    const text = draft.trim();
    if (!text || isLoading) return;
    setError('');
    const nextMessages = [...messages, { role: 'teacher' as const, content: text, conceptId: currentId }];
    setMessages(nextMessages);
    setDraft('');
    setIsLoading(true);

    try {
      const snippets = collectTutorSnippets(subjects, currentId, text);
      const studentProfile = loadProfile();
      const response = await fetch('/api/tutor/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'child-teacher-ai-student',
          current: currentSnippet,
          snippets,
          studentProfile,
          messages: [
            ...nextMessages.filter((message) => message.conceptId !== currentId).slice(-8),
            ...nextMessages.filter((message) => message.conceptId === currentId).slice(-8),
          ],
        }),
      });
      if (!response.ok) {
        throw new Error(`接口返回 ${response.status}`);
      }
      const data = await response.json() as { reply?: string };
      setMessages([...nextMessages, { role: 'student', content: data.reply?.trim() || '我还没想明白，请你换个问法引导我。', conceptId: currentId }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : '小老师接口暂时不可用');
      setMessages(messages);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <section className="section tutor-panel" aria-label="AI学生互动">
      <div className="tutor-head">
        <h3>AI学生</h3>
        <button type="button" className="tutor-clear" onClick={clearThread}>清空对话</button>
      </div>
      <div className="tutor-thread">
        {visibleMessages.map((message, index) => (
          <div className={`tutor-bubble ${message.role}`} key={`${message.role}-${index}`}>
            <strong>{message.role === 'teacher' ? '小老师' : 'AI学生'}</strong>
            <p>{message.content}</p>
          </div>
        ))}
      </div>
      {error ? <p className="tutor-error">{error}</p> : null}
      <div className="tutor-compose">
        <textarea
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="你是小老师，回答 AI 学生的问题；可以讲课里的例子，也可以反问它为什么。"
        />
        <button onClick={send} disabled={isLoading}>{isLoading ? '思考中' : '发送'}</button>
      </div>
    </section>
  );
}
