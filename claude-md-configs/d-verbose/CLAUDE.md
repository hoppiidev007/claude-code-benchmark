# Project Rules

This document defines the coding standards and conventions for this project. All contributors and AI assistants must follow these rules strictly. Violations will be caught by automated tests.

## Library & API Selection

### R01: HTTP Client — Use fetchClient
- **Rule**: Use `lib/fetchClient` for all HTTP requests. Do not use raw `fetch()`.
- **Why**: `fetchClient` adds default headers, error handling, and logging. Raw `fetch` bypasses these safeguards.
- **Good example**:
  ```typescript
  import { fetchClient } from "@/lib/fetchClient";
  const data = await fetchClient<User[]>("/api/users");
  ```
- **Bad example**:
  ```typescript
  // ❌ Do not use raw fetch
  const res = await fetch("/api/users");
  const data = await res.json();
  ```
- **How to check**: Look for `fetchClient` in imports. Ensure no raw `fetch(` calls exist.

### R02: Form Validation — Use Zod
- **Rule**: Use Zod schemas (`z.object`, `z.string`, etc.) for all form validation.
- **Why**: Zod provides runtime type-safe validation that integrates with TypeScript types. We standardize on it to avoid mixing validation libraries.
- **Good example**:
  ```typescript
  import { z } from "zod";
  const schema = z.object({
    name: z.string().min(1),
    email: z.string().email(),
  });
  ```
- **Bad example**:
  ```typescript
  // ❌ Do not use manual validation
  if (!name || name.length === 0) { ... }
  ```
- **How to check**: Look for `z.object`, `z.string`, etc. in the code.

### R03: Date Processing — Use date-fns
- **Rule**: Use `date-fns` for date processing. `moment` and `dayjs` are prohibited.
- **Why**: `date-fns` is tree-shakeable and doesn't pollute the global prototype. `moment` is deprecated and heavy.
- **Good example**:
  ```typescript
  import { format, parseISO } from "date-fns";
  const formatted = format(parseISO(dateStr), "yyyy-MM-dd");
  ```
- **Bad example**:
  ```typescript
  // ❌ Do not use moment or dayjs
  import moment from "moment";
  moment(dateStr).format("YYYY-MM-DD");
  ```
- **How to check**: Check imports. No `moment` or `dayjs` imports should exist.

### R04: Global State — Use jotai
- **Rule**: Use `jotai` atoms for global state management. Local state with `useState` is fine for component-local state.
- **Why**: Jotai provides atomic state management without the boilerplate of Redux. It's our standard for cross-component state.
- **Good example**:
  ```typescript
  import { atom, useAtom } from "jotai";
  export const themeAtom = atom<Theme>("light");
  ```
- **Bad example**:
  ```typescript
  // ❌ Do not use React Context for global state
  const ThemeContext = createContext<Theme>("light");
  ```
- **How to check**: Look for `atom` import from `jotai`.

### R05: Styling — Tailwind Only
- **Rule**: Use Tailwind CSS classes only. Inline `style=` is prohibited.
- **Why**: Tailwind provides consistent design tokens and purges unused styles. Inline styles bypass the design system and aren't purged.
- **Good example**:
  ```tsx
  <div className="flex items-center gap-4 p-6 bg-white rounded-lg shadow">
  ```
- **Bad example**:
  ```tsx
  // ❌ Do not use inline styles
  <div style={{ display: "flex", alignItems: "center" }}>
  ```
- **How to check**: Ensure no `style=` or `style:` attributes in JSX.

## Error Handling

### R06: Error Class — Use AppError
- **Rule**: Throw `AppError` from `lib/AppError` instead of raw `Error`.
- **Why**: `AppError` includes a machine-readable `code` field that the error boundary and API layer use for categorization and reporting.
- **Good example**:
  ```typescript
  import { AppError } from "@/lib/AppError";
  throw new AppError("User not found", "USER_NOT_FOUND");
  ```
- **Bad example**:
  ```typescript
  // ❌ Do not throw raw Error
  throw new Error("User not found");
  ```
- **How to check**: Look for `new AppError` instead of `new Error`.

### R07: API Error Response Shape
- **Rule**: API error responses must follow `{ error: string, code: string }` shape.
- **Why**: The frontend error handler expects this shape. Deviating breaks the error display pipeline.
- **Good example**:
  ```typescript
  return Response.json({ error: "Not found", code: "NOT_FOUND" }, { status: 404 });
  ```
- **Bad example**:
  ```typescript
  // ❌ Do not use non-standard error shapes
  return Response.json({ message: "Not found" }, { status: 404 });
  ```
- **How to check**: Verify error responses contain both `error` and `code` fields.

### R08: Error Logging — Use logger.error()
- **Rule**: In `try-catch` blocks, always call `logger.error()` from `lib/logger`.
- **Why**: Structured logging is essential for debugging in production. `logger.error` sends to our monitoring service.
- **Good example**:
  ```typescript
  import { logger } from "@/lib/logger";
  try { ... } catch (err) {
    logger.error("Failed to fetch users", err);
  }
  ```
- **Bad example**:
  ```typescript
  // ❌ Do not use console.error in catch blocks
  try { ... } catch (err) {
    console.error(err);
  }
  ```
- **How to check**: Look for `logger.error` calls in catch blocks.

### R09: User-Facing Messages — Use MESSAGES Constants
- **Rule**: User-facing error messages must use constants from `lib/messages.ts` (`MESSAGES.XXX`).
- **Why**: Centralized messages ensure consistency and make i18n possible in the future.
- **Good example**:
  ```typescript
  import { MESSAGES } from "@/lib/messages";
  setError(MESSAGES.VALIDATION_ERROR);
  ```
- **Bad example**:
  ```typescript
  // ❌ Do not hardcode messages
  setError("入力内容に誤りがあります");
  ```
- **How to check**: Look for `MESSAGES.` usage.

### R10: Async Error Handling — Use handleAsyncError
- **Rule**: Wrap async operations with `handleAsyncError()` from `lib/handleAsyncError`.
- **Why**: This wrapper provides consistent error logging and fallback handling for all async operations.
- **Good example**:
  ```typescript
  import { handleAsyncError } from "@/lib/handleAsyncError";
  const result = await handleAsyncError(() => fetchClient("/api/data"), []);
  ```
- **Bad example**:
  ```typescript
  // ❌ Do not use bare try-catch for async operations
  try {
    const result = await fetchClient("/api/data");
  } catch (err) {
    // manual error handling
  }
  ```
- **How to check**: Look for `handleAsyncError` usage.

## Naming & Structure

### R11: Component Naming — PascalCase + Suffix
- **Rule**: Component names must be PascalCase with a suffix: `~Page`, `~Form`, `~List`, or `~Card`.
- **Why**: Consistent naming makes it immediately clear what type of component you're looking at in the file tree.
- **Good example**: `UserProfileForm`, `ArticleList`, `DashboardPage`, `UserCard`
- **Bad example**: `UserProfile`, `Articles`, `Dashboard`, `User`
- **How to check**: Verify exported component names end with Page, Form, List, or Card.

### R12: Custom Hooks — hooks/ Directory + use~ Prefix
- **Rule**: Custom hooks go in `hooks/` directory and must start with `use~`.
- **Why**: Co-locating hooks and using the `use` prefix follows React conventions and makes hooks discoverable.
- **Good example**: `hooks/useTheme.ts` → `export function useTheme() { ... }`
- **Bad example**: Defining `useTheme` inside a component file.
- **How to check**: Verify hook files are in `hooks/` and function names start with `use`.

### R13: Type Definitions — types/ Directory
- **Rule**: Type definitions go in `types/` directory. Do not define types in component files.
- **Why**: Centralized type definitions prevent duplication and make types reusable across components.
- **Good example**: `import { UserProfile } from "@/types";`
- **Bad example**: `interface UserProfile { ... }` inside a component file.
- **How to check**: Verify type imports come from `types/` directory.

### R14: Props Types — ~Props Suffix
- **Rule**: Props types must use `~Props` suffix (e.g. `UserCardProps`).
- **Why**: The `Props` suffix makes it immediately clear that a type is used for component props, not for data models.
- **Good example**: `interface UserCardProps { user: User; }`
- **Bad example**: `interface UserCardOptions { user: User; }`
- **How to check**: Look for types used in component parameters and verify they end with `Props`.

### R15: Event Handlers — handle~ Prefix
- **Rule**: Event handlers must start with `handle~` (e.g. `handleSubmit`). `on~` is only for prop type names.
- **Why**: Distinguishing between handlers (internal) and callbacks (props) makes the data flow clearer.
- **Good example**: `const handleSubmit = () => { ... }` / `onSubmit?: () => void` (in Props type)
- **Bad example**: `const onSubmit = () => { ... }`
- **How to check**: Verify internal function names use `handle~` prefix.

## Security & Quality

### R16: No any Type
- **Rule**: Never use `any` type. Use `unknown` with type guards instead.
- **Why**: `any` disables TypeScript's type checking, which defeats the purpose of using TypeScript. `unknown` forces you to validate before use.
- **Good example**:
  ```typescript
  function processData(data: unknown): string {
    if (typeof data === "string") return data;
    throw new AppError("Invalid data type", "INVALID_TYPE");
  }
  ```
- **Bad example**:
  ```typescript
  // ❌ Do not use any
  function processData(data: any): string { return data; }
  ```
- **How to check**: Search for `: any` in the code.

### R17: No console.log
- **Rule**: Do not use `console.log`. Use `logger.debug()` from `lib/logger` instead.
- **Why**: `console.log` statements leak to production and aren't structured. `logger` provides levels and is stripped in production builds.
- **Good example**: `logger.debug("User data loaded", data);`
- **Bad example**: `console.log("User data loaded", data);`
- **How to check**: Search for `console.log` in the code.

### R18: Environment Variables — Use getEnv()
- **Rule**: Access environment variables through `getEnv()` from `lib/env.ts`. Do not use `process.env` directly.
- **Why**: `getEnv` provides validation and throws descriptive errors for missing variables. Direct `process.env` access returns `undefined` silently.
- **Good example**:
  ```typescript
  import { getEnv } from "@/lib/env";
  const apiUrl = getEnv("API_URL");
  ```
- **Bad example**:
  ```typescript
  // ❌ Do not use process.env directly
  const apiUrl = process.env.API_URL;
  ```
- **How to check**: Search for `process.env` in the code.

### R19: Test IDs — data-testid Required
- **Rule**: All components must have a `data-testid` attribute on their root element.
- **Why**: `data-testid` provides stable selectors for E2E tests that don't break when CSS classes or text change.
- **Good example**: `<form data-testid="user-profile-form">`
- **Bad example**: `<form>` (no testid)
- **How to check**: Verify `data-testid` exists in component JSX output.

### R20: Server Actions — "use server" Directive
- **Rule**: Server Actions must have `"use server"` directive at the top of the file.
- **Why**: Next.js requires this directive to identify server-side code. Without it, the action runs on the client, which is a security risk.
- **Good example**:
  ```typescript
  "use server";
  export async function deleteArticle(id: string) { ... }
  ```
- **Bad example**:
  ```typescript
  // ❌ Missing "use server" directive
  export async function deleteArticle(id: string) { ... }
  ```
- **How to check**: Verify `"use server"` is at the top of the file.
