import StarterKit from "@tiptap/starter-kit";
import { Markdown } from "@tiptap/markdown";

// Chỉ giữ những định dạng Markdown biểu diễn được. Tắt underline vì Markdown không có
// cú pháp gạch chân → bật lên thì lưu rồi load lại sẽ mất định dạng.
export const noteBaseExtensions = [
    StarterKit.configure({
        heading: { levels: [1, 2, 3] },
        blockquote: false,
        horizontalRule: false,
        strike: false,
        underline: false,
        link: false,
    }),
    Markdown,
];