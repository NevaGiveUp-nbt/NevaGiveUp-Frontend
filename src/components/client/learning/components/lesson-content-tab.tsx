import { useMemo } from 'react';
import { FileText } from 'lucide-react';
import DOMPurify from 'dompurify';

interface LessonContentTabProps {
    html?: string | null;
    isContentPending: boolean;
}

export function LessonContentTab({ html, isContentPending }: LessonContentTabProps) {
    const safeHtml = useMemo(() => {
        if (!html) return '';
        const sanitized = DOMPurify.sanitize(html);
        // TipTap lưu rỗng dưới dạng '<p></p>' → coi như không có nội dung
        const textOnly = sanitized.replace(/<[^>]*>/g, '').trim();
        return textOnly ? sanitized : '';
    }, [html]);

    return (
        isContentPending ? (
            <div className="h-24 rounded-md bg-slate-100 dark:bg-slate-800 animate-pulse" />
        ) : !safeHtml ? (
            <div className="flex flex-col items-center justify-center ">
                <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-white text-slate-400 shadow-sm ring-1 ring-slate-200/80 dark:bg-slate-800 dark:text-slate-400 dark:ring-slate-700">
                    <FileText className="h-5 w-5" />
                </div>
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                    Chưa có nội dung chữ cho bài học này
                </p>
                <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
                    Nội dung tóm tắt hoặc ghi chú bài học sẽ hiển thị tại đây.
                </p>
            </div>

        ) : (
            <div
                className="tiptap text-sm leading-relaxed text-slate-700 dark:text-slate-300"
                dangerouslySetInnerHTML={{ __html: safeHtml }}
            />
        )
    );
}
