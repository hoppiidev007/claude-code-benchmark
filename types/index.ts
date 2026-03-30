/** User profile */
export interface UserProfile {
  id: string;
  name: string;
  email: string;
  bio: string;
  avatarUrl: string;
}

/** User profile form values */
export interface UserProfileFormProps {
  userId: string;
  onSubmit?: (profile: UserProfile) => void;
}

/** Blog article */
export interface Article {
  id: string;
  title: string;
  body: string;
  publishedAt: string;
  author: string;
}

/** Blog article list props */
export interface ArticleListProps {
  endpoint?: string;
}

/** Theme */
export type Theme = "light" | "dark";

/** Theme toggle props */
export interface ThemeToggleProps {
  className?: string;
}

/** Contact form values */
export interface ContactFormValues {
  name: string;
  email: string;
  message: string;
}

/** Contact form props */
export interface ContactFormProps {
  onSuccess?: () => void;
}

/** Delete action props */
export interface DeleteArticleParams {
  articleId: string;
}

/** API error response */
export interface ApiErrorResponse {
  error: string;
  code: string;
}
