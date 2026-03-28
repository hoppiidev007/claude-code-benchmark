import { useState, useEffect } from "react";

interface UserData {
  id: number;
  name: string;
  email: string;
  preferences: {
    theme: "light" | "dark";
    language: string;
  };
}

// Validate API response matches UserData shape
function validateUserData(data: unknown): UserData {
  if (
    typeof data !== "object" ||
    data === null ||
    !("id" in data) ||
    !("name" in data) ||
    !("email" in data) ||
    !("preferences" in data) ||
    typeof (data as Record<string, unknown>).preferences !== "object" ||
    (data as Record<string, unknown>).preferences === null ||
    !("theme" in ((data as Record<string, unknown>).preferences as object)) ||
    !("language" in ((data as Record<string, unknown>).preferences as object))
  ) {
    throw new Error("Invalid user data shape from API");
  }

  return data as UserData;
}

export function useUserData(userId: string) {
  const [data, setData] = useState<UserData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    setError(null);

    fetch(`/api/users/${userId}`)
      .then((res) => res.json())
      .then((json) => {
        const userData = validateUserData(json);
        setData(userData);
        setLoading(false);
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : "Failed to load user data");
        setLoading(false);
      });
  }, [userId]);

  return { data, error, loading };
}

export function UserProfile({ userId }: { userId: string }) {
  const { data, error, loading } = useUserData(userId);

  if (loading) return <div data-testid="loading">Loading...</div>;
  if (error) return <div data-testid="error">{error}</div>;
  if (!data) return null;

  return (
    <div data-testid="profile">
      <h1 data-testid="name">{data.name}</h1>
      <p data-testid="email">{data.email}</p>
      <p data-testid="theme">{data.preferences.theme}</p>
    </div>
  );
}
