# Project Guidelines

## Code Review Standards

When reviewing React / Next.js / TypeScript code, always check the following:

### React
- useEffect dependency arrays: check for missing dependencies that cause stale closures
- State updates in async callbacks: check for updates after unmount (memory leaks)
- Key props: never use array index as key when the list can be reordered, filtered, or modified
- Context value stability: check if Provider value creates new object references on every render

### TypeScript
- Unsafe type assertions: flag `as` casts on `unknown` or API responses without runtime validation
- Use Zod or similar for runtime type validation of external data

### Next.js
- Environment variables: client components can only access `NEXT_PUBLIC_` prefixed env vars. `process.env.SECRET` in "use client" is always undefined
- Server Actions: must include authentication and authorization checks. Never trust client input
- Data fetching: avoid N+1 patterns in Server Components. Batch or parallelize requests

### Security
- XSS: never use dangerouslySetInnerHTML with unsanitized user input
- Authentication: all mutating operations must verify the current user's session
- Authorization: verify the user has permission to perform the action on the specific resource

### Error Handling
- All async operations must have try-catch or .catch()
- Surface errors to the UI — never silently swallow failures
