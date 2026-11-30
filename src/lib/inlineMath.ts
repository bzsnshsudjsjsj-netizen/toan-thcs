import katex from 'katex';

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/**
 * Render chuỗi có $...$ (inline) và $$...$$ (khối) thành HTML ngay lúc build —
 * client không phải tải KaTeX JS. Hỗ trợ thêm **in đậm**. Công thức sai → build vỡ.
 */
export function renderInlineMath(src: string): string {
  return src
    .split(/(\$\$[^$]+\$\$|\$[^$]+\$[.,;:!?)]*)/g)
    .map((part) => {
      if (part.startsWith('$$') && part.endsWith('$$') && part.length > 4)
        return katex.renderToString(part.slice(2, -2), { displayMode: true, throwOnError: true });
      const m = part.match(/^\$([^$]+)\$([.,;:!?)]*)$/);
      if (m) {
        const html = katex.renderToString(m[1], { throwOnError: true });
        // Dấu câu ngay sau công thức dính liền với công thức — không để rơi xuống dòng mới
        return m[2] ? `<span class="whitespace-nowrap">${html}${esc(m[2])}</span>` : html;
      }
      return esc(part).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    })
    .join('');
}
