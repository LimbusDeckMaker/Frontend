export interface Author {
  id: string;
  username: string;
  avatar_url: string | null;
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
