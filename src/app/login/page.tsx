"use client";
import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { Button, Field, inputCls } from "@/components/ui";

export default function Login() {
  const [mode, setMode] = useState<"entrar" | "criar">("entrar");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    if (mode === "entrar") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setMsg(error.message === "Invalid login credentials" ? "Email ou palavra-passe errados." : error.message === "Email not confirmed" ? "Confirma primeiro o teu email (vê a caixa de entrada)." : error.message);
    } else {
      const { data, error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin } });
      if (error) setMsg(/already registered/i.test(error.message) ? "Já existe uma conta com este email. Usa \"Entrar\"." : error.message);
      else if (!data.session) setMsg("Conta criada. Abre o email de confirmação e depois entra aqui.");
    }
    setBusy(false);
  }

  return (
    <div className="mx-auto flex min-h-dvh max-w-[480px] flex-col justify-center gap-8 bg-bg px-6">
      <div>
        <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-[20px] bg-green">
          <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 6l7 13 7-13" /></svg>
        </div>
        <h1 className="font-display text-4xl font-bold">Vigor</h1>
        <p className="mt-2 text-muted">O teu plano de treino e alimentação, ajustado ao que tens em casa.</p>
      </div>
      <form onSubmit={submit} className="flex flex-col gap-4">
        <Field label="Email">
          <input className={inputCls} type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </Field>
        <Field label="Palavra-passe" hint={mode === "criar" ? "Pelo menos 6 caracteres." : undefined}>
          <input className={inputCls} type="password" autoComplete={mode === "entrar" ? "current-password" : "new-password"} required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} />
        </Field>
        {msg && <p role="status" className="rounded-xl bg-orange-soft p-3 text-sm text-orange">{msg}</p>}
        <Button type="submit" disabled={busy}>{mode === "entrar" ? "Entrar" : "Criar conta"}</Button>
        <button type="button" className="min-h-[44px] text-sm font-semibold text-green" onClick={() => { setMode(mode === "entrar" ? "criar" : "entrar"); setMsg(null); }}>
          {mode === "entrar" ? "Primeira vez? Criar conta" : "Já tenho conta"}
        </button>
      </form>
    </div>
  );
}
