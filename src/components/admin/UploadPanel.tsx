"use client";

import { useState } from "react";
import { Button } from "@/ui/Button";

type UploadKind = "identity" | "ego";

const TITLE: Record<UploadKind, string> = {
  identity: "인격 (Identity)",
  ego: "E.G.O",
};

export const UploadPanel = ({ kind }: { kind: UploadKind }) => {
  const [jsonFile, setJsonFile] = useState<File | null>(null);
  const [images, setImages] = useState<File[]>([]);
  const [message, setMessage] = useState("");

  const handleUpload = async () => {
    if (!jsonFile) return setMessage("JSON 파일을 선택하세요.");
    try {
      JSON.parse(await jsonFile.text());
    } catch {
      return setMessage("올바른 JSON 형식이 아닙니다.");
    }
    // TODO: 업로드 대상(백엔드 API / R2) 확정 후 FormData 전송 연결
    setMessage(`검증 완료: JSON 1개, 이미지 ${images.length}개 (전송 미연결)`);
  };

  return (
    <section className="flex flex-col gap-4 rounded-lg border border-white/30 p-6">
      <h2 className="font-pretendard-bold text-xl">{TITLE[kind]}</h2>

      <label className="flex flex-col gap-1 text-sm">
        JSON 파일
        <input
          type="file"
          accept="application/json,.json"
          onChange={(e) => setJsonFile(e.target.files?.[0] ?? null)}
        />
      </label>

      <label className="flex flex-col gap-1 text-sm">
        이미지 파일 (여러 개 가능)
        <input
          type="file"
          accept="image/*"
          multiple
          onChange={(e) => {
            const picked = Array.from(e.target.files ?? []);
            // 재선택 시 덮어쓰지 않고 누적 (같은 이름+크기는 중복 제외)
            setImages((prev) => [
              ...prev,
              ...picked.filter(
                (f) => !prev.some((p) => p.name === f.name && p.size === f.size),
              ),
            ]);
            e.target.value = "";
          }}
        />
      </label>
      {images.length > 0 && (
        <ul className="flex flex-col gap-1 text-sm">
          {images.map((f, i) => (
            <li key={`${f.name}-${f.size}`} className="flex gap-2">
              <span className="truncate">{f.name}</span>
              <button
                type="button"
                onClick={() => setImages((prev) => prev.filter((_, j) => j !== i))}
                aria-label={`${f.name} 제거`}
              >
                ✕
              </button>
            </li>
          ))}
        </ul>
      )}

      <Button onClick={handleUpload} className="self-start">
        업로드
      </Button>
      {message && <p className="text-sm">{message}</p>}
    </section>
  );
};
