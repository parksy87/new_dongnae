"use client";

import Card from "@/components/ui/Card";
import { countWeeklyAttendance } from "@/lib/mockData";

interface AttendanceCardProps {
  isAttended: boolean;
  streak: number;
  weeklyAttendanceCount?: number;
  weeklyGoal: number;
}

export default function AttendanceCard({
  isAttended,
  streak,
  weeklyAttendanceCount = countWeeklyAttendance(),
  weeklyGoal,
}: AttendanceCardProps) {
  return (
    <Card className="mb-6 space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-gray-500 mb-1">오늘 출석</p>
          <p className="text-xl font-bold text-secondary">
            {isAttended ? (
              <span className="text-success">✅ 출석 완료</span>
            ) : (
              <span>아직 미출석</span>
            )}
          </p>
        </div>
        {streak > 0 && (
          <div className="bg-primary/20 px-4 py-2 rounded-2xl shrink-0">
            <p className="text-sm font-bold text-secondary">🔥 {streak}일 연속</p>
          </div>
        )}
      </div>

      <div>
        <div className="flex justify-between text-xs text-gray-500 mb-1">
          <span>이번 주 출석</span>
          <span>
            {weeklyAttendanceCount}/{weeklyGoal}일
          </span>
        </div>
        <div className="h-2 bg-gray rounded-full overflow-hidden">
          <div
            className="h-full bg-primary rounded-full transition-all"
            style={{
              width: `${Math.min(100, (weeklyAttendanceCount / weeklyGoal) * 100)}%`,
            }}
          />
        </div>
      </div>

      {!isAttended && (
        <div className="text-sm text-gray-600 bg-gray/60 rounded-xl p-3">
          <p className="font-medium text-secondary mb-1">출석 인증 안내</p>
          <p>인증하기 버튼으로 거리·시간을 기록해 주세요.</p>
          <p className="text-xs text-gray-500 mt-1">
            (2차: 그누보드 게시판 연동 예정)
          </p>
        </div>
      )}
    </Card>
  );
}
