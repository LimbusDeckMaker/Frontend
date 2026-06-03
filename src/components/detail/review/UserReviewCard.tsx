"use client";

import Image from "next/image";
import { useState, useEffect } from "react";
import { useSession, signIn } from "next-auth/react";
import { FaThumbsUp, FaRegThumbsUp, FaCheck, FaTimes } from "react-icons/fa";
import { toast } from "sonner";
import type { Post } from "@/types/index";
import profanityWords from "@/constants/profanity.json";
import { isAdmin } from "@/constants/adminIds";
import { isReviewLiked, setReviewLiked } from "@/lib/reviewLikes";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/ui/Dialog";

interface UserReviewCardProps {
  post: Post;
  onLikeToggle?: (id: string, likes: number, isLiked: boolean) => void;
  onDeleted?: (id: string) => void;
}

const MAX_CONTENT_LENGTH = 300;

const filterProfanity = (text: string): string => {
  let result = text;
  for (const word of profanityWords) {
    const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(escaped, "gi");
    result = result.replace(regex, (match) => "!@#" + match.slice(1));
  }
  return result;
};

const truncateContent = (text: string): string =>
  text.length > MAX_CONTENT_LENGTH
    ? text.slice(0, MAX_CONTENT_LENGTH) + "..."
    : text;

const formatContent = (text: string): string =>
  filterProfanity(truncateContent(text));

const formatDate = (date: string) =>
  new Date(date)
    .toLocaleDateString("ko-KR", { year: "numeric", month: "2-digit", day: "2-digit" })
    .replace(/\. /g, ".")
    .replace(/\.$/, "");

const UserReviewCard = ({ post, onLikeToggle, onDeleted }: UserReviewCardProps) => {
  const { data: session, status } = useSession();
  const admin = isAdmin(session?.user?.id);
  const [liking, setLiking] = useState(false);
  const [reporting, setReporting] = useState(false);
  const [reportDialogOpen, setReportDialogOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  // 좋아요 여부는 서버가 모르므로 localStorage 로 판단(마운트 후 보정).
  // 좋아요 수는 부모(post.likes)가 소스 — 토글 시 부모에 갱신을 알린다.
  const [liked, setLiked] = useState(false);
  const [likes, setLikes] = useState(post.likes);

  useEffect(() => {
    setLiked(isReviewLiked(post.id));
  }, [post.id]);

  useEffect(() => {
    setLikes(post.likes);
  }, [post.likes]);

  const promptLogin = () => {
    toast.info("로그인 후 이용할 수 있어요.");
    signIn("discord");
  };

  const handleLike = async () => {
    if (liking) return;
    // 미로그인 가드
    if (status !== "authenticated") {
      promptLogin();
      return;
    }
    const next = !liked;
    setLiking(true);
    try {
      const res = await fetch(`/api/posts/${post.id}/like`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ like: next }),
      });
      if (res.ok) {
        const { likes: newLikes } = await res.json();
        setReviewLiked(post.id, next);
        setLiked(next);
        setLikes(newLikes);
        onLikeToggle?.(post.id, newLikes, next);
        toast.success(next ? "추천했어요!" : "추천을 취소했어요.");
      } else if (res.status === 401) {
        promptLogin();
      }
    } finally {
      setLiking(false);
    }
  };

  const handleReportClick = () => {
    // 미로그인 가드: 신고 다이얼로그를 열기 전에 로그인 유도
    if (status !== "authenticated") {
      promptLogin();
      return;
    }
    setReportDialogOpen(true);
  };

  const confirmReport = async () => {
    if (reporting) return;
    setReporting(true);
    try {
      const res = await fetch(`/api/posts/${post.id}/report`, { method: "POST" });
      if (res.ok) {
        toast.success("해당 댓글이 신고 되었습니다.");
      } else if (res.status === 401) {
        promptLogin();
      } else {
        toast.error("신고 처리에 실패했습니다.");
      }
    } catch {
      toast.error("신고 처리에 실패했습니다.");
    } finally {
      setReporting(false);
      setReportDialogOpen(false);
    }
  };

  const confirmDelete = async () => {
    if (deleting) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/posts/${post.id}`, { method: "DELETE" });
      if (res.ok) {
        toast.success("리뷰가 삭제되었습니다.");
        onDeleted?.(post.id);
      } else if (res.status === 401) {
        promptLogin();
      } else {
        toast.error("삭제 처리에 실패했습니다.");
      }
    } catch {
      toast.error("삭제 처리에 실패했습니다.");
    } finally {
      setDeleting(false);
      setDeleteDialogOpen(false);
    }
  };

  return (
    <div className="relative w-full min-h-[200px] rounded-[5px] overflow-hidden flex-shrink-0">
      {/* 그라디언트 오버레이 */}
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(58,39,22,1)_0%,rgba(58,39,22,0)_100%)]" />

      {/* 컨텐츠 */}
      <div className="relative z-10 h-full flex flex-col justify-between px-2.5 sm:px-5 py-5 sm:py-[30px]">
        {/* 상단 행 */}
        <div className="flex justify-between items-center">
          {/* 프로필 + 신고 */}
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
            <button
              type="button"
              onClick={handleReportClick}
              className="flex font-roboto items-center leading-none text-xs sm:text-sm text-primary-200 hover:bg-primary-300 hover:text-primary-100 px-2 py-1 rounded bg-primary-450 disabled:opacity-50"
            >
              신고
            </button>
            <Dialog open={reportDialogOpen} onOpenChange={setReportDialogOpen}>
              <DialogContent className="w-[355px] h-[90px] bg-primary-500 p-[15px] border-none rounded-[3px]">
                <DialogTitle className="sr-only">댓글 신고 확인</DialogTitle>
                <div className="flex flex-col h-full">
                  <p className="text-center font-roboto text-primary-200 text-lx font-bold">
                    해당 댓글을 신고하겠습니까?
                  </p>
                  <div className="mt-auto self-end flex items-center gap-3">
                    <button
                      type="button"
                      onClick={confirmReport}
                      disabled={reporting}
                      aria-label="확인"
                      className="text-primary-100 hover:text-res-green disabled:opacity-50"
                    >
                      <FaCheck className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setReportDialogOpen(false)}
                      aria-label="취소"
                      className="text-primary-100 hover:text-res-red"
                    >
                      <FaTimes className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
            {admin && (
              <>
                <button
                  type="button"
                  onClick={() => setDeleteDialogOpen(true)}
                  className="flex font-roboto items-center leading-none text-xs sm:text-sm text-primary-200 hover:bg-res-red hover:text-primary-100 px-2 py-1 rounded bg-primary-450 disabled:opacity-50"
                >
                  삭제
                </button>
                <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                  <DialogContent className="w-[355px] h-[90px] bg-primary-500 p-[15px] border-none rounded-[3px]">
                    <DialogTitle className="sr-only">댓글 삭제 확인</DialogTitle>
                    <div className="flex flex-col h-full">
                      <p className="text-center font-roboto text-primary-200 text-lx font-bold">
                        해당 댓글을 삭제하겠습니까?
                      </p>
                      <div className="mt-auto self-end flex items-center gap-3">
                        <button
                          type="button"
                          onClick={confirmDelete}
                          disabled={deleting}
                          aria-label="확인"
                          className="text-primary-100 hover:text-res-green disabled:opacity-50"
                        >
                          <FaCheck className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteDialogOpen(false)}
                          aria-label="취소"
                          className="text-primary-100 hover:text-res-red"
                        >
                          <FaTimes className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
              </>
            )}
          </div>

          {/* 좋아요 */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleLike}
              disabled={liking}
              aria-pressed={liked}
              aria-label="좋아요"
              className="flex items-center gap-1.5 sm:gap-2.5 disabled:opacity-50"
            >
              <span className="font-roboto text-primary-200 text-sm sm:text-[19px] text-right leading-[21px] whitespace-nowrap">
                {likes}
              </span>
              {liked ? (
                <FaThumbsUp className="text-primary-200 text-xl sm:text-2xl flex-shrink-0" />
              ) : (
                <FaRegThumbsUp className="text-primary-200 text-xl sm:text-2xl flex-shrink-0" />
              )}
            </button>
          </div>
        </div>

        {/* 리뷰 내용 */}
        <p className="font-roboto font-normal text-white text-sm sm:text-base leading-[17px] sm:leading-[19px] whitespace-pre-wrap break-words py-2">
          {formatContent(post.content)}
        </p>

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
