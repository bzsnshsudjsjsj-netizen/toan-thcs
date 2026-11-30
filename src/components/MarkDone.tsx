import { useEffect, useState } from 'preact/hooks';

const KEY = 'toan-thcs:done';

function read(): string[] {
  try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { return []; }
}
function write(v: string[]) {
  try { localStorage.setItem(KEY, JSON.stringify(v)); } catch { /* chế độ ẩn danh: chịu */ }
}

/** Nút đánh dấu "đã học" — lưu localStorage, chưa có backend. */
export default function MarkDone({ id }: { id: string }) {
  const [done, setDone] = useState(false);
  useEffect(() => setDone(read().includes(id)), [id]);
  const toggle = () => {
    const cur = read().filter((x) => x !== id);
    if (!done) cur.push(id);
    write(cur);
    setDone(!done);
  };
  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={done}
      class={`rounded-md px-4 py-2 text-sm font-medium ${done ? 'bg-emerald-600 text-white' : 'border border-slate-300 bg-white dark:border-slate-700 dark:bg-slate-900'}`}
    >
      {done ? '✓ Đã học xong' : 'Đánh dấu đã học'}
    </button>
  );
}
