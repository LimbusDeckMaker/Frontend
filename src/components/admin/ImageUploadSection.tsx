"use client";

import { useState } from "react";
import sinnersData from "@/constants/sinners.json";
import { Button } from "@/ui/Button";
import { ADMIN_API, type UploadKind } from "./adminApi";
import { findColumnConflicts, getImageColumn } from "./imageColumn";

interface ImageUploadResponse {
  uploaded: { file: string; column: string; url: string }[];
  failed: { file: string; reason: string }[];
  dbUpdated: boolean;
}

type Tone = "success" | "warn" | "error";
const TONE_CLASS: Record<Tone, string> = {
  success: "text-green-400",
  warn: "text-yellow-300",
  error: "text-red-400",
};

const errorHint = async (res: Response): Promise<string> => {
  const raw = (await res.text()).slice(0, 300);
  let message = raw;
  try {
    message = JSON.parse(raw).message ?? raw;
  } catch {
    // 본문이 JSON이 아니면 원문 사용
  }
  if (res.status === 404) return `항목을 찾을 수 없음 — ${message}`;
  if (res.status === 400 && message.includes("폴더"))
    return `JSON을 먼저 업로드하세요 — ${message}`;
  if (res.status === 500)
    return `서버 오류 (파일 크기 초과일 수 있음) — ${message}`;
  return `업로드 실패 (${res.status}) ${message}`;
};

export const ImageUploadSection = ({ kind }: { kind: UploadKind }) => {
  const [sinner, setSinner] = useState(""); // engName
  const [nameEn, setNameEn] = useState("");
  const [images, setImages] = useState<File[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [result, setResult] = useState<{ tone: Tone; text: string } | null>(
    null,
  );
  const [report, setReport] = useState<ImageUploadResponse | null>(null);

  const unmatched = images.filter((f) => !getImageColumn(kind, f.name));
  const conflicts = findColumnConflicts(
    kind,
    images.map((f) => f.name),
  );
  const hasConflict = Object.keys(conflicts).length > 0;
  const canUpload =
    !isUploading &&
    sinner !== "" &&
    nameEn.trim() !== "" &&
    images.length > 0 &&
    unmatched.length === 0 &&
    !hasConflict;

  const handleUpload = async () => {
    setIsUploading(true);
    setResult(null);
    setReport(null);
    try {
      const body = new FormData();
      body.append(ADMIN_API.sinnerField, sinner);
      body.append(ADMIN_API.nameEnField, nameEn.trim());
      images.forEach((f) => body.append(ADMIN_API.imagesField, f));
      const res = await fetch(ADMIN_API.imagesUrl(kind), {
        method: "POST",
        body,
      });
      if (!res.ok) return setResult({ tone: "error", text: await errorHint(res) });

      const data: ImageUploadResponse = await res.json();
      setReport(data);
      const hasFailure = data.failed.length > 0 || !data.dbUpdated;
      setResult({
        tone: hasFailure ? "warn" : "success",
        text: `성공 ${data.uploaded.length}개 / 실패 ${data.failed.length}개${
          data.dbUpdated ? "" : " — DB 반영 실패"
        }`,
      });
    } catch (e) {
      // CORS 차단·서버 미기동 등 네트워크 오류
      setResult({
        tone: "error",
        text: `요청 실패: ${e instanceof Error ? e.message : "알 수 없는 오류"}`,
      });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="flex flex-col gap-4 border-t border-white/30 pt-4">
      <h3 className="font-pretendard-bold">이미지 업로드</h3>

      <label className="flex flex-col gap-1 text-sm">
        수감자
        <select
          value={sinner}
          onChange={(e) => setSinner(e.target.value)}
          className="w-fit rounded bg-white px-2 py-1 text-black"
        >
          <option value="">수감자 선택</option>
          {sinnersData.map((s) => (
            <option key={s.engName} value={s.engName}>
              {s.name}
            </option>
          ))}
        </select>
      </label>

      <label className="flex flex-col gap-1 text-sm">
        항목 영문명 (JSON의 name_en과 동일)
        <input
          type="text"
          value={nameEn}
          onChange={(e) => setNameEn(e.target.value)}
          className="w-full max-w-sm rounded bg-white px-2 py-1 text-black"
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
          {images.map((f, i) => {
            const column = getImageColumn(kind, f.name);
            return (
              <li key={`${f.name}-${f.size}`} className="flex gap-2">
                <span className="truncate">{f.name}</span>
                <span className={column ? "text-green-400" : "text-red-400"}>
                  {column ? `→ ${column}` : "⚠ 규칙에 맞지 않는 파일명"}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setImages((prev) => prev.filter((_, j) => j !== i))
                  }
                  aria-label={`${f.name} 제거`}
                >
                  ✕
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {unmatched.length > 0 && (
        <p className="text-xs text-red-400">
          규칙에 맞지 않는 파일이 있어 업로드할 수 없습니다. 제거하세요.
        </p>
      )}
      {hasConflict && (
        <p className="text-xs text-red-400">
          같은 컬럼으로 가는 파일이 있습니다:{" "}
          {Object.entries(conflicts)
            .map(([col, files]) => `${col} (${files.join(", ")})`)
            .join(" / ")}
        </p>
      )}
      <p className="text-xs text-yellow-300">
        같은 이름의 파일은 덮어씁니다. 업로드 전에 해당 항목의 JSON이 먼저
        업로드되어 있어야 합니다.
      </p>

      <Button onClick={handleUpload} disabled={!canUpload} className="self-start">
        {isUploading ? "업로드 중..." : "이미지 업로드"}
      </Button>

      {result && (
        <p className={`break-all text-sm ${TONE_CLASS[result.tone]}`}>
          {result.text}
        </p>
      )}
      {report && (
        <ul className="flex flex-col gap-1 break-all text-xs">
          {report.uploaded.map((u) => (
            <li key={u.file} className="text-green-400">
              ✓ {u.file} → {u.column}
            </li>
          ))}
          {report.failed.map((f) => (
            <li key={f.file} className="text-red-400">
              ✕ {f.file}: {f.reason}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
