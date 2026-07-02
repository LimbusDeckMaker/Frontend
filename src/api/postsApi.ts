import { fetchInternal } from "./fetchClient";
import type { Post } from "@/types/index";
import type { ReviewTargetType } from "@/lib/board-cache";

export interface CreatePostRequest {
  content: string;
  identity_id: number;
  target_type: ReviewTargetType;
}

export interface LikePostResponse {
  likes: number;
}

export const getPosts = (
  targetType: ReviewTargetType,
  targetId: number
): Promise<Post[]> =>
  fetchInternal.get<Post[]>(
    `/api/posts?target_type=${targetType}&identity_id=${targetId}`
  );

export const createPost = (body: CreatePostRequest): Promise<Post> =>
  fetchInternal.post<Post>("/api/posts", body);

export const toggleLikePost = (
  postId: string,
  like: boolean
): Promise<LikePostResponse> =>
  fetchInternal.post<LikePostResponse>(`/api/posts/${postId}/like`, { like });

export const reportPost = (postId: string): Promise<void> =>
  fetchInternal.post<void>(`/api/posts/${postId}/report`);

export const deletePost = (postId: string): Promise<void> =>
  fetchInternal.delete<void>(`/api/posts/${postId}`);
