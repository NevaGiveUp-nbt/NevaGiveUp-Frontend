import { NoteSchema } from "@/types/generated-zod/schemas/models/Note.schema";
import z from "zod";

export const NOTE_MAX_LENGTH = 5000; // khớp NOTE_CONTENT_MAX_LENGTH ở backend

export const CreateNoteSchema = NoteSchema
    .pick({
        content: true,
        lessonId: true,
        videoTimestamp: true,
    })
    .extend({
        content: z
            .string()
            .trim()
            .min(1, "Nội dung ghi chú không được để trống")
            .max(NOTE_MAX_LENGTH, `Nội dung ghi chú tối đa ${NOTE_MAX_LENGTH} ký tự`),
        lessonId: z.number().int().positive().nullable().optional(),
        videoTimestamp: z.number().int().min(0, "Mốc thời gian không được âm").nullable().optional(),
    });

// MVP: chỉ sửa nội dung
export const UpdateNoteSchema = CreateNoteSchema.pick({ content: true });

export type ICreateNote = z.infer<typeof CreateNoteSchema>;
export type IUpdateNote = z.infer<typeof UpdateNoteSchema>;