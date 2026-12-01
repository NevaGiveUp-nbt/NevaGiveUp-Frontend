"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import { ConfirmModal } from "@/components/shared/data-table-confirm-modal";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  useCreateCoursePlaylist,
  useDeleteCoursePlaylist,
  useUpdateCoursePlaylist,
} from "@/hooks/useCoursePlaylists";
import {
  coursePlaylistFormSchema,
  playlistImageTypes,
  type CoursePlaylistFormValues,
} from "@/schemas/course-playlist.schema";
import { CloudinaryService } from "@/services/cloudinary";
import type { CoursePlaylist } from "@/types/learning/course-playlist.type";
import { MediaThumbnail } from "./media-thumbnail";

export function PlaylistFormDialog({
  playlist,
  courseId,
  close,
}: {
  playlist?: CoursePlaylist;
  courseId?: string;
  close: () => void;
}) {
  const form = useForm<CoursePlaylistFormValues>({
    resolver: zodResolver(coursePlaylistFormSchema),
    defaultValues: {
      title: playlist?.title ?? "",
      description: playlist?.description ?? "",
      image: null,
    },
  });
  const {
    register,
    control,
    formState: { errors, isSubmitting },
  } = form;
  const image = useWatch({ control, name: "image" });
  const [preview, setPreview] = useState<{ file: File; url: string }>();
  const [removeCover, setRemoveCover] = useState(false);
  const fileInput = useRef<HTMLInputElement | null>(null);
  const uploadedImage = useRef<{
    file: File;
    thumbnail: string;
    thumbnailPublicId: string;
  } | null>(null);
  const create = useCreateCoursePlaylist();
  const update = useUpdateCoursePlaylist();

  useEffect(() => {
    if (!preview) return;
    return () => URL.revokeObjectURL(preview.url);
  }, [preview]);

  async function submit({
    title,
    description,
    image,
  }: CoursePlaylistFormValues) {
    let cover: {
      thumbnail?: string | null;
      thumbnailPublicId?: string | null;
    } = removeCover ? { thumbnail: null, thumbnailPublicId: null } : {};

    if (image) {
      try {
        if (uploadedImage.current?.file !== image) {
          const { signature, timestamp, folder, apiKey } =
            await CloudinaryService.getPlaylistSignature();
          const body = new FormData();
          body.append("file", image);
          body.append("folder", folder);
          body.append("api_key", apiKey);
          body.append("timestamp", String(timestamp));
          body.append("signature", signature);
          const { secure_url, public_id } =
            await CloudinaryService.postImageToCloudinary(body);
          if (!secure_url || !public_id)
            throw new Error("Thiếu thông tin ảnh tải lên");
          uploadedImage.current = {
            file: image,
            thumbnail: secure_url,
            thumbnailPublicId: public_id,
          };
        }
        const { thumbnail, thumbnailPublicId } = uploadedImage.current;
        cover = { thumbnail, thumbnailPublicId };
      } catch {
        form.setError("image", {
          message: "Không tải được ảnh bìa. Vui lòng thử lại.",
        });
        return;
      }
    }

    const input = { title, description: description || null, ...cover };
    try {
      if (playlist) await update.mutateAsync({ id: playlist.id, input });
      else await create.mutateAsync({ ...input, initialCourseId: courseId });
      toast.success(
        playlist ? "Đã cập nhật danh sách phát" : "Đã tạo danh sách phát",
      );
      close();
    } catch {
      // The shared Query provider displays API errors.
    }
  }

  const coverUrl =
    (image && preview?.file === image ? preview.url : undefined) ??
    (removeCover ? null : playlist?.thumbnail);

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !isSubmitting) close();
      }}
    >
      <DialogContent
        showCloseButton={!isSubmitting}
        className="flex max-h-[calc(100dvh-2rem)] flex-col gap-0 overflow-hidden p-0 sm:max-w-md"
      >
        <DialogHeader className="shrink-0 border-b px-5 py-4 pr-12">
          <DialogTitle className="text-xl font-semibold text-foreground">
            {playlist ? "Sửa danh sách phát" : "Tạo danh sách phát"}  
          </DialogTitle>
          <DialogDescription>
            {playlist
              ? "Cập nhật thông tin và ảnh bìa của danh sách phát."
              : "Danh sách phát chỉ hiển thị trong thư viện của bạn."}
          </DialogDescription>
        </DialogHeader>
        <form
          onSubmit={(event) => {
            void form.handleSubmit(submit)(event);
          }}
          noValidate
          className="flex min-h-0 flex-1 flex-col"
        >
          <DialogBody className="p-5">
            <FieldGroup>
              <Field data-invalid={!!errors.title}>
                <FieldLabel htmlFor="playlist-title">Tên danh sách</FieldLabel>
                <Input
                  id="playlist-title"
                  {...register("title")}
                  aria-invalid={!!errors.title}
                  disabled={isSubmitting}
                />
                <FieldError errors={[errors.title]} />
              </Field>
              <Field data-invalid={!!errors.description}>
                <FieldLabel htmlFor="playlist-description">Mô tả</FieldLabel>
                <Textarea
                  id="playlist-description"
                  {...register("description")}
                  aria-invalid={!!errors.description}
                  disabled={isSubmitting}
                />
                <FieldError errors={[errors.description]} />
              </Field>
              <Controller
                name="image"
                control={control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="playlist-image">Ảnh bìa</FieldLabel>
                    <div className="aspect-video overflow-hidden rounded-xl">
                      <MediaThumbnail
                        customUrl={coverUrl}
                        title="Ảnh bìa danh sách phát"
                      />
                    </div>
                    <Input
                      id="playlist-image"
                      type="file"
                      accept={playlistImageTypes.join(",")}
                      ref={(element) => {
                        fileInput.current = element;
                        field.ref(element);
                      }}
                      onBlur={field.onBlur}
                      disabled={isSubmitting}
                      aria-invalid={fieldState.invalid}
                      onChange={(event) => {
                        const file = event.target.files?.[0] ?? null;
                        if (
                          file &&
                          coursePlaylistFormSchema.shape.image.safeParse(file)
                            .success
                        ) {
                          setPreview({ file, url: URL.createObjectURL(file) });
                        } else {
                          setPreview(undefined);
                        }
                        setRemoveCover(false);
                        field.onChange(file);
                      }}
                    />
                    <p className="text-xs text-muted-foreground">
                      JPG, PNG hoặc WebP, tối đa 5 MB.
                    </p>
                    <FieldError errors={[fieldState.error]} />
                    {(image || (coverUrl && playlist)) && (
                      <Button
                        type="button"
                        variant="outline"
                        className="self-start"
                        disabled={isSubmitting}
                        onClick={() => {
                          if (image) {
                            field.onChange(null);
                            setPreview(undefined);
                            if (fileInput.current) fileInput.current.value = "";
                          } else {
                            setRemoveCover(true);
                          }
                        }}
                      >
                        {image ? "Bỏ ảnh vừa chọn" : "Gỡ ảnh bìa tùy chỉnh"}
                      </Button>
                    )}
                  </Field>
                )}
              />
            </FieldGroup>
          </DialogBody>
          <DialogFooter className="mx-0 mb-0 shrink-0">
            <Button
              type="button"
              variant="outline"
              disabled={isSubmitting}
              onClick={close}
            >
              Hủy
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Đang lưu…" : playlist ? "Lưu" : "Tạo danh sách"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function DeletePlaylistDialog({
  playlist,
  close,
}: {
  playlist: CoursePlaylist;
  close: () => void;
}) {
  const remove = useDeleteCoursePlaylist();
  const router = useRouter();

  return (
    <ConfirmModal
      isOpen
      type="delete"
      title="Xóa danh sách phát?"
      description={`Xóa “${playlist.title}”? Các khóa học vẫn nằm trong thư viện của bạn.`}
      confirmText="Xóa"
      isLoading={remove.isPending}
      onClose={() => {
        if (!remove.isPending) close();
      }}
      onConfirm={() =>
        remove.mutate(playlist.id, {
          onSuccess: () => {
            toast.success("Đã xóa danh sách phát");
            close();
            router.replace("/my-learning/playlists");
          },
        })
      }
    />
  );
}
