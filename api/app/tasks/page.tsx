"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase-browser";

type Task = { id: string; title: string; done: boolean; created_at: string };

export default function TasksPage() {
  const router = useRouter();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState("");
  const [error, setError] = useState("");

  async function authHeaders() {
    const { data } = await supabaseBrowser.auth.getSession();
    const token = data.session?.access_token;
    if (!token) {
      router.push("/login");
      return null;
    }
    return { Authorization: `Bearer ${token}`, "Content-Type": "application/json" };
  }

  async function load() {
    const headers = await authHeaders();
    if (!headers) return;
    const res = await fetch("/api/tasks", { headers });
    if (!res.ok) return setError("Could not load tasks");
    setTasks(await res.json());
  }

  async function addTask() {
    const headers = await authHeaders();
    if (!headers || !title.trim()) return;
    const res = await fetch("/api/tasks", { method: "POST", headers, body: JSON.stringify({ title }) });
    if (!res.ok) return setError("Could not add task");
    setTitle("");
    load();
  }

  async function toggle(task: Task) {
    const headers = await authHeaders();
    if (!headers) return;
    await fetch(`/api/tasks/${task.id}`, { method: "PATCH", headers, body: JSON.stringify({ done: !task.done }) });
    load();
  }

  async function signOut() {
    await supabaseBrowser.auth.signOut();
    router.push("/login");
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <main style={{ maxWidth: 480, margin: "3rem auto", display: "grid", gap: 12 }}>
      <h1>My tasks</h1>
      <div style={{ display: "flex", gap: 8 }}>
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="New task" />
        <button onClick={addTask}>Add</button>
      </div>
      {error && <p>{error}</p>}
      <ul>
        {tasks.map((t) => (
          <li key={t.id}>
            <label>
              <input type="checkbox" checked={t.done} onChange={() => toggle(t)} /> {t.title}
            </label>
          </li>
        ))}
      </ul>
      <button onClick={signOut}>Sign out</button>
    </main>
  );
}