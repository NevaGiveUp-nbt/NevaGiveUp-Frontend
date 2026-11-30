import { Download, FileText, Link as LinkIcon, Loader2 } from 'lucide-react';
import { formatFileSize } from '@/lib/utils';
import type { LessonContentResponse } from '@/types/learning/learning.type';

interface LessonResourcesTabProps {
    lessonContent?: LessonContentResponse['lesson'];
    isContentPending: boolean;
    isDownloading: boolean;
    onDownloadResource: (lessonId: number, resourceId: number) => void;
}

export function LessonResourcesTab({
    lessonContent,
    isContentPending,
    isDownloading,
    onDownloadResource,
}: LessonResourcesTabProps) {
    return (
        isContentPending ? (
            <div className="space-y-3">
                {[1, 2].map(i => (
                    <div key={i} className="h-16 rounded-lg bg-slate-100 dark:bg-slate-800 animate-pulse" />
                ))}
            </div>
        ) : !lessonContent?.resources?.length ? (
            <div className="flex flex-col items-center justify-center">
                <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-white text-slate-400 shadow-sm ring-1 ring-slate-200/80 dark:bg-slate-800 dark:text-slate-400 dark:ring-slate-700">
                    <LinkIcon className="h-5 w-5" />
                </div>
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                    Chưa có tài nguyên đính kèm
                </p>
                <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
                    Tài liệu và mã nguồn liên quan sẽ hiển thị tại đây.
                </p>
            </div>
        ) : (
            <div className="space-y-3">
                <p className="font-medium text-xs text-slate-500 dark:text-slate-400">
                    Tài liệu hướng dẫn và mã nguồn đính kèm bài học này ({lessonContent.resources.length} tệp):
                </p>
                {lessonContent.resources.map((resource) => (
                    <div
                        key={resource.id}
                        className="p-3.5 border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50/50 dark:bg-slate-900/50 flex items-center justify-between"
                    >
                        <div className="min-w-0 flex-1 mr-3">
                            <h4 className="font-semibold text-xs text-slate-900 dark:text-slate-50 flex items-center gap-1.5 truncate">
                                <FileText className="w-3.5 h-3.5" /> {resource.name}
                            </h4>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                {resource.mimeType}
                                {resource.size != null && ` · ${formatFileSize(resource.size)}`}
                            </p>
                        </div>
                        <button
                            disabled={isDownloading}
                            onClick={() => onDownloadResource(lessonContent.id, resource.id)}
                            className="flex-shrink-0 px-3 py-1.5 bg-slate-900 dark:bg-slate-50 text-slate-50 dark:text-slate-900 text-xs font-medium rounded-md hover:bg-slate-800 dark:hover:bg-slate-200 transition-colors flex items-center gap-1 disabled:opacity-50"
                        >
                            {isDownloading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Download className="w-3 h-3" />}
                            Tải xuống
                        </button>
                    </div>
                ))}
            </div>
        )
    );
}
