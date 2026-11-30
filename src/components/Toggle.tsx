import { useState } from 'preact/hooks';
import type { ComponentChildren } from 'preact';

interface Props {
  label: string;
  hideLabel?: string;
  /** Class cho nút (màu theo ngữ cảnh: gợi ý / lời giải). */
  buttonClass?: string;
  children?: ComponentChildren;
}

/**
 * Nút ẩn/hiện dùng chung. Nội dung con đã được Astro render sẵn (kể cả KaTeX),
 * mặc định ẩn bằng thuộc tính `hidden` ngay trong HTML → không nháy lộ đáp án trước khi JS chạy.
 */
export default function Toggle({ label, hideLabel = 'Ẩn', buttonClass = '', children }: Props) {
  const [open, setOpen] = useState(false);
  return (
    <div class="my-3">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        class={`inline-flex min-h-11 items-center gap-1.5 rounded-md border px-4 text-sm font-medium ${buttonClass}`}
      >
        <span aria-hidden="true">{open ? '▾' : '▸'}</span>
        {open ? hideLabel : label}
      </button>
      <div hidden={!open} class="mt-2">{children}</div>
    </div>
  );
}
