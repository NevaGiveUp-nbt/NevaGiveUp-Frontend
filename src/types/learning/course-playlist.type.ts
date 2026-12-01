import type { EnrollmentStatus } from "@/types/generated-zod/schemas/enums/EnrollmentStatus.schema";

export interface CoursePlaylist {
    id: string;
    title: string;
    description: string | null;
    thumbnail: string | null;
    courseCount: number;
    createdAt: string;
    updatedAt: string;
}

export interface CoursePlaylistCourse {
    courseId: string;
    title: string;
    slug: string;
    thumbnail: string | null;
    instructor: { id: string; name: string; avatar: string | null };
    enrollmentStatus: EnrollmentStatus;
    progress: number;
    addedAt: string;
}

export interface CoursePlaylistPaginationParams {
    page?: number;
    limit?: number;
}

export interface CoursePlaylistQueryParams extends CoursePlaylistPaginationParams {
    search?: string;
    sortBy?: "createdAt" | "updatedAt";
    sortOrder?: "asc" | "desc";
}

export interface CoursePlaylistListResponse {
    playlists: CoursePlaylist[];
    totalItems: number;
    totalPages: number;
}

export interface CoursePlaylistDetailResponse {
    playlist: CoursePlaylist;
    courses: CoursePlaylistCourse[];
    totalItems: number;
    totalPages: number;
}

export interface CreateCoursePlaylistInput {
    title: string;
    description?: string | null;
    thumbnail?: string | null;
    thumbnailPublicId?: string | null;
    initialCourseId?: string;
}

export type UpdateCoursePlaylistInput = Partial<Omit<CreateCoursePlaylistInput, "initialCourseId">>;
