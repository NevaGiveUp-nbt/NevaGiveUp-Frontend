import type { CSSProperties } from 'react';
import { Trophy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import styles from './course-completion-dialog.module.css';

const goldenRays = [
    { x: -105, y: -22, angle: -68, delay: 80 },
    { x: -87, y: -50, angle: -52, delay: 45 },
    { x: -56, y: -69, angle: -34, delay: 95 },
    { x: -22, y: -77, angle: -15, delay: 0 },
    { x: 22, y: -77, angle: 15, delay: 35 },
    { x: 56, y: -69, angle: 34, delay: 75 },
    { x: 87, y: -50, angle: 52, delay: 20 },
    { x: 105, y: -22, angle: 68, delay: 60 },
];

interface CourseCompletionDialogProps {
    courseTitle?: string;
    completedLessons: number;
    totalLessons: number;
    onClose: () => void;
    onReview?: () => void;
}

export function CourseCompletionDialog({
    courseTitle,
    completedLessons,
    totalLessons,
    onClose,
    onReview,
}: CourseCompletionDialogProps) {
    return (
        <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
            <DialogContent className="gap-6 overflow-hidden rounded-2xl sm:max-w-md motion-reduce:animate-none!">
                <DialogHeader className="items-center gap-3 px-2 pb-1 text-center">
                    <div aria-hidden="true" className="relative isolate flex h-36 w-full max-w-72 items-center justify-center">
                        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,var(--color-amber-200),transparent_68%)] opacity-55 dark:opacity-15" />
                        {goldenRays.map(({ x, y, angle, delay }) => (
                            <span
                                key={x}
                                className={styles.ray}
                                style={{
                                    '--ray-x': `${x}px`,
                                    '--ray-y': `${y}px`,
                                    '--ray-angle': `${angle}deg`,
                                    '--ray-delay': `${delay}ms`,
                                } as CSSProperties}
                            />
                        ))}
                        <div className={`${styles.trophy} relative flex size-20 items-center justify-center rounded-3xl border border-amber-300 bg-linear-to-br from-amber-50 to-amber-200 text-amber-700 shadow-lg shadow-amber-500/20 ring-4 ring-amber-100/70 dark:border-amber-500/40 dark:from-amber-500/30 dark:to-amber-950 dark:text-amber-300 dark:ring-amber-500/10`}>
                            <Trophy className="size-10 fill-amber-400/35" strokeWidth={1.75} />
                        </div>
                    </div>
                    <DialogTitle className="text-2xl font-semibold leading-tight tracking-tight">
                        Bạn đã hoàn thành khóa học!
                    </DialogTitle>
                    <DialogDescription className="flex flex-col items-center gap-3">
                        {courseTitle && <span className="max-w-full wrap-break-word font-medium text-foreground">{courseTitle}</span>}
                        <span className="rounded-full bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-800 ring-1 ring-amber-200 dark:bg-amber-500/10 dark:text-amber-200 dark:ring-amber-500/25">
                            Đã hoàn thành {completedLessons}/{totalLessons} bài học
                        </span>
                    </DialogDescription>
                </DialogHeader>
                <DialogFooter className="rounded-b-2xl p-4 sm:justify-center">
                    <DialogClose asChild>
                        <Button variant="outline">Ở lại bài hiện tại</Button>
                    </DialogClose>
                    {onReview && <Button onClick={onReview}>Ôn lại từ đầu</Button>}
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
