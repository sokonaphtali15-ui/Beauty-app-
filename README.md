Local Beauty Services Marketplace - MVP

Commands:
- Backend: `cd backend && cp .env.example .env && npm install && npm run dev`
- Frontend: `cd frontend && npm install && npm run dev`

Features:
- Browse categories and providers
- Provider profiles with photo, description, price, rating
- Booking: date/time, notes
- Auth: register/login as user or provider
- Provider dashboard: edit profile, availability, see bookings
- User dashboard: see upcoming bookings
- Reviews: rating + comment, aggregated to provider

Tech:
- Frontend: React + Vite, React Router, Axios
- Backend: Node.js, Express, MongoDB (Mongoose), JWT auth 
