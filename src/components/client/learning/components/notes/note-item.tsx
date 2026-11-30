"use client";
import { useState } from "react";
import { Loader2, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useDeleteNote, useUpdateNote } from "@/hooks/useNote";
import { NoteResponse } from "@/types/note/note.type";
import { NoteContent } from "./note-content";
import { NoteEditor } from "./note-editor";
import { formatDateTime } from "@/lib/utils";
import { TimestampChip } from "./timestamp-chip";
interface NoteItemProps {
    slug: string;
    note: NoteResponse;
    onSeek?: (seconds: number) => void;
}

export function NoteItem({ slug, note, onSeek }: NoteItemProps) {
    const [isEditing, setIsEditing] = useState(false);
    const [confirmOpen, setConfirmOpen] = useState(false);
    const { mutateAsync: updateNote, isPending: isUpdating } = useUpdateNote(slug);
    const { mutate: deleteNote, isPending: isDeleting } = useDeleteNote(slug);

    const isEdited = new Date(note.updatedAt).getTime() - new Date(note.createdAt).getTime() > 1000;

    if (isEditing) {
        return (
            <NoteEditor
                tone={note.lessonId === null ? "general" : "lesson"}
                initialMarkdown={note.content}
                submitLabel="Cập nhật"
                isSubmitting={isUpdating}
                autoFocus
                onCancel={() => setIsEditing(false)}
                onSubmit={async (content) => {
                    await updateNote({ noteId: note.id, payload: { content } });
                    setIsEditing(false);
                }}
            />
        );
    }

    return (
        <article className="min-w-0 rounded-xl border border-slate-200 bg-slate-50/50 p-3.5 dark:border-slate-800 dark:bg-slate-900/50">
            {note.videoTimestamp !== null && (
                <div className="mb-2">
                    <TimestampChip
                        seconds={note.videoTimestamp}
                        onClick={onSeek ? () => onSeek(note.videoTimestamp as number) : undefined}
                    />
                </div>
            )}
            <NoteContent markdown={note.content} />

            <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-200/70 pt-2 dark:border-slate-800">
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    {formatDateTime(note.createdAt)}
                    {isEdited && " · đã chỉnh sửa"}
                </span>
                <div className="flex items-center gap-1">
                    <Button type="button" size="icon-sm" variant="ghost" className="text-slate-500 hover:bg-indigo-50 hover:text-indigo-700 dark:text-slate-400 dark:hover:bg-indigo-500/15 dark:hover:text-indigo-300" title="Sửa" aria-label="Sửa ghi chú" onClick={() => setIsEditing(true)}>
                        <Pencil />
                    </Button>
                    <Button type="button" size="icon-sm" variant="ghost" className="text-slate-500 hover:bg-red-50 hover:text-red-600 dark:text-slate-400 dark:hover:bg-red-500/15 dark:hover:text-red-400" title="Xóa" aria-label="Xóa ghi chú" disabled={isDeleting} onClick={() => setConfirmOpen(true)}>
                        {isDeleting ? <Loader2 className="animate-spin" /> : <Trash2 />}
                    </Button>
                </div>
            </div>

            <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Xóa ghi chú này?</AlertDialogTitle>
                        <AlertDialogDescription>Ghi chú sẽ bị xóa vĩnh viễn và không thể khôi phục.</AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Hủy</AlertDialogCancel>
                        <AlertDialogAction onClick={() => deleteNote(note.id)} variant={"destructive"}>Xóa</AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </article>
    );
}
