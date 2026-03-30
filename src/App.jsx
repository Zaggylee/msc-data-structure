import { useState, useCallback } from "react";

// ─── Data Structures ─────────────────────────────────────────────────────────

class ContactNode {
  constructor(name, phone) {
    this.contact = { name, phone };
    this.prev = null;
    this.next = null;
  }
}

class DoublyLinkedList {
  constructor() {
    this.head = null;
    this.tail = null;
    this.size = 0;
  }

  append(name, phone) {
    const node = new ContactNode(name, phone);
    if (!this.tail) {
      this.head = this.tail = node;
    } else {
      node.prev = this.tail;
      this.tail.next = node;
      this.tail = node;
    }
    this.size++;
    return node;
  }

  toForward() {
    const result = [];
    let cur = this.head;
    while (cur) {
      result.push(cur.contact);
      cur = cur.next;
    }
    return result;
  }

  toBackward() {
    const result = [];
    let cur = this.tail;
    while (cur) {
      result.push(cur.contact);
      cur = cur.prev;
    }
    return result;
  }
}

// Naive substring search (KMP-style without preprocessing for clarity)
function naiveSubstringSearch(contacts, keyword) {
  const kw = keyword.toLowerCase();
  return contacts.filter((c) => c.name.toLowerCase().includes(kw));
}

// Global store (persists across renders via module scope)
const dll = new DoublyLinkedList();
const hashTable = {}; // name → contact object

// ─── Component ───────────────────────────────────────────────────────────────

const TABS = [
  { id: "add", label: "Add", icon: "+" },
  { id: "keyword", label: "Keyword", icon: "◎" },
  { id: "exact", label: "Exact", icon: "⊕" },
  { id: "forward", label: "Forward", icon: "↓" },
  { id: "backward", label: "Backward", icon: "↑" },
];

export default function ContactManager() {
  const [tab, setTab] = useState("add");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [keyword, setKeyword] = useState("");
  const [exactName, setExactName] = useState("");
  const [log, setLog] = useState([]);
  const [contacts, setContacts] = useState([]); // triggers re-render

  const pushLog = (msg, type = "info") =>
    setLog((prev) =>
      [{ msg, type, id: Date.now() + Math.random() }, ...prev].slice(0, 40),
    );

  const refreshContacts = useCallback(() => setContacts(dll.toForward()), []);

  const handleAdd = () => {
    const n = name.trim(),
      p = phone.trim();
    if (!n || !p) {
      pushLog("Name and phone are required.", "warn");
      return;
    }
    if (hashTable[n.toLowerCase()]) {
      pushLog(`"${n}" already exists.`, "warn");
      return;
    }
    const node = dll.append(n, p);
    hashTable[n.toLowerCase()] = node.contact;
    refreshContacts();
    pushLog(`Added: ${n} — ${p}`, "success");
    setName("");
    setPhone("");
  };

  const handleKeyword = () => {
    const kw = keyword.trim();
    if (!kw) {
      pushLog("Enter a search keyword.", "warn");
      return;
    }
    const results = naiveSubstringSearch(dll.toForward(), kw);
    if (!results.length) pushLog(`No matches for "${kw}".`, "warn");
    else
      results.forEach((c) => pushLog(`Match: ${c.name} — ${c.phone}`, "match"));
  };

  const handleExact = () => {
    const key = exactName.trim().toLowerCase();
    if (!key) {
      pushLog("Enter a name.", "warn");
      return;
    }
    const c = hashTable[key];
    if (c) pushLog(`Found: ${c.name} — ${c.phone}`, "match");
    else pushLog(`No contact named "${exactName.trim()}".`, "warn");
  };

  const allForward = dll.toForward();
  const allBackward = dll.toBackward();

  const typeColors = {
    success: "#4ade80",
    warn: "#fb923c",
    match: "#60a5fa",
    info: "#94a3b8",
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#0a0a0f",
        color: "#e2e8f0",
        fontFamily: "'Courier New', monospace",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        padding: "2rem 1rem",
      }}
    >
      {/* Header */}
      <div style={{ textAlign: "center", marginBottom: "2rem" }}>
        <div
          style={{
            fontSize: "0.7rem",
            letterSpacing: "0.4em",
            color: "#475569",
            marginBottom: "0.4rem",
            textTransform: "uppercase",
          }}
        >
          Contact Management System
        </div>
        <div
          style={{
            fontSize: "2.2rem",
            fontWeight: 800,
            letterSpacing: "-0.02em",
            background: "linear-gradient(135deg, #60a5fa, #a78bfa)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}
        >
          PHONEBOOK
        </div>
        <div
          style={{
            fontSize: "0.65rem",
            color: "#334155",
            marginTop: "0.3rem",
            letterSpacing: "0.2em",
          }}
        >
          DLL · HASH TABLE · SUBSTRING SEARCH
        </div>
      </div>

      {/* Main card */}
      <div
        style={{
          width: "100%",
          maxWidth: "620px",
          background: "#0f1118",
          border: "1px solid #1e293b",
          borderRadius: "12px",
          overflow: "hidden",
        }}
      >
        {/* Tabs */}
        <div style={{ display: "flex", borderBottom: "1px solid #1e293b" }}>
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              style={{
                flex: 1,
                padding: "0.75rem 0.25rem",
                background: tab === t.id ? "#1e293b" : "transparent",
                border: "none",
                color: tab === t.id ? "#60a5fa" : "#475569",
                cursor: "pointer",
                fontSize: "0.65rem",
                letterSpacing: "0.1em",
                fontFamily: "inherit",
                borderBottom:
                  tab === t.id ? "2px solid #60a5fa" : "2px solid transparent",
                transition: "all 0.15s",
              }}
            >
              <div style={{ fontSize: "1rem", marginBottom: "2px" }}>
                {t.icon}
              </div>
              {t.label.toUpperCase()}
            </button>
          ))}
        </div>

        {/* Panel */}
        <div style={{ padding: "1.5rem" }}>
          {tab === "add" && (
            <div>
              <Label>Name</Label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Alice"
                onKeyDown={(e) => e.key === "Enter" && handleAdd()}
              />
              <Label style={{ marginTop: "1rem" }}>Phone</Label>
              <Input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="e.g. 08012345678"
                onKeyDown={(e) => e.key === "Enter" && handleAdd()}
              />
              <Btn onClick={handleAdd}>Add Contact</Btn>
              <Hint>
                Stored in doubly linked list + hash table simultaneously.
              </Hint>
            </div>
          )}

          {tab === "keyword" && (
            <div>
              <Label>Search Keyword (substring)</Label>
              <Input
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder='e.g. "Al" matches Alice, Albert…'
                onKeyDown={(e) => e.key === "Enter" && handleKeyword()}
              />
              <Btn onClick={handleKeyword}>Search</Btn>
              <Hint>Uses naive substring matching — O(n·m) per contact.</Hint>
            </div>
          )}

          {tab === "exact" && (
            <div>
              <Label>Exact Name Lookup</Label>
              <Input
                value={exactName}
                onChange={(e) => setExactName(e.target.value)}
                placeholder="e.g. Alice"
                onKeyDown={(e) => e.key === "Enter" && handleExact()}
              />
              <Btn onClick={handleExact}>Lookup</Btn>
              <Hint>O(1) hash table lookup — no iteration needed.</Hint>
            </div>
          )}

          {tab === "forward" && (
            <ContactList
              contacts={allForward}
              label="Forward traversal (head → tail)"
              dir="↓"
            />
          )}

          {tab === "backward" && (
            <ContactList
              contacts={allBackward}
              label="Backward traversal (tail → head)"
              dir="↑"
            />
          )}
        </div>
      </div>

      {/* Stats bar */}
      <div
        style={{
          marginTop: "1rem",
          width: "100%",
          maxWidth: "620px",
          display: "flex",
          gap: "1rem",
        }}
      >
        {[
          { label: "Contacts", value: contacts.length },
          { label: "Hash keys", value: Object.keys(hashTable).length },
          { label: "List nodes", value: dll.size },
        ].map((s) => (
          <div
            key={s.label}
            style={{
              flex: 1,
              background: "#0f1118",
              border: "1px solid #1e293b",
              borderRadius: "8px",
              padding: "0.6rem",
              textAlign: "center",
            }}
          >
            <div
              style={{ fontSize: "1.3rem", fontWeight: 700, color: "#60a5fa" }}
            >
              {s.value}
            </div>
            <div
              style={{
                fontSize: "0.6rem",
                color: "#475569",
                letterSpacing: "0.1em",
                textTransform: "uppercase",
              }}
            >
              {s.label}
            </div>
          </div>
        ))}
      </div>

      {/* Log */}
      {log.length > 0 && (
        <div
          style={{
            marginTop: "1rem",
            width: "100%",
            maxWidth: "620px",
            background: "#0f1118",
            border: "1px solid #1e293b",
            borderRadius: "12px",
            padding: "1rem",
            maxHeight: "220px",
            overflowY: "auto",
          }}
        >
          <div
            style={{
              fontSize: "0.6rem",
              letterSpacing: "0.2em",
              color: "#334155",
              marginBottom: "0.5rem",
            }}
          >
            ACTIVITY LOG
          </div>
          {log.map((entry) => (
            <div
              key={entry.id}
              style={{
                fontSize: "0.78rem",
                color: typeColors[entry.type],
                padding: "0.2rem 0",
                borderBottom: "1px solid #0d1117",
              }}
            >
              <span style={{ color: "#1e293b", marginRight: "0.5rem" }}>›</span>
              {entry.msg}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Small helpers ────────────────────────────────────────────────────────────

function Label({ children, style }) {
  return (
    <div
      style={{
        fontSize: "0.65rem",
        letterSpacing: "0.15em",
        color: "#475569",
        marginBottom: "0.4rem",
        textTransform: "uppercase",
        ...style,
      }}
    >
      {children}
    </div>
  );
}

function Input({ value, onChange, placeholder, onKeyDown }) {
  return (
    <input
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      onKeyDown={onKeyDown}
      style={{
        width: "100%",
        background: "#070a10",
        border: "1px solid #1e293b",
        borderRadius: "6px",
        color: "#e2e8f0",
        fontFamily: "'Courier New', monospace",
        fontSize: "0.9rem",
        padding: "0.6rem 0.8rem",
        outline: "none",
        boxSizing: "border-box",
        marginBottom: "0.5rem",
      }}
    />
  );
}

function Btn({ children, onClick }) {
  return (
    <button
      onClick={onClick}
      style={{
        marginTop: "0.5rem",
        width: "100%",
        padding: "0.65rem",
        background: "linear-gradient(135deg, #1d4ed8, #4f46e5)",
        border: "none",
        borderRadius: "6px",
        color: "#fff",
        fontFamily: "'Courier New', monospace",
        fontSize: "0.8rem",
        letterSpacing: "0.1em",
        cursor: "pointer",
        fontWeight: 700,
      }}
    >
      {children}
    </button>
  );
}

function Hint({ children }) {
  return (
    <div
      style={{
        marginTop: "0.6rem",
        fontSize: "0.65rem",
        color: "#334155",
        fontStyle: "italic",
      }}
    >
      {children}
    </div>
  );
}

function ContactList({ contacts, label, dir }) {
  if (!contacts.length)
    return (
      <div
        style={{
          color: "#334155",
          fontSize: "0.8rem",
          textAlign: "center",
          padding: "2rem",
        }}
      >
        No contacts yet. Add some first.
      </div>
    );
  return (
    <div>
      <div
        style={{
          fontSize: "0.65rem",
          letterSpacing: "0.15em",
          color: "#475569",
          marginBottom: "0.8rem",
          textTransform: "uppercase",
        }}
      >
        {dir} {label}
      </div>
      {contacts.map((c, i) => (
        <div
          key={c.name + i}
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "0.55rem 0.8rem",
            marginBottom: "0.4rem",
            background: "#070a10",
            border: "1px solid #1e293b",
            borderRadius: "6px",
            fontSize: "0.82rem",
          }}
        >
          <span style={{ color: "#60a5fa", fontWeight: 700 }}>{c.name}</span>
          <span style={{ color: "#475569" }}>{c.phone}</span>
        </div>
      ))}
    </div>
  );
}
