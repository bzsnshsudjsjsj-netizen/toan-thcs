import assert from 'node:assert/strict';
import { buildRoadmap, findCycle } from '../src/lib/roadmap.ts';
const L = (slug: string, grade: number, topic: string, order: number, prerequisites: string[] = []) =>
  ({ id: slug, slug, title: slug, grade, topic, level: 'co-ban', order, prerequisites, url: '/' + slug, summary: '' });
// Đồ thị: phương trình (lớp 8 đại số) cần biểu thức đại số (7 đại số) cần phân số (6 số học) & số nguyên (6 số học)
const data = [
  L('so-nguyen', 6, 'so-hoc', 1),
  L('phan-so', 6, 'so-hoc', 2, ['so-nguyen']),
  L('so-huu-ti', 7, 'dai-so', 1, ['phan-so']),
  L('bieu-thuc', 7, 'dai-so', 2, ['so-huu-ti', 'so-nguyen']),
  L('pt-bac-nhat', 8, 'dai-so', 2, ['bieu-thuc']),
  L('hang-dang-thuc', 8, 'dai-so', 1, ['bieu-thuc']),
  L('tam-giac', 8, 'hinh-hoc', 1),
  L('dinh-li-ta-let', 8, 'hinh-hoc', 2, ['tam-giac', 'phan-so']),
];
const slugs = (g: number, t: string) => buildRoadmap(data, g, t).map((s) => s.lesson.slug);
let ok = 0; const t = (name: string, fn: () => void) => { fn(); ok++; console.log('✓', name); };

t('8 đại số: kéo đủ gốc từ lớp 6, tiên quyết luôn đứng trước', () => {
  const r = slugs(8, 'dai-so');
  assert.deepEqual(r, ['so-nguyen', 'phan-so', 'so-huu-ti', 'bieu-thuc', 'hang-dang-thuc', 'pt-bac-nhat']);
});
t('mọi bài đều đứng sau toàn bộ tiên quyết của nó', () => {
  for (const [g, tp] of [[8, 'dai-so'], [8, 'hinh-hoc'], [7, 'dai-so']] as const) {
    const r = buildRoadmap(data, g, tp); const pos = new Map(r.map((s, i) => [s.lesson.slug, i]));
    for (const s of r) for (const p of s.lesson.prerequisites) assert.ok(pos.get(p)! < pos.get(s.lesson.slug)!, `${p} trước ${s.lesson.slug}`);
  }
});
t('không trùng bài khi nhiều bài cùng cần một gốc (so-nguyen)', () => {
  const r = slugs(8, 'dai-so'); assert.equal(new Set(r).size, r.length);
});
t('isTarget đánh dấu đúng bài của lớp + chủ đề đã chọn', () => {
  const r = buildRoadmap(data, 8, 'dai-so');
  assert.deepEqual(r.filter((s) => s.isTarget).map((s) => s.lesson.slug), ['hang-dang-thuc', 'pt-bac-nhat']);
});
t('8 hình học: kéo tiên quyết khác chủ đề (phân số) nhưng không kéo bài thừa', () => {
  assert.deepEqual(slugs(8, 'hinh-hoc'), ['so-nguyen', 'phan-so', 'tam-giac', 'dinh-li-ta-let']);
});
t('needs chỉ liệt kê tiên quyết có mặt trong lộ trình', () => {
  const s = buildRoadmap(data, 8, 'hinh-hoc').find((x) => x.lesson.slug === 'dinh-li-ta-let')!;
  assert.deepEqual(s.needs, ['tam-giac', 'phan-so']);
});
t('chủ đề chưa có bài → lộ trình rỗng', () => assert.deepEqual(slugs(9, 'thong-ke-xac-suat'), []));
t('lớp 6 số học: không có gì phía trước so-nguyen', () => assert.deepEqual(slugs(6, 'so-hoc'), ['so-nguyen', 'phan-so']));
t('findCycle: không vòng → null', () => assert.equal(findCycle(data), null));
t('findCycle: bắt được vòng A→B→C→A', () => {
  const c = findCycle([...data, L('a', 9, 'dai-so', 1, ['b']), L('b', 9, 'dai-so', 2, ['c']), L('c', 9, 'dai-so', 3, ['a'])]);
  assert.ok(c && c[0] === c[c.length - 1] && c.length === 4, String(c));
});
t('có vòng vẫn không mất bài (lưới an toàn)', () => {
  const cyc = [L('a', 9, 'dai-so', 1, ['b']), L('b', 9, 'dai-so', 2, ['a'])];
  assert.deepEqual(buildRoadmap(cyc, 9, 'dai-so').map((s) => s.lesson.slug).sort(), ['a', 'b']);
});
console.log(`${ok} test đạt`);
