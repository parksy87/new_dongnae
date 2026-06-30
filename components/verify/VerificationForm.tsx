"use client";

import { useState } from "react";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import PhotoUploader from "@/components/verify/PhotoUploader";
import {
  VERIFY_CATEGORIES,
  VERIFY_CATEGORY_LABELS,
} from "@/lib/constants";
import { toastError } from "@/stores/toastStore";
import type { VerificationFormData, WorkoutType } from "@/types";
import { cn, getTodayDateString } from "@/lib/utils";

interface VerificationFormProps {
  initial?: Partial<VerificationFormData>;
  onSubmit: (data: VerificationFormData) => void;
  submitLabel?: string;
  disabled?: boolean;
  showEditNotice?: boolean;
}

const defaultForm = (): VerificationFormData => ({
  title: "",
  category: "walking",
  date: getTodayDateString(),
  distance: 0,
  startTime: "09:00",
  endTime: "10:00",
  photos: [],
});

export default function VerificationForm({
  initial,
  onSubmit,
  submitLabel = "인증 등록",
  disabled = false,
  showEditNotice = true,
}: VerificationFormProps) {
  const [title, setTitle] = useState(initial?.title ?? defaultForm().title);
  const [category, setCategory] = useState<WorkoutType>(
    initial?.category ?? defaultForm().category
  );
  const [date, setDate] = useState(initial?.date ?? defaultForm().date);
  const [distanceM, setDistanceM] = useState(
    initial?.distance ? String(initial.distance) : ""
  );
  const [startTime, setStartTime] = useState(
    initial?.startTime ?? defaultForm().startTime
  );
  const [endTime, setEndTime] = useState(
    initial?.endTime ?? defaultForm().endTime
  );
  const [photos, setPhotos] = useState<string[]>(initial?.photos ?? []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim()) {
      toastError("제목을 입력해주세요.");
      return;
    }
    if (!date) {
      toastError("날짜를 선택해주세요.");
      return;
    }

    const distance = parseInt(distanceM, 10);
    if (!Number.isFinite(distance) || distance <= 0) {
      toastError("거리(m)를 입력해주세요. 예: 1500");
      return;
    }

    if (!startTime || !endTime) {
      toastError("시작·종료 시간을 입력해주세요.");
      return;
    }

    if (photos.length === 0) {
      toastError("사진을 1장 이상 첨부해주세요.");
      return;
    }

    onSubmit({
      title: title.trim(),
      category,
      date,
      distance,
      startTime,
      endTime,
      photos,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {showEditNotice && (
        <Card className="bg-primary/10 border border-primary/30 text-sm text-secondary leading-relaxed">
          <p className="font-bold mb-1">수정 안내</p>
          <p>
            승인 대기 중인 글만 수정할 수 있습니다. 관리자 승인 후에는
            변경할 수 없으니 문의하기를 이용해 주세요.
          </p>
        </Card>
      )}

      <div>
        <label className="text-sm font-bold text-secondary mb-2 block">
          제목 <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="예: 아침 산책 인증"
          maxLength={50}
          disabled={disabled}
          required
          className="w-full p-3 bg-gray rounded-xl text-secondary text-base focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-60"
        />
      </div>

      <div>
        <label className="text-sm font-bold text-secondary mb-2 block">
          카테고리 <span className="text-red-500">*</span>
        </label>
        <div className="grid grid-cols-3 gap-2">
          {VERIFY_CATEGORIES.map((key) => (
            <button
              key={key}
              type="button"
              disabled={disabled}
              onClick={() => setCategory(key)}
              className={cn(
                "py-3 rounded-xl text-sm font-semibold transition-colors",
                category === key
                  ? "bg-primary text-secondary"
                  : "bg-gray text-secondary hover:bg-gray-200",
                disabled && "opacity-60 cursor-not-allowed"
              )}
            >
              {VERIFY_CATEGORY_LABELS[key]}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-sm font-bold text-secondary mb-2 block">
            날짜 <span className="text-red-500">*</span>
          </label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            disabled={disabled}
            required
            className="w-full p-3 bg-gray rounded-xl text-secondary text-base focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-60"
          />
        </div>
        <div>
          <label className="text-sm font-bold text-secondary mb-2 block">
            거리 (m) <span className="text-red-500">*</span>
          </label>
          <input
            type="number"
            value={distanceM}
            onChange={(e) => setDistanceM(e.target.value)}
            placeholder="1500"
            min={1}
            step={1}
            disabled={disabled}
            required
            className="w-full p-3 bg-gray rounded-xl text-secondary text-base focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-60"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-sm font-bold text-secondary mb-2 block">
            시작 시간 <span className="text-red-500">*</span>
          </label>
          <input
            type="time"
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
            disabled={disabled}
            required
            className="w-full p-3 bg-gray rounded-xl text-secondary text-base focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-60"
          />
        </div>
        <div>
          <label className="text-sm font-bold text-secondary mb-2 block">
            종료 시간 <span className="text-red-500">*</span>
          </label>
          <input
            type="time"
            value={endTime}
            onChange={(e) => setEndTime(e.target.value)}
            disabled={disabled}
            required
            className="w-full p-3 bg-gray rounded-xl text-secondary text-base focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-60"
          />
        </div>
      </div>

      <PhotoUploader
        photos={photos}
        onChange={setPhotos}
        disabled={disabled}
        required
      />

      {!disabled && (
        <Button size="xl" fullWidth type="submit">
          {submitLabel}
        </Button>
      )}
    </form>
  );
}
