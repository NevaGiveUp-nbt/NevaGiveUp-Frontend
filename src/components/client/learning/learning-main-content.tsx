"use client";
import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Circle, FileText, Link as LinkIcon, BarChart3, ChevronLeft, ChevronRight, NotebookText } from 'lucide-react';
import type { LessonCompletionResponse, LessonContentResponse, LessonTypeResponse, SectionTypeResponse } from '@/types/learning/learning.type';
import { LessonVideoPlayer, VideoPlayerHandle } from './lesson-video-player';
import { LessonContentTab } from './components/lesson-content-tab';
import { LessonResourcesTab } from './components/lesson-resources-tab';
import { SectionProgressTab, type SectionProgressItem } from './components/section-progress-tab';
import { Button } from '@/components/ui/button';
import { NotesPanel } from './components/lesson-notes-tab';



interface LearningMainContentProps {
    slug: string;
    activeSection: SectionTypeResponse;
    activeLesson: LessonTypeResponse;
    progressSections: SectionProgressItem[];
    lessonContent: LessonContentResponse['lesson'];
    isContentPending: boolean;
    isToggling: boolean;
    onToggleCompletion: (complete: boolean) => Promise<LessonCompletionResponse | null>;
    onSaveProgress: (lessonId: number, position: number) => void;
    onDownloadResource: (lessonId: number, resourceId: number) => void;
    isDownloading: boolean;
    navigation?: LessonContentResponse['navigation'];
    onSelectLesson: (lessonId: number) => void;
}

const LESSON_TABS = [
    { id: 'content', label: 'Nội dung bài học', icon: FileText },
    { id: 'resources', label: 'Tài nguyên & Code', icon: LinkIcon },
    { id: 'analytics', label: 'Tiến độ theo chương', icon: BarChart3 },
    { id: 'note', label: 'Ghi chú của tôi', icon: NotebookText },
] as const;

const lessonActionClass = "h-full min-h-10 min-w-0 gap-1.5 whitespace-normal px-1.5 py-2 text-center text-xs font-semibold leading-snug @min-[25rem]:px-3";

//overlay để tự động chuyển bài tiếp theo
function AutoNextOverlay({ title, seconds = 5, onConfirm, onCancel }: {
    title: string;
    seconds?: number;
    onConfirm: () => void;
    onCancel: () => void;
}) {
    const [left, setLeft] = useState(seconds);

    useEffect(() => {
        if (left <= 0) {
            onConfirm();
            return;
        }
        const t = setTimeout(() => setLeft(l => l - 1), 1000);
        return () => clearTimeout(t)

    }, [left])

    return (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-slate-950/85 p-4 text-center">
            <p className="text-xs text-slate-300">Bài tiếp theo</p>
            <p className="line-clamp-2 text-base font-semibold text-slate-50">{title}</p>
            <p className="text-sm text-slate-50">Tự chuyển sau {left}s</p>
            <div className="flex gap-2">
                <Button size="sm" variant='outline' onClick={onCancel}>Ở lại</Button>
                <Button size="sm" className='cursor-pointer' onClick={onConfirm}>Chuyển ngay</Button>
            </div>
        </div>
    );
}

export function LearningMainContent({ slug, activeLesson, activeSection, progressSections, lessonContent, isContentPending, isToggling, onToggleCompletion, onSaveProgress, onDownloadResource, isDownloading, navigation, onSelectLesson }: LearningMainContentProps) {
    const [activeTab, setActiveTab] = useState<(typeof LESSON_TABS)[number]['id']>('content');
    //tiến lùi video
    const prev = navigation?.prevLesson ?? null;
    const next = navigation?.nextLesson ?? null;
    const goToLesson = (lessonId: number) => {
        onSelectLesson(lessonId);
        window.scrollTo({ top: 0, behavior: 'smooth' });   // kéo lên đầu để thấy video bài mới
    };
    const [autoNextFromLessonId, setAutoNextFromLessonId] =
        useState<number | null>(null);

    const playerApiRef = useRef<VideoPlayerHandle | null>(null);
    const hasVideo = !!lessonContent?.videoId;
    const handleSeek = (sec: number) => {
        playerApiRef.current?.seekTo(sec);
        window.scrollTo({ top: 0, behavior: 'smooth' }); // kéo lên để thấy video
    }

    const showAutoNext = autoNextFromLessonId === activeLesson.id;
    useEffect(() => { setAutoNextFromLessonId(null); }, [activeLesson.id]);

    //xử lý bấm ghi chú thì nhảy tới video được trỏ: 2 trường hợp: 1 là cùng bài thì nhảy thẳng, 2 là khác bài thì phải làm theo thứ tự sau
    const pendingSeekRef = useRef<{ lessonId: number, sec: number } | null>(null); //1. ghi nhớ lát nữa tua tới bài đích
    //2.chuyển bài đích
    const handleOpenNote = (targetLessonId: number, sec: number | null) => {
        if (targetLessonId === activeLesson.id) {
            if (sec !== null) handleSeek(sec) // nhảy thẳng
            else window.scrollTo({ top: 0, behavior: 'smooth' });
            return;
        }
        pendingSeekRef.current = sec !== null ? { lessonId: targetLessonId, sec } : null;
        goToLesson(targetLessonId)
    };
    //3. tạo 1 player mới và đợi nó ready -> ready rồi thì lấy cái pending lúc nãy ghi nhớ ra dùng
    const handlePlayerReady = (readyLessonId: number) => {
        const pending = pendingSeekRef.current;
        if (!pending) return;
        pendingSeekRef.current = null; //dùng 1 lần: user đã đổi sang bài khác thì bỏ
        if (pending.lessonId !== readyLessonId) return;
        playerApiRef.current?.seekTo(pending.sec)
    }

    //xử lý tự động chuyển video khi kết thúc
    const handleVideoEnded = async () => {
        if (isToggling || showAutoNext) return;
        const endedLessonId = activeLesson.id;
        //chỉ đánh dấu khi chưa hoàn thành tránh bấm nhầm thành "bỏ hoàn thành"
        if (!activeLesson?.isCompleted) {
            const result = await onToggleCompletion(true);

            if (!result || result.courseProgress.justCompleted === true) {
                return;
            }
        }
        if (next) setAutoNextFromLessonId(endedLessonId);
    }
    return (
        <main className="@container flex min-w-0 flex-1 flex-col gap-4 transition-colors">
            {/* Frame Video YouTube */}
            <div className="w-full aspect-video bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-sm relative flex-shrink-0">
                {isContentPending ? (
                    <div className="absolute inset-0 animate-pulse bg-slate-800" />
                ) : lessonContent?.videoId ? (
                    <LessonVideoPlayer
                        key={lessonContent.id}
                        playerApiRef={playerApiRef}
                        videoId={lessonContent.videoId}
                        lessonId={lessonContent.id}
                        duration={lessonContent.duration}
                        startSeconds={lessonContent.lastPosition}
                        onSaveProgress={onSaveProgress}
                        onEnded={handleVideoEnded}
                        onReady={handlePlayerReady}
                    />
                ) : (
                    <div className="absolute inset-0 flex items-center justify-center text-sm text-slate-400">
                        Bài học này chưa có video
                    </div>
                )}
                {showAutoNext && next && (
                    <AutoNextOverlay
                        title={next.title}
                        seconds={5}
                        onConfirm={() => { setAutoNextFromLessonId(null); goToLesson(next.id) }}
                        onCancel={() => setAutoNextFromLessonId(null)}
                    />
                )}
            </div>

            <header className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-3 shadow-sm @min-[25rem]:p-5 @min-[42rem]:flex-row @min-[42rem]:items-center dark:border-slate-800 dark:bg-[#121212]">
                <div className="min-w-0 flex-1">
                    <span className="mb-2 inline-block max-w-full rounded-md border border-slate-200 bg-slate-100 px-2.5 py-1 text-xs font-medium wrap-anywhere text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                        Chương {activeSection.order}: {activeSection.title}
                    </span>
                    <h2 className="text-xl leading-snug font-bold wrap-anywhere text-slate-900 @min-[25rem]:text-2xl dark:text-slate-50">
                        {activeLesson.order}. {activeLesson.title}
                    </h2>
                </div>

                <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.7fr)_minmax(0,1fr)] gap-1.5 @min-[25rem]:gap-2 @min-[42rem]:flex @min-[42rem]:shrink-0">
                    <Button
                        type="button"
                        variant="outline"
                        disabled={!prev}
                        title={prev?.title}
                        onClick={() => prev && goToLesson(prev.id)}
                        className={lessonActionClass}
                    >
                        <ChevronLeft /> <span>Bài trước</span>
                    </Button>
                    <Button
                        type="button"
                        disabled={isToggling}
                        aria-pressed={activeLesson.isCompleted}
                        onClick={() => void onToggleCompletion(!activeLesson.isCompleted)}
                        className={`${lessonActionClass} shadow-sm ${activeLesson.isCompleted
                            ? "border-slate-900 bg-slate-900 text-slate-50 hover:bg-slate-800 dark:border-slate-50 dark:bg-slate-50 dark:text-slate-900 dark:hover:bg-slate-200"
                            : "border-slate-200 bg-white text-slate-900 hover:bg-slate-100 dark:border-slate-700 dark:bg-[#121212] dark:text-slate-50 dark:hover:bg-slate-800"
                            }`}
                    >
                        {activeLesson.isCompleted ? <CheckCircle2 /> : <Circle />}
                        <span>{activeLesson.isCompleted ? "Đã hoàn thành" : "Đánh dấu hoàn thành"}</span>
                    </Button>
                    <Button
                        type="button"
                        disabled={!next}
                        title={next?.title}
                        onClick={() => next && goToLesson(next.id)}
                        className={lessonActionClass}
                    >
                        <span>Bài sau</span> <ChevronRight />
                    </Button>
                </div>
            </header>

            <section aria-label="Chi tiết bài học" className="flex min-w-0 flex-col gap-4 rounded-xl border border-slate-200 bg-white p-3 shadow-sm @min-[25rem]:p-5 dark:border-slate-800 dark:bg-[#121212]">
                <div role="group" aria-label="Các mục bài học" className="grid w-full grid-cols-4 gap-1 rounded-lg border border-slate-200/60 bg-slate-100/80 p-1 dark:border-slate-700/60 dark:bg-slate-800/80">
                    {LESSON_TABS.map(({ id, label, icon: Icon }) => (
                        <button
                            key={id}
                            type="button"
                            aria-pressed={activeTab === id}
                            onClick={() => setActiveTab(id)}
                            className={`flex min-w-0 cursor-pointer flex-col items-center justify-center gap-1 rounded-md px-0.5 py-2 text-center text-xs leading-tight font-medium transition-colors @min-[36rem]:flex-row @min-[36rem]:gap-1.5 @min-[36rem]:px-2 ${activeTab === id
                                ? 'bg-white text-slate-950 shadow-sm dark:bg-[#202020] dark:text-slate-50'
                                : 'text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-slate-50'
                                }`}
                        >
                            <Icon className="size-3.5 shrink-0" />
                            <span className="min-w-0 wrap-anywhere">{label}</span>
                        </button>
                    ))}
                </div>

                {/* Tab Content Views */}
                <div className="min-h-[160px]">

                    {activeTab === 'content' && (
                        <LessonContentTab html={lessonContent?.content} isContentPending={isContentPending} />
                    )}

                    {activeTab === 'resources' && (
                        <LessonResourcesTab
                            lessonContent={lessonContent}
                            isContentPending={isContentPending}
                            isDownloading={isDownloading}
                            onDownloadResource={onDownloadResource}
                        />
                    )}

                    {activeTab === 'analytics' && (
                        <SectionProgressTab sections={progressSections} onSelectLesson={goToLesson} />
                    )}

                    {activeTab === 'note' && (
                        <NotesPanel
                            slug={slug}
                            lessonId={activeLesson.id}
                            hasVideo={hasVideo}
                            getCurrentTime={() => playerApiRef.current?.getCurrentTime() ?? null}
                            onSeek={handleSeek}
                            onOpenNote={handleOpenNote}
                        />
                    )}
                </div>
            </section>
        </main>
    );
}
