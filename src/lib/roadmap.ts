/**
 * Thuật toán lộ trình — hàm thuần, không phụ thuộc Astro (chạy được cả build lẫn trình duyệt).
 *
 * Đầu vào: lớp + chủ đề học sinh đang yếu.
 * 1. Bài đích = mọi bài thuộc đúng lớp + chủ đề đó.
 * 2. Gom thêm toàn bộ bài tiên quyết (đệ quy theo `prerequisites`, có thể khác lớp/khác chủ đề).
 * 3. Sắp xếp tô-pô: bài tiên quyết luôn đứng trước bài cần nó. Khi nhiều bài cùng "sẵn sàng",
 *    ưu tiên lớp thấp → thứ tự chủ đề → `order` → tên, để kết quả ổn định.
 */
export interface RoadmapLesson {
  id: string;
  slug: string;
  title: string;
  grade: number;
  topic: string;
  level: string;
  order: number;
  prerequisites: string[];
  url: string;
  summary: string;
}

export interface RoadmapStep {
  lesson: RoadmapLesson;
  /** true: bài thuộc lớp + chủ đề đã chọn. false: kiến thức nền kéo vào qua prerequisites. */
  isTarget: boolean;
  /** Các bài trong lộ trình cần học trước bài này (để hiển thị "cần: …"). */
  needs: string[];
}

const TOPIC_ORDER = ['so-hoc', 'dai-so', 'hinh-hoc', 'thong-ke-xac-suat'];

const compare = (a: RoadmapLesson, b: RoadmapLesson) =>
  a.grade - b.grade ||
  TOPIC_ORDER.indexOf(a.topic) - TOPIC_ORDER.indexOf(b.topic) ||
  a.order - b.order ||
  a.title.localeCompare(b.title, 'vi');

export function buildRoadmap(all: RoadmapLesson[], grade: number, topic: string): RoadmapStep[] {
  const bySlug = new Map(all.map((l) => [l.slug, l]));
  const targets = all.filter((l) => l.grade === grade && l.topic === topic);
  const targetSlugs = new Set(targets.map((l) => l.slug));

  // 2. Gom bài tiên quyết (DFS, bỏ qua slug không tồn tại — build đã chặn trường hợp này)
  const needed = new Map<string, RoadmapLesson>();
  const stack = [...targets];
  while (stack.length) {
    const l = stack.pop()!;
    if (needed.has(l.slug)) continue;
    needed.set(l.slug, l);
    for (const p of l.prerequisites) {
      const pl = bySlug.get(p);
      if (pl && !needed.has(p)) stack.push(pl);
    }
  }

  // 3. Kahn: đếm số bài tiên quyết chưa xếp của từng bài
  const pending = new Map<string, number>();
  const dependents = new Map<string, string[]>();
  for (const l of needed.values()) {
    const pre = l.prerequisites.filter((p) => needed.has(p));
    pending.set(l.slug, pre.length);
    for (const p of pre) dependents.set(p, [...(dependents.get(p) ?? []), l.slug]);
  }
  const ready = [...needed.values()].filter((l) => pending.get(l.slug) === 0);
  const out: RoadmapLesson[] = [];
  while (ready.length) {
    ready.sort(compare);
    const l = ready.shift()!;
    out.push(l);
    for (const d of dependents.get(l.slug) ?? []) {
      const n = pending.get(d)! - 1;
      pending.set(d, n);
      if (n === 0) ready.push(needed.get(d)!);
    }
  }
  // Có vòng lặp (build đã chặn, đây chỉ là lưới an toàn): vẫn hiển thị phần còn lại thay vì mất bài
  if (out.length < needed.size)
    out.push(...[...needed.values()].filter((l) => !out.includes(l)).sort(compare));

  return out.map((lesson) => ({
    lesson,
    isTarget: targetSlugs.has(lesson.slug),
    needs: lesson.prerequisites.filter((p) => needed.has(p)),
  }));
}

/** Tìm một vòng lặp prerequisites (trả về chuỗi slug), hoặc null nếu không có. Dùng lúc build. */
export function findCycle(all: Pick<RoadmapLesson, 'slug' | 'prerequisites'>[]): string[] | null {
  const pre = new Map(all.map((l) => [l.slug, l.prerequisites]));
  const state = new Map<string, 1 | 2>(); // 1 = đang duyệt, 2 = xong
  const path: string[] = [];
  const visit = (s: string): string[] | null => {
    if (state.get(s) === 2) return null;
    if (state.get(s) === 1) return [...path.slice(path.indexOf(s)), s];
    state.set(s, 1);
    path.push(s);
    for (const p of pre.get(s) ?? []) {
      const c = pre.has(p) ? visit(p) : null;
      if (c) return c;
    }
    path.pop();
    state.set(s, 2);
    return null;
  };
  for (const l of all) {
    const c = visit(l.slug);
    if (c) return c;
  }
  return null;
}
