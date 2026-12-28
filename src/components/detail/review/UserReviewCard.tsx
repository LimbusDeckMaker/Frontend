"use client";

import Image from "next/image";
import { useState, useEffect, useRef } from "react";
import { useMutation } from "@tanstack/react-query";
import {
  FaThumbsUp,
  FaRegThumbsUp,
  FaCheck,
  FaTimes,
  FaEllipsisV,
} from "react-icons/fa";
import { toast } from "sonner";
import type { Post } from "@/types/index";
import profanityWords from "@/constants/profanity.json";
import { isReviewLiked, setReviewLiked } from "@/lib/reviewLikes";
import {
  toggleLikePost,
  reportPost,
  deletePost,
  editPost,
} from "@/api/postsApi";
import { ApiError } from "@/api/fetchClient";
import { useAuth } from "@/hooks/useAuth";
import { trackEvent, type ReviewActionName } from "@/lib/analytics";
import { Dialog, DialogContent, DialogTitle } from "@/ui/Dialog";

interface UserReviewCardProps {
  post: Post;
  onLikeToggle?: (id: string, likes: number, isLiked: boolean) => void;
  onDeleted?: (id: string) => void;
  onEdited?: (id: string, content: string) => void;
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
    .toLocaleDateString("ko-KR", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    })
    .replace(/\. /g, ".")
    .replace(/\.$/, "");

const UserReviewCard = ({
  post,
  onLikeToggle,
  onDeleted,
  onEdited,
}: UserReviewCardProps) => {
  const { isAuthenticated, isLoading, login } = useAuth();
  const [reportDialogOpen, setReportDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [menuOpen]);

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

  // 리뷰 내용도 마찬가지로 부모(post.content)가 소스 — 수정 시 부모에 갱신을 알린다.
  const [content, setContent] = useState(post.content);
  const [editing, setEditing] = useState(false);
  const [editValue, setEditValue] = useState(post.content);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    setContent(post.content);
  }, [post.content]);

  useEffect(() => {
    if (editing) textareaRef.current?.focus();
  }, [editing]);

  const promptLogin = () => {
    toast.info("로그인 후 이용할 수 있어요.");
    login();
  };

  const requireLogin = (action_name: ReviewActionName) => {
    // 로그인 확인 중에 누른 것은 비로그인 시도로 세지 않는다
    if (!isLoading) trackEvent("review_login_required", { action_name });
    promptLogin();
  };

  const handleMutationError = (error: unknown, fallbackMessage: string) => {
    if (error instanceof ApiError && error.status === 401) {
      promptLogin();
      return;
    }
    toast.error(fallbackMessage);
  };

  const { mutate: mutateLike, isPending: isLiking } = useMutation({
    mutationFn: (like: boolean) => toggleLikePost(post.id, like),
    onSuccess: ({ likes: newLikes }, like) => {
      setReviewLiked(post.id, like);
      setLiked(like);
      setLikes(newLikes);
      onLikeToggle?.(post.id, newLikes, like);
      if (like) trackEvent("review_like");
      toast.success(like ? "추천했어요!" : "추천을 취소했어요.");
    },
    onError: (error) => handleMutationError(error, "추천 처리에 실패했습니다."),
  });

  const { mutate: mutateReport, isPending: isReporting } = useMutation({
    mutationFn: () => reportPost(post.id),
    onSuccess: () => {
      toast.success("해당 댓글이 신고 되었습니다.");
    },
    onError: (error) => handleMutationError(error, "신고 처리에 실패했습니다."),
    onSettled: () => setReportDialogOpen(false),
  });

  const { mutate: mutateDelete, isPending: isDeleting } = useMutation({
    mutationFn: () => deletePost(post.id),
    onSuccess: () => {
      toast.success("리뷰가 삭제되었습니다.");
      onDeleted?.(post.id);
    },
    onError: (error) => handleMutationError(error, "삭제 처리에 실패했습니다."),
    onSettled: () => setDeleteDialogOpen(false),
  });

  const { mutate: mutateEdit, isPending: isUpdating } = useMutation({
    mutationFn: (newContent: string) => editPost(post.id, newContent),
    onSuccess: ({ content: updatedContent }) => {
      setContent(updatedContent);
      onEdited?.(post.id, updatedContent);
      toast.success("리뷰가 수정되었습니다.");
    },
    onError: (error) => handleMutationError(error, "수정 처리에 실패했습니다."),
    onSettled: () => setEditing(false),
  });

  const handleLike = () => {
    if (isLiking) return;
    // 미로그인 가드
    if (!isAuthenticated) {
      requireLogin("review_like");
      return;
    }
    mutateLike(!liked);
  };

  const handleReportClick = () => {
    setMenuOpen(false);
    // 미로그인 가드: 신고 다이얼로그를 열기 전에 로그인 유도
    if (!isAuthenticated) {
      requireLogin("review_report");
      return;
    }
    setReportDialogOpen(true);
  };

  const handleDeleteClick = () => {
    setMenuOpen(false);
    if (!post.isOwner) {
      toast.error("본인이 작성한 리뷰만 삭제할 수 있습니다.");
      return;
    }
    setDeleteDialogOpen(true);
  };

  const handleEditClick = () => {
    setMenuOpen(false);
    if (!post.isOwner) {
      toast.error("본인이 작성한 리뷰만 수정할 수 있습니다.");
      return;
    }
    setEditValue(content);
    setEditing(true);
  };

  const submitEdit = () => {
    if (isUpdating) return;
    const trimmed = editValue.trim();
    if (!trimmed || trimmed === content) {
      setEditing(false);
      return;
    }
    mutateEdit(trimmed);
  };

  const confirmReport = () => {
    if (isReporting) return;
    mutateReport();
  };

  const confirmDelete = () => {
    if (isDeleting) return;
    if (!post.isOwner) {
      toast.error("본인이 작성한 리뷰만 삭제할 수 있습니다.");
      return;
    }
    mutateDelete();
  };

  return (
    <div className="relative min-h-[200px] w-full flex-shrink-0 overflow-hidden rounded-[5px]">
      {/* 그라디언트 오버레이 */}
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(58,39,22,1)_0%,rgba(58,39,22,0)_100%)]" />

      {/* 컨텐츠 */}
      <div className="relative z-10 flex h-full flex-col justify-between px-2.5 py-5 sm:px-5 sm:py-[30px]">
        {/* 상단 행 */}
        <div className="flex items-center justify-between">
          {/* 프로필 + 좋아요 */}
          <div className="flex items-center gap-[20px] sm:gap-[15px]">
            <div className="h-9 w-9 flex-shrink-0 overflow-hidden rounded-full bg-primary-450">
              {post.author.avatar_url ? (
                <Image
                  src={post.author.avatar_url}
                  alt={post.author.username}
                  width={36}
                  height={36}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-primary-400 text-xs font-bold text-primary-200">
                  {post.author.username[0]?.toUpperCase() ?? "?"}
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={handleLike}
              disabled={isLiking}
              aria-pressed={liked}
              aria-label="좋아요"
              className="flex items-center gap-1.5 disabled:opacity-50 sm:gap-2.5"
            >
              {liked ? (
                <FaThumbsUp className="flex-shrink-0 text-xl text-primary-200 sm:text-2xl" />
              ) : (
                <FaRegThumbsUp className="flex-shrink-0 text-xl text-primary-200 sm:text-2xl" />
              )}{" "}
              <span className="whitespace-nowrap text-right font-roboto text-sm leading-[21px] text-primary-200 sm:text-[19px]">
                {likes}
              </span>
            </button>
          </div>

          {/* 신고 / 수정 / 삭제 dot 메뉴 */}
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              aria-label="더보기"
              aria-expanded={menuOpen}
              className="flex h-7 w-7 items-center justify-center rounded text-primary-200"
            >
              <FaEllipsisV className="h-3.5 w-3.5 rotate-90" />
            </button>
            {menuOpen && (
              <div className="absolute right-0 top-full z-20 mt-1 flex min-w-[40px] flex-col overflow-hidden rounded bg-primary-450 shadow-lg">
                <button
                  type="button"
                  onClick={handleReportClick}
                  className="font-pretendard-bold text-s whitespace-nowrap px-3 py-2 text-center text-primary-200 hover:bg-primary-300 hover:text-primary-100 sm:text-sm"
                >
                  신고
                </button>
                {post.isOwner && (
                  <>
                    <button
                      type="button"
                      onClick={handleEditClick}
                      className="font-pretendard-bold text-s whitespace-nowrap px-3 py-2 text-center text-primary-200 hover:bg-primary-300 hover:text-primary-100 sm:text-sm"
                    >
                      수정
                    </button>
                    <button
                      type="button"
                      onClick={handleDeleteClick}
                      className="font-pretendard-bold text-s whitespace-nowrap px-3 py-2 text-center text-res-red hover:bg-res-red hover:text-primary-100 sm:text-sm"
                    >
                      삭제
                    </button>
                  </>
                )}
              </div>
            )}
            <Dialog open={reportDialogOpen} onOpenChange={setReportDialogOpen}>
              <DialogContent className="h-[90px] w-[355px] rounded-[3px] border-none bg-primary-500 p-[15px]">
                <DialogTitle className="sr-only">댓글 신고 확인</DialogTitle>
                <div className="flex h-full flex-col">
                  <p className="text-lx text-center font-roboto font-bold text-primary-200">
                    해당 댓글을 신고하겠습니까?
                  </p>
                  <div className="mt-auto flex items-center gap-3 self-end">
                    <button
                      type="button"
                      onClick={confirmReport}
                      disabled={isReporting}
                      aria-label="확인"
                      className="text-primary-100 hover:text-res-green disabled:opacity-50"
                    >
                      <FaCheck className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setReportDialogOpen(false)}
                      aria-label="취소"
                      className="text-primary-100 hover:text-res-red"
                    >
                      <FaTimes className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
            <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
              <DialogContent className="h-[90px] w-[355px] rounded-[3px] border-none bg-primary-500 p-[15px]">
                <DialogTitle className="sr-only">댓글 삭제 확인</DialogTitle>
                <div className="flex h-full flex-col">
                  <p className="text-lx text-center font-roboto font-bold text-primary-200">
                    해당 댓글을 삭제하겠습니까?
                  </p>
                  <div className="mt-auto flex items-center gap-3 self-end">
                    <button
                      type="button"
                      onClick={confirmDelete}
                      disabled={isDeleting}
                      aria-label="확인"
                      className="text-primary-100 hover:text-res-green disabled:opacity-50"
                    >
                      <FaCheck className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteDialogOpen(false)}
                      aria-label="취소"
                      className="text-primary-100 hover:text-res-red"
                    >
                      <FaTimes className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* 리뷰 내용 */}
        {editing ? (
          <div className="my-2 flex w-full min-w-0 items-center rounded-[5px] bg-primary-300/45 p-3">
            <textarea
              ref={textareaRef}
              value={editValue}
              onChange={(e) => setEditValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  (e.target as HTMLTextAreaElement).blur();
                }
              }}
              onBlur={submitEdit}
              disabled={isUpdating}
              maxLength={MAX_CONTENT_LENGTH}
              rows={3}
              className="w-full resize-none border-none bg-transparent font-sans text-sm leading-[21.8px] text-white placeholder-primary-200 outline-none disabled:opacity-50 sm:text-base"
            />
          </div>
        ) : (
          <p className="whitespace-pre-wrap break-words py-2 font-roboto text-sm font-normal leading-[17px] text-white sm:text-base sm:leading-[19px]">
            {formatContent(content)}
          </p>
        )}

        {/* 하단 행 */}
        <div className="flex justify-end">
          <span className="medium whitespace-nowrap font-roboto text-sm leading-[22px] text-primary-300 sm:text-[19px]">
            {formatDate(post.created_at)}
          </span>
        </div>
      </div>
    </div>
  );
};

export default UserReviewCard;
