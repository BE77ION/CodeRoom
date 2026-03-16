const express = require("express");
const { v4: uuidv4 } = require("uuid");
const Room = require("../models/Room");
const router = express.Router();

// Create a new room
router.post("/create", async (req, res) => {
  try {
    const roomId = uuidv4().slice(0, 8);
    const room = await Room.create({ roomId, name: req.body.name || "Untitled Room" });
    res.status(201).json(room);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get room by ID
router.get("/:roomId", async (req, res) => {
  try {
    const room = await Room.findOne({ roomId: req.params.roomId });
    if (!room) return res.status(404).json({ message: "Room not found" });
    res.json(room);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get all rooms (recent 20)
router.get("/", async (req, res) => {
  try {
    const rooms = await Room.find().sort({ updatedAt: -1 }).limit(20);
    res.json(rooms);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
