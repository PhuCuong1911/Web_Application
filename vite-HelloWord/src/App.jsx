import { useEffect, useMemo, useRef, useState } from "react";
import "./App.css";

const MODES = {
  focus: { label: "Tập trung", minutes: 25 },
  short: { label: "Nghỉ ngắn", minutes: 5 },
  long: { label: "Nghỉ dài", minutes: 15 },
};

const FILTERS = [
  { key: "all", label: "Tất cả" },
  { key: "active", label: "Đang làm" },
  { key: "done", label: "Hoàn thành" },
];

const pad = (n) => String(n).padStart(2, "0");

function loadTasks() {
  try {
    return JSON.parse(localStorage.getItem("focus-tasks")) ?? [];
  } catch {
    return [];
  }
}

function greeting(hour) {
  if (hour < 12) return "Chào buổi sáng";
  if (hour < 18) return "Chào buổi chiều";
  return "Chào buổi tối";
}

function Ring({ value, size = 220, stroke = 12, children }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div className="ring" style={{ width: size, height: size }}>
      <svg width={size} height={size}>
        <defs>
          <linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#8b5cf6" />
            <stop offset="100%" stopColor="#22d3ee" />
          </linearGradient>
        </defs>
        <circle
          className="ring-bg"
          cx={size / 2}
          cy={size / 2}
          r={r}
          strokeWidth={stroke}
        />
        <circle
          className="ring-fg"
          cx={size / 2}
          cy={size / 2}
          r={r}
          strokeWidth={stroke}
          strokeDasharray={c}
          strokeDashoffset={c * (1 - value)}
        />
      </svg>
      <div className="ring-content">{children}</div>
    </div>
  );
}

function App() {
  // ----- Đồng hồ -----
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  // ----- Pomodoro -----
  const [mode, setMode] = useState("focus");
  const [left, setLeft] = useState(MODES.focus.minutes * 60);
  const [running, setRunning] = useState(false);
  const [sessions, setSessions] = useState(0);

  // giữ giá trị "left" mới nhất để interval đọc được mà không phải tạo lại
  const leftRef = useRef(left);
  useEffect(() => {
    leftRef.current = left;
  }, [left]);

  // đếm ngược + xử lý khi hết giờ ngay trong callback (không gọi setState trực tiếp trong effect)
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      const next = leftRef.current - 1;
      leftRef.current = next;
      setLeft(next);
      if (next <= 0) {
        clearInterval(id);
        setRunning(false);
        if (mode === "focus") setSessions((s) => s + 1);
      }
    }, 1000);
    return () => clearInterval(id);
  }, [running, mode]);

  // hiện thời gian còn lại trên tab trình duyệt
  useEffect(() => {
    document.title = running
      ? `${pad(Math.floor(left / 60))}:${pad(left % 60)} · Focus Hub`
      : "Focus Hub";
  }, [left, running]);

  const total = MODES[mode].minutes * 60;

  const switchMode = (key) => {
    setMode(key);
    setLeft(MODES[key].minutes * 60);
    setRunning(false);
  };
  const resetTimer = () => {
    setLeft(total);
    setRunning(false);
  };

  // ----- Việc cần làm -----
  const [tasks, setTasks] = useState(loadTasks);
  const [text, setText] = useState("");
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    localStorage.setItem("focus-tasks", JSON.stringify(tasks));
  }, [tasks]);

  const addTask = (e) => {
    e.preventDefault();
    const title = text.trim();
    if (!title) return;
    setTasks((t) => [{ id: Date.now(), title, done: false }, ...t]);
    setText("");
  };
  const toggle = (id) =>
    setTasks((t) => t.map((x) => (x.id === id ? { ...x, done: !x.done } : x)));
  const remove = (id) => setTasks((t) => t.filter((x) => x.id !== id));
  const clearDone = () => setTasks((t) => t.filter((x) => !x.done));

  const doneCount = tasks.filter((t) => t.done).length;
  const progress = tasks.length ? doneCount / tasks.length : 0;

  const visible = useMemo(() => {
    if (filter === "active") return tasks.filter((t) => !t.done);
    if (filter === "done") return tasks.filter((t) => t.done);
    return tasks;
  }, [tasks, filter]);

  const dateText = now.toLocaleDateString("vi-VN", {
    weekday: "long",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
  const timeText = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;

  return (
    <div className="app">
      <div className="glow glow-a" />
      <div className="glow glow-b" />

      <header className="topbar">
        <div className="brand">
          <span className="brand-dot" />
          Focus Hub
        </div>
        <div className="clock">
          <strong>{timeText}</strong>
          <span>{dateText}</span>
        </div>
      </header>

      <section className="hero">
        <h1>
          {greeting(now.getHours())}!{" "}
          <span className="grad">Hôm nay mình tập trung nhé.</span>
        </h1>
        <p>
          Hoàn thành {doneCount}/{tasks.length} việc · {sessions} phiên tập
          trung
        </p>
      </section>

      <main className="grid">
        {/* ---- Pomodoro ---- */}
        <section className="card timer-card">
          <div className="card-head">
            <h2>Đồng hồ Pomodoro</h2>
          </div>

          <div className="tabs">
            {Object.entries(MODES).map(([key, m]) => (
              <button
                key={key}
                className={mode === key ? "tab active" : "tab"}
                onClick={() => switchMode(key)}
              >
                {m.label}
              </button>
            ))}
          </div>

          <Ring value={total ? left / total : 0}>
            <div className="time">
              {pad(Math.floor(left / 60))}:{pad(left % 60)}
            </div>
            <div className="time-label">{MODES[mode].label}</div>
          </Ring>

          <div className="actions">
            <button
              className="btn primary"
              onClick={() => (left > 0 ? setRunning((r) => !r) : resetTimer())}
            >
              {left === 0 ? "Làm lại" : running ? "Tạm dừng" : "Bắt đầu"}
            </button>
            <button className="btn ghost" onClick={resetTimer}>
              Đặt lại
            </button>
          </div>
        </section>

        {/* ---- Việc cần làm ---- */}
        <section className="card tasks-card">
          <div className="card-head">
            <h2>Việc cần làm</h2>
            <Ring value={progress} size={56} stroke={6}>
              <span className="mini">{Math.round(progress * 100)}%</span>
            </Ring>
          </div>

          <form className="add" onSubmit={addTask}>
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Thêm việc mới rồi nhấn Enter…"
            />
            <button className="btn primary" type="submit">
              Thêm
            </button>
          </form>

          <div className="tabs small">
            {FILTERS.map((f) => (
              <button
                key={f.key}
                className={filter === f.key ? "tab active" : "tab"}
                onClick={() => setFilter(f.key)}
              >
                {f.label}
              </button>
            ))}
          </div>

          <ul className="list">
            {visible.length === 0 && (
              <li className="empty">
                Chưa có việc nào ở đây. Thêm một việc nhỏ để bắt đầu ✨
              </li>
            )}
            {visible.map((t) => (
              <li key={t.id} className={t.done ? "item done" : "item"}>
                <button
                  className="check"
                  onClick={() => toggle(t.id)}
                  aria-label="Đánh dấu hoàn thành"
                >
                  {t.done ? "✓" : ""}
                </button>
                <span className="title">{t.title}</span>
                <button
                  className="del"
                  onClick={() => remove(t.id)}
                  aria-label="Xoá"
                >
                  ×
                </button>
              </li>
            ))}
          </ul>

          {doneCount > 0 && (
            <button className="link" onClick={clearDone}>
              Xoá {doneCount} việc đã xong
            </button>
          )}
        </section>
      </main>

      <footer className="foot">
        Làm bằng React + Vite · Dữ liệu được lưu ngay trên trình duyệt của bạn
      </footer>
    </div>
  );
}

export default App;
