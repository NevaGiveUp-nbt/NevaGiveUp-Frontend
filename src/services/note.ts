import type { NoteQueryParams } from "@/types/note/note.type";
import { ICreateNote, IUpdateNote } from "@/schemas/note.schema";
import axiosClient from "../lib/axiosClient";
export const NoteService = {
    getNotes: async (slug: string, params: NoteQueryParams = {}) => {
        try {
            const response = await axiosClient.get(`/learning/courses/${slug}/notes`, { params });
            return response.data;
        } catch (error: any) {
            throw new Error(error.message)
        }
    },
    createNote: async (slug: string, note: ICreateNote) => {
        try {
            const response = await axiosClient.post(`/learning/courses/${slug}/notes`, note);
            return response.data;
        } catch (error: any) {
            throw new Error(error.message)
        }
    },
    updateNote: async (slug: string, noteId: number, note: IUpdateNote) => {
        try {
            const response = await axiosClient.patch(`/learning/courses/${slug}/notes/${noteId}`, note);
            return response.data;
        } catch (error: any) {
            throw new Error(error.message)
        }
    },
    deleteNote: async (slug: string, noteId: number) => {
        try {
            const response = await axiosClient.delete(`/learning/courses/${slug}/notes/${noteId}`);
            return response.data;
        } catch (error: any) {
            throw new Error(error.message)
        }
    },
}

