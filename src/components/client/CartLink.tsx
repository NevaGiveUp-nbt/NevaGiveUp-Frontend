"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShoppingCart } from "lucide-react";
import { useCart } from "@/hooks/useCart";
import { cn } from "@/lib/utils";

export function CartLink() {
    const active = usePathname() === "/cart";
    // Khách chỉ cần đếm localStorage. Chỉ trang giỏ mới cần tải giá và ảnh.
    const { totalItems, isLoading, isError } = useCart({ previewGuest: false });
    const label = isLoading ? "Đang tải giỏ hàng" : isError
        ? "Giỏ hàng, chưa lấy được số lượng"
        : `Giỏ hàng, ${totalItems} khóa học`;

    return (
        <Link
            href="/cart"
            aria-current={active ? "page" : undefined}
            className={cn(
                "relative inline-flex size-10 items-center justify-center rounded-lg transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                active && "bg-accent text-accent-foreground",
            )}
        >
            <ShoppingCart className="size-5" aria-hidden="true" />
            <span className="sr-only" aria-live="polite" aria-atomic="true">{label}</span>
            {!isLoading && !isError && totalItems > 0 && (
                <span aria-hidden="true" className="absolute right-0 top-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-indigo-600 px-1 text-[10px] font-bold leading-none tabular-nums text-white ring-2 ring-background">
                    {totalItems > 99 ? "99+" : totalItems}
                </span>
            )}
        </Link>
    );
}
