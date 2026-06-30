"use client";

import { useRef } from "react";
import { X, ImagePlus } from "lucide-react";
import { MAX_VERIFY_PHOTOS } from "@/lib/constants";
import { cn } from "@/lib/utils";

interface PhotoUploaderProps {
  photos: string[];
  onChange: (photos: string[]) => void;
  disabled?: boolean;
  required?: boolean;
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function PhotoUploader({
  photos,
  onChange,
  disabled = false,
  required = false,
}: PhotoUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;

    const remaining = MAX_VERIFY_PHOTOS - photos.length;
    const toAdd = files.slice(0, remaining);

    const dataUrls = await Promise.all(
      toAdd.map((f) => readFileAsDataUrl(f))
    );
    onChange([...photos, ...dataUrls]);
    e.target.value = "";
  };

  const removePhoto = (index: number) => {
    onChange(photos.filter((_, i) => i !== index));
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <label className="text-sm font-bold text-secondary">
          사진 첨부{required && <span className="text-red-500"> *</span>}
        </label>
        <span className="text-xs text-gray-500">
          {photos.length}/{MAX_VERIFY_PHOTOS}장
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {photos.map((src, index) => (
          <div
            key={`${src.slice(0, 32)}-${index}`}
            className="relative aspect-square rounded-xl overflow-hidden bg-gray"
          >
            <img
              src={src}
              alt={`첨부 ${index + 1}`}
              className="w-full h-full object-cover"
            />
            {!disabled && (
              <button
                type="button"
                onClick={() => removePhoto(index)}
                className="absolute top-1 right-1 p-1 rounded-full bg-black/50 text-white"
                aria-label="사진 삭제"
              >
                <X size={14} />
              </button>
            )}
          </div>
        ))}

        {photos.length < MAX_VERIFY_PHOTOS && !disabled && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className={cn(
              "aspect-square rounded-xl border-2 border-dashed border-gray-300",
              "flex flex-col items-center justify-center gap-1 text-gray-500",
              "hover:border-primary hover:text-secondary transition-colors"
            )}
          >
            <ImagePlus size={24} />
            <span className="text-xs font-medium">추가</span>
          </button>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={handleSelect}
        disabled={disabled}
      />

      <p className="text-xs text-gray-500 mt-2">
        JPG, PNG 등 이미지 파일 · 최대 {MAX_VERIFY_PHOTOS}장
        {required && " · 1장 이상 필수"}
      </p>
    </div>
  );
}
