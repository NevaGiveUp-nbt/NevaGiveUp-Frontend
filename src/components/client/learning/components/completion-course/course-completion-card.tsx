import { CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface CourseCompletionCardProps {
    completedLessons: number;
    totalLessons: number;
    onReview?: () => void;
}

export function CourseCompletionCard({ completedLessons, totalLessons, onReview }: CourseCompletionCardProps) {
    return (
        <section className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card px-4 py-3 text-card-foreground">
            <div className="flex items-center gap-3">
                <CheckCircle2 aria-hidden="true" className="size-5 shrink-0 text-primary" />
                <div>
                    <h2 className="text-sm font-semibold">Đã hoàn thành khóa học</h2>
                    <p className="text-xs text-muted-foreground">{completedLessons}/{totalLessons} bài học</p>
                </div>
            </div>
            {onReview && <Button size="sm" variant="outline" onClick={onReview}>Ôn lại từ đầu</Button>}
        </section>
    );
}
