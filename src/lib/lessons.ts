import { getCollection, type CollectionEntry } from 'astro:content';
import { findCycle, type RoadmapLesson } from './roadmap';

export type Lesson = CollectionEntry<'lessons'>;

/** slug = tên file (không đuôi). id = đường dẫn "lop-6/so-hoc/slug". */
export const slugOf = (l: Lesson) => l.id.split('/').pop()!;
export const urlOf = (l: Lesson) => `/bai/${l.id}/`;

/**
 * Lấy toàn bộ bài và kiểm tra tính nhất quán ngay lúc build:
 * - grade/topic trong frontmatter khớp thư mục
 * - slug không trùng
 * - prerequisites trỏ tới bài có thật
 * Sai là build vỡ — thà vỡ lúc build còn hơn học sinh bấm vào link chết.
 */
export async function getLessons(): Promise<Lesson[]> {
  const all = await getCollection('lessons');
  const bySlug = new Map<string, Lesson>();
  const errors: string[] = [];

  for (const l of all) {
    const [gradeDir, topicDir] = l.id.split('/');
    if (gradeDir !== `lop-${l.data.grade}`)
      errors.push(`${l.id}: grade=${l.data.grade} nhưng nằm trong ${gradeDir}`);
    if (topicDir !== l.data.topic)
      errors.push(`${l.id}: topic=${l.data.topic} nhưng nằm trong ${topicDir}`);
    // $$...$$ viết gọn trên MỘT dòng bị remark-math coi là công thức dòng (nhỏ, sai). Phải tách 3 dòng.
    (l.body ?? '').split('\n').forEach((line, i) => {
      if (/^\s*\$\$.+\$\$\s*$/.test(line))
        errors.push(`${l.id} dòng ${i + 1} (tính từ sau frontmatter): công thức khối $$...$$ phải tách thành 3 dòng: "$$" / công thức / "$$"`);
    });
    // <Trap> phải nằm trong <Solution>, nếu không bẫy lộ ra trước khi học sinh làm bài
    let inSolution = 0;
    (l.body ?? '').split('\n').forEach((line, i) => {
      for (const m of line.matchAll(/<(\/?)(Solution|Trap)\b/g)) {
        if (m[2] === 'Solution') inSolution += m[1] ? -1 : 1;
        else if (!m[1] && inSolution <= 0)
          errors.push(`${l.id} dòng ${i + 1} (tính từ sau frontmatter): <Trap> phải đặt bên trong <Solution> (không thì lộ bẫy)`);
      }
    });
    const s = slugOf(l);
    if (bySlug.has(s)) errors.push(`Trùng slug "${s}": ${bySlug.get(s)!.id} và ${l.id}`);
    bySlug.set(s, l);
  }
  for (const l of all)
    for (const p of l.data.prerequisites)
      if (!bySlug.has(p)) errors.push(`${l.id}: prerequisite "${p}" không tồn tại`);

  // Vòng lặp tiên quyết (A cần B, B cần A) làm lộ trình không xếp được thứ tự
  const cycle = findCycle(all.map((l) => ({ slug: slugOf(l), prerequisites: l.data.prerequisites })));
  if (cycle) errors.push(`prerequisites bị vòng lặp: ${cycle.join(' → ')}`);

  if (errors.length) throw new Error('Lỗi nội dung bài học:\n- ' + errors.join('\n- '));

  return all.sort((a, b) => a.data.grade - b.data.grade || a.data.order - b.data.order);
}

export async function getLessonBySlug(slug: string) {
  return (await getLessons()).find((l) => slugOf(l) === slug);
}

/** Dữ liệu gọn cho trang lộ trình (nhúng vào HTML, không kèm nội dung bài). */
export const toRoadmapLesson = (l: Lesson): RoadmapLesson => ({
  id: l.id,
  slug: slugOf(l),
  title: l.data.title,
  grade: l.data.grade,
  topic: l.data.topic,
  level: l.data.level,
  order: l.data.order,
  prerequisites: l.data.prerequisites,
  url: urlOf(l),
  summary: l.data.summary,
});
