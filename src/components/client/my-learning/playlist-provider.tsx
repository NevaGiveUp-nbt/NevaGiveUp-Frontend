"use client";

import {
  PlaylistFormDialog,
  DeletePlaylistDialog,
} from "./playlist-form-dialog";
import {
  Bookmark,
  BookOpen,
  ListVideo,
  LogIn,
  Plus,
  SearchX,
} from "lucide-react";
import { LibraryError, LibrarySkeleton, LibraryState } from "./library-states";
import { LibraryPagination } from "./library-pagination";
import { MediaThumbnail } from "./media-thumbnail";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { playlistSelectionSchema } from "@/schemas/course-playlist.schema";
import { FieldError } from "@/components/ui/field";

import { createContext, useContext, useState } from "react";
import {
  useAddCoursesToPlaylist,
  useCoursePlaylists,
  useSaveCourseToPlaylists,
} from "@/hooks/useCoursePlaylists";
import { useMyLearning } from "@/hooks/useLearning";
import type { CoursePlaylist } from "@/types/learning/course-playlist.type";
import { useSession } from "next-auth/react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogFooter,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

type Action =
  | { kind: "create"; courseId?: string }
  | { kind: "edit" | "delete"; playlist: CoursePlaylist }
  | { kind: "add"; id: string }
  | { kind: "save"; courseId: string; exclude?: string };

const Context = createContext<{ open: (action: Action) => void } | null>(null);

export function useLibrary() {
  const value = useContext(Context);
  if (!value) throw new Error("Missing PlaylistProvider");
  return value;
}
export function PlaylistProvider({ children }: { children: React.ReactNode }) {
  const { data, status } = useSession();
  const [dialog, setDialog] = useState<{
    userId: string;
    action: Action;
  } | null>(null);
  const userId = data?.user?.id;
  const action = dialog?.userId === userId ? dialog?.action : undefined;

  if (status === "loading")
    return (
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 md:px-10">
        <LibrarySkeleton variant="courses" label="Đang tải thư viện…" />
      </section>
    );

  return (
    <Context.Provider
      value={{
        open: (action) => {
          if (userId && !data?.error) setDialog({ userId, action });
        },
      }}
    >
      {children}
      {data?.user?.id && !data.error && action && (
        <PlaylistDialog action={action} close={() => setDialog(null)} />
      )}
    </Context.Provider>
  );
}

function PlaylistDialog({
  action,
  close,
}: {
  action: Action;
  close: () => void;
}) {
  switch (action.kind) {
    case "create":
      return <PlaylistFormDialog courseId={action.courseId} close={close} />;
    case "edit":
      return <PlaylistFormDialog playlist={action.playlist} close={close} />;
    case "delete":
      return <DeletePlaylistDialog playlist={action.playlist} close={close} />;
    case "add":
    case "save":
      return <PlaylistPickerDialog action={action} close={close} />;
  }
}

function PlaylistPickerDialog({
  action,
  close,
}: {
  action: Extract<Action, { kind: "add" | "save" }>;
  close: () => void;
}) {
  const { open } = useLibrary();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const form = useForm({
    resolver: zodResolver(playlistSelectionSchema),
    defaultValues: { ids: [] },
  });
  const chosen = useWatch({ control: form.control, name: "ids" });
  const add = useAddCoursesToPlaylist();
  const save = useSaveCourseToPlaylists();
  const courses = useMyLearning(
    { page, limit: 10, search: search.trim() || undefined },
    action.kind === "add",
  );
  const playlists = useCoursePlaylists(
    { page, limit: 10, search: search.trim() || undefined },
    action.kind === "save",
  );
  const picker = action.kind === "add" ? courses : playlists;
  const options =
    action.kind === "add"
      ? (courses.data?.courses ?? []).map((course) => ({
          id: course.courseId,
          title: course.title,
          thumbnail: course.thumbnail,
        }))
      : (playlists.data?.playlists ?? []).filter(
          (list) => list.id !== action.exclude,
        );
  const pending = form.formState.isSubmitting;
  const totalPages = picker.data?.totalPages ?? 1;

  const submit = form.handleSubmit(async ({ ids }) => {
    try {
      const { addedCount } =
        action.kind === "add"
          ? await add.mutateAsync({ playlistId: action.id, courseIds: ids })
          : await save.mutateAsync({
              courseId: action.courseId,
              playlistIds: ids,
            });
      if (addedCount)
        toast.success(
          action.kind === "add"
            ? `Đã thêm ${addedCount} khóa học`
            : `Đã lưu vào ${addedCount} danh sách phát`,
        );
      else toast.info("Các mục đã chọn đã có trong danh sách");
      close();
    } catch {
      // The shared Query provider displays API errors.
    }
  });

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !pending) close();
      }}
    >
      <DialogContent
        showCloseButton={!pending}
        className="flex max-h-[calc(100dvh-2rem)] flex-col gap-0 overflow-hidden p-0 sm:max-w-md"
      >
        <DialogHeader className="shrink-0 border-b px-5 py-4 pr-12">
          <DialogTitle className="text-xl font-semibold text-foreground">
            {action.kind === "add" ? "Thêm khóa học" : "Lưu vào danh sách phát"}
          </DialogTitle>
          <DialogDescription>Chọn các mục muốn thêm vào danh sách phát này.</DialogDescription>
        </DialogHeader>
        <form className="flex min-h-0 flex-1 flex-col" onSubmit={submit}>
          <DialogBody className="space-y-3 px-4 py-3 sm:px-5">
            <Input
              aria-label={
                action.kind === "add" ? "Tìm khóa học" : "Tìm danh sách phát"
              }
              placeholder={
                action.kind === "add" ? "Tìm khóa học…" : "Tìm danh sách phát…"
              }
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
            {picker.isLoading && (
              <LibrarySkeleton variant="picker" label="Đang tải lựa chọn…" />
            )}
            {picker.isError && !picker.data && (
              <LibraryError
                compact
                title="Không tải được danh sách lựa chọn"
                retry={() => void picker.refetch()}
                busy={picker.isFetching}
              />
            )}
            {picker.isPending && !picker.isLoading && (
              <LibraryState
                compact
                icon={LogIn}
                title="Đăng nhập để tiếp tục"
              />
            )}
            {picker.isSuccess &&
              !options.length &&
              (search.trim() ? (
                <LibraryState
                  compact
                  icon={SearchX}
                  title="Không tìm thấy mục phù hợp"
                  action={
                    <Button
                      type="button"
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
              ) : (
                <LibraryState
                  compact
                  icon={action.kind === "add" ? BookOpen : ListVideo}
                  title={
                    action.kind === "add"
                      ? "Chưa có khóa học đã ghi danh"
                      : action.exclude
                        ? "Không có danh sách phát khác"
                        : "Bạn chưa tạo danh sách phát nào"
                  }
                  description={
                    action.kind === "save"
                      ? "Bạn có thể tạo danh sách phát ngay bên dưới."
                      : undefined
                  }
                />
              ))}
            <div className="divide-y">
              {options.map((option) => {
                const selected = chosen.includes(option.id);
                return (
                  <label
                    key={option.id}
                    className="flex cursor-pointer items-center gap-3 rounded-lg px-2 py-3 transition-colors hover:bg-muted focus-within:ring-2 focus-within:ring-ring"
                  >
                    <span className="aspect-video w-20 shrink-0 overflow-hidden rounded-md sm:w-24">
                      <MediaThumbnail customUrl={option.thumbnail} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="line-clamp-2 font-medium">
                        {option.title}
                      </span>
                      {action.kind === "save" && (
                        <span className="block text-xs text-muted-foreground">
                          Riêng tư
                        </span>
                      )}
                    </span>
                    <input
                      type="checkbox"
                      className="sr-only"
                      checked={selected}
                      disabled={pending}
                      onChange={(event) => {
                        form.setValue(
                          "ids",
                          event.target.checked
                            ? [...chosen, option.id]
                            : chosen.filter((id) => id !== option.id),
                          { shouldValidate: true },
                        );
                      }}
                    />
                    <Bookmark
                      aria-hidden="true"
                      className={`size-5 shrink-0 ${selected ? "fill-primary text-primary" : "text-muted-foreground"}`}
                    />
                  </label>
                );
              })}
            </div>
            {picker.data && (
              <LibraryPagination
                page={page}
                totalPages={totalPages}
                disabled={pending}
                onChange={setPage}
                label="Phân trang bộ chọn"
              />
            )}
            {chosen.length > 0 && (
              <p className="text-sm text-muted-foreground">
                Đã chọn {chosen.length} mục
              </p>
            )}
            <FieldError errors={[form.formState.errors.ids]} />
          </DialogBody>
          <DialogFooter className="mx-0 mb-0 shrink-0 flex-col sm:flex-col">
            {action.kind === "save" && (
              <Button
                type="button"
                variant="secondary"
                className="h-10 w-full rounded-full"
                disabled={pending}
                onClick={() =>
                  open({ kind: "create", courseId: action.courseId })
                }
              >
                <Plus /> Danh sách phát mới
              </Button>
            )}
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                disabled={pending}
                onClick={close}
              >
                Hủy
              </Button>
              <Button type="submit" disabled={pending}>
                {pending ? "Đang lưu…" : "Lưu"}
              </Button>
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
