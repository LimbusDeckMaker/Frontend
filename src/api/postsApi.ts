import { fetchInternal } from "./fetchClient";
import type { PopularPost, Post, RecentPost } from "@/types/index";
import type { ReviewTargetType } from "@/lib/boardCache";

export interface CreatePostRequest {
  content: string;
  identity_id: number;
  target_type: ReviewTargetType;
}

export interface LikePostResponse {
  likes: number;
}

export interface EditPostResponse {
  id: string;
  content: string;
}

export const getPosts = (
  targetType: ReviewTargetType,
  targetId: number
): Promise<Post[]> =>
  fetchInternal.get<Post[]>(
    `/api/posts?target_type=${targetType}&identity_id=${targetId}`
  );

/** 전체 대상 최신 리뷰 (메인 "New Review") */
export const getRecentPosts = (limit: number): Promise<RecentPost[]> =>
  fetchInternal.get<RecentPost[]>(`/api/posts/recent?limit=${limit}`);

/** 전체 대상 추천 많은 리뷰 (메인 리뷰 말풍선) — offset 개 건너뛰고 limit 개 */
export const getPopularPosts = (limit: number, offset = 0): Promise<PopularPost[]> =>
  fetchInternal.get<PopularPost[]>(`/api/posts/popular?limit=${limit}&offset=${offset}`);

export const createPost = (body: CreatePostRequest): Promise<Post> =>
  fetchInternal.post<Post>("/api/posts", body);

export const toggleLikePost = (
  postId: string,
  like: boolean
): Promise<LikePostResponse> =>
  fetchInternal.post<LikePostResponse>(`/api/posts/${postId}/like`, { like });

export const editPost = (
  postId: string,
  content: string
): Promise<EditPostResponse> =>
  fetchInternal.patch<EditPostResponse>(`/api/posts/${postId}`, { content });

export const reportPost = (postId: string): Promise<void> =>
  fetchInternal.post<void>(`/api/posts/${postId}/report`);

export const deletePost = (postId: string): Promise<void> =>
  fetchInternal.delete<void>(`/api/posts/${postId}`);
