"use client";
import { type ReactNode, useState } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import Placeholder from "@tiptap/extension-placeholder";

import { Bold, Code, Heading1, Heading2, Heading3, Italic, List, ListOrdered, Loader2, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { noteBaseExtensions } from "./note-extensions";
import { NOTE_MAX_LENGTH, UpdateNoteSchema } from "@/schemas/note.schema";

interface NoteEditorProps {
    header?: ReactNode;
    tone?: "general" | "lesson";
    initialMarkdown?: string;
    placeholder?: string;
    submitLabel?: string;
    isSubmitting?: boolean;
    autoFocus?: boolean;
    /** Resolve = thành công (editor tự xóa nội dung nếu clearOnSuccess), reject = giữ nguyên nội dung */
    onSubmit: (markdown: string) => Promise<unknown> | void;
    onCancel?: () => void;
    clearOnSuccess?: boolean;
}

export function NoteEditor({
    header,
    tone = "lesson",
    initialMarkdown = "",
    placeholder = "Viết ghi chú của bạn…",
    submitLabel = "Lưu ghi chú",
    isSubmitting = false,
    autoFocus = false,
    onSubmit,
    onCancel,
    clearOnSuccess = false,
}: NoteEditorProps) {
    const [markdown, setMarkdown] = useState(initialMarkdown);

    const editor = useEditor({
        immediatelyRender: false, //tránh lỗi hydration của nextjs
        extensions: [...noteBaseExtensions, Placeholder.configure({ placeholder })],
        content: initialMarkdown,
        contentType: "markdown",
        autofocus: autoFocus ? "end" : false,
        editorProps: {
            attributes: {
                role: "textbox",
                "aria-label": "Nội dung ghi chú",
                "aria-multiline": "true",
                class: "tiptap min-h-24 max-h-64 overflow-auto [overflow-wrap:anywhere] px-3.5 py-3 text-sm focus:outline-none",
            },
        },
        onUpdate: ({ editor: instance }) => setMarkdown(instance.getMarkdown()),
    });

    if (!editor) {
        return <div className="min-h-[140px] animate-pulse rounded-lg border bg-muted/40" />;
    }

    const trimmed = markdown.trim();
    const parsed = UpdateNoteSchema.safeParse({ content: markdown });
    const canSubmit = !editor.isEmpty && parsed.success && !isSubmitting;
    const tooLong = trimmed.length > NOTE_MAX_LENGTH;

    const handleSubmit = async () => {
        if (!parsed.success || !canSubmit) return;
        try {
            await onSubmit(parsed.data.content);
            if (clearOnSuccess) {
                editor.commands.clearContent();
                setMarkdown("");
            }
        } catch {
            // toast lỗi đã được hiển thị trong hook; giữ nguyên nội dung để user thử lại
        }
    };

    const tools = [
        { label: "Tiêu đề 1", icon: Heading1, active: editor.isActive("heading", { level: 1 }), run: () => editor.chain().focus().toggleHeading({ level: 1 }).run() },
        { label: "Tiêu đề 2", icon: Heading2, active: editor.isActive("heading", { level: 2 }), run: () => editor.chain().focus().toggleHeading({ level: 2 }).run() },
        { label: "Tiêu đề 3", icon: Heading3, active: editor.isActive("heading", { level: 3 }), run: () => editor.chain().focus().toggleHeading({ level: 3 }).run() },
        { label: "In đậm", icon: Bold, active: editor.isActive("bold"), run: () => editor.chain().focus().toggleBold().run() },
        { label: "In nghiêng", icon: Italic, active: editor.isActive("italic"), run: () => editor.chain().focus().toggleItalic().run() },
        { label: "CodeBlock", icon: Code, active: editor.isActive("codeBlock"), run: () => editor.chain().focus().toggleCodeBlock().run() },
        { label: "Danh sách", icon: List, active: editor.isActive("bulletList"), run: () => editor.chain().focus().toggleBulletList().run() },
        { label: "Danh sách số", icon: ListOrdered, active: editor.isActive("orderedList"), run: () => editor.chain().focus().toggleOrderedList().run() },
    ];

    return (
        <div className={cn(
            "min-w-0 rounded-xl border border-input bg-background shadow-xs transition focus-within:ring-2",
            tone === "general"
                ? "focus-within:border-amber-400 focus-within:ring-amber-500/15"
                : "focus-within:border-indigo-400 focus-within:ring-indigo-500/15",
        )}>
            {header}
            <EditorContent editor={editor} />
            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-t border-input px-2.5 py-2">
                <div className="flex flex-wrap items-center gap-0.5">
                    {tools.map(({ label, icon: Icon, active, run }) => (
                        <Button
                            key={label}
                            type="button"
                            size="icon-sm"
                            variant="ghost"
                            aria-pressed={active}
                            className={cn("text-muted-foreground", active && "bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300")}
                            title={label}
                            aria-label={label}
                            disabled={isSubmitting}
                            onClick={run}
                        >
                            <Icon />
                        </Button>
                    ))}
                </div>
                <div className="ml-auto flex flex-wrap items-center justify-end gap-2">
                    <span className={cn("text-[11px] tabular-nums text-muted-foreground", tooLong && "text-destructive")}>
                        {trimmed.length}/{NOTE_MAX_LENGTH} ký tự
                    </span>
                    {onCancel && (
                        <Button type="button" size="sm" variant="outline" disabled={isSubmitting} onClick={onCancel}>
                            Hủy
                        </Button>
                    )}
                    <Button type="button" size="sm" disabled={!canSubmit} onClick={handleSubmit}
                        className={cn("text-white", tone === "general" ? "bg-amber-700 hover:bg-amber-800" : "bg-indigo-600 hover:bg-indigo-700")}
                    >
                        {isSubmitting ? <Loader2 className="animate-spin" /> : <Save />}
                        {submitLabel}
                    </Button>
                </div>
            </div>
        </div>
    );
}