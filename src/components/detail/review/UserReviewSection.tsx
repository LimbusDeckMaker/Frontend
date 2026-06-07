"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import type { Post } from "@/types/index";
import type { ReviewTargetType } from "@/lib/board-cache";
import type { SortOrder } from "@/components/detail/identity/identityTab/sortOrderButton";
import ReviewInput from "./ReviewInput";
import UserReviewCard from "./UserReviewCard";

interface UserReviewSectionProps {
  targetType: ReviewTargetType;
  targetId: number;
  sortOrder: SortOrder;
}

// 인격/에고 공용 "유저 평가" 섹션 — 목록 조회/정렬/작성/좋아요/삭제를 캡슐화한다.
const UserReviewSection = ({
  targetType,
  targetId,
  sortOrder,
}: UserReviewSectionProps) => {
  const [posts, setPosts] = useState<Post[]>([]);

  const fetchPosts = useCallback(async () => {
    if (!Number.isFinite(targetId)) return;
    const res = await fetch(
      `/api/posts?target_type=${targetType}&identity_id=${targetId}`
    );
    if (res.ok) setPosts(await res.json());
  }, [targetType, targetId]);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  // 인기순: 좋아요 수 내림차순(동률이면 최신순) / 최신순: 작성일 내림차순
  const sortedPosts = useMemo(() => {
    return [...posts].sort((a, b) => {
      if (sortOrder === "인기순" && b.likes !== a.likes) {
        return b.likes - a.likes;
      }
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });
  }, [posts, sortOrder]);

  return (
    <div className="flex flex-col gap-2.5 sm:gap-[15px] px-2 sm:px-3 py-2">
      <ReviewInput
        targetType={targetType}
        targetId={targetId}
        onPosted={(post) => setPosts((prev) => [post, ...prev])}
      />
      {posts.length === 0 ? (
        <p className="text-primary-200 text-center text-sm py-4">
          아직 리뷰가 없습니다. 첫 번째 리뷰를 남겨보세요!
        </p>
      ) : (
        <div className="flex flex-col gap-2.5 sm:gap-[15px] max-h-[630px] overflow-y-auto pr-1 scrollbar-primary">
          {sortedPosts.map((post) => (
            <UserReviewCard
              key={post.id}
              post={post}
              onLikeToggle={(toggledId, likes, isLiked) =>
                setPosts((prev) =>
                  prev.map((p) =>
                    p.id === toggledId ? { ...p, likes, isLiked } : p
                  )
                )
              }
              onDeleted={(deletedId) =>
                setPosts((prev) => prev.filter((p) => p.id !== deletedId))
              }
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default UserReviewSection;
