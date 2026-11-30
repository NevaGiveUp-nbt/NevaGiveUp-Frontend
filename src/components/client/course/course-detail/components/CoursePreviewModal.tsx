import React from "react";
import { X } from "lucide-react";
import { usePreviewLesson } from "@/hooks/useLession";
import YouTube from "react-youtube";

interface CoursePreviewModalProps {
  isVideoModalOpen: boolean;
  setIsVideoModalOpen: (open: boolean) => void;
  slug: string;
  lessonId: number
}



export default function CoursePreviewModal({
  isVideoModalOpen,
  setIsVideoModalOpen,
  slug,
  lessonId
}: CoursePreviewModalProps) {
  const { data: previewLesson, isPending: isPreviewPending } = usePreviewLesson(slug, lessonId);
  const [videoError, setVideoError] = React.useState(false);
  if (!isVideoModalOpen) return null;

  if (isPreviewPending) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm transition-opacity">
        <div className="relative w-full max-w-3xl bg-zinc-950 border border-zinc-800 rounded-2xl overflow-hidden shadow-2xl">
          <div className="flex items-center justify-between p-4 border-b border-zinc-800 text-white">
            <h4 className="text-sm font-bold truncate">Loading...</h4>
            <button onClick={() => setIsVideoModalOpen(false)} className="w-8 h-8 rounded-full bg-zinc-900 hover:bg-zinc-800 flex items-center justify-center text-zinc-400 hover:text-white transition">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    )
  }

  if (!previewLesson?.videoId) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm transition-opacity">
        <div className="relative w-full max-w-3xl bg-zinc-950 border border-zinc-800 rounded-2xl overflow-hidden shadow-2xl">
          <div className="flex items-center justify-between p-4 border-b border-zinc-800 text-white">
            <h4 className="text-sm font-bold truncate">Video Not Found</h4>
            <button onClick={() => setIsVideoModalOpen(false)} className="w-8 h-8 rounded-full bg-zinc-900 hover:bg-zinc-800 flex items-center justify-center text-zinc-400 hover:text-white transition">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm transition-opacity">
      <div className="relative w-full max-w-3xl bg-zinc-950 border border-zinc-800 rounded-2xl overflow-hidden shadow-2xl">
        <div className="flex items-center justify-between p-4 border-b border-zinc-800 text-white">
          <h4 className="text-sm font-bold truncate">{previewLesson?.title}</h4>
          <button onClick={() => setIsVideoModalOpen(false)} className="w-8 h-8 rounded-full bg-zinc-900 hover:bg-zinc-800 flex items-center justify-center text-zinc-400 hover:text-white transition">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="relative aspect-video bg-black flex items-center justify-center text-white">
          {videoError ? (
            <p role="alert" className="px-4 text-center text-sm">
              Không thể phát video xem trước.
            </p>
          ) : (
            <YouTube
              key={previewLesson.videoId}
              videoId={previewLesson.videoId}
              title="Video xem trước"
              className="absolute inset-0"
              iframeClassName="h-full w-full border-0"
              opts={{ width: "100%", height: "100%" }}
              onError={() => setVideoError(true)}
            />
          )}
        </div>
      </div>
    </div>
  );
}
