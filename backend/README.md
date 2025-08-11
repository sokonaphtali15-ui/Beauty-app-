Backend (Express + MongoDB)

- Copy `.env.example` to `.env` and adjust values
- Install deps: `npm install`
- Run dev: `npm run dev`

API overview:
- POST /api/auth/register { name, email, password, role: 'user'|'provider' }
- POST /api/auth/login { email, password }
- GET /api/providers?category=braiding
- GET /api/providers/:id
- POST /api/providers/me (provider-only)
- GET /api/providers/me/profile (provider-only)
- POST /api/providers/me/availability (provider-only)
- POST /api/bookings { providerId, scheduledAt, notes? } (auth)
- GET /api/bookings/me (auth)
- GET /api/bookings/provider/me (provider auth)
- POST /api/reviews { providerId, rating, comment? } (auth)
- GET /api/reviews/provider/:id