# Dự án: Website Toán THCS (lớp 6–9)

## Mục tiêu
Web học toán THCS theo chương trình GDPT 2018, phục vụ từ học sinh mất gốc
đến ôn thi HSG / chuyên toán. Ưu tiên: nội dung chính xác, đọc dễ trên điện thoại, tải nhanh.

## Công nghệ (KHÔNG tự ý đổi)
- Astro + MDX (Content Collections)
- Tailwind CSS
- KaTeX qua remark-math + rehype-katex
- Preact cho thành phần tương tác (quiz, ẩn/hiện lời giải)
- Pagefind cho tìm kiếm
- Lưu tiến độ học bằng localStorage (chưa có backend)
- Deploy: Vercel

## Cấu trúc nội dung
src/content/lessons/lop-{6..9}/{chu-de}/{slug}.mdx

Frontmatter bắt buộc:
- title: string
- grade: 6 | 7 | 8 | 9
- topic: "so-hoc" | "dai-so" | "hinh-hoc" | "thong-ke-xac-suat"
- level: "mat-goc" | "co-ban" | "nang-cao" | "hsg"
- order: number
- prerequisites: string[]   (slug các bài cần học trước)
- summary: string           (1–2 câu)
- reviewed: boolean         (false cho tới khi người duyệt kiểm tra xong)

## Thành phần MDX dùng trong bài
<Definition>, <Theorem>, <Example>, <Exercise> (có <Solution> ẩn/hiện),
<Hint>, <Warning> (lỗi sai thường gặp), <Quiz>

## Quy tắc nội dung
- Mọi công thức viết bằng LaTeX: $...$ inline, $$...$$ khối.
- Văn phong tiếng Việt, xưng "em", ngắn gọn, đúng thuật ngữ SGK.
- Bài cấp "mat-goc": giải thích từng bước, không bỏ bước nào.
- Bài cấp "hsg": ghi rõ ý tưởng chính trước khi giải chi tiết.
- KHÔNG chép nguyên văn đề hoặc lời giải từ sách có bản quyền. Đề thi thật chỉ ghi nguồn (trường, năm).
- Bài mới luôn đặt reviewed: false. Trang hiển thị nhãn "Đang duyệt" nếu false.

## Quy tắc code
- Component đặt trong src/components/, mỗi component một file.
- Mobile-first, kiểm tra ở chiều rộng 375px.
- Trước khi kết thúc mỗi task: chạy `npm run build`, build phải không lỗi.
- Commit sau mỗi tính năng, message tiếng Việt ngắn gọn.

## Ghi chú kỹ thuật (đã cài đặt)
- Astro 7 mặc định dùng bộ xử lý Markdown khác; remark/rehype chạy nhờ gói `@astrojs/markdown-remark` — đừng gỡ.
- Schema: `src/content.config.ts`. Kiểm tra chéo lúc build ở `src/lib/lessons.ts`:
  grade/topic khớp thư mục, slug không trùng, prerequisites tồn tại. Sai → build vỡ (cố ý).
- Slug = tên file, phải duy nhất toàn site. URL bài: `/bai/lop-N/chu-de/slug/`.
- Component MDX được truyền qua `<Content components={...}>` trong `src/pages/bai/[...id].astro`,
  bài viết KHÔNG cần import. Thêm component mới thì đăng ký ở đó.
- Solution/Hint: wrapper Astro bọc island Preact `Toggle` (client:visible); nội dung render sẵn lúc build.
- Quiz: `<Quiz question="..." options={["$...$", ...]} answer={0}>giải thích</Quiz>`.
  `answer` đánh số từ 0. LaTeX trong `options={[...]}` là chuỗi JS → gõ `\\dfrac`;
  trong `question="..."` gõ `\dfrac` bình thường. Toán trong question/options render bằng KaTeX lúc build.
- Tiến độ: localStorage key `toan-thcs:done` (mảng id bài).
- Pagefind chỉ index `[data-pagefind-body]` (thân bài học); tìm kiếm chỉ chạy trên bản build, không chạy ở `astro dev`.
- Sáng/tối: class `.dark` trên `<html>` (Tailwind `@custom-variant dark` trong global.css).
  Script inline trong `<head>` của BaseLayout đặt theme trước khi vẽ (chống nháy trắng);
  localStorage key `toan-thcs:theme`, chưa chọn thì theo hệ điều hành. Nút: `ThemeToggle.tsx`.
  Màu mới thêm vào component nhớ kèm biến thể `dark:` (nền `-50` → `dark:bg-*-950/40`, `prose` → `dark:prose-invert`).
- Layout: `BaseLayout.astro` = `SiteHeader` + `<main>` + `SiteFooter`.
