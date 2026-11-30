export interface NoteLesson {
    id: number;
    title: string;
    order:number;
    section: {
        id: number;
        title: string;
        order: number;
    }
}

export interface NoteResponse {
    id: number;
    content: string;
    videoTimestamp: number | null;
    lessonId: number | null;
    createdAt: string;
    updatedAt: string;
    lesson: NoteLesson | null;
}

export interface NoteListResponse {
    items: NoteResponse[];
    totalItems: number;
    totalPages: number;
}

export interface NoteQueryParams {
    lessonId?: number;
    page?: number;
    limit?: number;
    scope?: 'course'|'lessons'
}