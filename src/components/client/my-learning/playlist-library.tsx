"use client";

import { useState } from "react";
import { CourseThumbnail } from "./my-learning-course-card";
import { MediaThumbnail } from "./media-thumbnail";
import { LibrarySearch } from "./my-learning";
import { LibraryPagination } from "./library-pagination";

import Link from "next/link";
import {
  ListVideo,
  Pencil,
  Plus,
  Trash2,
  Layers,
  LockKeyhole,
  ArrowLeft,
  Play,
  Clock,
  ListPlus,
  LogIn,
  SearchX,
  Eye,
  BookmarkMinus,
  Bookmark,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { Actions, LibraryNav } from "./playlist-menus";
import { useLibrary } from "./playlist-provider";
import {
  useCoursePlaylist,
  useCoursePlaylists,
  useRemoveCourseFromPlaylist,
} from "@/hooks/useCoursePlaylists";
import { LibraryError, LibrarySkeleton, LibraryState } from "./library-states";
import { formatDate } from "@/lib/utils";

const listLimit = 12;
const detailLimit = 10;

const shell = "mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 md:px-10";
export function PlaylistLibrary() {
  const { open } = useLibrary();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const playlistsQuery = useCoursePlaylists({
    page,
    limit: listLimit,
    search: search.trim() || undefined,
  });
  const playlists = playlistsQuery.data?.playlists ?? [];
  return (
    <section className={shell}>
      <LibraryNav
        active="playlists"
        playlistCount={
          search.trim() ? undefined : playlistsQuery.data?.totalItems
        }
      />
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-bold">Danh sách phát của bạn</h2>
        <LibrarySearch
          label="Tìm kiếm danh sách phát..."
          value={search}
          onChange={(value) => {
            setSearch(value);
            setPage(1);
          }}
        />
      </div>
      {playlistsQuery.isLoading && (
        <LibrarySkeleton variant="playlists" label="Đang tải danh sách phát…" />
      )}
      {playlistsQuery.isError && !playlistsQuery.data && (
        <LibraryError
          title="Không tải được danh sách phát"
          retry={() => void playlistsQuery.refetch()}
          busy={playlistsQuery.isFetching}
        />
      )}
      {playlistsQuery.isPending && !playlistsQuery.isLoading && (
        <LibraryState
          icon={LogIn}
          title="Đăng nhập để xem danh sách phát"
          action={
            <Button asChild>
              <Link href="/auth/login">Đăng nhập</Link>
            </Button>
          }
        />
      )}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {playlists.map((p) => (
          <article key={p.id} className="group min-w-0 pt-2.5">
            <Link
              aria-label={`Xem ${p.title}`}
              href={`/my-learning/playlists/${p.id}`}
              className="group/cover relative isolate block aspect-video rounded-xl before:absolute before:-z-10 before:inset-x-4 before:-top-2.5 before:h-4 before:rounded-t-xl before:bg-zinc-400/50 after:absolute after:-z-10 after:inset-x-2 after:-top-1.5 after:h-3 after:rounded-t-xl after:bg-zinc-500/60"
            >
              <div className="size-full overflow-hidden rounded-xl">
                <MediaThumbnail customUrl={p.thumbnail ?? undefined} />
              </div>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 flex items-center justify-center gap-2 rounded-xl bg-black/60 px-3 text-center text-sm font-semibold text-white opacity-0 transition-opacity group-hover/cover:opacity-100 group-focus-visible/cover:opacity-100 motion-reduce:transition-none"
              >
                <Play size={16} className="shrink-0 fill-current" />
                Xem toàn bộ danh sách
              </span>
              <span className="absolute bottom-3 right-3 flex items-center gap-1 rounded-md bg-black/75 px-2 py-1 text-xs text-white">
                <ListVideo size={14} />
                {p.courseCount} khóa học
              </span>
            </Link>
            <div className="flex items-start justify-between gap-2 pt-3">
              <div className="min-w-0">
                <Link
                  href={`/my-learning/playlists/${p.id}`}
                  className="break-words text-sm font-bold hover:underline"
                >
                  {p.title}
                </Link>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Clock size={12} />
                  Cập nhật lúc {formatDate(p.updatedAt)}
                </p>
              </div>
              <Actions title={p.title}>
                <DropdownMenuItem asChild>
                  <Link href={`/my-learning/playlists/${p.id}`}>
                    <Eye />Xem chi tiết
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onSelect={() => open({ kind: "edit", playlist: p })}
                >
                  <Pencil /> Sửa danh sách phát
                </DropdownMenuItem>
                <DropdownMenuItem
                  variant="destructive"
                  onSelect={() => open({ kind: "delete", playlist: p })}
                >
                  <Trash2 /> Xóa danh sách phát
                </DropdownMenuItem>
              </Actions>
            </div>
          </article>
        ))}
      </div>
      {playlistsQuery.isSuccess &&
        !playlists.length &&
        (search.trim() ? (
          <LibraryState
            icon={SearchX}
            title="Không tìm thấy danh sách phát phù hợp"
            description="Thử tìm theo một phần tên danh sách phát."
            action={
              <Button
                variant="outline"
                onClick={() => {
                  setSearch("");
                  setPage(1);
                }}
              >
                Xóa tìm kiếm
              </Button>
            }
          />
        ) : page > 1 ? (
          <LibraryState
            icon={ListVideo}
            title="Trang này không còn danh sách phát"
            action={
              <Button variant="outline" onClick={() => setPage(1)}>
                Về trang đầu
              </Button>
            }
          />
        ) : (
          <LibraryState
            icon={ListPlus}
            title="Bạn chưa tạo danh sách phát nào"
            description="Tạo danh sách để gom các khóa học bạn muốn học cùng nhau."
            action={
              <Button onClick={() => open({ kind: "create" })}>
                <Plus />
                Tạo danh sách phát
              </Button>
            }
          />
        ))}
      {playlistsQuery.data && (
        <LibraryPagination
          page={page}
          totalPages={playlistsQuery.data.totalPages}
          onChange={setPage}
        />
      )}
    </section>
  );
}

const roundAction =
  "size-8 rounded-full transition-[transform,background-color,box-shadow] hover:shadow-md motion-safe:hover:-translate-y-0.5 lg:size-9 xl:size-10";

export function PlaylistDetail({ id }: { id: string }) {
  const { open } = useLibrary();
  const [page, setPage] = useState(1);
  const detailQuery = useCoursePlaylist(id, { page, limit: detailLimit });
  const firstPage = useCoursePlaylist(page > 1 ? id : "", {
    page: 1,
    limit: detailLimit,
  });
  const removeCourse = useRemoveCourseFromPlaylist();

  if (detailQuery.isError || !detailQuery.data) {
    const notFound =
      detailQuery.isError &&
      Number(
        (detailQuery.error as { statusCode?: number | string }).statusCode,
      ) === 404;
    return (
      <section className={shell}>
        <Link
          href="/my-learning/playlists"
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft size={16} /> Quay lại Danh sách phát
        </Link>
        {detailQuery.isLoading ? (
          <LibrarySkeleton
            variant="detail"
            label="Đang tải chi tiết danh sách phát…"
          />
        ) : notFound ? (
          <LibraryState
            icon={SearchX}
            title="Không tìm thấy danh sách phát"
            description="Danh sách có thể đã bị xóa hoặc bạn không có quyền xem."
          />
        ) : detailQuery.isError ? (
          <LibraryError
            title="Không tải được chi tiết danh sách phát"
            retry={() => void detailQuery.refetch()}
            busy={detailQuery.isFetching}
          />
        ) : (
          <LibraryState
            icon={LogIn}
            title="Đăng nhập để xem danh sách phát"
            action={
              <Button asChild>
                <Link href="/auth/login">Đăng nhập</Link>
              </Button>
            }
          />
        )}
      </section>
    );
  }

  const { playlist, courses, totalPages } = detailQuery.data;
  const firstCourse = (page === 1 ? courses : firstPage.data?.courses)?.[0];

  return (
    <section className={shell}>
      <Link
        href="/my-learning/playlists"
        className="mb-6 inline-flex items-center gap-2 font-semibold text-sm text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors"
      >
        <ArrowLeft size={16} /> Quay lại Danh sách phát
      </Link>
      <div className="grid items-start gap-6 md:grid-cols-[minmax(280px,1fr)_2fr]">
        <aside className="min-w-0 space-y-4 rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-50 via-white to-indigo-100 p-4 text-slate-950 shadow-md sm:p-5 md:sticky md:top-20 md:max-h-[calc(100dvh-6rem)] md:overflow-y-auto dark:border-zinc-800 dark:from-zinc-800 dark:via-zinc-900 dark:to-zinc-950 dark:text-white">
          <div className="aspect-video overflow-hidden rounded-xl">
            <MediaThumbnail customUrl={playlist.thumbnail ?? undefined} />
          </div>
          <div className="space-y-4">
            <h1 className="break-words text-2xl font-bold">{playlist.title}</h1>
            <p className="flex items-center gap-2 text-sm text-slate-600 dark:text-zinc-300">
              <LockKeyhole size={14} className="shrink-0" />
              Riêng tư · {playlist.courseCount} khóa học
            </p>
            <div className="grid grid-cols-2 items-center divide-x divide-slate-300/70 dark:divide-white/15">
              <div className="min-w-0 pr-2 sm:pr-3">
                <Button
                  asChild={Boolean(firstCourse)}
                  disabled={!firstCourse}
                  className="h-10 w-full rounded-full px-2 text-xs hover:shadow-md motion-safe:hover:-translate-y-0.5 sm:text-sm"
                >
                  {firstCourse ? (
                    <Link href={`/learning/${firstCourse.slug}`}>
                      <Play className="fill-current" /> Học ngay
                    </Link>
                  ) : (
                    <>
                      <Play className="fill-current" /> Học ngay
                    </>
                  )}
                </Button>
              </div>
              <div className="flex min-w-0 items-center justify-evenly gap-0.5 pl-1">
                <Button
                  variant="outline"
                  size="icon"
                  className={roundAction}
                  aria-label="Thêm khóa học"
                  title="Thêm khóa học"
                  onClick={() => open({ kind: "add", id })}
                >
                  <Plus />
                </Button>
                <Button
                  variant="outline"
                  className={roundAction}
                  size="icon"
                  aria-label="Sửa danh sách phát"
                  title="Sửa danh sách phát"
                  onClick={() => open({ kind: "edit", playlist })}
                >
                  <Pencil />
                </Button>
                <Button
                  variant="destructive"
                  className={`${roundAction} bg-red-100 text-red-700 hover:bg-red-200 dark:bg-red-950 dark:text-red-300 dark:hover:bg-red-900`}
                  size="icon"
                  aria-label="Xóa danh sách phát"
                  title="Xóa danh sách phát"
                  onClick={() => open({ kind: "delete", playlist })}
                >
                  <Trash2 />
                </Button>
              </div>
            </div>
            <div className="border-t border-slate-300/70 pt-3 dark:border-white/10">
              <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-zinc-400">
                Mô tả
              </p>
              <p className="break-words text-sm leading-relaxed text-slate-700 dark:text-zinc-300">
                {playlist.description ||
                  "Chưa có mô tả cho danh sách phát này."}
              </p>
            </div>
          </div>
        </aside>
        <div className="min-w-0">
          <div className="mb-3 flex items-center justify-between gap-2 border-b pb-3">
            <h2
              id="playlist-courses-heading"
              className="flex items-center gap-2 text-sm font-bold"
            >
              <Layers size={16} />
              Danh sách khóa học ({playlist.courseCount})
            </h2>
            <Button
              size="sm"
              variant="outline"
              onClick={() => open({ kind: "add", id })}
            >
              <Plus />
              Thêm khóa học
            </Button>
          </div>
          {courses.length > 0 && (
            <ul
              aria-labelledby="playlist-courses-heading"
              tabIndex={courses.length ? 0 : undefined}
              className="space-y-2 rounded-xl p-1 focus-visible:outline-2 focus-visible:outline-ring md:max-h-[calc(100dvh-11rem)] md:overflow-y-auto md:overscroll-contain"
            >
              {courses.map((course, index) => {
                return (
                  <li
                    key={course.courseId}
                    className="group/course relative flex items-center gap-3 rounded-xl border border-zinc-200/80 bg-card p-3 transition-[border-color,box-shadow,transform] duration-300 hover:z-10 hover:border-zinc-400 hover:shadow-md focus-within:border-zinc-400 motion-safe:hover:-translate-y-0.5 motion-reduce:transition-none dark:border-zinc-800/80 dark:hover:border-zinc-600 dark:focus-within:border-zinc-600"
                  >
                    <span className="hidden text-xs text-muted-foreground sm:inline">
                      {(page - 1) * detailLimit + index + 1}
                    </span>
                    <CourseThumbnail
                      course={course}
                      className="w-24 shrink-0 rounded-lg sm:w-40"
                    >
                      <div className="absolute inset-x-0 bottom-0 h-1 bg-white/20">
                        <div
                          className="h-full bg-rose-500"
                          style={{ width: course.progress + "%" }}
                        />
                      </div>
                    </CourseThumbnail>
                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/learning/${course.slug}`}
                        className="font-semibold "
                      >
                        {course.title}
                      </Link>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {course.instructor.name} · Hoàn thành {course.progress}%
                      </p>
                    </div>
                    <Actions title={course.title}>
                      <DropdownMenuItem
                        onSelect={() =>
                          open({
                            kind: "save",
                            courseId: course.courseId,
                            exclude: id,
                          })
                        }
                      >
                        <Bookmark />Lưu vào danh sách phát khác
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        variant="destructive"
                        disabled={removeCourse.isPending}
                        onSelect={() =>
                          removeCourse.mutate(
                            { playlistId: id, courseId: course.courseId },
                            {
                              onSuccess: () => {
                                if (page > 1 && courses.length === 1)
                                  setPage(page - 1);
                                toast.success(
                                  "Đã gỡ khóa học khỏi danh sách phát",
                                );
                              },
                            },
                          )
                        }
                      >
                        <BookmarkMinus /> Gỡ khỏi danh sách này
                      </DropdownMenuItem>
                    </Actions>
                  </li>
                );
              })}
            </ul>
          )}
          {!courses.length &&
            (playlist.courseCount ? (
              <LibraryState
                compact
                icon={ListVideo}
                title="Trang này không còn khóa học"
                action={
                  <Button variant="outline" onClick={() => setPage(1)}>
                    Về trang đầu
                  </Button>
                }
              />
            ) : (
              <LibraryState
                icon={ListPlus}
                title="Danh sách phát chưa có khóa học"
                description="Chọn trong các khóa bạn đã ghi danh."
                action={
                  <Button onClick={() => open({ kind: "add", id })}>
                    <Plus />
                    Thêm khóa học
                  </Button>
                }
              />
            ))}
          <LibraryPagination
            page={page}
            totalPages={totalPages}
            onChange={setPage}
          />
        </div>
      </div>
    </section>
  );
}
