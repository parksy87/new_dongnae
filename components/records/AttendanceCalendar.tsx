"use client";

import { useMemo } from "react";
import Card from "@/components/ui/Card";
import { Attendance } from "@/types";
import { getTodayDateString } from "@/lib/utils";
import { cn } from "@/lib/utils";

interface AttendanceCalendarProps {
  attendance: Attendance[];
  month?: Date;
}

export default function AttendanceCalendar({
  attendance,
  month = new Date(),
}: AttendanceCalendarProps) {
  const attendanceDates = useMemo(() => {
    return new Set(
      attendance.filter((a) => a.status).map((a) => a.date)
    );
  }, [attendance]);

  const today = getTodayDateString();
  const year = month.getFullYear();
  const monthIndex = month.getMonth();

  const firstDay = new Date(year, monthIndex, 1);
  const lastDay = new Date(year, monthIndex + 1, 0);
  const startDayOfWeek = firstDay.getDay();
  const daysInMonth = lastDay.getDate();

  const days: (number | null)[] = [];
  for (let i = 0; i < startDayOfWeek; i++) days.push(null);
  for (let i = 1; i <= daysInMonth; i++) days.push(i);

  const weekDays = ["일", "월", "화", "수", "목", "금", "토"];

  const getDateString = (day: number) =>
    `${year}-${String(monthIndex + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

  return (
    <Card className="mb-6">
      <h3 className="text-base font-bold text-secondary mb-4">
        {year}년 {monthIndex + 1}월
      </h3>
      <div className="grid grid-cols-7 gap-1 mb-2">
        {weekDays.map((d) => (
          <div
            key={d}
            className="text-center text-xs font-medium text-gray-500 py-1"
          >
            {d}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {days.map((day, index) => {
          if (day === null) {
            return <div key={`empty-${index}`} />;
          }

          const dateStr = getDateString(day);
          const isAttended = attendanceDates.has(dateStr);
          const isToday = dateStr === today;

          return (
            <div
              key={dateStr}
              className={cn(
                "aspect-square flex items-center justify-center rounded-xl",
                isToday && !isAttended && "ring-2 ring-primary/50"
              )}
            >
              {isAttended ? (
                <div
                  className="rotate-[-14deg] flex flex-col items-center justify-center w-[88%] h-[88%] rounded-full border-[2.5px] border-red-500/75 bg-red-500/10 ring-1 ring-red-500/30 ring-inset py-1"
                  aria-label="출석 완료"
                >
                  <span className="text-sm font-bold text-secondary leading-none">
                    {day}
                  </span>
                  <span className="text-[7px] font-black leading-none text-red-500/85 tracking-tight mt-0.5">
                    완료
                  </span>
                </div>
              ) : (
                <span className="text-sm font-medium text-gray-500">{day}</span>
              )}
            </div>
          );
        })}
      </div>
    </Card>
  );
}
