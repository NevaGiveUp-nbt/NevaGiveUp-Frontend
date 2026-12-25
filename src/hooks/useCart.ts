"use client";

import { useMemo } from "react";
import { useSession } from "next-auth/react";
import { useGuestCart } from "./useGuestCart";
import { cartService } from "@/services/cart";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export const cartKeys = {
    all: ["cart"] as const,

    guest: (courseIds: string[]) =>
        ["cart", "guest", courseIds] as const,

    student: (userId: string) =>
        ["cart", "student", userId] as const,
};

export function useCart({ previewGuest = true } = {}) {
    const { data: session, status } = useSession();

    const guestCart = useGuestCart();

    const courseIds = guestCart.items.map((item) => item.courseId)

    const userId = session?.user?.id;

    const isGuest = status === "unauthenticated";

    const isStudentReady = status === 'authenticated' && !!userId && !session?.error;

    const query = useQuery({
        queryKey: isGuest ? cartKeys.guest(courseIds) : cartKeys.student(userId ?? ""),
        queryFn: ({ signal }) => {
            if (isGuest) return cartService.preview(courseIds, signal);
            if (!userId || !isStudentReady) throw new Error("Phiên đăng nhập không hợp lệ");
            return cartService.getCart(userId, signal);
        },
        enabled: isGuest ? previewGuest && !guestCart.isError && courseIds.length > 0 : isStudentReady,
        staleTime: 0
    })

    // Preview chỉ nhận ID. Giá lúc khách thêm khóa vẫn nằm ở trình duyệt.
    const cart = useMemo(() => {
        if (!isGuest) return isStudentReady ? query.data : undefined;
        if (!previewGuest || !query.data) return undefined;
        const prices = new Map(guestCart.items.map(item => [item.courseId, item.priceAtAddition]));
        const items = query.data.items.map(item => {
            const priceAtAddition = prices.get(item.courseId);
            if (!item.isAvailable || priceAtAddition === undefined) return item;
            return {
                ...item,
                priceAtAddition,
                hasPriceChanged: Number(priceAtAddition) !== Number(item.finalPrice),
            };
        });
        return { ...query.data, items };
    }, [isGuest, isStudentReady, previewGuest, query.data, guestCart.items]);

    return {
        cart,
        items: cart?.items ?? [],
        summary: cart?.summary,
        totalItems: isGuest ? guestCart.totalItems : cart?.totalItems ?? 0,
        availableItems: cart?.availableItems ?? 0,
        isGuest,
        userId: isStudentReady ? userId : undefined,
        storageError: isGuest && guestCart.isError,
        sessionError: status === "authenticated" && !isStudentReady,
        isLoading: status === "loading" || query.isLoading,
        isFetching: query.isFetching,
        isError: query.isError || (isGuest && guestCart.isError) || (status === "authenticated" && !isStudentReady),
        error: query.error,
        refetch: query.refetch,
    }

};

//hook thêm khóa vào giỏ (dành cho user đã đăng nhập)
export function useAddCartItem() {
    const queryClient = useQueryClient();

    return useMutation({
        //courseId dùng để gọi API
        //userId chỉ dùng để xác định cache cần cập nhật sau khi mutation hoàn thành
        mutationFn: ({ courseId, userId }: { courseId: string, userId: string }) => cartService.addItem(courseId, userId),

        onSuccess: async (response, { userId }) => {
            if (response.added) {
                toast.success("Đã thêm khóa học vào giỏ hàng")
            }
            else {
                toast.info("Khóa học đã có trong giỏ hàng")
            }
            await queryClient.invalidateQueries({ queryKey: cartKeys.student(userId) })
        }
    })
}

export function useRemoveCartItem() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ courseId, userId }: { courseId: string, userId: string }) => cartService.removeItem(courseId, userId),

        onSuccess: async (response, { userId }) => {
            if (response.removed) {
                toast.success("Đã xóa khóa học khỏi giỏ hàng")
            }

            await queryClient.invalidateQueries({ queryKey: cartKeys.student(userId) })
        }
    })
}
