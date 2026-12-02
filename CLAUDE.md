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
<Hint>, <Warning> (lỗi sai thường gặp), <Quiz>, <Trap> (giải thích bẫy đề, chỉ đặt trong <Solution>)

## Quy tắc nội dung
- Mọi công thức viết bằng LaTeX: $...$ inline, $$...$$ khối.
- Văn phong tiếng Việt, xưng "em", ngắn gọn, đúng thuật ngữ SGK.
- Bài cấp "mat-goc": giải thích từng bước, không bỏ bước nào.
- Bài cấp "hsg": ghi rõ ý tưởng chính trước khi giải chi tiết.
- KHÔNG chép nguyên văn đề hoặc lời giải từ sách có bản quyền. Đề thi thật chỉ ghi nguồn (trường, năm).
- Bài mới luôn đặt reviewed: false. Trang hiển thị nhãn "Đang duyệt" nếu false.

## Cấu trúc một bài (khuôn: `lop-6/so-hoc/phan-so-co-ban.mdx`)
Bài mới copy khung từ bài mẫu, giữ đúng thứ tự:
1. `## Mục tiêu`: 3–5 gạch đầu dòng "Học xong bài này, em sẽ…"
2. `## Khởi động`: một tình huống đời thường dẫn vào khái niệm.
3. `## 1. …`, `## 2. …`: mỗi mục kiến thức theo nhịp Definition/Theorem → Example → Warning.
   Ví dụ cấp mat-goc ghi rõ **Bước 1.**, **Bước 2.**… Có bước thử lại khi tìm ẩn.
4. `## Luyện tập`: đúng 5 `<Exercise title="Bài N · Dễ|Trung bình|Khó">`, dễ → khó,
   mỗi bài có `<Hint>` rồi `<Solution>`. Có ít nhất 1 bài toán có lời văn.
5. `## Kiểm tra nhanh`: `<Quiz>` 5 câu. Phương án nhiễu lấy từ lỗi sai thật
   (cộng vào tử và mẫu, quên đổi dấu, chưa tối giản…), giải thích nêu rõ cái bẫy.
6. `## Ghi nhớ`: tóm tắt 4–6 gạch đầu dòng.

**Bẫy đề (bắt buộc, giấu kín):** mỗi bài có ít nhất 1 bẫy đề trong Luyện tập và 1 câu bẫy trong Quiz.
- Loại bẫy: vô nghiệm, thiếu dữ kiện, nhiều đáp án, dữ kiện mâu thuẫn, điều kiện vô lí (mẫu bằng 0…).
- Giấu: là một câu nhỏ lẫn trong bài thường (vd Bài 3 câu d), tiêu đề/mức độ y như bài thường.
  Giải thích bằng `<Trap>` đặt TRONG `<Solution>` (build chặn nếu đặt ngoài). Quiz: `trap: true`,
  nhãn "Câu bẫy đề" chỉ hiện sau khi trả lời.
- Phương án "Không có … nào / Không đủ dữ kiện" phải xuất hiện cả ở câu thường (làm phương án nhiễu),
  không thì chính nó tố cáo câu bẫy.
- Đầu `## Luyện tập` giữ câu nhắc chung "có thể có đề không có đáp án hoặc thiếu dữ kiện".
- Kiểm tra bằng máy: bài thường có ĐÚNG MỘT đáp án, bài bẫy đúng là có vấn đề (vd quét nghiệm ra rỗng).
Mọi đáp số phải kiểm tra lại bằng máy (Python `fractions`) trước khi commit.

## Quy tắc code
- Component đặt trong src/components/, mỗi component một file.
- Mobile-first, kiểm tra ở chiều rộng 375px.
- Trước khi kết thúc mỗi task: chạy `npm test` và `npm run build`, cả hai phải không lỗi.
- Commit sau mỗi tính năng, message tiếng Việt ngắn gọn.

## Ghi chú kỹ thuật (đã cài đặt)
- Astro 7 mặc định dùng bộ xử lý Markdown khác; remark/rehype chạy nhờ gói `@astrojs/markdown-remark` — đừng gỡ.
- Schema: `src/content.config.ts`. Kiểm tra chéo lúc build ở `src/lib/lessons.ts`:
  grade/topic khớp thư mục, slug không trùng, prerequisites tồn tại. Sai → build vỡ (cố ý).
- Slug = tên file, phải duy nhất toàn site. URL bài: `/bai/lop-N/chu-de/slug/`.
- Component MDX được truyền qua `<Content components={...}>` trong `src/pages/bai/[...id].astro`,
  bài viết KHÔNG cần import. Thêm component mới thì đăng ký ở đó.
- Khung Definition/Theorem/Example/Warning/Exercise dùng chung `Callout.astro` (màu + biểu tượng mỗi loại
  khai báo ở đó). Đều nhận `title` tuỳ chọn: `<Theorem title="...">`.
  Màu: Định nghĩa=indigo, Định lí=emerald, Ví dụ=sky, Lỗi sai=rose, Bài tập=slate, Gợi ý=amber, Trắc nghiệm=violet.
- Hint/Solution: wrapper Astro bọc island Preact `Toggle` (client:idle), mặc định ẩn bằng `hidden` ngay trong HTML.
  Dùng client:idle, KHÔNG dùng client:visible: với client:visible, cú chạm đầu tiên khi vừa cuộn tới bị mất (đã kiểm chứng).
- Quiz (nhiều câu, chấm điểm ngay, giải thích từng câu), dữ liệu qua props:
  ```mdx
  <Quiz title="Kiểm tra nhanh" questions={[
    { question: String.raw`Tính $\dfrac{1}{2}+\dfrac{1}{2}$`, options: ["$1$", "$2$"], answer: 0,
      explanation: "Hai nửa ghép lại được **một**." },
  ]} />
  ```
  `answer` đếm từ 0. Dùng `String.raw` cho chuỗi có `\` (nếu dùng "..." thường thì phải gõ `\\dfrac`).
  question/options/explanation hỗ trợ `$...$`, `$$...$$`, `**đậm**`; KaTeX render lúc build (`src/lib/inlineMath.ts`).
  Build vỡ nếu: không có câu nào, < 2 lựa chọn, lựa chọn trùng, answer ngoài phạm vi.
- KaTeX: chỉ được tồn tại MỘT phiên bản (`overrides.katex` trong package.json). Hai bản lệch nhau
  làm CSS không khớp HTML → `\neq` hiện thành "/=" (đã từng bị).
- Công thức khối PHẢI tách 3 dòng (`$$` / công thức / `$$`). Viết `$$...$$` trên một dòng thì remark-math
  coi là công thức dòng; `getLessons()` sẽ làm build vỡ nếu gặp.
- Không đặt chữ tiếng Việt có dấu trong `\text{}`: KaTeX không có số đo cho ký tự đó (cảnh báo khi build). Viết chữ ra ngoài công thức.
- Không đặt `not-prose` lên khung bao nội dung MDX: nó tắt định dạng list/bảng của MỌI phần tử con, kể cả khi con có lại `prose`.
- Lộ trình `/lo-trinh`: thuật toán ở `src/lib/roadmap.ts` (hàm thuần, không import Astro).
  Bài đích = mọi bài cùng lớp + chủ đề; gom đệ quy toàn bộ prerequisites (kể cả khác lớp/chủ đề);
  sắp tô-pô, hoà thì ưu tiên lớp → chủ đề → order. Lựa chọn lưu trên URL `?lop=7&chu-de=dai-so`.
  → `prerequisites` khai báo cẩn thận: nó quyết định lộ trình. Vòng lặp prerequisites làm build vỡ.
- Test: `npm test` (node:test + strip-types, file `tests/**/*.test.mts`). Sửa roadmap.ts thì chạy lại.
- Tiến độ: localStorage key `toan-thcs:done` (mảng id bài).
- Pagefind chỉ index `[data-pagefind-body]` (thân bài học); tìm kiếm chỉ chạy trên bản build, không chạy ở `astro dev`.
- Sáng/tối: class `.dark` trên `<html>` (Tailwind `@custom-variant dark` trong global.css).
  Script inline trong `<head>` của BaseLayout đặt theme trước khi vẽ (chống nháy trắng);
  localStorage key `toan-thcs:theme`, chưa chọn thì theo hệ điều hành. Nút: `ThemeToggle.tsx`.
  Màu mới thêm vào component nhớ kèm biến thể `dark:` (nền `-50` → `dark:bg-*-950/40`, `prose` → `dark:prose-invert`).
- Layout: `BaseLayout.astro` = `SiteHeader` + `<main>` + `SiteFooter`.
