export interface Author {
  id: string;
  username: string;
  avatar_url: string | null;
}

/** 전체 대상 최신 리뷰 목록 항목 (GET /api/posts/recent) — 메인 "New Review" */
export interface RecentPost {
  id: string;
  targetType: "identity" | "ego";
  targetId: number;
  /** 대상 이름 (identity.name / ego.name) */
  name: string;
  /** 대상 대표 이미지 URL — hover 시 표시 (identity: before_image, ego: image) */
  image: string | null;
  created_at: string;
}

/** 전체 대상 추천 많은 리뷰 항목 (GET /api/posts/popular) — 메인 리뷰 말풍선 */
export interface PopularPost extends Pick<RecentPost, "id" | "targetType" | "targetId" | "image"> {
  content: string;
  likes: number;
}

export interface Post {
  id: string;
  content: string;
  likes: number;
  isLiked: boolean;
  created_at: string;
  author: Author;
  isOwner: boolean;
}
