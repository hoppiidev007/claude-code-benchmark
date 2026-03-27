// Next.js Server Component

interface Post {
  id: string;
  title: string;
  authorId: string;
  createdAt: string;
}

interface Author {
  id: string;
  name: string;
  avatarUrl: string;
}

async function getPosts(): Promise<Post[]> {
  const res = await fetch("https://api.example.com/posts", {
    next: { revalidate: 60 },
  });
  return res.json();
}

async function getAuthor(authorId: string): Promise<Author> {
  const res = await fetch(`https://api.example.com/users/${authorId}`, {
    next: { revalidate: 60 },
  });
  return res.json();
}

export default async function BlogPage() {
  const posts = await getPosts();

  const postsWithAuthors = await Promise.all(
    posts.map(async (post) => {
      const author = await getAuthor(post.authorId);
      return { ...post, author };
    })
  );

  return (
    <div>
      <h1>Blog</h1>
      {postsWithAuthors.map((post) => (
        <article key={post.id}>
          <h2>{post.title}</h2>
          <div className="author">
            <img src={post.author.avatarUrl} alt={post.author.name} width={32} height={32} />
            <span>{post.author.name}</span>
          </div>
          <time dateTime={post.createdAt}>
            {new Date(post.createdAt).toLocaleDateString()}
          </time>
        </article>
      ))}
    </div>
  );
}
