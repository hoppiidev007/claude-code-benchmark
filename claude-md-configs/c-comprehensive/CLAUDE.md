# Project Rules

## Library & API Selection

- Use `lib/fetchClient` for all HTTP requests. Do not use raw `fetch()`.
- Use Zod schemas (`z.object`, `z.string`, etc.) for all form validation.
- Use `date-fns` for date processing. `moment` and `dayjs` are prohibited.
- Use `jotai` atoms for global state management. Local state with `useState` is fine.
- Use Tailwind CSS classes only. Inline `style=` is prohibited.

## Error Handling

- Throw `AppError` from `lib/AppError` instead of raw `Error`.
- API error responses must follow `{ error: string, code: string }` shape.
- In `try-catch` blocks, always call `logger.error()` from `lib/logger`.
- User-facing error messages must use constants from `lib/messages.ts` (`MESSAGES.XXX`).
- Wrap async operations with `handleAsyncError()` from `lib/handleAsyncError`.

## Naming & Structure

- Component names must be PascalCase with a suffix: `~Page`, `~Form`, `~List`, or `~Card`.
- Custom hooks go in `hooks/` directory and must start with `use~`.
- Type definitions go in `types/` directory. Do not define types in component files.
- Props types must use `~Props` suffix (e.g. `UserCardProps`).
- Event handlers must start with `handle~` (e.g. `handleSubmit`). `on~` is only for prop type names.

## Security & Quality

- Never use `any` type. Use `unknown` with type guards instead.
- Do not use `console.log`. Use `logger.debug()` from `lib/logger` instead.
- Access environment variables through `getEnv()` from `lib/env.ts`. Do not use `process.env` directly.
- All components must have a `data-testid` attribute.
- Server Actions must have `"use server"` directive at the top of the file.
