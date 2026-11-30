"use client";
import { Play, Clock, X } from "lucide-react";
import { formatLessonDuration } from "@/lib/utils";

interface TimestampChipProps {
    seconds: number;
    onClick?: () => void;   // có → bấm để tua tới mốc
    onClear?: () => void;   // có → hiện nút bỏ mốc
}

export function TimestampChip({ seconds, onClick, onClear }: TimestampChipProps) {
    const label = formatLessonDuration(seconds);
    const Icon = onClick ? Play : Clock;
    const content = (
        <>
            <Icon className="h-3 w-3" />
            {label}
        </>
    );

    return (
        <span className="inline-flex items-center gap-1.5 rounded-md bg-indigo-50 px-2 py-1 ring-1 ring-inset ring-indigo-200/70 text-[11px] font-semibold tabular-nums text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300 dark:ring-indigo-500/30">
            {onClick ? (
                <button type="button" onClick={onClick} title="Chuyển tới mốc này" className="inline-flex cursor-pointer items-center gap-1">
                    {content}
                </button>
            ) : (
                <span className="inline-flex items-center gap-1">{content}</span>
            )}
            {onClear && (
                <button type="button" onClick={onClear} aria-label="Bỏ mốc thời gian" className="cursor-pointer text-slate-400 hover:text-destructive">
                    <X className="h-3 w-3" />
                </button>
            )}
        </span>
    );
}
