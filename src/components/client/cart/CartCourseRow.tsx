import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ChartNoAxesColumn, CircleAlert, LoaderCircle, Star, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatter } from "@/lib/utils";
import type { CartItem } from "@/types/cart/cart.type";

const levels: Record<string, string> = {
    BEGINNER: "Cơ bản",
    INTERMEDIATE: "Trung cấp",
    ADVANCED: "Nâng cao",
};

type Props = {
    item: CartItem;
    disabled: boolean;
    removing: boolean;
    onRemove: () => void;
};

export function CartCourseRow({ item, disabled, removing, onRemove }: Props) {
    const [failedImage, setFailedImage] = useState<string>();
    const removeButton = (
        <Button type="button" variant="ghost" disabled={disabled} onClick={onRemove}
            aria-label={item.isAvailable ? `Xóa ${item.title} khỏi giỏ` : "Xóa khóa không khả dụng"}
            className="h-10 gap-1.5 px-2 text-muted-foreground hover:bg-destructive/10 hover:text-destructive">
            {removing ? <LoaderCircle className="animate-spin" /> : <Trash2 />}
            {removing ? "Đang xóa" : "Xóa"}
        </Button>
    );

    if (!item.isAvailable) {
        return (
            <li className="flex items-center gap-3 py-5">
                <CircleAlert aria-hidden className="size-5 shrink-0 text-amber-600 dark:text-amber-400" />
                <div className="min-w-0 flex-1">
                    <p className="font-semibold">{item.unavailableReason}</p>
                    <p className="mt-1 text-sm text-muted-foreground">Khóa này đã được loại khỏi tổng tiền.</p>
                </div>
                {removeButton}
            </li>
        );
    }

    const discounted = Number(item.finalPrice) < Number(item.originalPrice);
    const image = item.thumbnail && item.thumbnail !== failedImage ? item.thumbnail : null;
    return (
        <li className="flex flex-col gap-3 py-6 sm:flex-row sm:gap-5">
            <div className="min-w-0 flex-1">
                <div className="flex items-start gap-3 sm:gap-5">
                    {image && (
                        <Image src={image} alt="" width={320} height={180}
                            onError={() => setFailedImage(image)}
                            className="aspect-video w-24 shrink-0 rounded-lg border object-cover sm:w-40 xl:w-44" />
                    )}
                    <div className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                        <Link href={`/course/${item.slug}`}
                            className="text-base font-bold leading-snug tracking-tight hover:underline focus-visible:underline sm:text-lg">
                            {item.title}
                        </Link>
                        <p className="mt-1 text-sm text-muted-foreground">Bởi {item.instructorName}</p>
                        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground sm:text-sm">
                            {item.reviewCount > 0 ? (
                                <span className="inline-flex items-center gap-1">
                                    <Star aria-hidden className="size-4 fill-amber-400 text-amber-500" />
                                    <strong className="text-foreground">{item.averageRating.toLocaleString("vi-VN", { maximumFractionDigits: 1 })}</strong>
                                    ({item.reviewCount.toLocaleString("vi-VN")} đánh giá)
                                </span>
                            ) : <span>Chưa có đánh giá</span>}
                            <span className="inline-flex items-center gap-1">
                                <ChartNoAxesColumn aria-hidden className="size-4" />
                                {levels[item.level] ?? item.level}
                            </span>
                        </div>
                    </div>
                </div>
                {item.hasPriceChanged && item.priceAtAddition && (
                    <p className="mt-3 flex items-start gap-2 text-sm text-amber-800 dark:text-amber-300">
                        <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
                        Giá đã thay đổi từ {formatter.format(Number(item.priceAtAddition))} khi bạn thêm vào giỏ.
                    </p>
                )}
            </div>
            <div className="flex items-center justify-between gap-2 sm:flex-col sm:items-end">
                <div className="flex flex-wrap items-center gap-2 tabular-nums sm:flex-col sm:items-end sm:gap-1">
                    <strong className="text-lg text-indigo-700 dark:text-indigo-300">
                        {formatter.format(Number(item.finalPrice))}
                    </strong>
                    {discounted && (
                        <div className="flex flex-wrap items-center gap-2">
                            <del className="text-sm text-muted-foreground">{formatter.format(Number(item.originalPrice))}</del>
                            {item.discountPercent > 0 && (
                                <span className="rounded-md bg-indigo-50 px-1.5 py-0.5 text-xs font-semibold text-indigo-700 dark:bg-indigo-400/15 dark:text-indigo-300">
                                    -{item.discountPercent}%
                                </span>
                            )}
                        </div>
                    )}
                </div>
                {removeButton}
            </div>
        </li>
    );
}
