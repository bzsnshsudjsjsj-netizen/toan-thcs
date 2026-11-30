import { useEffect, useState } from 'preact/hooks';

type Theme = 'light' | 'dark';
const KEY = 'toan-thcs:theme';

/** Nút sáng/tối. Lựa chọn lưu localStorage; chưa chọn thì theo hệ điều hành. */
export default function ThemeToggle() {
  const [theme, setTheme] = useState<Theme | null>(null);
  useEffect(() => setTheme(document.documentElement.classList.contains('dark') ? 'dark' : 'light'), []);

  const toggle = () => {
    const next: Theme = theme === 'dark' ? 'light' : 'dark';
    document.documentElement.classList.toggle('dark', next === 'dark');
    document.documentElement.style.colorScheme = next;
    try { localStorage.setItem(KEY, next); } catch { /* ẩn danh: chỉ đổi trong phiên */ }
    setTheme(next);
  };

  const label = theme === 'dark' ? 'Chuyển sang chế độ sáng' : 'Chuyển sang chế độ tối';
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      title={label}
      class="flex h-9 w-9 items-center justify-center rounded-md border border-slate-300 text-base hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
    >
      {/* Trước khi hydrate chưa biết theme → hiện ô trống cùng kích thước, tránh nhảy layout */}
      <span aria-hidden="true">{theme === null ? '' : theme === 'dark' ? '☀' : '☾'}</span>
    </button>
  );
}
