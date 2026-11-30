import { useState } from 'preact/hooks';
import type { ComponentChildren } from 'preact';

/** Nút ẩn/hiện dùng chung. Nội dung con được Astro render sẵn (kể cả KaTeX). */
export default function Toggle(props: { label: string; children?: ComponentChildren }) {
  const [open, setOpen] = useState(false);
  return (
    <div class="my-2">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        class="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium hover:bg-slate-50"
      >
        {open ? 'Ẩn' : props.label}
      </button>
      <div hidden={!open} class="mt-2">{props.children}</div>
    </div>
  );
}
