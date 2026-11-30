import { CheckCircle2, PlayCircle } from "lucide-react";
import { Progress } from "radix-ui";
import { Button } from "@/components/ui/button";

export interface SectionProgressItem {
    id: number;
    title: string;
    order: number;
    progress?: {
        completedCount: number;
        totalLessons: number;
        progressPercent: number;
        isSectionCompleted: boolean;
        firstIncompleteLessonId: number | null;
    };
}

interface SectionProgressTabProps {
    sections: SectionProgressItem[];
    onSelectLesson: (lessonId: number) => void;
}

export function SectionProgressTab({ sections, onSelectLesson }: SectionProgressTabProps) {
    if (sections.length === 0) {
        return <p className="py-4 text-sm text-muted-foreground">Khóa học chưa có chương nào.</p>;
    }

    return (
        <div className="space-y-4">
            {sections.map((section) => {
                const { progress } = section;
                const nextLessonId = progress?.firstIncompleteLessonId;

                return (
                    <div key={section.id} className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4 transition-colors hover:border-foreground/20 lg:flex-row lg:items-center lg:justify-between">
                        <div className="min-w-0 flex-1 space-y-2.5">
                            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                                <div className="flex min-w-0 flex-wrap items-center gap-2">
                                    <span className="rounded-md border border-border bg-muted px-2 py-0.5 text-xs font-semibold text-foreground">
                                        Chương {section.order}
                                    </span>
                                    <h4 className="min-w-0 break-words text-sm font-semibold text-foreground">{section.title}</h4>
                                </div>
                                <span className="whitespace-nowrap text-xs font-medium text-muted-foreground">
                                    {progress ? `${progress.completedCount}/${progress.totalLessons} bài (${progress.progressPercent}%)` : "Chưa có số liệu tiến độ"}
                                </span>
                            </div>

                            {progress ? (
                                <Progress.Root
                                    aria-label={`Tiến độ chương ${section.order} — ${section.title}`}
                                    value={progress.progressPercent}
                                    className="h-2 overflow-hidden rounded-full bg-muted"
                                >
                                    <Progress.Indicator
                                        className="h-full w-full rounded-full bg-primary transition-transform"
                                        style={{ transform: `translateX(${progress.progressPercent - 100}%)` }}
                                    />
                                </Progress.Root>
                            ) : (
                                <div aria-hidden="true" className="h-2 rounded-full bg-muted" />
                            )}
                        </div>

                        <div className="shrink-0">
                            {progress?.isSectionCompleted ? (
                                <span className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-muted px-3 py-2 text-xs font-medium text-muted-foreground">
                                    <CheckCircle2 aria-hidden="true" className="size-4 text-foreground" />
                                    Đã hoàn thành
                                </span>
                            ) : progress?.totalLessons === 0 ? (
                                <span className="text-xs text-muted-foreground">Chương chưa có bài học</span>
                            ) : (
                                <Button
                                    type="button"
                                    size="sm"
                                    disabled={nextLessonId == null}
                                    onClick={() => {
                                        if (nextLessonId != null) onSelectLesson(nextLessonId);
                                    }}
                                    className="h-auto w-full gap-1.5 whitespace-normal py-2 text-xs lg:w-auto"
                                >
                                    <PlayCircle aria-hidden="true" className="size-3.5" />
                                    Mở bài chưa hoàn thành đầu tiên
                                </Button>
                            )}
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
