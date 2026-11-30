import { useState } from 'preact/hooks';
import type { ComponentChildren } from 'preact';

interface Props {
  questionHtml: string;
  optionsHtml: string[];
  answer: number;
  children?: ComponentChildren; // lời giải thích (đã render sẵn)
}

export default function QuizIsland({ questionHtml, optionsHtml, answer, children }: Props) {
  const [picked, setPicked] = useState<number | null>(null);
  const done = picked !== null;
  return (
    <div>
      <p class="mb-3 font-medium" dangerouslySetInnerHTML={{ __html: questionHtml }} />
      <ul class="space-y-2">
        {optionsHtml.map((html, i) => {
          let cls = 'border-slate-300 bg-white hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800';
          if (done && i === answer) cls = 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40';
          else if (done && i === picked) cls = 'border-rose-500 bg-rose-50 dark:bg-rose-950/40';
          return (
            <li key={i}>
              <button
                type="button"
                disabled={done}
                onClick={() => setPicked(i)}
                class={`w-full rounded-md border px-3 py-2 text-left ${cls}`}
              >
                <span class="mr-2 font-semibold">{String.fromCharCode(65 + i)}.</span>
                <span dangerouslySetInnerHTML={{ __html: html }} />
              </button>
            </li>
          );
        })}
      </ul>
      {done && (
        <div class="mt-3" role="status">
          <p class={picked === answer ? 'font-semibold text-emerald-700 dark:text-emerald-300' : 'font-semibold text-rose-700 dark:text-rose-300'}>
            {picked === answer ? 'Chính xác!' : `Chưa đúng. Đáp án là ${String.fromCharCode(65 + answer)}.`}
          </p>
          <div class="mt-1">{children}</div>
          <button type="button" class="mt-2 text-sm text-indigo-700 dark:text-indigo-300 underline" onClick={() => setPicked(null)}>
            Làm lại
          </button>
        </div>
      )}
    </div>
  );
}
