"use client";
import { useEffect } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import { noteBaseExtensions } from "./note-extensions";

// Hiển thị markdown ở chế độ chỉ đọc bằng chính schema Tiptap → không cần dangerouslySetInnerHTML.
export function NoteContent({ markdown }: { markdown: string }) {
    const editor = useEditor({
        immediatelyRender: false,
        editable: false,
        extensions: noteBaseExtensions,
        content: markdown,
        contentType: "markdown",
        editorProps: {
            attributes: { class: "tiptap [overflow-wrap:anywhere] [&>:first-child]:mt-0 [&>:last-child]:mb-0 text-sm leading-relaxed text-slate-700 dark:text-slate-300" },
        },
    });

    // Sau khi sửa note, danh sách refetch → nội dung đổi → nạp lại vào editor chỉ đọc
    useEffect(() => {
        if (editor && editor.getMarkdown() !== markdown) {
            editor.commands.setContent(markdown, { contentType: "markdown", emitUpdate: false });
        }
    }, [editor, markdown]);

    if (!editor) return null;
    return (
        <div className="max-h-48 min-w-0 overflow-auto rounded-sm focus-visible:outline-indigo-500">
            <EditorContent editor={editor} />
        </div>
    );
}
