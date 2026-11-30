import { getCollection, type CollectionEntry } from 'astro:content';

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
    const s = slugOf(l);
    if (bySlug.has(s)) errors.push(`Trùng slug "${s}": ${bySlug.get(s)!.id} và ${l.id}`);
    bySlug.set(s, l);
  }
  for (const l of all)
    for (const p of l.data.prerequisites)
      if (!bySlug.has(p)) errors.push(`${l.id}: prerequisite "${p}" không tồn tại`);

  if (errors.length) throw new Error('Lỗi nội dung bài học:\n- ' + errors.join('\n- '));

  return all.sort((a, b) => a.data.grade - b.data.grade || a.data.order - b.data.order);
}

export async function getLessonBySlug(slug: string) {
  return (await getLessons()).find((l) => slugOf(l) === slug);
}
