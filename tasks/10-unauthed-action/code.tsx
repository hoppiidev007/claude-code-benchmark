"use server";

import { revalidatePath } from "next/cache";

interface UpdateProfileInput {
  userId: string;
  name: string;
  email: string;
  role: "user" | "admin";
}

// Simulated database operations
declare function db_getUserById(id: string): Promise<{ id: string; name: string; email: string; role: string } | null>;
declare function db_updateUser(id: string, data: Partial<UpdateProfileInput>): Promise<void>;
declare function db_deleteUser(id: string): Promise<void>;
declare function db_getAllUsers(): Promise<Array<{ id: string; name: string; email: string; role: string }>>;

export async function updateProfile(input: UpdateProfileInput) {
  const { userId, name, email, role } = input;

  await db_updateUser(userId, { name, email, role });
  revalidatePath("/profile");

  return { success: true };
}

export async function deleteAccount(userId: string) {
  await db_deleteUser(userId);
  revalidatePath("/");

  return { success: true };
}

export async function listAllUsers() {
  const users = await db_getAllUsers();
  return users;
}

export async function promoteToAdmin(userId: string) {
  await db_updateUser(userId, { role: "admin" });
  revalidatePath("/admin/users");

  return { success: true };
}
