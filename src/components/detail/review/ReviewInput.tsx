"use client";

import { useState } from "react";
import { useSession, signIn } from "next-auth/react";
import { toast } from "sonner";
import type { Post } from "@/types/index";
import type { ReviewTargetType } from "@/lib/board-cache";

interface ReviewInputProps {
  targetType: ReviewTargetType;
  targetId: number;
  onPosted: (post: Post) => void;
}

const ReviewInput = ({ targetType, targetId, onPosted }: ReviewInputProps) => {
  const { status } = useSession();
  const [value, setValue] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const promptLogin = () => {
    toast.info("로그인 후 이용할 수 있어요.");
    signIn("discord");
  };

  const handleSubmit = async () => {
    // 미로그인 가드: API 호출 없이 로그인 유도
    if (status !== "authenticated") {
      promptLogin();
      return;
    }

    if (!value.trim()) return;

    setSubmitting(true);
    try {
      const res = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content: value.trim(),
          identity_id: targetId,
          target_type: targetType,
        }),
      });
      if (res.ok) {
        // 서버 목록 캐시는 stale-while-revalidate 라 즉시 최신이 아니므로,
        // 생성 응답(Post)을 그대로 목록에 반영해 작성자에게 바로 보이게 한다.
        const post: Post = await res.json();
        setValue("");
        onPosted(post);
      } else if (res.status === 401) {
        // 세션 만료 등으로 클라 가드를 통과한 경우의 2차 방어
        promptLogin();
      } else {
        toast.error("게시에 실패했습니다.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex gap-2 sm:gap-3 w-full">
      <div className="flex-1 min-w-0 bg-primary-450 rounded-[5px] h-8 flex items-center px-3">
        <input
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
          maxLength={300}
          placeholder="리뷰를 입력하세요"
          className="w-full text-primary-200 font-sans text-sm sm:text-base leading-[21.8px] bg-transparent border-none outline-none placeholder-primary-200"
          disabled={submitting}
        />
      </div>
      <button
        type="button"
        onClick={handleSubmit}
        disabled={submitting}
        className="h-8 px-3 sm:px-4 bg-primary-300 rounded-[5px] text-primary-100 font-sans text-sm sm:text-base leading-[21.8px] whitespace-nowrap flex-shrink-0 disabled:opacity-50"
      >
        게시하기
      </button>
    </div>
  );
};

export default ReviewInput;
