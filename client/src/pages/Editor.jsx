import { useEffect, useState, useRef, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { io } from "socket.io-client";
import CodeMirror from "@uiw/react-codemirror";
import { javascript } from "@codemirror/lang-javascript";
import { python } from "@codemirror/lang-python";
import { cpp } from "@codemirror/lang-cpp";
import { java } from "@codemirror/lang-java";
import { oneDark } from "@codemirror/theme-one-dark";
import { Copy, LogOut, Users, MessageSquare, X, Send, Sun, Moon } from "lucide-react";
import { useTheme } from "../ThemeContext";

const LANGUAGES = ["javascript", "python", "cpp", "java"];

const LANG_EXT = {
  javascript: javascript({ jsx: true }),
  python: python(),
  cpp: cpp(),
  java: java(),
};

const LANG_STARTERS = {
  javascript: `// JavaScript - CodeRoom\nconsole.log("Hello, World!");\n`,
  python: `# Python - CodeRoom\nprint("Hello, World!")\n`,
  cpp: `// C++ - CodeRoom\n#include <iostream>\nusing namespace std;\n\nint main() {\n    cout << "Hello, World!" << endl;\n    return 0;\n}\n`,
  java: `// Java - CodeRoom\npublic class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello, World!");\n    }\n}\n`,
};

export default function Editor() {
  const { roomId } = useParams();
  const navigate = useNavigate();
  const socketRef = useRef(null);

  const [code, setCode] = useState("");
  const [language, setLanguage] = useState("javascript");
  const [users, setUsers] = useState([]);
  const [messages, setMessages] = useState([]);
  const [chatInput, setChatInput] = useState("");
  const [showChat, setShowChat] = useState(false);
  const [copied, setCopied] = useState(false);
  const [username] = useState(() => sessionStorage.getItem("username") || "Anonymous");
  const [connected, setConnected] = useState(false);
  const [unread, setUnread] = useState(0);
  const { theme, toggle } = useTheme();

  const isRemoteUpdate = useRef(false);
  const saveTimer = useRef(null);
  const chatEndRef = useRef(null);

  useEffect(() => {
    socketRef.current = io("https://coderoom-backend-aumr.onrender.com");
    const socket = socketRef.current;

    socket.on("connect", () => {
      setConnected(true);
      socket.emit("join-room", { roomId, username });
    });

    socket.on("room-state", ({ code: c, language: l }) => {
      const lang = l || "javascript";
      const initialCode = c || LANG_STARTERS[lang] || "";
      // Don't flag as remote update — this is the initial load, not a peer edit.
      // Setting isRemoteUpdate here caused CodeMirror's onChange to bail and
      // the starter code never rendered on first entry.
      setCode(initialCode);
      setLanguage(lang);
      // If the room is brand-new (no code yet), persist the starter to the server
      // so late-joiners also see it immediately.
      if (!c) {
        socket.emit("code-change", { roomId, code: initialCode });
      }
    });

    socket.on("code-update", (newCode) => {
      isRemoteUpdate.current = true;
      setCode(newCode);
    });

    socket.on("language-update", (lang) => {
      setLanguage(lang);
      isRemoteUpdate.current = true;
      setCode(LANG_STARTERS[lang] || "");
    });

    socket.on("users-updated", setUsers);

    socket.on("chat-message", (msg) => {
      setMessages(prev => [...prev, msg]);
      if (!showChat) setUnread(n => n + 1);
    });

    socket.on("user-joined", ({ username: u }) => {
      setMessages(prev => [...prev, { username: "system", message: `${u} joined`, time: new Date().toISOString() }]);
    });

    socket.on("user-left", ({ username: u }) => {
      setMessages(prev => [...prev, { username: "system", message: `${u} left`, time: new Date().toISOString() }]);
    });

    return () => socket.disconnect();
  }, [roomId]);

  useEffect(() => {
    if (chatEndRef.current) chatEndRef.current.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleCodeChange = useCallback((val) => {
    if (isRemoteUpdate.current) { isRemoteUpdate.current = false; return; }
    setCode(val);
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      socketRef.current?.emit("code-change", { roomId, code: val });
    }, 300);
  }, [roomId]);

  const handleLanguageChange = (lang) => {
    setLanguage(lang);
    const starter = LANG_STARTERS[lang];
    setCode(starter);
    socketRef.current?.emit("language-change", { roomId, language: lang });
    socketRef.current?.emit("code-change", { roomId, code: starter });
  };

  const sendMessage = () => {
    if (!chatInput.trim()) return;
    socketRef.current?.emit("chat-message", { roomId, username, message: chatInput });
    setChatInput("");
  };

  const copyRoomId = () => {
    navigator.clipboard.writeText(roomId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const openChat = () => { setShowChat(true); setUnread(0); };

  return (
    <div style={{ height: "100vh", display: "flex", flexDirection: "column", background: "var(--bg)" }}>
      {/* Topbar */}
      <div style={{
        height: "52px", background: "var(--surface)", borderBottom: "1px solid var(--border)",
        display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 1.25rem",
        flexShrink: 0,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
          <span style={{ fontWeight: 800, fontSize: "1.1rem" }}>
            Code<span style={{ color: "var(--accent)" }}>Room</span>
          </span>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", background: "var(--surface2)", border: "1px solid var(--border)", borderRadius: "8px", padding: "0.3rem 0.75rem" }}>
            <span className="mono" style={{ fontSize: "0.82rem", color: "var(--muted)" }}>ID:</span>
            <span className="mono" style={{ fontSize: "0.82rem", color: "var(--accent2)", fontWeight: 600 }}>{roomId}</span>
            <button onClick={copyRoomId} style={{ background: "transparent", border: "none", color: copied ? "var(--accent2)" : "var(--muted)", display: "flex", padding: "0" }}>
              <Copy size={13} />
            </button>
          </div>
          {copied && <span style={{ fontSize: "0.8rem", color: "var(--accent2)" }}>Copied!</span>}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
          {/* Language selector */}
          <select value={language} onChange={e => handleLanguageChange(e.target.value)} style={{
            background: "var(--surface2)", border: "1px solid var(--border)", color: "var(--text)",
            padding: "0.3rem 0.75rem", borderRadius: "6px", fontSize: "0.85rem", outline: "none",
          }}>
            {LANGUAGES.map(l => <option key={l} value={l}>{l}</option>)}
          </select>

          {/* Theme toggle */}
          <button
            onClick={toggle}
            title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            style={{
              background: "var(--toggle-bg)", border: "1px solid var(--border)",
              borderRadius: "6px", width: "32px", height: "32px",
              display: "flex", alignItems: "center", justifyContent: "center",
              color: "var(--toggle-icon)",
            }}
          >
            {theme === "dark" ? <Sun size={15} /> : <Moon size={15} />}
          </button>

          {/* Users */}
          <div style={{ display: "flex", alignItems: "center", gap: "0.35rem", color: "var(--muted)", fontSize: "0.85rem" }}>
            <Users size={15} />
            <span>{users.length}</span>
            <div style={{ display: "flex", gap: "0.25rem", marginLeft: "0.25rem" }}>
              {users.slice(0, 4).map((u, i) => (
                <div key={i} title={u.username} style={{
                  width: "26px", height: "26px", borderRadius: "50%", fontSize: "0.7rem", fontWeight: 700,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  background: `hsl(${(u.username.charCodeAt(0) * 37) % 360}, 60%, 45%)`, color: "#fff",
                }}>
                  {u.username[0].toUpperCase()}
                </div>
              ))}
            </div>
          </div>

          {/* Chat */}
          <button onClick={openChat} style={{
            position: "relative", background: "var(--surface2)", border: "1px solid var(--border)",
            color: "var(--text)", padding: "0.35rem 0.75rem", borderRadius: "6px", fontSize: "0.85rem",
            display: "flex", alignItems: "center", gap: "0.35rem",
          }}>
            <MessageSquare size={15} /> Chat
            {unread > 0 && (
              <span style={{ position: "absolute", top: "-6px", right: "-6px", background: "var(--accent)", color: "#fff", borderRadius: "50%", width: "18px", height: "18px", fontSize: "0.7rem", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700 }}>{unread}</span>
            )}
          </button>

          {/* Leave */}
          <button onClick={() => navigate("/")} style={{
            background: "transparent", border: "1px solid var(--border)", color: "var(--muted)",
            padding: "0.35rem 0.75rem", borderRadius: "6px", fontSize: "0.85rem",
            display: "flex", alignItems: "center", gap: "0.35rem",
          }}>
            <LogOut size={14} /> Leave
          </button>
        </div>
      </div>

      {/* Editor area */}
      <div style={{ flex: 1, overflow: "hidden", position: "relative" }}>
        <CodeMirror
          value={code}
          height="100%"
          theme={theme === "dark" ? oneDark : "light"}
          extensions={[LANG_EXT[language]]}
          onChange={handleCodeChange}
          style={{ height: "100%", fontSize: "14px" }}
          basicSetup={{ lineNumbers: true, foldGutter: true, autocompletion: true }}
        />

        {/* Connection indicator */}
        <div style={{ position: "absolute", bottom: "1rem", left: "1rem", display: "flex", alignItems: "center", gap: "0.4rem", background: "var(--surface)", border: "1px solid var(--border)", borderRadius: "20px", padding: "0.3rem 0.75rem", fontSize: "0.78rem" }}>
          <span style={{ width: "7px", height: "7px", borderRadius: "50%", background: connected ? "var(--accent2)" : "var(--danger)", display: "inline-block" }} />
          <span style={{ color: "var(--muted)" }}>{connected ? "Connected" : "Connecting..."}</span>
        </div>
      </div>

      {/* Chat Panel */}
      {showChat && (
        <div style={{
          position: "fixed", right: 0, top: "52px", bottom: 0, width: "300px",
          background: "var(--surface)", borderLeft: "1px solid var(--border)",
          display: "flex", flexDirection: "column", zIndex: 100,
        }}>
          <div style={{ padding: "1rem", borderBottom: "1px solid var(--border)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontWeight: 700 }}>Chat</span>
            <button onClick={() => setShowChat(false)} style={{ background: "transparent", border: "none", color: "var(--muted)", display: "flex" }}>
              <X size={18} />
            </button>
          </div>

          <div style={{ flex: 1, overflowY: "auto", padding: "0.75rem", display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            {messages.length === 0 && (
              <div style={{ color: "var(--muted)", textAlign: "center", marginTop: "2rem", fontSize: "0.85rem" }}>No messages yet</div>
            )}
            {messages.map((msg, i) => (
              msg.username === "system" ? (
                <div key={i} style={{ textAlign: "center", fontSize: "0.75rem", color: "var(--muted)", fontStyle: "italic" }}>{msg.message}</div>
              ) : (
                <div key={i} style={{ background: msg.username === username ? "rgba(124,106,247,0.15)" : "var(--surface2)", borderRadius: "8px", padding: "0.6rem 0.75rem", border: "1px solid var(--border)" }}>
                  <div style={{ fontSize: "0.75rem", color: msg.username === username ? "var(--accent)" : "var(--accent2)", fontWeight: 700, marginBottom: "0.2rem" }}>
                    {msg.username === username ? "You" : msg.username}
                  </div>
                  <div style={{ fontSize: "0.88rem" }}>{msg.message}</div>
                </div>
              )
            ))}
            <div ref={chatEndRef} />
          </div>

          <div style={{ padding: "0.75rem", borderTop: "1px solid var(--border)", display: "flex", gap: "0.5rem" }}>
            <input
              value={chatInput}
              onChange={e => setChatInput(e.target.value)}
              onKeyDown={e => e.key === "Enter" && sendMessage()}
              placeholder="Type a message..."
              style={{ flex: 1, padding: "0.6rem 0.75rem", background: "var(--surface2)", border: "1px solid var(--border)", borderRadius: "8px", color: "var(--text)", fontSize: "0.88rem", outline: "none" }}
            />
            <button onClick={sendMessage} style={{ background: "var(--accent)", border: "none", color: "#fff", padding: "0.6rem", borderRadius: "8px", display: "flex" }}>
              <Send size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
