import { useState } from 'preact/hooks';

/** Dữ liệu đã render sẵn HTML (KaTeX) lúc build. */
export interface QuizItem { q: string; opts: string[]; ans: number; exp: string; trap?: boolean }

const letter = (i: number) => String.fromCharCode(65 + i);

function verdict(score: number, total: number) {
  const r = score / total;
  if (r === 1) return 'Tuyệt vời, em làm đúng hết!';
  if (r >= 0.7) return 'Tốt lắm! Xem lại giải thích các câu sai nhé.';
  if (r >= 0.4) return 'Tạm ổn. Em đọc lại phần lí thuyết rồi làm lại xem.';
  return 'Chưa đạt. Em ôn lại bài từ đầu rồi thử lần nữa nhé.';
}

export default function QuizIsland({ title, items }: { title: string; items: QuizItem[] }) {
  const [picks, setPicks] = useState<(number | null)[]>(() => items.map(() => null));
  const answered = picks.filter((p) => p !== null).length;
  const score = picks.filter((p, i) => p === items[i].ans).length;
  const finished = answered === items.length;

  const pick = (qi: number, oi: number) =>
    setPicks((prev) => (prev[qi] !== null ? prev : prev.map((p, i) => (i === qi ? oi : p))));

  return (
    <div>
      {/* Tiêu đề + điểm cập nhật ngay sau mỗi câu */}
      <div class="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <p class="text-sm font-bold text-violet-800 dark:text-violet-200">
          <span aria-hidden="true">📝 </span>
          <span class="uppercase tracking-wide">{title}</span>
          <span class="font-normal"> · {items.length} câu</span>
        </p>
        <p class="rounded-full bg-white px-3 py-0.5 text-sm font-semibold tabular-nums text-violet-800 dark:bg-violet-900/60 dark:text-violet-100" aria-live="polite">
          Đúng {score}/{items.length}
        </p>
      </div>

      <ol class="space-y-4">
        {items.map((it, qi) => {
          const picked = picks[qi];
          const done = picked !== null;
          const right = picked === it.ans;
          return (
            <li key={qi} class="rounded-lg bg-white p-3 shadow-sm dark:bg-slate-900">
              <p class="mb-2 font-medium leading-relaxed">
                <span class="mr-1 font-bold text-violet-700 dark:text-violet-300">Câu {qi + 1}.</span>
                <span dangerouslySetInnerHTML={{ __html: it.q }} />
              </p>
              <div class="space-y-2" role="group" aria-label={`Các lựa chọn câu ${qi + 1}`}>
                {it.opts.map((html, oi) => {
                  let cls = 'border-slate-300 bg-white hover:border-violet-400 hover:bg-violet-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800';
                  let mark = '';
                  if (done && oi === it.ans) { cls = 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50'; mark = '✓'; }
                  else if (done && oi === picked) { cls = 'border-rose-500 bg-rose-50 dark:bg-rose-950/50'; mark = '✗'; }
                  else if (done) cls = 'border-slate-200 bg-white opacity-60 dark:border-slate-800 dark:bg-slate-900';
                  return (
                    <button
                      key={oi}
                      type="button"
                      disabled={done}
                      aria-pressed={picked === oi}
                      onClick={() => pick(qi, oi)}
                      class={`flex min-h-11 w-full items-center gap-2 rounded-md border px-3 py-2 text-left transition-colors disabled:cursor-default ${cls}`}
                    >
                      <span class="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-current text-xs font-bold">{letter(oi)}</span>
                      <span class="min-w-0 flex-1 overflow-x-auto" dangerouslySetInnerHTML={{ __html: html }} />
                      {mark && <span aria-hidden="true" class="font-bold">{mark}</span>}
                    </button>
                  );
                })}
              </div>
              {done && (
                <div class={`mt-3 rounded-md p-3 text-sm ${right ? 'bg-emerald-50 dark:bg-emerald-950/40' : 'bg-rose-50 dark:bg-rose-950/40'}`}>
                  <p class={`font-semibold ${right ? 'text-emerald-800 dark:text-emerald-200' : 'text-rose-800 dark:text-rose-200'}`}>
                    {right ? 'Chính xác!' : `Chưa đúng. Đáp án là ${letter(it.ans)}.`}
                  </p>
                  {it.trap && (
                    <p class="mt-1 inline-block rounded bg-orange-100 px-1.5 py-0.5 text-xs font-bold text-orange-800 dark:bg-orange-900/50 dark:text-orange-200">
                      🕵️ Câu bẫy đề
                    </p>
                  )}
                  {it.exp && <p class="mt-1 leading-relaxed" dangerouslySetInnerHTML={{ __html: it.exp }} />}
                </div>
              )}
            </li>
          );
        })}
      </ol>

      {finished && (
        <div class="mt-4 rounded-lg bg-white p-4 text-center dark:bg-slate-900" role="status">
          <p class="text-2xl font-bold tabular-nums text-violet-700 dark:text-violet-300">{score}/{items.length}</p>
          <p class="mt-1 text-sm">{verdict(score, items.length)}</p>
          <button
            type="button"
            onClick={() => setPicks(items.map(() => null))}
            class="mt-3 min-h-11 rounded-md bg-violet-600 px-5 text-sm font-medium text-white hover:bg-violet-700"
          >
            Làm lại
          </button>
        </div>
      )}
    </div>
  );
}
