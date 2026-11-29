"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase-browser";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  async function signIn() {
    const { error } = await supabaseBrowser.auth.signInWithPassword({ email, password });
    if (error) return setMessage(error.message);
    router.push("/tasks");
  }

  async function signUp() {
    const { error } = await supabaseBrowser.auth.signUp({ email, password });
    if (error) return setMessage(error.message);
    router.push("/tasks");
  }

  return (
    <main style={{ maxWidth: 360, margin: "4rem auto", display: "grid", gap: 12 }}>
      <h1>Task Tracker</h1>
      <input placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
      <input placeholder="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
      <button onClick={signIn}>Sign in</button>
      <button onClick={signUp}>Create account</button>
      {message && <p>{message}</p>}
    </main>
  );
}