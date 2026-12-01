"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { CoursePlaylistService } from "@/services/course-playlists";
import type {
    CoursePlaylistPaginationParams,
    CoursePlaylistQueryParams,
    UpdateCoursePlaylistInput,
} from "@/types/learning/course-playlist.type";

const playlistKeys = {
    lists: (userId: string | undefined) => ["course-playlists", userId, "list"] as const,
    detail: (userId: string | undefined, id: string) =>
        ["course-playlists", userId, "detail", id] as const,
};

export function useCoursePlaylists(params: CoursePlaylistQueryParams = {}, enabled = true) {
    const { data: session } = useSession();
    const userId = session?.user?.id;

    return useQuery({
        queryKey: [...playlistKeys.lists(userId), params],
        queryFn: ({ signal }) => CoursePlaylistService.getPlaylists(params, signal),
        enabled: enabled && !!userId && !session?.error,
    });
}

export function useCoursePlaylist(id: string, params: CoursePlaylistPaginationParams = {}) {
    const { data: session } = useSession();
    const userId = session?.user?.id;

    return useQuery({
        queryKey: [...playlistKeys.detail(userId, id), params],
        queryFn: ({ signal }) => CoursePlaylistService.getPlaylist(id, params, signal),
        enabled: !!userId && !!id && !session?.error,
    });
}

function usePlaylistCache() {
    const queryClient = useQueryClient();
    const { data: session } = useSession();
    const userId = session?.user?.id;

    return {
        refreshLists: () => queryClient.invalidateQueries({ queryKey: playlistKeys.lists(userId) }),
        refreshDetails: (ids: string[]) => Promise.all(
            ids.map(id => queryClient.invalidateQueries({ queryKey: playlistKeys.detail(userId, id) })),
        ),
        removeDetail: (id: string) => queryClient.removeQueries({ queryKey: playlistKeys.detail(userId, id) }),
    };
}

export function useCreateCoursePlaylist() {
    const { refreshLists } = usePlaylistCache();
    return useMutation({
        mutationFn: CoursePlaylistService.createPlaylist,
        onSuccess: refreshLists,
    });
}

export function useUpdateCoursePlaylist() {
    const { refreshLists, refreshDetails } = usePlaylistCache();
    return useMutation({
        mutationFn: ({ id, input }: { id: string; input: UpdateCoursePlaylistInput }) =>
            CoursePlaylistService.updatePlaylist(id, input),
        onSuccess: (playlist) => Promise.all([refreshLists(), refreshDetails([playlist.id])]),
    });
}

export function useDeleteCoursePlaylist() {
    const { refreshLists, removeDetail } = usePlaylistCache();
    return useMutation({
        mutationFn: CoursePlaylistService.deletePlaylist,
        onSuccess: ({ id }) => {
            removeDetail(id);
            return refreshLists();
        },
    });
}

export function useAddCoursesToPlaylist() {
    const { refreshLists, refreshDetails } = usePlaylistCache();
    return useMutation({
        mutationFn: ({ playlistId, courseIds }: { playlistId: string; courseIds: string[] }) =>
            CoursePlaylistService.addCourses(playlistId, courseIds),
        onSuccess: (_result, { playlistId }) =>
            Promise.all([refreshLists(), refreshDetails([playlistId])]),
    });
}

export function useRemoveCourseFromPlaylist() {
    const { refreshLists, refreshDetails } = usePlaylistCache();
    return useMutation({
        mutationFn: ({ playlistId, courseId }: { playlistId: string; courseId: string }) =>
            CoursePlaylistService.removeCourse(playlistId, courseId),
        onSuccess: (_result, { playlistId }) =>
            Promise.all([refreshLists(), refreshDetails([playlistId])]),
    });
}

export function useSaveCourseToPlaylists() {
    const { refreshLists, refreshDetails } = usePlaylistCache();
    return useMutation({
        mutationFn: ({ courseId, playlistIds }: { courseId: string; playlistIds: string[] }) =>
            CoursePlaylistService.saveCourseToPlaylists(courseId, playlistIds),
        onSuccess: (_result, { playlistIds }) =>
            Promise.all([refreshLists(), refreshDetails(playlistIds)]),
    });
}
