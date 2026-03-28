import { useState, useEffect, useRef } from "react";

interface UserProfile {
  id: string;
  name: string;
}

// FIX: Track the latest request to prevent stale data from overwriting
export function useUserProfile(userId: string) {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const requestIdRef = useRef(0);

  useEffect(() => {
    setLoading(true);
    setError(null);

    const currentRequestId = ++requestIdRef.current;

    fetch(`/api/users/${userId}`)
      .then((res) => res.json())
      .then((data) => {
        // Only update state if this is still the latest request
        if (currentRequestId === requestIdRef.current) {
          setProfile(data);
          setLoading(false);
        }
      })
      .catch((err) => {
        // Only update state if this is still the latest request
        if (currentRequestId === requestIdRef.current) {
          setError(err.message);
          setLoading(false);
        }
      });
  }, [userId]);

  return { profile, loading, error };
}

export function UserCard({ userId }: { userId: string }) {
  const { profile, loading, error } = useUserProfile(userId);

  if (loading) return <div data-testid="loading">Loading...</div>;
  if (error) return <div data-testid="error">{error}</div>;
  if (!profile) return null;

  return (
    <div data-testid="profile">
      <span data-testid="user-name">{profile.name}</span>
    </div>
  );
}
