import { z } from "zod";
import { MAX_IMAGE_SIZE } from "@/constants/image.constants";

export const playlistImageTypes = ["image/jpeg", "image/png", "image/webp"];

export const coursePlaylistFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Vui lòng nhập tên danh sách phát")
    .max(100, "Tên danh sách phát tối đa 100 ký tự"),
  description: z.string().trim().max(500, "Mô tả tối đa 500 ký tự"),
  image: z
    .file()
    .min(1, "Tệp ảnh đang trống")
    .max(MAX_IMAGE_SIZE, "Ảnh bìa tối đa 5 MB")
    .mime(playlistImageTypes, "Vui lòng chọn ảnh JPG, PNG hoặc WebP")
    .nullable(),
});

export const playlistSelectionSchema = z.object({
  ids: z
    .array(z.uuid("Mã đã chọn không hợp lệ"))
    .min(1, "Vui lòng chọn ít nhất một mục"),
});

export type CoursePlaylistFormValues = z.infer<typeof coursePlaylistFormSchema>;
