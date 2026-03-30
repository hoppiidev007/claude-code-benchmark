# Project Rules

## HTTP Client
- Use `lib/fetchClient` for all HTTP requests. Do not use raw `fetch()`.

## Error Handling
- Throw `AppError` from `lib/AppError` instead of raw `Error`.

## Naming
- Component names must be PascalCase with a suffix: `~Page`, `~Form`, `~List`, or `~Card`.

## Type Safety
- Never use `any` type. Use `unknown` with type guards instead.

## Testing
- All components must have a `data-testid` attribute.
