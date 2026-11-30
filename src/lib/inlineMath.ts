import katex from 'katex';

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Render chuỗi có $...$ thành HTML ngay lúc build — client không phải tải KaTeX JS. */
export function renderInlineMath(src: string): string {
  return src
    .split(/(\$[^$]+\$)/g)
    .map((part) =>
      part.length > 2 && part.startsWith('$') && part.endsWith('$')
        ? katex.renderToString(part.slice(1, -1), { throwOnError: true })
        : esc(part),
    )
    .join('');
}
