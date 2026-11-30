"use client";
import { BookOpenText, FileText, Layers, LockKeyhole } from "lucide-react";
import { useState } from "react";
import { LessonNotesPanel } from "./notes/lesson-note-panel";
import { CourseNotesPanel } from "./notes/course-note-panel";

type NoteScope = "lesson" | "course";

interface NotesPanelProps {
    slug: string;
    lessonId: number;
    hasVideo: boolean;
    getCurrentTime: () => number | null;
    /** Tua video của bài đang xem */
    onSeek: (seconds: number) => void;
    /** Mở một bài bất kỳ (và tua nếu có mốc) */
    onOpenNote: (lessonId: number, seconds: number | null) => void;
}

const SCOPES = [
    { value: "lesson", label: "Bài hiện tại", icon: BookOpenText },
    { value: "course", label: "Cả khóa học", icon: Layers },
] as const;

export function NotesPanel({ slug, lessonId, hasVideo, getCurrentTime, onSeek, onOpenNote }: NotesPanelProps) {
    const [scope, setScope] = useState<NoteScope>("lesson");

    return (
        <div className="flex min-w-0 flex-col gap-5">
            <header className="flex flex-wrap items-center justify-between gap-2.5 border-b border-slate-200/70 pb-4 dark:border-slate-800">
                <div role="group" aria-label="Phạm vi ghi chú" className="inline-flex gap-1 self-start rounded-xl border border-slate-200/60 bg-slate-100/80 p-1 dark:border-slate-700/60 dark:bg-slate-800/80">
                    {SCOPES.map(({ value, label, icon: Icon }) => (
                        <button
                            key={value}
                            type="button"
                            aria-pressed={scope === value}
                            onClick={() => setScope(value)}
                            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${scope === value
                                ? "bg-white text-indigo-700 shadow-sm dark:bg-[#202020] dark:text-indigo-300"
                                : "text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-slate-50"
                                }`}
                        >
                            <Icon className="size-3.5" />
                            {label}
                        </button>
                    ))}
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                    <LockKeyhole className="size-3" /> Chỉ mình bạn nhìn thấy
                </span>
            </header>

            {scope === "lesson" ? (
                <LessonNotesPanel
                    key={lessonId}
                    slug={slug}
                    lessonId={lessonId}
                    hasVideo={hasVideo}
                    getCurrentTime={getCurrentTime}
                    onSeek={onSeek}
                />
            ) : (
                <CourseNotesPanel slug={slug} currentLessonId={lessonId} onOpenNote={onOpenNote} />
            )}
        </div>
    );
}
