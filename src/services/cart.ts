import axiosClient from "@/lib/axiosClient";
import type { AddCartItemResponse, CartResponse, MergeCartResponse, RemoveCartItemResponse } from "@/types/cart/cart.type";

export const cartService = {
    async preview(courseIds: string[], signal: AbortSignal): Promise<CartResponse> {
        // API giới hạn 100 ID mỗi lần. Giữ thứ tự và tính tỷ lệ từ tổng tiền.
        const batches: CartResponse[] = [];
        for (let i = 0; i < courseIds.length; i += 100) {
            const res = await axiosClient.post<CartResponse>(
                "/cart/preview", { courseIds: courseIds.slice(i, i + 100) }, { signal },
            );
            batches.push(res.data);
        }
        if (batches.length === 1) return batches[0];
        const items = batches.flatMap(batch => batch.items);
        const subtotal = batches.reduce((sum, batch) => sum + Number(batch.summary.subtotal), 0);
        const total = batches.reduce((sum, batch) => sum + Number(batch.summary.totalAmount), 0);
        return {
            items,
            totalItems: items.length,
            availableItems: batches.reduce((sum, batch) => sum + batch.availableItems, 0),
            summary: {
                subtotal: String(subtotal),
                totalAmount: String(total),
                discountAmount: String(subtotal - total),
                discountPercent: subtotal ? Math.round((subtotal - total) / subtotal * 100) : 0,
                currency: "VND",
            },
        };
    },

    async getCart(expectedUserId: string, signal: AbortSignal): Promise<CartResponse> {
        const config = { expectedUserId, signal };
        return (await axiosClient.get<CartResponse>("/cart", config)).data;
    },

    async addItem(courseId: string, expectedUserId: string): Promise<AddCartItemResponse> {
        return (await axiosClient.post<AddCartItemResponse>("/cart/items", { courseId }, { expectedUserId })).data;
    },

    async removeItem(courseId: string, expectedUserId: string): Promise<RemoveCartItemResponse> {
        return (await axiosClient.delete<RemoveCartItemResponse>(`/cart/items/${courseId}`, { expectedUserId })).data;
    },

    async merge(courseIds: string[], expectedUserId: string, signal: AbortSignal): Promise<MergeCartResponse> {
        const config = { expectedUserId, signal };
        return (await axiosClient.post<MergeCartResponse>("/cart/merge", { courseIds }, config)).data;
    },
};
