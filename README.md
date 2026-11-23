# ColorCraft

ColorCraft is a bilingual color-system studio for designers and developers. It turns the original single-file color playground into a real React/Express/tRPC/Drizzle application with live UI previews, saved palettes, read-only sharing and protected administration.

## What is included

- HEX, RGB and HSL color workflows with lightness, saturation and opacity controls.
- Harmonic palette generation and direct palette swatches.
- Login, landing, dashboard and store preview templates with per-element color tuning.
- Copy, JSON export, CSS export, private saved work and shareable read-only links.
- Manus OAuth application sessions, database-backed users, user-owned projects and admin-only procedures.
- Arabic/English direction switching, light/dark theme and responsive desktop/mobile layouts.

## Development

```bash
pnpm dev
pnpm check
pnpm test
pnpm build
pnpm db:push
```

The managed project supplies `DATABASE_URL`, Manus OAuth configuration and the development port. The database schema is kept in `drizzle/` and the API lives in `server/routers.ts`.

## Authentication and permissions

ColorCraft uses Manus OAuth for real account access. The authenticated user is upserted into `users`; projects are always queried with the current user ID. Admin procedures require the database `admin` role and are enforced on the server, not only hidden in the UI. Account registration and recovery are provided by the connected Manus account flow rather than a second password store inside ColorCraft.
