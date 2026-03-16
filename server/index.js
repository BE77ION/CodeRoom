const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const roomRoutes = require("./routes/rooms");
const Room = require("./models/Room");

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: "*", methods: ["GET", "POST"] },
});

app.use(cors());
app.use(express.json());
app.use("/api/rooms", roomRoutes);
app.get("/", (req, res) => res.send("CodeRoom API running"));

// Track users in each room: { roomId: [{ socketId, username }] }
const roomUsers = {};

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  // Join a room
  socket.on("join-room", async ({ roomId, username }) => {
    socket.join(roomId);
    socket.roomId = roomId;
    socket.username = username;

    if (!roomUsers[roomId]) roomUsers[roomId] = [];
    roomUsers[roomId] = roomUsers[roomId].filter(u => u.socketId !== socket.id);
    roomUsers[roomId].push({ socketId: socket.id, username });

    // Send current room state to new user
    try {
      const room = await Room.findOne({ roomId });
      if (room) socket.emit("room-state", { code: room.code, language: room.language });
    } catch (e) {}

    // Notify everyone of updated user list
    io.to(roomId).emit("users-updated", roomUsers[roomId]);
    socket.to(roomId).emit("user-joined", { username });
    console.log(`${username} joined room ${roomId}`);
  });

  // Code change — broadcast to everyone else in room
  socket.on("code-change", async ({ roomId, code }) => {
    socket.to(roomId).emit("code-update", code);
    // Persist to DB (debounced on client side)
    try {
      await Room.findOneAndUpdate({ roomId }, { code, updatedAt: new Date() });
    } catch (e) {}
  });

  // Language change
  socket.on("language-change", async ({ roomId, language }) => {
    socket.to(roomId).emit("language-update", language);
    try {
      await Room.findOneAndUpdate({ roomId }, { language });
    } catch (e) {}
  });

  // Chat message
  socket.on("chat-message", ({ roomId, username, message }) => {
    io.to(roomId).emit("chat-message", { username, message, time: new Date().toISOString() });
  });

  // Disconnect
  socket.on("disconnect", () => {
    const { roomId, username } = socket;
    if (roomId && roomUsers[roomId]) {
      roomUsers[roomId] = roomUsers[roomId].filter(u => u.socketId !== socket.id);
      io.to(roomId).emit("users-updated", roomUsers[roomId]);
      io.to(roomId).emit("user-left", { username });
      if (roomUsers[roomId].length === 0) delete roomUsers[roomId];
    }
    console.log("User disconnected:", socket.id);
  });
});

mongoose
  .connect(process.env.MONGO_URI || "mongodb://localhost:27017/coderoom")
  .then(() => {
    console.log("MongoDB connected");
    server.listen(process.env.PORT || 5001, () =>
      console.log(`CodeRoom server on port ${process.env.PORT || 5001}`)
    );
  })
  .catch(console.error);
