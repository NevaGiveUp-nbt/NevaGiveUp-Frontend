"use client";
import { useState } from "react";
import Link from "next/link";
import { BookOpen, LogIn, Search, SearchX } from "lucide-react";
import { useMyLearning } from "@/hooks/useLearning";
import { Button } from "@/components/ui/button";
import { LibraryError, LibrarySkeleton, LibraryState } from "./library-states";
import { LibraryPagination } from "./library-pagination";
import { MyLearningCourseCard } from "./my-learning-course-card";
import { CourseMenu, LibraryNav } from "./playlist-menus";

export function LibrarySearch({
  value,
  onChange,
  label,
}: {
  value: string;
  onChange: (s: string) => void;
  label: string;
}) {
  return (
    <label className="relative block w-full sm:w-72">
      <Search
        size={16}
        className="absolute left-3 top-2.5 text-muted-foreground"
      />
      <input
        type="search"
        aria-label={label}
        placeholder={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-9 w-full rounded-lg border bg-card pl-9 pr-3 text-sm"
      />
    </label>
  );
}
const filters = [
  { label: "Tất cả", status: undefined },
  { label: "Đã ghi danh", status: "ENROLLED" },
  { label: "Đang học", status: "IN_PROGRESS" },
  { label: "Đã hoàn thành", status: "COMPLETED" },
] as const;

export function MyLearning() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<(typeof filters)[number]>(filters[0]);
  const [page, setPage] = useState(1);
  const query = useMyLearning({
    page,
    limit: 12,
    status: filter.status,
    search: search.trim() || undefined,
  });
  const courses = query.data?.courses ?? [];
  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 md:px-10">
      <LibraryNav
        active="courses"
        courseCount={
          !filter.status && !search.trim() ? query.data?.totalItems : undefined
        }
      />
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {filters.map((option) => (
            <button
              type="button"
              key={option.label}
              aria-pressed={filter === option}
              onClick={() => {
                setFilter(option);
                setPage(1);
              }}
              className="rounded-lg bg-muted px-3 py-2 text-xs font-semibold aria-pressed:bg-foreground aria-pressed:text-background"
            >
              {option.label}
            </button>
          ))}
        </div>
        <LibrarySearch
          label="Tìm khóa học của bạn..."
          value={search}
          onChange={(value) => {
            setSearch(value);
            setPage(1);
          }}
        />
      </div>
      {query.isLoading && (
        <LibrarySkeleton variant="courses" label="Đang tải khóa học…" />
      )}
      {query.isPending && !query.isLoading && (
        <LibraryState
          icon={LogIn}
          title="Đăng nhập để xem khóa học"
          action={
            <Button asChild>
              <Link href="/auth/login">Đăng nhập</Link>
            </Button>
          }
        />
      )}
      {query.isError && !query.data && (
        <LibraryError
          title="Không tải được danh sách khóa học"
          retry={() => void query.refetch()}
          busy={query.isFetching}
        />
      )}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {courses.map((course) => (
          <MyLearningCourseCard
            key={course.courseId}
            course={course}
            menu={<CourseMenu course={course} />}
          />
        ))}
      </div>
      {query.isSuccess &&
        !courses.length &&
        (search.trim() || filter.status ? (
          <LibraryState
            icon={SearchX}
            title="Không tìm thấy khóa học phù hợp"
            description="Thử đổi từ khóa hoặc chọn trạng thái khác."
            action={
              <Button
                variant="outline"
                onClick={() => {
                  setSearch("");
                  setFilter(filters[0]);
                  setPage(1);
                }}
              >
                Xóa bộ lọc
              </Button>
            }
          />
        ) : (
          <LibraryState
            icon={BookOpen}
            title="Bạn chưa ghi danh khóa học nào"
            description="Khóa học sẽ xuất hiện ở đây sau khi bạn ghi danh."
            action={
              <Button asChild>
                <Link href="/course">Khám phá khóa học</Link>
              </Button>
            }
          />
        ))}
      {query.data && (
        <LibraryPagination
          page={page}
          totalPages={query.data.totalPages}
          onChange={setPage}
        />
      )}
    </section>
  );
}
