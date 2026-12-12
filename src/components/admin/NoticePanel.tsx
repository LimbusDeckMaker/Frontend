"use client";

import { useState } from "react";
import { Button } from "@/ui/Button";
import { ADMIN_API } from "./adminApi";

const FIELD_CLASS =
  "rounded border border-white/30 bg-transparent px-2 py-1 text-white";

export const NoticePanel = () => {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(
    null,
  );

  const handleSubmit = async () => {
    if (!title.trim() || !content.trim())
      return setResult({ ok: false, text: "제목, 내용을 입력하세요." });

    setIsSending(true);
    setResult(null);
    try {
      const res = await fetch(ADMIN_API.noticeUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: title.trim(), content }),
      });
      if (!res.ok) {
        const detail = (await res.text()).slice(0, 300);
        return setResult({ ok: false, text: `실패 (${res.status}) ${detail}` });
      }
      setResult({ ok: true, text: "공지 등록 완료" });
      setTitle("");
      setContent("");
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
      <h2 className="font-pretendard-bold text-xl">공지 작성</h2>

      <label className="flex flex-col gap-1 text-sm">
        제목
        <input
          className={FIELD_CLASS}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        내용
        <textarea
          className={`${FIELD_CLASS} min-h-40`}
          value={content}
          onChange={(e) => setContent(e.target.value)}
        />
      </label>

      <Button onClick={handleSubmit} disabled={isSending} className="self-start">
        {isSending ? "전송 중..." : "공지 등록"}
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
