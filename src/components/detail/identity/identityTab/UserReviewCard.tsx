"use client";

import Image from "next/image";
import { useState } from "react";
import { FaThumbsUp, FaRegThumbsUp } from "react-icons/fa";
import type { Post } from "@/types/index";

interface UserReviewCardProps {
  post: Post;
  onDelete?: (id: string) => void;
  onEdit?: (id: string, newContent: string) => void;
  onLikeToggle?: (id: string, likes: number, isLiked: boolean) => void;
}

const formatDate = (date: string) =>
  new Date(date)
    .toLocaleDateString("ko-KR", { year: "numeric", month: "2-digit", day: "2-digit" })
    .replace(/\. /g, ".")
    .replace(/\.$/, "");

const UserReviewCard = ({ post, onDelete, onEdit, onLikeToggle }: UserReviewCardProps) => {
  const [editing, setEditing] = useState(false);
  const [editValue, setEditValue] = useState(post.content);
  const [saving, setSaving] = useState(false);
  const [liking, setLiking] = useState(false);

  const handleLike = async () => {
    if (liking) return;
    setLiking(true);
    try {
      const res = await fetch(`/api/posts/${post.id}/like`, { method: "POST" });
      if (res.ok) {
        const { likes, isLiked } = await res.json();
        onLikeToggle?.(post.id, likes, isLiked);
      }
    } finally {
      setLiking(false);
    }
  };

  const handleSave = async () => {
    if (!editValue.trim() || !onEdit) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/posts/${post.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: editValue.trim() }),
      });
      if (res.ok) {
        onEdit(post.id, editValue.trim());
        setEditing(false);
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!onDelete) return;
    if (!window.confirm("이 리뷰를 삭제하시겠습니까?")) return;
    const res = await fetch(`/api/posts/${post.id}`, { method: "DELETE" });
    if (res.ok) onDelete(post.id);
  };

  return (
    <div className="relative w-full h-[200px] rounded-[5px] overflow-hidden flex-shrink-0">
      {/* 그라디언트 오버레이 */}
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(58,39,22,1)_0%,rgba(58,39,22,0)_100%)]" />

      {/* 컨텐츠 */}
      <div className="relative z-10 h-full flex flex-col justify-between px-2.5 sm:px-5 py-5 sm:py-[30px]">
        {/* 상단 행 */}
        <div className="flex justify-between items-center">
          {/* 프로필 + 유저명 */}
          <div className="flex items-center gap-[5px] sm:gap-[15px]">
            <div className="w-9 h-9 rounded-full bg-primary-450 overflow-hidden flex-shrink-0">
              {post.author.avatar_url ? (
                <Image
                  src={post.author.avatar_url}
                  alt={post.author.username}
                  width={36}
                  height={36}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-primary-400 flex items-center justify-center text-xs text-primary-200 font-bold">
                  {post.author.username[0]?.toUpperCase() ?? "?"}
                </div>
              )}
            </div>
            <span className="font-roboto text-primary-300 text-sm sm:text-[19px] leading-[22px] whitespace-nowrap">
              {post.author.username}
            </span>
          </div>

          {/* 본인 글 수정/삭제 + 좋아요 */}
          <div className="flex items-center gap-2">
            {post.isOwner && (
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={() => { setEditing(true); setEditValue(post.content); }}
                  className="text-xs text-primary-200 hover:text-primary-100 px-1.5 py-0.5 rounded bg-primary-450"
                >
                  수정
                </button>
                <button
                  type="button"
                  onClick={handleDelete}
                  className="text-xs text-red-400 hover:text-red-300 px-1.5 py-0.5 rounded bg-primary-450"
                >
                  삭제
                </button>
              </div>
            )}
            <button
              type="button"
              onClick={handleLike}
              disabled={liking}
              aria-pressed={post.isLiked}
              aria-label="좋아요"
              className="flex items-center gap-1.5 sm:gap-2.5 disabled:opacity-50"
            >
              <span className="font-roboto text-primary-200 text-sm sm:text-[19px] text-right leading-[21px] whitespace-nowrap">
                {post.likes}
              </span>
              {post.isLiked ? (
                <FaThumbsUp className="text-primary-200 text-xl sm:text-2xl flex-shrink-0" />
              ) : (
                <FaRegThumbsUp className="text-primary-200 text-xl sm:text-2xl flex-shrink-0" />
              )}
            </button>
          </div>
        </div>

        {/* 리뷰 내용 또는 인라인 수정 폼 */}
        {editing ? (
          <div className="flex gap-2">
            <input
              type="text"
              value={editValue}
              onChange={(e) => setEditValue(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSave()}
              className="flex-1 min-w-0 bg-primary-450 text-white text-sm rounded px-2 py-1 outline-none border border-primary-300"
              autoFocus
            />
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="text-xs px-2 py-1 bg-primary-300 text-primary-100 rounded disabled:opacity-50"
            >
              저장
            </button>
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="text-xs px-2 py-1 bg-primary-450 text-primary-200 rounded"
            >
              취소
            </button>
          </div>
        ) : (
          <p className="font-roboto font-normal text-white text-sm sm:text-base leading-[17px] sm:leading-[19px] line-clamp-2">
            {post.content}
          </p>
        )}

        {/* 하단 행 */}
        <div className="flex justify-end">
          <span className="font-roboto medium text-primary-300 text-sm sm:text-[19px] leading-[22px] whitespace-nowrap">
            {formatDate(post.created_at)}
          </span>
        </div>
      </div>
    </div>
  );
};

export default UserReviewCard;
