# AI Chatbot Project

A full-stack AI chatbot based on the supplied project brief:
- Next.js + Tailwind CSS frontend
- Node.js + Express backend
- MongoDB + Mongoose persistence
- Groq chat completions API (OpenAI-compatible) with streaming responses
- JWT authentication
- Socket.IO live updates
- Chat history, preferences, ratings, and admin analytics

## Requirements
- Node.js 20.9+ (LTS recommended)
- MongoDB Atlas account or local MongoDB
- Groq API key (https://console.groq.com)
- Git (optional)

## What's new in this version
- Streaming answers with a **Stop** button and **Regenerate**
- Markdown rendering, tables, syntax-highlighted code with **copy** buttons
- Redesigned UI: split-screen login, glassy chat, mobile drawer sidebar
- Light / Dark / System theme + 6 accent colors, live preview in Settings
- Custom instructions that are added to the system prompt
- Pin, rename, delete and **search** conversations (grouped by date)
- Voice input, read-aloud, export chat to Markdown, thumbs up/down feedback
- Shortcuts: `Ctrl/Cmd+K` search, `Ctrl/Cmd+Shift+O` new chat
- Admin dashboard with 7-day activity chart and rating distribution

## 1. Configure the backend
Open a terminal in `backend`:

```bash
npm install
```

Copy `.env.example` to `.env`, then fill in:
- `MONGO_URI`: MongoDB connection string
- `JWT_SECRET`: long random secret
- `GROQ_API_KEY`: API key from the Groq console
- `OPENAI_MODEL`: Groq model name (default `openai/gpt-oss-20b`)
- `CLIENT_URL`: `http://localhost:3000`
- `ADMIN_EMAILS`: comma-separated emails that should receive the admin role at registration

Start backend:
```bash
npm run dev
```
It listens on `http://localhost:5000`.

## 2. Configure the frontend
Open a second terminal in `frontend`:

```bash
npm install
```

Copy `.env.local.example` to `.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_SOCKET_URL=http://localhost:5000
```

Start frontend:
```bash
npm run dev
```
Open `http://localhost:3000`.

## 3. First-time usage
1. Register using your name, email and password (minimum 8 characters).
2. If your email is listed in backend `ADMIN_EMAILS`, your account receives the admin role.
3. Start a new chat and send a question.
4. Use the sidebar to reopen earlier conversations.
5. Open Settings to change the assistant name, theme and chat style.
6. Rate an assistant response using the stars.
7. Admin accounts can open the Admin page.

## 4. MongoDB Atlas
1. Create a free cluster if available.
2. Create a database user under Database Access.
3. Add your current IP under Network Access for local development.
4. Select Connect -> Drivers and copy the connection string.
5. Replace `<password>` and set the database name to `ai_chatbot`.
6. Do not commit `.env`.

For a hosted backend, configure network access securely for the hosting provider. Avoid leaving unrestricted database access enabled longer than necessary.

## 5. API endpoints
| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Register |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Current user |
| GET | `/api/conversations` | List own conversations |
| POST | `/api/conversations` | Create conversation |
| GET | `/api/conversations/:id` | Read own conversation |
| DELETE | `/api/conversations/:id` | Delete own conversation |
| PATCH | `/api/conversations/:id` | Rename / pin a conversation |
| GET | `/api/conversations?q=` | Search chats by title or content |
| POST | `/api/chat/:id/stream` | Streaming answer (SSE). Body: `{message}` or `{regenerate:true}` |
| POST | `/api/chat/:id/message` | Non-streaming answer (kept for compatibility) |
| PATCH | `/api/user/preferences` | Update preferences |
| PATCH | `/api/user/conversations/:conversationId/messages/:messageId/rating` | Rate assistant response |
| GET | `/api/admin/analytics` | Admin analytics |

All endpoints except register/login/health require a JWT bearer token. Admin analytics requires the admin role.

## 6. Real-time updates
The frontend opens a Socket.IO connection using the login token. The server verifies the token and joins the socket to that user's private room. New messages are broadcast only to that user's room.

## 7. Security notes
- Passwords are hashed with bcrypt.
- JWT-protected routes verify the token.
- Every conversation query is scoped to the authenticated user.
- OpenAI API key and MongoDB URI stay on the backend.
- Rate limiting and input validation are enabled.
- For production, use HTTPS and consider moving JWT storage from browser localStorage to secure HttpOnly cookies, plus add CSRF protection.
- This is a learning project starter, not a security-audited production service.

## 8. Deployment
### Backend (Render)
- Root directory: `backend`
- Build command: `npm install`
- Start command: `npm start`
- Add all variables from `.env.example`; set `CLIENT_URL` to the deployed frontend URL.
- Set `NODE_ENV=production`.

### Frontend (Vercel)
- Import the repository.
- Root directory: `frontend`
- Add `NEXT_PUBLIC_API_URL=https://YOUR-BACKEND.onrender.com/api`
- Add `NEXT_PUBLIC_SOCKET_URL=https://YOUR-BACKEND.onrender.com`
- Deploy.
- Update backend `CLIENT_URL` to the final Vercel URL and redeploy backend.

### MongoDB Atlas
Use the production connection string in Render's `MONGO_URI`. Ensure the Render service can connect to Atlas.

## 9. Troubleshooting
- `OPENAI_API_KEY is missing`: check `backend/.env` and restart backend.
- `MongoDB connection failed`: check URI, DB user password, IP access list and special characters in password (URL-encode them).
- `CORS error`: make `CLIENT_URL` exactly match the frontend origin.
- `401 Unauthorized`: log out and log in again.
- AI request fails: check API billing, model access and backend terminal error.
- Frontend cannot reach backend: verify both terminals are running and `.env.local` uses port 5000.

## Project structure
```text
AI-Chatbot-Project/
  backend/
    src/
      config/
      middleware/
      models/
      routes/
      utils/
      server.js
  frontend/
    src/
      app/
      components/
      lib/
```
