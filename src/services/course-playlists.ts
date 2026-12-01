import axiosClient from "@/lib/axiosClient";
import type {
    CoursePlaylist,
    CoursePlaylistDetailResponse,
    CoursePlaylistListResponse,
    CoursePlaylistPaginationParams,
    CoursePlaylistQueryParams,
    CreateCoursePlaylistInput,
    UpdateCoursePlaylistInput,
} from "@/types/learning/course-playlist.type";

// axiosClient already unwraps the Axios response. The backend envelope remains.
type PlaylistResponse<T> = IBackendRes<T> & { data: T };

const basePath = "/course-playlists";

export const CoursePlaylistService = {
    async getPlaylists(params: CoursePlaylistQueryParams = {}, signal?: AbortSignal) {
        const response = await axiosClient.get<unknown, PlaylistResponse<CoursePlaylistListResponse>>(
            basePath, { params, signal },
        );
        return response.data;
    },

    async getPlaylist(id: string, params: CoursePlaylistPaginationParams = {}, signal?: AbortSignal) {
        const response = await axiosClient.get<unknown, PlaylistResponse<CoursePlaylistDetailResponse>>(
            `${basePath}/${id}`, { params, signal },
        );
        return response.data;
    },

    async createPlaylist(input: CreateCoursePlaylistInput) {
        const response = await axiosClient.post<unknown, PlaylistResponse<CoursePlaylist>>(
            basePath, input,
        );
        return response.data;
    },

    async updatePlaylist(id: string, input: UpdateCoursePlaylistInput) {
        const response = await axiosClient.patch<unknown, PlaylistResponse<CoursePlaylist>>(
            `${basePath}/${id}`, input,
        );
        return response.data;
    },

    async deletePlaylist(id: string) {
        const response = await axiosClient.delete<unknown, PlaylistResponse<{ id: string }>>(
            `${basePath}/${id}`,
        );
        return response.data;
    },

    async addCourses(playlistId: string, courseIds: string[]) {
        const response = await axiosClient.post<unknown, PlaylistResponse<{ addedCount: number }>>(
            `${basePath}/${playlistId}/items`, { courseIds },
        );
        return response.data;
    },

    async removeCourse(playlistId: string, courseId: string) {
        const response = await axiosClient.delete<unknown, PlaylistResponse<{ removedCount: number }>>(
            `${basePath}/${playlistId}/items/${courseId}`,
        );
        return response.data;
    },

    async saveCourseToPlaylists(courseId: string, playlistIds: string[]) {
        const response = await axiosClient.post<unknown, PlaylistResponse<{ addedCount: number }>>(
            `${basePath}/courses/${courseId}/save`, { playlistIds },
        );
        return response.data;
    },
};
