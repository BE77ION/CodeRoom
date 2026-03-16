# ⚡ CodeRoom — Real-Time Collaborative Code Editor

A full-stack real-time collaborative coding platform where multiple users can write, edit, and discuss code together in shared rooms — like Google Docs for code.

---

## 🚀 Features

- **Real-Time Collaboration** — Multiple users edit code simultaneously via WebSockets
- **Syntax Highlighting** — Supports JavaScript, Python, C++, Java (CodeMirror 6)
- **Live Chat** — In-room messaging with unread notification badge
- **Room Management** — Create rooms with shareable IDs, join via ID
- **Persistent Code** — Room code saved to MongoDB, restored when rejoining
- **User Presence** — See who's currently in the room with avatar initials
- **Language Switching** — Change language, syncs for all users in room

---

## 🛠 Tech Stack

| Layer | Tech |
|---|---|
| Frontend | React 18, React Router v6, CodeMirror 6 |
| Real-Time | Socket.io (WebSockets) |
| Backend | Node.js, Express.js |
| Database | MongoDB with Mongoose |
| Dev Tools | Vite, Nodemon |

---

## 📁 Project Structure

```
coderoom/
├── client/               # React frontend (Vite)
│   └── src/
│       ├── pages/        # Home (create/join) + Editor (main room)
│       └── components/   # Shared components
└── server/               # Express + Socket.io backend
    ├── models/           # Room schema (Mongoose)
    └── routes/           # REST API for room management
```

---

## ⚙️ Setup & Run Locally

### Prerequisites
- Node.js v18+
- MongoDB running locally

### 1. Clone the repo
```bash
git clone https://github.com/YOUR_USERNAME/coderoom.git
cd coderoom
```

### 2. Backend
```bash
cd server
npm install
cp .env.example .env
npm run dev        # runs on http://localhost:5001
```

### 3. Frontend
```bash
cd client
npm install
npm run dev        # runs on http://localhost:5173
```

### 4. Test real-time
Open `http://localhost:5173` in **two browser tabs** → create a room in one → join with the same ID in the other → type in one and watch it sync!

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/rooms/create | Create a new room |
| GET | /api/rooms/:roomId | Get room by ID |
| GET | /api/rooms | Get recent rooms |

## 🔌 Socket Events

| Event | Direction | Description |
|---|---|---|
| join-room | Client → Server | Join a room |
| code-change | Client → Server | Broadcast code update |
| language-change | Client → Server | Change language for all |
| chat-message | Both | Send/receive chat |
| users-updated | Server → Client | Live user list |

---

## 🌱 Future Improvements

- Code execution (run code in browser)
- Room password protection
- Multiple files per room
- Video/audio integration
- Export code as file

---

## 👤 Author

**Pawandeep** — B.Tech 2026 | [GitHub](https://github.com/YOUR_USERNAME) | [LinkedIn](https://linkedin.com/in/YOUR_PROFILE)

---

## 📄 License

MIT
