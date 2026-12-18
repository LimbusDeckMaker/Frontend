"use client";

import { useState } from "react";
import { Button } from "@/ui/Button";
import {
  ADMIN_API,
  buildTierBody,
  type TierInput,
  type TierType,
} from "./adminApi";

const TITLE: Record<TierType, string> = {
  reroll: "티어 등록 - 리롤 (reroll)",
  keyword: "티어 등록 - 키워드 (keyword)",
};

const INPUT_CLASS =
  "rounded border border-white/30 bg-transparent px-2 py-1 text-white";

export const TierPanel = ({ tierType }: { tierType: TierType }) => {
  const [input, setInput] = useState<TierInput>({
    season: "",
    identityId: "",
    grade: "",
  });
  const [isSending, setIsSending] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(
    null,
  );
  const isReroll = tierType === "reroll";

  const handleChange =
    (key: keyof TierInput) => (e: React.ChangeEvent<HTMLInputElement>) =>
      setInput((prev) => ({ ...prev, [key]: e.target.value }));

  const handleSubmit = async () => {
    const id = Number(input.identityId);
    if (!input.season.trim() || !Number.isInteger(id) || id <= 0)
      return setResult({ ok: false, text: "season, identityId를 확인하세요." });
    if (isReroll && !input.grade.trim())
      return setResult({ ok: false, text: "grade를 입력하세요." });

    setIsSending(true);
    setResult(null);
    try {
      const res = await fetch(ADMIN_API.tierUrl(tierType), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(buildTierBody(tierType, input)),
      });
      if (!res.ok) {
        const detail = (await res.text()).slice(0, 300);
        return setResult({ ok: false, text: `실패 (${res.status}) ${detail}` });
      }
      setResult({ ok: true, text: `등록 완료 (${res.status})` });
    } catch (e) {
      setResult({
        ok: false,
        text: `요청 실패: ${e instanceof Error ? e.message : "알 수 없는 오류"}`,
      });
    } finally {
      setIsSending(false);
    }
  };

  return (
    <section className="flex flex-col gap-4 rounded-lg border border-white/30 p-6">
      <h2 className="font-pretendard-bold text-xl">{TITLE[tierType]}</h2>

      <label className="flex flex-col gap-1 text-sm">
        season
        <input
          className={INPUT_CLASS}
          value={input.season}
          onChange={handleChange("season")}
        />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        identityId
        <input
          className={INPUT_CLASS}
          inputMode="numeric"
          value={input.identityId}
          onChange={handleChange("identityId")}
        />
      </label>
      {isReroll && (
        <label className="flex flex-col gap-1 text-sm">
          grade
          <input
            className={INPUT_CLASS}
            value={input.grade}
            onChange={handleChange("grade")}
          />
        </label>
      )}

      <Button onClick={handleSubmit} disabled={isSending} className="self-start">
        {isSending ? "전송 중..." : "POST"}
      </Button>
      {result && (
        <p
          className={`break-all text-sm ${result.ok ? "text-green-400" : "text-red-400"}`}
        >
          {result.text}
        </p>
      )}
    </section>
  );
};
