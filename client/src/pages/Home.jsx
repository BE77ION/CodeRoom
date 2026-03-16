import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { Plus, LogIn, Code2 } from "lucide-react";

const inputStyle = {
  width: "100%", padding: "0.75rem 1rem",
  background: "#1c1c2e", border: "1px solid #2e2e45",
  borderRadius: "8px", color: "#e8e8f0", fontSize: "0.95rem",
  outline: "none",
};

export default function Home() {
  const [username, setUsername] = useState("");
  const [roomName, setRoomName] = useState("");
  const [joinId, setJoinId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const saveUsername = (name) => sessionStorage.setItem("username", name);

  const createRoom = async () => {
    if (!username.trim()) return setError("Enter your name first");
    setLoading(true); setError("");
    try {
      const res = await axios.post("/api/rooms/create", { name: roomName || "Untitled Room" });
      saveUsername(username);
      navigate(`/room/${res.data.roomId}`);
    } catch { setError("Failed to create room"); }
    finally { setLoading(false); }
  };

  const joinRoom = async () => {
    if (!username.trim()) return setError("Enter your name first");
    if (!joinId.trim()) return setError("Enter a Room ID");
    setLoading(true); setError("");
    try {
      await axios.get(`/api/rooms/${joinId.trim()}`);
      saveUsername(username);
      navigate(`/room/${joinId.trim()}`);
    } catch { setError("Room not found. Check the Room ID."); }
    finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "2rem", background: "var(--bg)" }}>
      {/* Logo */}
      <div style={{ textAlign: "center", marginBottom: "3rem" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "0.75rem", marginBottom: "0.75rem" }}>
          <div style={{ background: "linear-gradient(135deg, #7c6af7, #4ade80)", borderRadius: "12px", padding: "0.6rem", display: "flex" }}>
            <Code2 size={28} color="#fff" />
          </div>
          <h1 style={{ fontSize: "2.5rem", fontWeight: 800, letterSpacing: "-1px" }}>
            Code<span style={{ color: "var(--accent)" }}>Room</span>
          </h1>
        </div>
        <p style={{ color: "var(--muted)", fontSize: "1rem" }}>Real-time collaborative code editor. No signup needed.</p>
      </div>

      {/* Card */}
      <div style={{ width: "100%", maxWidth: "460px", background: "var(--surface)", border: "1px solid var(--border)", borderRadius: "16px", padding: "2rem" }}>

        {error && (
          <div style={{ background: "rgba(248,113,113,0.1)", border: "1px solid var(--danger)", color: "var(--danger)", padding: "0.75rem 1rem", borderRadius: "8px", marginBottom: "1.25rem", fontSize: "0.9rem" }}>
            {error}
          </div>
        )}

        {/* Username */}
        <div style={{ marginBottom: "1.5rem" }}>
          <label style={{ fontSize: "0.8rem", color: "var(--muted)", display: "block", marginBottom: "0.4rem", fontWeight: 600 }}>YOUR NAME</label>
          <input value={username} onChange={e => setUsername(e.target.value)} placeholder="e.g. Pawandeep" style={inputStyle} />
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
          {/* Create Room */}
          <div style={{ background: "var(--surface2)", borderRadius: "12px", padding: "1.25rem", border: "1px solid var(--border)" }}>
            <h3 style={{ fontWeight: 700, marginBottom: "0.75rem", fontSize: "0.95rem" }}>Create Room</h3>
            <input value={roomName} onChange={e => setRoomName(e.target.value)} placeholder="Room name (optional)" style={{ ...inputStyle, marginBottom: "0.75rem", fontSize: "0.85rem" }} />
            <button onClick={createRoom} disabled={loading} style={{
              width: "100%", padding: "0.65rem", background: "var(--accent)", color: "#fff",
              border: "none", borderRadius: "8px", fontWeight: 700, fontSize: "0.9rem",
              display: "flex", alignItems: "center", justifyContent: "center", gap: "0.4rem",
            }}>
              <Plus size={16} /> Create
            </button>
          </div>

          {/* Join Room */}
          <div style={{ background: "var(--surface2)", borderRadius: "12px", padding: "1.25rem", border: "1px solid var(--border)" }}>
            <h3 style={{ fontWeight: 700, marginBottom: "0.75rem", fontSize: "0.95rem" }}>Join Room</h3>
            <input value={joinId} onChange={e => setJoinId(e.target.value)} placeholder="Enter Room ID" style={{ ...inputStyle, marginBottom: "0.75rem", fontSize: "0.85rem" }} />
            <button onClick={joinRoom} disabled={loading} style={{
              width: "100%", padding: "0.65rem", background: "var(--accent2)", color: "#0d0d14",
              border: "none", borderRadius: "8px", fontWeight: 700, fontSize: "0.9rem",
              display: "flex", alignItems: "center", justifyContent: "center", gap: "0.4rem",
            }}>
              <LogIn size={16} /> Join
            </button>
          </div>
        </div>
      </div>

      <p style={{ color: "var(--muted)", marginTop: "2rem", fontSize: "0.85rem" }}>
        Share the Room ID with teammates to code together in real time ⚡
      </p>
    </div>
  );
}
