import { NoteService } from "@/services/note";
import type { NoteListResponse, NoteQueryParams } from "@/types/note/note.type";
import { useQuery, useMutation, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import { ICreateNote, IUpdateNote } from "@/schemas/note.schema";
import { toast } from "sonner";
export const noteKey = {
    all: (slug: string) => ['courses', slug, 'notes'] as const,
    list: (slug: string, params: NoteQueryParams) => [...noteKey.all(slug), 'list', params],
}

export const useNotes = (slug: string, params: NoteQueryParams, options: {keepPrevious?: boolean} = {}) => {
    return useQuery<NoteListResponse>({
        queryKey: noteKey.list(slug, params),
        queryFn: () => NoteService.getNotes(slug, params),
        enabled: !!slug,
        staleTime: 1000 * 60 * 5,
        //giữ danh sách trang cũ trong lúc tải trang mới (dùng cho phân trang)
        placeholderData: options?.keepPrevious ? keepPreviousData : undefined //Chỉ bật keepPrevious ở phân trang, không bật ở danh sách theo bài, vì đổi bài mà còn hiện ghi chú của bài trước thì rất dễ nhầm.
    });
}

export const useCreateNote = (slug: string) => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (payload: ICreateNote) => NoteService.createNote(slug, payload),
        onSuccess: () => {
            qc.invalidateQueries({queryKey: noteKey.all(slug)});
            toast.success("Đã thêm ghi chú");
        },
        onError: (err: any) => {
            toast.error(err?.message || "Lỗi khi thêm ghi chú");
        },
    });
}

export const useUpdateNote = (slug: string) => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: ({noteId, payload}: {noteId: number, payload: IUpdateNote}) => NoteService.updateNote(slug, noteId, payload),
        onSuccess: () => {
            qc.invalidateQueries({queryKey: noteKey.all(slug)});
            toast.success("Đã cập nhật ghi chú");
        },
        onError: (err: any) => {
            toast.error(err?.message || "Lỗi khi cập nhật ghi chú");
        },
    });
}

export const useDeleteNote = (slug: string) => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (noteId: number) => NoteService.deleteNote(slug, noteId),
        onSuccess: () => {
            qc.invalidateQueries({queryKey: noteKey.all(slug)});
            toast.success("Đã xóa ghi chú");
        },
        onError: (err: any) => {
            toast.error(err?.message || "Lỗi khi xóa ghi chú");
        },
    });
}