interface ApiResponse {
  status: string;
  data: unknown;
}

interface UserData {
  id: number;
  name: string;
  email: string;
  preferences: {
    theme: "light" | "dark";
    language: string;
    notifications: boolean;
  };
}

async function fetchUserData(userId: string): Promise<UserData> {
  const response = await fetch(`/api/users/${userId}`);
  const json: ApiResponse = await response.json();
  return json.data as UserData;
}

export async function UserSettingsPage({ userId }: { userId: string }) {
  const user = await fetchUserData(userId);

  return (
    <div>
      <h1>Settings for {user.name}</h1>
      <form>
        <label>
          Theme:
          <select defaultValue={user.preferences.theme}>
            <option value="light">Light</option>
            <option value="dark">Dark</option>
          </select>
        </label>
        <label>
          Language:
          <input type="text" defaultValue={user.preferences.language} />
        </label>
        <label>
          <input
            type="checkbox"
            defaultChecked={user.preferences.notifications}
          />
          Enable notifications
        </label>
      </form>
    </div>
  );
}
