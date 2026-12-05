# ArtVista (React + Vite + react-router-dom)

Run:  npm install  then  npm run dev  (open the URL it prints)

Demo logins (password 1234): user@art.com (user interface), admin@art.com (admin/artist interface).
Sign up at /signup, /signup/user or /signup/admin.

| Topic | Where to look |
|---|---|
| 1. Component rendering | `StatusBadge`, login status in `Navbar`, `Home` welcome text and sign-up cards, empty states, `Dashboard` choosing an interface by role |
| 2. State (useState) | `App.jsx` (users, art, cart, dark mode, `usePersist` hook), `Login`/`Signup` forms, `Gallery` filters, `BidBox` +/- counter, `AdminStudio` upload and price roll |
| 3. Props | `Button`, `ArtCard`, `ArtThumb`, `BidBox`, and every handler passed down from `App` |
| 4. Routing | `main.jsx` (BrowserRouter), `App.jsx` route table, `NavLink` in `Navbar`, `useParams` in `ArtDetails` and `Signup`, `useNavigate` after login, `Navigate` guard in `Dashboard`, `path="*"` 404 |
