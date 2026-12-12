"use client";

import { useState } from "react";
import { Button } from "@/ui/Button";
import {
  ADMIN_API,
  formatFolderSummary,
  type FolderResult,
  type UploadKind,
  type UploadResponse,
} from "./adminApi";
import { ImageUploadSection } from "./ImageUploadSection";
import { LatestIds } from "./LatestIds";

type Tone = "success" | "warn" | "error";

const TONE_CLASS: Record<Tone, string> = {
  success: "text-green-400",
  warn: "text-yellow-300",
  error: "text-red-400",
};

const TITLE: Record<UploadKind, string> = {
  identity: "인격 (Identity)",
  ego: "E.G.O",
};

export const UploadPanel = ({ kind }: { kind: UploadKind }) => {
  const [jsonFile, setJsonFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [result, setResult] = useState<{
    tone: Tone;
    text: string;
    folders?: FolderResult;
  } | null>(null);

  const handleUpload = async () => {
    if (!jsonFile) return setResult({ tone: "error", text: "JSON 파일을 선택하세요." });
    try {
      JSON.parse(await jsonFile.text());
    } catch {
      return setResult({ tone: "error", text: "올바른 JSON 형식이 아닙니다." });
    }

    setIsUploading(true);
    setResult(null);
    try {
      const body = new FormData();
      body.append(ADMIN_API.jsonField, jsonFile);
      const res = await fetch(ADMIN_API.jsonUrl(kind), {
        method: "POST",
        body,
      });
      if (!res.ok) {
        const detail = (await res.text()).slice(0, 300);
        return setResult({
          tone: "error",
          text: `업로드 실패 (${res.status}) ${detail}`,
        });
      }
      const data: UploadResponse = await res.json();
      const info = `date: ${data.date} / key: ${data.key} / count: ${data.count}`;
      const folders = data.folders;
      setResult(
        data.uploaded && !data.loaded
          ? {
              tone: "warn",
              text: `R2 업로드는 됐지만 DB 적재 실패 — ${info}`,
              folders,
            }
          : { tone: "success", text: `업로드 완료 — ${info}`, folders },
      );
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
    <section className="flex flex-col gap-4 rounded-lg border border-white/30 p-6">
      <h2 className="font-pretendard-bold text-xl">{TITLE[kind]}</h2>
      <LatestIds kind={kind} />

      <label className="flex flex-col gap-1 text-sm">
        JSON 파일
        <input
          type="file"
          accept="application/json,.json"
          onChange={(e) => setJsonFile(e.target.files?.[0] ?? null)}
        />
      </label>
      <p className="text-xs text-yellow-300">
        오늘 날짜 데이터가 이미 있으면 덮어씁니다.
      </p>

      <Button
        onClick={handleUpload}
        disabled={isUploading}
        className="self-start"
      >
        {isUploading ? "업로드 중..." : "JSON 업로드"}
      </Button>
      {result && (
        <div className="flex flex-col gap-1 break-all text-sm">
          <p className={TONE_CLASS[result.tone]}>{result.text}</p>
          {result.folders && (
            <>
              <p className="text-white">{formatFolderSummary(result.folders)}</p>
              {result.folders.failed.length > 0 && (
                <div className={TONE_CLASS.warn}>
                  <p>
                    폴더 생성 실패 {result.folders.failed.length}건 (JSON/DB는
                    성공)
                  </p>
                  <ul className="list-disc pl-5">
                    {result.folders.failed.map((f) => (
                      <li key={f}>{f}</li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          )}
        </div>
      )}

      <ImageUploadSection kind={kind} />
    </section>
  );
};
