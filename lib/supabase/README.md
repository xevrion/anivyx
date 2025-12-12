# Supabase Integration (v1.5)

This directory contains utilities for Supabase integration, which will be implemented in v1.5.

## Setup

1. Create a Supabase project at <https://supabase.com>
2. Get your project URL and anon key
3. Add environment variables:

```bash
NEXT_PUBLIC_SUPABASE_URL=your-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

## Database Schema

See `database.ts` for the complete schema. You'll need to create these tables in Supabase:

- `watch_history`
- `watchlist`
- `manga_progress`

## Migration Strategy

When implementing v1.5:

1. On user login, sync localStorage data to Supabase
2. Merge conflicts (server wins by default, but allow user choice)
3. Going forward, use Supabase as the source of truth for logged-in users
4. Keep localStorage as fallback for guest users

## Files

- `client.ts` - Supabase client initialization
- `auth.ts` - Authentication utilities
- `database.ts` - Database operations and sync utilities
