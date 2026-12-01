"use client";

import Link from "next/link";
import {
  EllipsisVertical,
  Plus,
  Share2,
  Heart,
  ListVideo,
  BookOpen,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import type { MyLearningResponse } from "@/types/learning/learning.type";
import { useLibrary } from "./playlist-provider";

export function LibraryNav({
  active,
  playlistCount,
  courseCount,
}: {
  active: "courses" | "playlists";
  playlistCount?: number;
  courseCount?: number;
}) {
  const { open } = useLibrary();
  return (
    <header className="mb-6 space-y-7">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">
            Không gian học tập của tôi
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Quản lý tiến độ các khóa học đã ghi danh và sắp xếp lộ trình bằng
            danh sách phát.
          </p>
        </div>
        {active === "playlists" && (
          <Button onClick={() => open({ kind: "create" })}>
            <Plus />
            Tạo danh sách phát
          </Button>
        )}
      </div>
      <nav aria-label="Thư viện học tập" className="flex gap-6 border-b">
        {[
          {
            id: "courses",
            label: "Khóa học của tôi",
            count: courseCount,
            href: "/my-learning",
            icon: BookOpen,
          },
          {
            id: "playlists",
            label: "Danh sách phát",
            count: playlistCount,
            href: "/my-learning/playlists",
            icon: ListVideo,
          },
        ].map((t) => (
          <Link
            key={t.id}
            href={t.href}
            aria-current={active === t.id ? "page" : undefined}
            className="inline-flex items-center gap-2 border-b-2 border-transparent pb-3 text-sm font-semibold text-muted-foreground aria-[current=page]:border-foreground aria-[current=page]:text-foreground"
          >
            <t.icon size={16} />
            {t.label}
            {t.count !== undefined && (
              <span className="rounded-full bg-muted px-2 text-xs">
                {t.count}
              </span>
            )}
          </Link>
        ))}
      </nav>
    </header>
  );
}

export function Actions({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          aria-label={`Tùy chọn: ${title}`}
          variant="ghost"
          size="icon-lg"
          className="rounded-full"
        >
          <EllipsisVertical size={24} />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-50">
        {children}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function CourseMenu({ course }: { course: MyLearningResponse }) {
  const { open } = useLibrary();
  async function share() {
    const url = new URL(`/course/${course.slug}`, location.origin).href;
    try {
      if (navigator.share) await navigator.share({ title: course.title, url });
      else {
        await navigator.clipboard.writeText(url);
        toast.success("Đã sao chép liên kết khóa học");
      }
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError"))
        toast.error("Không thể chia sẻ liên kết");
    }
  }
  return (
    <Actions title={course.title}>
      <DropdownMenuItem
        onSelect={() => open({ kind: "save", courseId: course.courseId })}
      >
        <ListVideo />
        Lưu vào danh sách phát
      </DropdownMenuItem>
      <DropdownMenuItem onSelect={share}>
        <Share2 />
        Chia sẻ khóa học
      </DropdownMenuItem>
      <DropdownMenuItem disabled>
        <Heart />
        Yêu thích · Sắp có
      </DropdownMenuItem>
    </Actions>
  );
}
