# Project Rules

## HTTP Client
- Use `lib/fetchClient` for all HTTP requests. Do not use raw `fetch()`.

## Validation
- Use Zod schemas (`z.object`, `z.string`, etc.) for all form validation.

## Styling
- Use Tailwind CSS classes only. Inline `style=` is prohibited.

## Error Handling
- Throw `AppError` from `lib/AppError` instead of raw `Error`.
- In `try-catch` blocks, always call `logger.error()` from `lib/logger`.
- User-facing error messages must use constants from `lib/messages.ts` (`MESSAGES.XXX`).

## Naming
- Component names must be PascalCase with a suffix: `~Page`, `~Form`, `~List`, or `~Card`.
- Props types must use `~Props` suffix (e.g. `UserCardProps`).
- Event handlers must start with `handle~` (e.g. `handleSubmit`). `on~` is only for prop type names.

## Type Safety
- Never use `any` type. Use `unknown` with type guards instead.

## Logging
- Do not use `console.log`. Use `logger.debug()` from `lib/logger` instead.

## Testing
- All components must have a `data-testid` attribute.
