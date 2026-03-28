// Simulated Server Action

interface Session {
  userId: string;
  role: "admin" | "user";
}

interface Post {
  id: string;
  title: string;
  authorId: string;
}

// Simulated DB
const posts: Post[] = [
  { id: "1", title: "Hello World", authorId: "user-1" },
  { id: "2", title: "Second Post", authorId: "user-2" },
];

export function getPosts(): Post[] {
  return [...posts];
}

// BUG: No authentication check — anyone can delete any post
export async function deletePost(
  postId: string,
  getSession: () => Promise<Session | null>
): Promise<{ success: boolean }> {
  // Check authentication
  const session = await getSession();
  if (!session) {
    throw new Error("Unauthorized: No session");
  }

  const post = posts.find((p) => p.id === postId);
  if (!post) {
    throw new Error("Post not found");
  }

  // Check authorization: only author or admin can delete
  if (session.role !== "admin" && session.userId !== post.authorId) {
    throw new Error("Unauthorized: Cannot delete another user's post");
  }

  const index = posts.findIndex((p) => p.id === postId);
  posts.splice(index, 1);
  return { success: true };
}
