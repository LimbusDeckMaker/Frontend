"use client";

import Image from "next/image";
import { useState } from "react";
import { FaThumbsUp, FaRegThumbsUp } from "react-icons/fa";

export interface UserReviewCardProps {
  id: string;
  profileImage?: string;
  username: string;
  score: number;
  content: string;
  date: string;
  backgroundImage?: string;
  isOwner?: boolean;
  onDelete?: (id: string) => void;
  onEdit?: (id: string, newContent: string) => void;
}

const UserReviewCard = ({
  id,
  profileImage,
  username,
  score,
  content,
  date,
  backgroundImage,
  isOwner,
  onDelete,
  onEdit,
}: UserReviewCardProps) => {
  const [liked, setLiked] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editValue, setEditValue] = useState(content);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!editValue.trim() || !onEdit) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/posts/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: editValue.trim() }),
      });
      if (res.ok) {
        onEdit(id, editValue.trim());
        setEditing(false);
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!onDelete) return;
    const confirmed = window.confirm("이 리뷰를 삭제하시겠습니까?");
    if (!confirmed) return;
    const res = await fetch(`/api/posts/${id}`, { method: "DELETE" });
    if (res.ok) onDelete(id);
  };

  return (
    <div className="relative w-full h-[200px] rounded-[5px] overflow-hidden flex-shrink-0">
      {/* 배경 이미지 */}
      {backgroundImage && (
        <div
          className="absolute inset-0 bg-no-repeat bg-right bg-cover"
          style={{ backgroundImage: `url(${backgroundImage})` }}
        />
      )}
      {/* 그라디언트 오버레이 */}
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(58,39,22,1)_0%,rgba(58,39,22,0)_100%)]" />

      {/* 컨텐츠 */}
      <div className="relative z-10 h-full flex flex-col justify-between px-2.5 sm:px-5 py-5 sm:py-[30px]">
        {/* 상단 행 */}
        <div className="flex justify-between items-center">
          {/* 프로필 + 유저명 */}
          <div className="flex items-center gap-[5px] sm:gap-[15px]">
            <div className="w-9 h-9 rounded-full bg-primary-450 overflow-hidden flex-shrink-0">
              {profileImage ? (
                <Image
                  src={profileImage}
                  alt={username}
                  width={36}
                  height={36}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-primary-400" />
              )}
            </div>
            <span className="font-roboto text-primary-300 text-sm sm:text-[19px] leading-[22px] whitespace-nowrap">
              {username}
            </span>
          </div>
          {/* 점수 + 본인 액션 버튼 */}
          <div className="flex items-center gap-2">
            {isOwner && (
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={() => { setEditing(true); setEditValue(content); }}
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
              onClick={() => setLiked((prev) => !prev)}
              aria-pressed={liked}
              aria-label="좋아요"
              className="flex items-center gap-1.5 sm:gap-2.5"
            >
              <span className="font-roboto text-primary-200 text-sm sm:text-[19px] text-right leading-[21px] whitespace-nowrap">
                {score}
              </span>
              {liked ? (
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
            {content}
          </p>
        )}

        {/* 하단 행 */}
        <div className="flex justify-end">
          <span className="font-roboto medium text-primary-300 text-sm sm:text-[19px] leading-[22px] whitespace-nowrap">
            {date}
          </span>
        </div>
      </div>
    </div>
  );
};

export default UserReviewCard;
