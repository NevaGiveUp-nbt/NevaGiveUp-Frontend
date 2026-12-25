"use client";

import { cartKeys } from "@/hooks/useCart";
import { claimGuestItems, removeSyncedGuestItems } from "@/lib/guest-cart";
import { cartService } from "@/services/cart";
import { useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";


export function CartSync() {
    const { data: session, status } = useSession();

    const queryClient = useQueryClient();
    const userId = status === "authenticated" && !session?.error ? session.user?.id : undefined;
    //dùng để dọn cache khi đăng xuất hoặc đổi tài khoản
    const prevUserIdRef = useRef<string | undefined>(undefined);

    //dùng để thử lại khi sync lỗi
    const [retry, setRetry] = useState(0);

    useEffect(() => {
        if (status === "loading") {
            return;
        }

        if (prevUserIdRef.current && prevUserIdRef.current !== userId) {
            queryClient.removeQueries({
                queryKey: cartKeys.student(prevUserIdRef.current)
            })
        }

        prevUserIdRef.current = userId;

        if (!userId) {
            return;
        }

        const controller = new AbortController();

        const { signal } = controller;
        const queryKey = cartKeys.student(userId);

        //logic sync
        async function syncCart(accountId: string) {
            const guestItems = claimGuestItems(accountId);
            if (guestItems.length === 0) {
                return;
            }

            for (let i = 0; i < guestItems.length; i += 100) {
                const batch = guestItems.slice(i, i + 100) //chia tối đa 100 phần tử 1 lần để đồng bộ với BE

                const courseIds = [...new Set(batch.map((item) => item.courseId))]

                const result = await cartService.merge(courseIds, accountId, signal)

                if (signal.aborted) {
                    return;
                }
                //hủy lượt đọc cũ
                await queryClient.cancelQueries({
                    queryKey
                })

                if (signal.aborted) {
                    return;
                }
                // Ghi dữ liệu mới từ server
                queryClient.setQueryData(queryKey, result.cart);

                //so sanh gia luc them
                const guestPrices = new Map(batch.map((item) => [item.courseId, item.priceAtAddition]))
                const hasPriceChanged = result.cart.items.some((item) =>
                    item.isAvailable && guestPrices.has(item.courseId) && guestPrices.get(item.courseId) !== item.finalPrice)

                if (hasPriceChanged) {
                    toast.info("Giá khóa học đã thay đổi. Hãy kiểm tra lại trước khi thanh toán")
                }

                if (result.skippedItems.length > 0) {
                    toast.info(`Đã bỏ qua ${result.skippedItems.length} khóa học không đủ điều kiện`)
                }

                if (result.addedCount > 0) {
                    toast.success(`Đã thêm ${result.addedCount} khóa học vào giỏ hàng`)
                }
                removeSyncedGuestItems(batch, accountId)
            }
        }

        //gọi hàm và xử lý lỗi
        const timer = window.setTimeout(()=>{
            void syncCart(userId).catch(()=>{
                if (signal.aborted) {
                    return;
                }

                toast.error("Chưa đồng bộ xong giỏ hàng",
                    {
                        action:{
                            label:"Thử lại",
                            onClick:()=>{
                                if(!signal.aborted){
                                    setRetry((r)=>r+1)
                                }
                            }
                        }
                    }
                )
            })
        },0)

        return ()=>{
            window.clearTimeout(timer);
            controller.abort();
        }
    }, [status, userId, queryClient, retry])



    return null
}
