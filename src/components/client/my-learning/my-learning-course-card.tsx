import Link from "next/link";
import { Play } from "lucide-react";
import { cn } from "@/lib/utils";
import { MediaThumbnail } from "./media-thumbnail";
import type { MyLearningResponse } from "@/types/learning/learning.type";

export function CourseThumbnail({
  course,
  className,
  children,
}: {
  course: Pick<MyLearningResponse, "slug" | "title" | "thumbnail">;
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <Link
      href={`/learning/${course.slug}`}
      aria-label={`Mở khóa học ${course.title}`}
      className={cn("relative block aspect-video overflow-hidden", className)}
    >
      <div className="size-full motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover/course:scale-105 motion-safe:group-focus-within/course:scale-105">
        <MediaThumbnail customUrl={course.thumbnail} />
      </div>
      {children}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 grid place-items-center bg-black/30 opacity-0 motion-safe:transition-opacity group-hover/course:opacity-100 group-focus-within/course:opacity-100"
      >
        <span className="grid size-8 place-items-center rounded-full bg-white/95 text-zinc-900 shadow-lg motion-safe:scale-90 motion-safe:transition-transform motion-safe:group-hover/course:scale-100 motion-safe:group-focus-within/course:scale-100 sm:size-11">
          <Play className="ml-0.5 size-4 fill-current sm:size-5" />
        </span>
      </div>
    </Link>
  );
}
export function MyLearningCourseCard({
  course,
  menu,
}: {
  course: MyLearningResponse;
  menu: React.ReactNode;
}) {
  const isCompleted = course.enrollmentStatus === "COMPLETED";

  return (
    <div className="group/course relative flex flex-col rounded-xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/70 transition-all duration-300 hover:border-zinc-400 dark:hover:border-zinc-600 hover:shadow-lg motion-safe:hover:-translate-y-0.5 motion-reduce:transition-none">
      <CourseThumbnail course={course} className="w-full rounded-t-xl">
        {isCompleted && (
          <span className="absolute top-2.5 right-2.5 rounded-full bg-emerald-500 px-2 py-0.5 text-[10px] font-semibold text-white shadow-sm">
            Hoàn thành
          </span>
        )}
      </CourseThumbnail>

      {/* Card Body */}
      <div className="p-4 flex flex-col flex-1 justify-between gap-3">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <Link
              href={`/learning/${course.slug}`}
              className="text-sm font-bold text-zinc-900 dark:text-zinc-50 line-clamp-2 leading-snug cursor-pointer hover:underline"
            >
              {course.title}
            </Link>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
              {course.instructor.name}
            </p>
          </div>

          {menu}
        </div>
        <div className="space-y-2 pt-1">
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-zinc-500 dark:text-zinc-400">
              {course.completedLessons}/{course.totalLessons} bài học
            </span>
            <span
              className={`font-bold ${
                isCompleted
                  ? "text-emerald-600 dark:text-emerald-400"
                  : "text-zinc-800 dark:text-zinc-200"
              }`}
            >
              {course.progress}%
            </span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                isCompleted ? "bg-emerald-500" : "bg-zinc-900 dark:bg-zinc-100"
              }`}
              style={{ width: `${course.progress}%` }}
            />
          </div>
          <div className="flex items-center justify-end pt-1 text-[11px] text-zinc-400 dark:text-zinc-500">
            <Link
              href={`/learning/${course.slug}`}
              className="font-semibold text-zinc-900 dark:text-zinc-100 hover:underline"
            >
              {course.enrollmentStatus === "ENROLLED"
                ? "Bắt đầu học"
                : isCompleted
                  ? "Ôn tập lại"
                  : "Tiếp tục học"}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
