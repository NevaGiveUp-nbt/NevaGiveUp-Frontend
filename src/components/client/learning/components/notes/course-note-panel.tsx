"use client";

import { useState } from "react";
import { BookOpenText, ChevronDown, ChevronLeft, ChevronRight, ChevronsDownUp, ChevronsUpDown, NotebookPen, PlayCircle, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCreateNote, useNotes } from "@/hooks/useNote";
import { cn } from "@/lib/utils";
import { groupNotesBySection } from "./note-groups";
import { NoteEditor } from "./note-editor";
import { NoteItem } from "./note-item";

const GENERAL_LIMIT = 50;
const PAGE_LIMIT = 20;
const FILTERS = [
    { value: "all", label: "Tất cả" },
    { value: "general", label: "Ghi chú chung" },
    { value: "lessons", label: "Theo bài học" },
] as const;

interface CourseNotesPanelProps {
    slug: string;
    currentLessonId: number;
    onOpenNote: (lessonId: number, seconds: number | null) => void;
}

function ListSkeleton() {
    return (
        <div className="space-y-3">
            {[1, 2].map((i) => (
                <div key={i} className="h-16 animate-pulse rounded-lg bg-slate-100 dark:bg-slate-800" />
            ))}
        </div>
    );
}

export function CourseNotesPanel({ slug, currentLessonId, onOpenNote }: CourseNotesPanelProps) {
    const [page, setPage] = useState(1);
    const [filter, setFilter] = useState<typeof FILTERS[number]["value"]>("all");
    const [generalOpen, setGeneralOpen] = useState(true);
    const [composing, setComposing] = useState(false);
    const [collapsed, setCollapsed] = useState<Set<number>>(new Set());
    const general = useNotes(slug, { scope: "course", limit: GENERAL_LIMIT });
    const lessons = useNotes(slug, { scope: "lessons", page, limit: PAGE_LIMIT }, { keepPrevious: true });
    const { mutateAsync: createNote, isPending: isCreating } = useCreateNote(slug);

    const totalPages = lessons.data?.totalPages ?? 1;
    const maxPage = Math.max(1, totalPages);
    if (lessons.data && page > maxPage) setPage(maxPage);

    const generalNotes = general.data?.items ?? [];
    const sections = groupNotesBySection(lessons.data?.items ?? []);
    const allCollapsed = sections.length > 0 && sections.every(section => collapsed.has(section.sectionId));
    const counts = {
        all: general.data && lessons.data ? general.data.totalItems + lessons.data.totalItems : undefined,
        general: general.data?.totalItems,
        lessons: lessons.data?.totalItems,
    };

    function toggleChapters(ids: number[], close: boolean) {
        setCollapsed(previous => {
            const next = new Set(previous);
            for (const id of ids) {
                if (close) next.add(id);
                else next.delete(id);
            }
            return next;
        });
    }

    return (
        <div className="flex min-w-0 flex-col gap-5">
            <div role="group" aria-label="Loại ghi chú" className="flex flex-wrap items-center gap-1.5">
                {FILTERS.map(({ value, label }) => (
                    <button
                        key={value}
                        type="button"
                        aria-pressed={filter === value}
                        onClick={() => { setFilter(value); setPage(1); }}
                        className={cn("inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
                            filter === value
                                ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900"
                                : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700")}
                    >
                        {label}<span className="text-[11px] tabular-nums opacity-80">{counts[value]}</span>
                    </button>
                ))}
            </div>

            <section hidden={filter === "lessons"} className="min-w-0 rounded-xl border border-amber-300/60 dark:border-amber-500/30">
                <header className="flex flex-wrap items-center justify-between gap-2 p-3">
                    <h3>
                        <button type="button" aria-expanded={generalOpen} onClick={() => setGeneralOpen(!generalOpen)}
                            className="flex cursor-pointer items-center gap-2 text-sm font-semibold">
                            <span className="rounded-lg bg-amber-100 p-1.5 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300"><NotebookPen className="size-4" /></span>
                            Ghi chú chung
                            <ChevronDown className={cn("size-3.5 text-muted-foreground transition-transform", !generalOpen && "-rotate-90")} />
                        </button>
                    </h3>
                    {!composing && (
                        <Button type="button" size="sm" variant="ghost" className="text-amber-800 hover:bg-amber-50 hover:text-amber-900 dark:text-amber-300 dark:hover:bg-amber-500/15"
                            onClick={() => { setGeneralOpen(true); setComposing(true); }}>
                            <Plus /> Thêm ghi chú chung
                        </Button>
                    )}
                </header>
                <div hidden={!generalOpen} className="space-y-3 border-t border-amber-200/60 p-3 dark:border-amber-500/20">
                    {composing && (
                        <NoteEditor
                            tone="general"
                            autoFocus
                            placeholder="Viết ghi chú chung cho khóa học…"
                            isSubmitting={isCreating}
                            onCancel={() => setComposing(false)}
                            onSubmit={async content => {
                                await createNote({ content });
                                setComposing(false);
                            }}
                        />
                    )}
                    {general.isPending ? <ListSkeleton /> : general.isError ? (
                        <p className="text-xs text-destructive">Không thể tải ghi chú chung.</p>
                    ) : generalNotes.length === 0 ? (
                        <p className="py-2 text-center text-xs text-muted-foreground">Chưa có ghi chú chung cho khóa học này.</p>
                    ) : generalNotes.map(note => <NoteItem key={note.id} slug={slug} note={note} />)}
                </div>
            </section>

            <section hidden={filter === "general"} className="min-w-0 space-y-3">
                <header className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="flex items-center gap-2 text-sm font-semibold">
                        <span className="rounded-lg bg-indigo-50 p-1.5 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300"><BookOpenText className="size-4" /></span>
                        Ghi chú theo bài học
                    </h3>
                    {sections.length > 0 && (
                        <Button type="button" size="sm" variant="ghost" className="text-xs text-muted-foreground"
                            onClick={() => toggleChapters(sections.map(section => section.sectionId), !allCollapsed)}>
                            {allCollapsed ? <ChevronsUpDown /> : <ChevronsDownUp />}
                            {allCollapsed ? "Mở rộng tất cả" : "Thu gọn tất cả"}
                        </Button>
                    )}
                </header>

                {lessons.isPending ? <ListSkeleton /> : lessons.isError ? (
                    <p className="text-xs text-destructive">Không thể tải ghi chú. Vui lòng thử lại.</p>
                ) : sections.length === 0 ? (
                    <p className="rounded-xl border border-dashed border-input px-4 py-6 text-center text-xs text-muted-foreground">Bạn chưa có ghi chú nào ở các bài học.</p>
                ) : (
                    <div className={cn("space-y-3", lessons.isPlaceholderData && "opacity-60")}>
                        {sections.map(section => (
                            <div key={section.sectionId} className="min-w-0 rounded-xl border border-slate-200 dark:border-slate-800">
                                <h4>
                                    <button type="button" aria-expanded={!collapsed.has(section.sectionId)}
                                        onClick={() => toggleChapters([section.sectionId], !collapsed.has(section.sectionId))}
                                        className="flex w-full cursor-pointer items-center gap-2 rounded-t-xl px-3 py-3 text-left hover:bg-slate-100/60 dark:hover:bg-slate-800/50">
                                        <span className="shrink-0 rounded-md bg-slate-100 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-slate-600 dark:bg-slate-800 dark:text-slate-300">Chương {section.order}</span>
                                        <span className="min-w-0 flex-1 text-sm font-semibold wrap-anywhere">{section.title}</span>
                                        <ChevronDown className={cn("size-4 shrink-0 text-muted-foreground transition-transform", collapsed.has(section.sectionId) && "-rotate-90")} />
                                    </button>
                                </h4>
                                <div hidden={collapsed.has(section.sectionId)} className="space-y-5 border-t border-input p-3 sm:p-4">
                                    {section.lessons.map(group => (
                                        <div key={group.lessonId} className="space-y-2.5 border-l-2 border-indigo-200 pl-3 dark:border-indigo-500/35">
                                            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                                                <h5 className="text-sm font-semibold wrap-anywhere">
                                                    Bài {group.order}. {group.title}
                                                    {group.lessonId === currentLessonId && (
                                                        <span className="ml-2 inline-block rounded-full bg-emerald-50 px-2 py-0.5 align-middle text-[10px] font-medium text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">Đang xem</span>
                                                    )}
                                                </h5>
                                                <Button type="button" size="sm" variant="ghost" className="text-xs text-indigo-700 hover:bg-indigo-50 hover:text-indigo-800 dark:text-indigo-300 dark:hover:bg-indigo-500/15"
                                                    onClick={() => onOpenNote(group.lessonId, null)}>
                                                    <PlayCircle /> Mở bài giảng
                                                </Button>
                                            </div>
                                            {group.notes.map(note => (
                                                <NoteItem key={note.id} slug={slug} note={note} onSeek={seconds => onOpenNote(group.lessonId, seconds)} />
                                            ))}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {totalPages > 1 && (
                    <div className="flex items-center justify-between border-t border-input pt-3">
                        <Button type="button" size="sm" variant="outline" disabled={page <= 1} onClick={() => setPage(page - 1)}>
                            <ChevronLeft /> Trước
                        </Button>
                        <span className="text-xs tabular-nums text-muted-foreground">Trang {page}/{totalPages}</span>
                        <Button type="button" size="sm" variant="outline" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>
                            Sau <ChevronRight />
                        </Button>
                    </div>
                )}
            </section>
        </div>
    );
}
