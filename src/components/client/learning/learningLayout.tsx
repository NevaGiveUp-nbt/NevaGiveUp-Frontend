"use client";
import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { LearningHeader } from './learning-header';
import { LearningSidebar } from './learning-sidebar';
import { LearningMainContent } from './learning-main-content';
import { useCourseForLearner, useCurriculum, useLessonContent, useDownloadResource, useSaveLessonProgress, useToggleLessonCompletion } from '@/hooks/useLearning';
import type { LessonCompletionResponse, SectionTypeResponse } from '@/types/learning/learning.type';
import type { SectionProgressItem } from './components/section-progress-tab';
import { CourseCompletionCard } from './components/completion-course/course-completion-card';
import { CourseCompletionDialog } from './components/completion-course/course-completion-dialog';

//Hiển thị đúng lesson đang học, nếu chưa học bài nào thì hiển thị bài đầu tiên, nếu đã học hết thì hiển thị bài cuối cùng
//Nếu có lastLessonId từ server, ưu tiên hiển thị bài đó
function getResumeLessonId(sections: SectionTypeResponse[], lastLessonId?: number | null) {
    const all = sections.flatMap(s => s.lessons);
    if (lastLessonId && all.some(l => l.id === lastLessonId)) return lastLessonId;
    return (all.find(l => !l.isCompleted) ?? all[all.length - 1])?.id ?? null;
}

export function LearningLayout({ slug }: { slug: string }) {
    const { data: courseForLearner, isPending: isPendingCourseForLearner } = useCourseForLearner(slug)
    const { data: curriculum, isPending: isPendingCurriculum } = useCurriculum(slug)

    //lấy data cho sidebar và content
    const sections: SectionTypeResponse[] = useMemo(() => curriculum?.sections ?? [], [curriculum]);
    const progressSections = useMemo<SectionProgressItem[]>(() => {
        return sections.map(({ id, title, order, lessons }) => {
            const totalLessons = lessons.length;
            const completedCount = lessons.filter(l => l.isCompleted).length;
            const firstIncompleteLesson = lessons.find((l) => !l.isCompleted)
            return {
                id,
                title,
                order,
                progress: {
                    totalLessons,
                    completedCount,
                    progressPercent: totalLessons === 0 ? 0 : Math.round((completedCount / totalLessons) * 100),
                    isSectionCompleted: totalLessons > 0 && completedCount === totalLessons,
                    firstIncompleteLessonId: firstIncompleteLesson?.id ?? null
                },
            }
        })
    }, [sections])
    const [activeLessonId, setActiveLessonId] = useState<number | null>(null);
    const [isSidebarVisible, setIsSidebarVisible] = useState(true);

    //chọn đúng bài đang học lần cuối
    useEffect(() => {
        if (activeLessonId == null && curriculum) {
            setActiveLessonId(getResumeLessonId(curriculum.sections, curriculum.lastLessonId));
        }
    }, [curriculum, activeLessonId]);

    const activeLessonData = useMemo(() => {
        for (const section of sections) {
            const lesson = section.lessons.find(l => l.id === activeLessonId);
            if (lesson) return { lesson, section };
        }
        return null;
    }, [activeLessonId, sections]);


    //lấy data content
    const { data: lessonContent, isPending: isPendingLessonContent } = useLessonContent(slug, activeLessonId)

    //save progress
    const { mutate: saveProgress, isPending: isPendingSaveProgress } = useSaveLessonProgress(slug)

    //toggle completion
    const { mutateAsync: toggleCompletion, isPending: isPendingToggleCompletion } = useToggleLessonCompletion(slug);

    //download resource
    const { mutate: downloadResource, isPending: isPendingDownload } = useDownloadResource();

    //useCallback(fn, [deps]): bắt thằng react giữ lại đúng 1 hàm trừ khi deps thay đổi 
    //(lessonId: number, position: number): tham số rời để truyền vào Lesson video player (react-youtube)
    const handleSaveProgress = useCallback(
        (lessonId: number, position: number) => saveProgress({ lessonId, position }),
        [saveProgress],
    );

    const handleDownloadResource = useCallback(
        (lessonId: number, resourceId: number) => downloadResource({ lessonId, resourceId }),
        [downloadResource],
    );

    const [completionFeedback, setCompletionFeedback] =
        useState<LessonCompletionResponse['courseProgress'] | null>(null);

    const firstLessonId = sections.find((section) => section.lessons.length > 0)?.lessons[0]?.id;
    const reviewFromStart = firstLessonId == null ? undefined : () => {
        setActiveLessonId(firstLessonId);
        setCompletionFeedback(null);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleToggleCompletion = async (complete: boolean) => {
        if (!activeLessonData || isPendingToggleCompletion) return null;
        try {
            const result = await toggleCompletion({ lessonId: activeLessonData.lesson.id, complete });
            if (result.courseProgress.justCompleted === true) {
                setCompletionFeedback(result.courseProgress)
            }
            return result;
        }
        catch {
            return null;
        }

    }

    return (
        <div className="container p-4 md:p-6  mx-auto min-h-screen flex flex-col gap-6 font-sans transition-colors">
            <LearningHeader
                courseData={courseForLearner?.course}
                isSidebarVisible={isSidebarVisible}
                isDataPending={isPendingCourseForLearner}
                toggleSidebar={() => setIsSidebarVisible(!isSidebarVisible)}
            />

            {courseForLearner?.enrollment.status === 'COMPLETED' && (
                <CourseCompletionCard
                    completedLessons={courseForLearner.completedLessons}
                    totalLessons={courseForLearner.totalLessons}
                    onReview={reviewFromStart}
                />
            )}

            {completionFeedback && (
                <CourseCompletionDialog
                    courseTitle={courseForLearner?.course.title}
                    completedLessons={completionFeedback.completedLessons}
                    totalLessons={completionFeedback.totalLessons}
                    onClose={() => setCompletionFeedback(null)}
                    onReview={reviewFromStart}
                />
            )}

            <div className="flex-1 flex flex-col md:flex-row gap-6">
                {activeLessonData ? (
                    <LearningMainContent
                        slug={slug}
                        activeLesson={activeLessonData.lesson}
                        activeSection={activeLessonData.section}
                        progressSections={progressSections}
                        lessonContent={lessonContent?.lesson}
                        isContentPending={isPendingLessonContent}
                        isToggling={isPendingToggleCompletion}
                        onToggleCompletion={handleToggleCompletion}
                        onSaveProgress={handleSaveProgress}
                        onDownloadResource={handleDownloadResource}
                        isDownloading={isPendingDownload}
                        navigation={lessonContent?.navigation}
                        onSelectLesson={setActiveLessonId}
                    />
                ) : (
                    <main className="flex-1">
                        <div className="w-full aspect-video rounded-xl bg-slate-200 dark:bg-slate-800 animate-pulse" />
                    </main>
                )}

                {isSidebarVisible && (
                    <LearningSidebar
                        isDataPending={isPendingCurriculum}
                        sections={sections}
                        activeSectionId={activeLessonData?.section.id ?? null}
                        activeLessonId={activeLessonId}
                        onSelectLesson={setActiveLessonId}
                    />
                )}
            </div>
        </div>
    );
}
