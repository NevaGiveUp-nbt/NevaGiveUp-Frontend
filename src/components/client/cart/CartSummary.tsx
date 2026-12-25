import Link from "next/link";
import { ArrowRight, Tag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatter } from "@/lib/utils";
import type { CartResponse } from "@/types/cart/cart.type";

export function CartSummary({ summary, availableItems }: Pick<CartResponse, "summary" | "availableItems">) {
    const savings = Number(summary.discountAmount);
    return (
        <aside aria-labelledby="cart-summary" className="rounded-2xl border bg-card p-5 text-card-foreground shadow-sm sm:p-6 lg:sticky lg:top-24">
            <h2 id="cart-summary" className="text-lg font-bold">Tóm tắt đơn hàng</h2>
            <dl className="mt-5 space-y-3 text-sm tabular-nums">
                <div className="flex flex-wrap justify-between gap-2">
                    <dt className="text-muted-foreground">Giá gốc ({availableItems} khóa)</dt>
                    <dd className="font-medium">{formatter.format(Number(summary.subtotal))}</dd>
                </div>
                {savings > 0 && (
                    <div className="flex flex-wrap justify-between gap-2 text-emerald-700 dark:text-emerald-400">
                        <dt className="flex items-center gap-1.5"><Tag className="size-4" />Tiết kiệm{summary.discountPercent > 0 && ` (${summary.discountPercent}%)`}</dt>
                        <dd className="font-semibold">−{formatter.format(savings)}</dd>
                    </div>
                )}
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-t pt-4">
                    <dt className="font-semibold">Tạm tính</dt>
                    <dd className="text-2xl font-bold tracking-tight">{formatter.format(Number(summary.totalAmount))}</dd>
                </div>
            </dl>
            <Button asChild size="lg" className="mt-6 h-11 w-full bg-indigo-600 text-white hover:bg-indigo-700">
                <Link href="/course">Khám phá thêm khóa học <ArrowRight /></Link>
            </Button>
        </aside>
    );
}
