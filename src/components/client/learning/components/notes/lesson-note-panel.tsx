"use client";
import { Clock, StickyNote } from "lucide-react";
import { useCreateNote, useNotes } from "@/hooks/useNote";
import { NoteEditor } from "./note-editor";
import { NoteItem } from "./note-item";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { TimestampChip } from "./timestamp-chip";

const PAGE_LIMIT = 50;
interface LessonNotesPanelProps {
    slug: string;
    lessonId: number;
    hasVideo: boolean;
    getCurrentTime: () => number | null;
    onSeek: (seconds: number) => void;
}
export function LessonNotesPanel({ slug, lessonId, hasVideo, getCurrentTime, onSeek }: LessonNotesPanelProps) {
    const { data, isPending, isError } = useNotes(slug, { lessonId, limit: PAGE_LIMIT });
    const { mutateAsync: createNote, isPending: isCreating } = useCreateNote(slug);
    const [draftTimestamp, setDraftTimestamp] = useState<number | null>(null);
    const notes = data?.items ?? [];


    const handleCapture = () => {
        const sec = getCurrentTime();
        if (sec === null) {
            toast.error("Video chưa sẵn sàng, hãy thử lại sau giây lát");
            return;
        }
        setDraftTimestamp(sec);
    };
    return (
        <div className="flex flex-col gap-4">
            <NoteEditor
                header={hasVideo && (
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-input px-3 py-2">
                        <div className="flex flex-wrap items-center gap-2">
                            <Button type="button" size="sm" variant="outline" disabled={isCreating} onClick={handleCapture}>
                                <Clock className="text-indigo-500" /> Gắn mốc hiện tại
                            </Button>
                            {draftTimestamp !== null && (
                                <TimestampChip
                                    seconds={draftTimestamp}
                                    onClick={() => onSeek(draftTimestamp)}
                                    onClear={() => setDraftTimestamp(null)}
                                />
                            )}
                        </div>
                        <span className="text-[11px] text-muted-foreground">Hỗ trợ Markdown</span>
                    </div>
                )}
                placeholder="Ghi lại điều bạn muốn nhớ ở bài học này…"
                isSubmitting={isCreating}
                clearOnSuccess
                onSubmit={async (content) => {
                    await createNote({ content, lessonId, videoTimestamp: draftTimestamp })
                    setDraftTimestamp(null);
                }}
            />

            <h3 className="flex items-center gap-2 text-sm font-semibold">
                <StickyNote className="size-4 text-indigo-500 dark:text-indigo-400" />
                Ghi chú của bài học
                {data && <span className="rounded-md bg-indigo-50 px-1.5 py-0.5 text-xs tabular-nums text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300">{data.totalItems}</span>}
            </h3>
            {isPending ? (
                <div className="space-y-3">
                    {[1, 2].map((i) => (
                        <div key={i} className="h-16 animate-pulse rounded-lg bg-slate-100 dark:bg-slate-800" />
                    ))}
                </div>
            ) : isError ? (
                <p className="text-xs text-destructive">Không thể tải ghi chú. Vui lòng thử lại.</p>
            ) : notes.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 px-4 py-6 text-center dark:border-slate-700">
                    <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-white text-indigo-500 shadow-sm ring-1 ring-slate-200/80 dark:bg-slate-800 dark:ring-slate-700">
                        <StickyNote className="h-5 w-5" />
                    </div>
                    <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">Bạn chưa có ghi chú nào cho bài học này</p>
                    <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">Viết ghi chú đầu tiên trong khung phía trên.</p>
                </div>
            ) : (
                <div className="flex flex-col gap-3">
                    {notes.map((note) => (
                        <NoteItem key={note.id} slug={slug} note={note} onSeek={hasVideo ? onSeek : undefined} />
                    ))}
                    {data && data.totalItems > notes.length && (
                        <p className="text-center text-[11px] text-slate-400">
                            Đang hiển thị {notes.length}/{data.totalItems} ghi chú
                        </p>
                    )}
                </div>
            )}
        </div>
    );
}