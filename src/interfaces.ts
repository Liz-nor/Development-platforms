export interface User {
  id: number;
  username: string;
  email: string;
  password_hash?: string;
}

export interface UserResponse {
  id: number;
  username: string;
  email: string;
}

export interface Article {
  id: number;
  title: string;
  content: string;
  category: string;
  submitted_by: number;
  created_at: Date;
}

export interface ArticleByUser extends Article {
  username: string;
  email: string;
}
