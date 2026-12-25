"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { CartCourseRow } from "@/components/client/cart/CartCourseRow";
import { CartSummary } from "@/components/client/cart/CartSummary";
import { CartEmpty, CartError, CartLoading } from "@/components/client/cart/CartStates";
import { toast } from "sonner";
import { useCart, useRemoveCartItem } from "@/hooks/useCart";
import { removeGuestItem } from "@/lib/guest-cart";

export default function CartPage() {
    const { items, summary, availableItems, userId, isGuest, isLoading, isError, storageError, sessionError, refetch } = useCart();
    const remove = useRemoveCartItem();

    function removeItem(courseId: string) {
        if (userId) {
            remove.mutate({ courseId, userId });
        } else if (isGuest) {
            try {
                removeGuestItem(courseId);
                toast.success("Đã xóa khóa học khỏi giỏ hàng");
            } catch {
                toast.error("Không thể cập nhật giỏ hàng trên trình duyệt này");
            }
        }
    }

    return (
        <section className="mx-auto min-h-[65vh] max-w-7xl px-4 py-7 sm:px-8 sm:py-10 xl:px-10">
            <nav aria-label="Đường dẫn" className="flex items-center gap-2 text-sm text-muted-foreground">
                <Link href="/" className="hover:text-foreground hover:underline">Trang chủ</Link>
                <ChevronRight aria-hidden className="size-3.5" />
                <span aria-current="page" className="text-foreground">Giỏ hàng</span>
            </nav>
            <h1 className="mb-7 mt-5 text-3xl font-bold tracking-tight sm:mb-10 sm:text-5xl">Giỏ hàng</h1>
            {isLoading ? <CartLoading /> : isError ? (
                <CartError storageError={storageError} sessionError={sessionError}
                    retry={() => storageError ? window.location.reload() : void refetch()} />
            ) : items.length === 0 ? <CartEmpty /> : (
                <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_21rem] xl:grid-cols-[minmax(0,1fr)_23rem] xl:gap-14">
                    <div className="min-w-0">
                        <h2 className="mb-4 text-lg font-semibold sm:text-xl">{items.length} khóa học trong giỏ hàng</h2>
                        <ul className="divide-y border-y">
                            {items.map(item => (
                                <CartCourseRow key={item.courseId} item={item}
                                    disabled={remove.isPending}
                                    removing={remove.isPending && remove.variables.courseId === item.courseId}
                                    onRemove={() => removeItem(item.courseId)} />
                            ))}
                        </ul>
                    </div>
                    {summary && <CartSummary summary={summary} availableItems={availableItems} />}
                </div>
            )}
        </section>
    );
}
