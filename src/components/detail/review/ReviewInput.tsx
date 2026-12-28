"use client";

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import type { Post } from "@/types/index";
import type { ReviewTargetType } from "@/lib/boardCache";
import { createPost } from "@/api/postsApi";
import { ApiError } from "@/api/fetchClient";
import { useAuth } from "@/hooks/useAuth";
import { trackEvent } from "@/lib/analytics";

interface ReviewInputProps {
  targetType: ReviewTargetType;
  targetId: number;
  onPosted: (post: Post) => void;
}

const ReviewInput = ({ targetType, targetId, onPosted }: ReviewInputProps) => {
  const { isAuthenticated, isLoading, login } = useAuth();
  const [value, setValue] = useState("");

  const promptLogin = () => {
    toast.info("로그인 후 이용할 수 있어요.");
    login();
  };

  const { mutate: submitPost, isPending: isSubmitting } = useMutation({
    mutationFn: (content: string) =>
      createPost({
        content,
        identity_id: targetId,
        target_type: targetType,
      }),
    onSuccess: (post) => {
      // 서버 목록 캐시는 stale-while-revalidate 라 즉시 최신이 아니므로,
      // 생성 응답(Post)을 그대로 목록에 반영해 작성자에게 바로 보이게 한다.
      setValue("");
      onPosted(post);
      trackEvent("review_submit");
      toast.success("리뷰가 등록되었습니다.");
    },
    onError: (error) => {
      // 세션 만료 등으로 클라 가드를 통과한 경우의 2차 방어
      if (error instanceof ApiError && error.status === 401) {
        trackEvent("review_login_required", { action_name: "review_submit" });
        promptLogin();
        return;
      }
      trackEvent("action_error", { action_name: "review_submit" });
      toast.error("게시에 실패했습니다.");
    },
  });

  const handleSubmit = () => {
    // 미로그인 가드: API 호출 없이 로그인 유도
    if (!isAuthenticated) {
      // 로그인 확인 중에 누른 것은 비로그인 시도로 세지 않는다
      if (!isLoading) trackEvent("review_login_required", { action_name: "review_submit" });
      promptLogin();
      return;
    }

    const content = value.trim();
    if (!content || isSubmitting) return;

    submitPost(content);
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
          disabled={isSubmitting}
        />
      </div>
      <button
        type="button"
        onClick={handleSubmit}
        disabled={isSubmitting}
        className="h-8 px-3 sm:px-4 bg-primary-300 rounded-[5px] text-primary-100 font-sans text-sm sm:text-base leading-[21.8px] whitespace-nowrap flex-shrink-0 disabled:opacity-50"
      >
        게시하기
      </button>
    </div>
  );
};

export default ReviewInput;
