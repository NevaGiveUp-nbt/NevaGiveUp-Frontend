import { NoteResponse } from "@/types/note/note.type";

export interface NoteLessonGroup {
    lessonId: number;
    title: string;
    order: number;
    notes: NoteResponse[];
}

export interface NoteSectionGroup {
    sectionId: number;
    title: string;
    order: number;
    lessons: NoteLessonGroup[];
}

// Backend đã sắp theo chương → bài → mốc video (scope = "lessons"),
// nên chỉ cần gom các phần tử liền kề cùng chương / cùng bài.
export function groupNotesBySection(items: NoteResponse[]): NoteSectionGroup[] {
    const sections: NoteSectionGroup[] = [];

    for (const note of items) {
        if (!note.lesson) continue;
        const { lesson } = note;

        let section = sections[sections.length - 1];
        if (!section || section.sectionId !== lesson.section.id) {
            section = {
                sectionId: lesson.section.id,
                title: lesson.section.title,
                order: lesson.section.order,
                lessons: [],
            };
            sections.push(section);
        }

        let group = section.lessons[section.lessons.length - 1];
        if (!group || group.lessonId !== lesson.id) {
            group = { lessonId: lesson.id, title: lesson.title, order: lesson.order, notes: [] };
            section.lessons.push(group);
        }
        group.notes.push(note);
    }

    return sections;
}