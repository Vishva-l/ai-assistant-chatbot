# AI Assistant Chatbot

An intelligent AI-powered chatbot web application that allows users to interact with an AI assistant through a modern, responsive interface. It supports user authentication, conversational context, persistent chat history, and multiple response styles.

## 🚀 Live Demo

**Frontend:** [Add your Vercel URL here]

**Backend API:** https://ai-assistant-backend-rcfr.onrender.com/

## ✨ Features

- User registration and login
- Secure authentication using JWT
- AI-powered conversations using the Groq API
- Context-aware follow-up conversations
- Create and manage separate conversations
- Persistent chat history
- Friendly, Professional, and Creative response styles
- Light and Dark themes
- Admin dashboard and analytics
- Password visibility toggle
- Responsive user interface

## 🛠️ Technologies Used

### Frontend
- Next.js 15
- React 19
- Tailwind CSS
- JavaScript

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- Socket.IO

### AI Integration
- Groq API
- Model: `openai/gpt-oss-20b`

### Deployment
- Vercel – Frontend
- Render – Backend
- MongoDB Atlas – Database

## 📁 Project Structure

```text
AI-Chatbot-Project/
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   └── server.js
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   ├── components/
│   │   └── lib/
│   └── package.json
│
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/Vishva-l/ai-assistant-chatbot.git
```

### 2. Backend Setup

```bash
cd AI-Chatbot-Project/backend
npm install
npm run dev
```

Configure the backend environment variables in a `.env` file. Required variables include:

- `MONGO_URI`
- `JWT_SECRET`
- `GROQ_API_KEY`
- `OPENAI_MODEL`
- `ADMIN_EMAILS`
- `CLIENT_URL`

### 3. Frontend Setup

Open another terminal:

```bash
cd AI-Chatbot-Project/frontend
npm install
npm run dev
```

Configure the frontend environment variables:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_SOCKET_URL=http://localhost:5000
```

Open http://localhost:3000 in your browser.

## 🔐 Security

- Environment variables are used for sensitive configuration.
- Passwords are securely hashed.
- JWT is used for authentication.
- Backend API routes include authentication and authorization checks.

**Important:** Never upload `.env` files or API keys to GitHub.

## 👨‍💻 Developer

**Vishva Lakhtaria**  
MCA Student  
Web Development Intern – Labmentix

## 📌 Project Purpose

This project was developed as part of the Labmentix Web Development Internship to gain practical experience in full-stack web development, API integration, authentication, database management, and AI-powered application development.