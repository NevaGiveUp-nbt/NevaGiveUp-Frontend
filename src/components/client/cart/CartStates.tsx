import Link from "next/link";
import { ArrowRight, CircleAlert, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export function CartLoading() {
    return (
        <div role="status" className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
            <span className="sr-only">Đang tải giỏ hàng…</span>
            <div aria-hidden className="divide-y border-y">
                {[1, 2, 3].map(row => (
                    <div key={row} className="flex gap-4 py-6">
                        <Skeleton className="aspect-video w-24 self-start sm:w-40" />
                        <div className="flex-1 space-y-3">
                            <Skeleton className="h-5 w-5/6" />
                            <Skeleton className="h-4 w-1/2" />
                            <Skeleton className="h-4 w-2/3" />
                        </div>
                    </div>
                ))}
            </div>
            <Skeleton aria-hidden className="h-56 rounded-2xl" />
        </div>
    );
}

export function CartEmpty() {
    return (
        <div className="flex flex-col items-center rounded-2xl border bg-muted/25 px-4 py-16 text-center">
            <ShoppingCart aria-hidden className="mb-5 size-10 text-indigo-600 dark:text-indigo-400" />
            <h2 className="text-xl font-semibold">Giỏ hàng của bạn đang trống.</h2>
            <p className="mt-2 text-sm text-muted-foreground">Thêm khóa học bạn quan tâm để xem lại tại đây.</p>
            <Button asChild size="lg" className="mt-6">
                <Link href="/course">Khám phá khóa học <ArrowRight /></Link>
            </Button>
        </div>
    );
}

export function CartError({ storageError, sessionError, retry }: {
    storageError: boolean;
    sessionError: boolean;
    retry: () => void;
}) {
    return (
        <div role="alert" className="flex flex-col items-center gap-4 rounded-2xl border px-4 py-14 text-center">
            <CircleAlert className="size-8 text-destructive" aria-hidden />
            <p className="font-medium">{sessionError ? "Phiên đăng nhập đã hết hạn."
                : storageError ? "Không đọc được giỏ hàng trên trình duyệt này." : "Không tải được giỏ hàng."}</p>
            {sessionError ? <Button asChild><Link href="/auth/login?callbackUrl=/cart">Đăng nhập lại</Link></Button>
                : <Button onClick={retry}>Thử lại</Button>}
        </div>
    );
}
