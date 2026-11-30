import { useEffect, useState } from 'preact/hooks';

/** Dấu ✓ cạnh bài đã học trong danh sách. */
export default function DoneBadge({ id }: { id: string }) {
  const [done, setDone] = useState(false);
  useEffect(() => {
    try { setDone(JSON.parse(localStorage.getItem('toan-thcs:done') || '[]').includes(id)); } catch {}
  }, [id]);
  return done ? <span class="text-emerald-600 dark:text-emerald-300" title="Đã học">✓</span> : null;
}
