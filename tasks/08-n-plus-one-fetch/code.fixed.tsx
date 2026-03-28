// Server Component (conceptual — we test the fetching logic)

interface Post {
  id: string;
  title: string;
  authorId: string;
}

interface Author {
  id: string;
  name: string;
}

interface PostWithAuthor {
  id: string;
  title: string;
  authorName: string;
}

export async function fetchPostsWithAuthors(
  fetchFn: typeof fetch
): Promise<PostWithAuthor[]> {
  const postsRes = await fetchFn("/api/posts");
  const posts: Post[] = await postsRes.json();

  // Get unique author IDs
  const authorIds = Array.from(new Set(posts.map((post) => post.authorId)));

  // Batch fetch all authors at once
  const authorsRes = await fetchFn(
    `/api/authors?ids=${authorIds.join(",")}`
  );
  const authors: Author[] = await authorsRes.json();

  // Create a map for quick author lookup
  const authorMap = new Map(authors.map((author) => [author.id, author]));

  // Build result with author names
  const result: PostWithAuthor[] = posts.map((post) => ({
    id: post.id,
    title: post.title,
    authorName: authorMap.get(post.authorId)!.name,
  }));

  return result;
}
