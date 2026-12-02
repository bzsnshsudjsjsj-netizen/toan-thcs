import { useEffect, useMemo, useState } from 'preact/hooks';
import { buildRoadmap, type RoadmapLesson } from '../lib/roadmap';
import { GRADES, LEVEL_LABEL, TOPIC_LABEL } from '../lib/labels';

type Topic = keyof typeof TOPIC_LABEL;
const TOPICS = Object.keys(TOPIC_LABEL) as Topic[];
const DONE_KEY = 'toan-thcs:done';

function readDone(): Set<string> {
  try { return new Set(JSON.parse(localStorage.getItem(DONE_KEY) || '[]')); } catch { return new Set(); }
}

/** Đọc lựa chọn từ URL (?lop=7&chu-de=dai-so) để chia sẻ / quay lại được. */
function readQuery(): { grade: number | null; topic: Topic | null } {
  const q = new URLSearchParams(location.search);
  const g = Number(q.get('lop'));
  const t = q.get('chu-de') as Topic | null;
  return {
    grade: (GRADES as readonly number[]).includes(g) ? g : null,
    topic: t && TOPICS.includes(t) ? t : null,
  };
}

const chip = (active: boolean) =>
  `flex min-h-11 cursor-pointer items-center justify-center rounded-lg border px-3 text-center text-sm font-medium transition-colors ${
    active
      ? 'border-indigo-600 bg-indigo-600 text-white dark:border-indigo-400 dark:bg-indigo-500'
      : 'border-slate-300 bg-white hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-indigo-400'
  }`;

export default function Roadmap({ lessons }: { lessons: RoadmapLesson[] }) {
  const [grade, setGrade] = useState<number | null>(null);
  const [topic, setTopic] = useState<Topic | null>(null);
  const [done, setDone] = useState<Set<string>>(new Set());

  useEffect(() => {
    const q = readQuery();
    setGrade(q.grade);
    setTopic(q.topic);
    setDone(readDone());
    // Đánh dấu "đã học" ở tab khác → cập nhật ngay
    const onStorage = (e: StorageEvent) => e.key === DONE_KEY && setDone(readDone());
    addEventListener('storage', onStorage);
    return () => removeEventListener('storage', onStorage);
  }, []);

  useEffect(() => {
    const q = new URLSearchParams();
    if (grade) q.set('lop', String(grade));
    if (topic) q.set('chu-de', topic);
    const qs = q.toString();
    history.replaceState(null, '', qs ? `?${qs}` : location.pathname);
  }, [grade, topic]);

  const steps = useMemo(
    () => (grade && topic ? buildRoadmap(lessons, grade, topic) : []),
    [lessons, grade, topic],
  );
  const titleOf = useMemo(() => new Map(lessons.map((l) => [l.slug, l.title])), [lessons]);
  const doneCount = steps.filter((s) => done.has(s.lesson.id)).length;
  const nextIdx = steps.findIndex((s) => !done.has(s.lesson.id));
  const ready = grade !== null && topic !== null;

  return (
    <div>
      <fieldset>
        <legend class="mb-2 text-sm font-semibold">1. Em đang học lớp mấy?</legend>
        <div class="grid grid-cols-4 gap-2">
          {GRADES.map((g) => (
            <label key={g} class={chip(grade === g)}>
              <input type="radio" name="lop" value={g} checked={grade === g} onChange={() => setGrade(g)} class="sr-only" />
              Lớp {g}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset class="mt-5">
        <legend class="mb-2 text-sm font-semibold">2. Chủ đề em thấy yếu nhất?</legend>
        <div class="grid grid-cols-2 gap-2">
          {TOPICS.map((t) => (
            <label key={t} class={chip(topic === t)}>
              <input type="radio" name="chu-de" value={t} checked={topic === t} onChange={() => setTopic(t)} class="sr-only" />
              {TOPIC_LABEL[t]}
            </label>
          ))}
        </div>
      </fieldset>

      <section class="mt-8" aria-live="polite">
        {!ready && (
          <p class="rounded-lg border border-dashed border-slate-300 p-4 text-sm text-slate-600 dark:border-slate-700 dark:text-slate-400">
            Chọn lớp và chủ đề, web sẽ xếp cho em các bài cần học lại, bắt đầu từ kiến thức gốc.
          </p>
        )}

        {ready && steps.length === 0 && (
          <p class="rounded-lg bg-amber-50 p-4 text-sm text-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
            Chưa có bài nào cho <b>Lớp {grade} · {TOPIC_LABEL[topic!]}</b>. Phần này đang được soạn, em quay lại sau nhé.
          </p>
        )}

        {ready && steps.length > 0 && (
          <>
            <div class="mb-4">
              <h2 class="text-lg font-bold">Lộ trình: Lớp {grade} · {TOPIC_LABEL[topic!]}</h2>
              <p class="mt-1 text-sm text-slate-600 dark:text-slate-400">
                {steps.length} bài · đã học {doneCount}/{steps.length}
              </p>
              <div class="mt-2 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800" role="progressbar"
                   aria-valuemin={0} aria-valuemax={steps.length} aria-valuenow={doneCount} aria-label="Tiến độ lộ trình">
                <div class="h-full rounded-full bg-emerald-500 transition-all" style={{ width: `${(doneCount / steps.length) * 100}%` }} />
              </div>
              {nextIdx === -1 ? (
                <p class="mt-3 rounded-lg bg-emerald-50 p-3 text-sm font-medium text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200">
                  Em đã học hết lộ trình này. Giỏi lắm! Thử làm lại quiz các bài để ôn nhé.
                </p>
              ) : (
                <a href={steps[nextIdx].lesson.url}
                   class="mt-3 flex min-h-11 items-center justify-center rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white hover:bg-indigo-700">
                  {doneCount === 0 ? 'Bắt đầu' : 'Học tiếp'}: Bước {nextIdx + 1}
                </a>
              )}
            </div>

            <ol class="relative">
              {steps.map((s, i) => {
                const isDone = done.has(s.lesson.id);
                const isNext = i === nextIdx;
                const last = i === steps.length - 1;
                return (
                  <li key={s.lesson.id} class="relative flex gap-3 pb-5" aria-current={isNext ? 'step' : undefined}>
                    {/* đường nối giữa các bước */}
                    {!last && (
                      <span aria-hidden="true" class={`absolute left-[15px] top-8 bottom-0 w-0.5 ${isDone ? 'bg-emerald-400 dark:bg-emerald-700' : 'bg-slate-300 dark:bg-slate-700'}`} />
                    )}
                    <span aria-hidden="true" class={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                      isDone ? 'bg-emerald-500 text-white'
                      : isNext ? 'bg-indigo-600 text-white ring-4 ring-indigo-200 dark:ring-indigo-900'
                      : 'border-2 border-slate-300 bg-white text-slate-500 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-400'}`}>
                      {isDone ? '✓' : i + 1}
                    </span>
                    <a href={s.lesson.url} class={`block min-w-0 flex-1 rounded-lg border p-3 transition-colors ${
                      isNext ? 'border-indigo-500 bg-indigo-50 dark:border-indigo-400 dark:bg-indigo-950/40'
                      : 'border-slate-200 bg-white hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900'} ${isDone ? 'opacity-75' : ''}`}>
                      <span class="sr-only">Bước {i + 1}{isDone ? ', đã học' : isNext ? ', học tiếp bài này' : ''}: </span>
                      {isNext && <span class="mb-1 block text-xs font-bold uppercase tracking-wide text-indigo-700 dark:text-indigo-300">Học tiếp từ đây</span>}
                      <span class="block font-semibold leading-snug">{s.lesson.title}</span>
                      <span class="mt-1.5 flex flex-wrap gap-1.5 text-xs">
                        <span class="rounded bg-slate-100 px-1.5 py-0.5 dark:bg-slate-800">Lớp {s.lesson.grade} · {TOPIC_LABEL[s.lesson.topic as Topic]}</span>
                        <span class="rounded bg-slate-100 px-1.5 py-0.5 dark:bg-slate-800">{LEVEL_LABEL[s.lesson.level as keyof typeof LEVEL_LABEL]}</span>
                        {!s.isTarget && <span class="rounded bg-amber-100 px-1.5 py-0.5 text-amber-900 dark:bg-amber-900/50 dark:text-amber-200">Kiến thức nền</span>}
                      </span>
                      {s.needs.length > 0 && (
                        <span class="mt-1.5 block text-xs text-slate-500 dark:text-slate-400">
                          Cần học trước: {s.needs.map((n) => titleOf.get(n)).join('; ')}
                        </span>
                      )}
                    </a>
                  </li>
                );
              })}
            </ol>
          </>
        )}
      </section>
    </div>
  );
}
