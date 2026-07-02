"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { api } from "../../lib/api";
import { Mail, Lock, ArrowRight, AlertCircle, Eye, EyeOff, Sun, Moon } from "lucide-react";

const QUICK = [
  { label: "🎓 Student",     email: "student@hostelhub.com", pass: "student123", color: "#2563eb" },
  { label: "👥 Parent",      email: "parent@hostelhub.com",  pass: "parent123",  color: "#7c3aed" },
  { label: "🏢 Warden",      email: "warden@hostelhub.com",  pass: "warden123",  color: "#059669" },
  { label: "⚙️ Admin",       email: "admin@hostelhub.com",   pass: "admin123",   color: "#d97706" },
];

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail]     = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw]   = useState(false);
  const [error, setError]     = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [dark, setDark]       = useState(false);

  useEffect(() => {
    const d = localStorage.getItem("hh_theme") === "dark";
    setDark(d);
    document.documentElement.classList.toggle("dark", d);
  }, []);

  const toggleDark = () => {
    const n = !dark; setDark(n);
    document.documentElement.classList.toggle("dark", n);
    localStorage.setItem("hh_theme", n ? "dark" : "light");
  };

  const prefill = (e: string, p: string) => {
    setEmail(e); setPassword(p); setError(null);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await api.login({ email, password });
      const role: string = res.user.role;
      const routes: Record<string, string> = {
        STUDENT: "/student/dashboard",
        PARENT:  "/parent/dashboard",
        WARDEN:  "/warden/dashboard",
        ADMIN:   "/admin/dashboard",
      };
      router.push(routes[role] ?? "/login");
    } catch (err: any) {
      setError(err.message ?? "Invalid credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: "var(--background)", color: "var(--foreground)" }} className="flex items-center justify-center px-4 relative overflow-hidden">
      {/* blobs */}
      <div className="pointer-events-none absolute top-0 left-0 w-96 h-96 rounded-full bg-blue-500/10 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 right-0 w-96 h-96 rounded-full bg-indigo-500/10 blur-3xl" />

      {/* dark toggle */}
      <button onClick={toggleDark} className="absolute top-5 right-5 p-2 rounded-lg border transition-colors hover:bg-slate-100 dark:hover:bg-slate-800" style={{ borderColor: "var(--card-border)", color: "var(--muted)" }}>
        {dark ? <Sun size={17}/> : <Moon size={17}/>}
      </button>

      <div className="w-full max-w-md space-y-7 z-10">
        {/* Logo */}
        <div className="text-center space-y-2">
          <Link href="/" className="inline-flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center text-white font-bold text-lg">H</div>
            <span className="font-bold text-xl">Hostelhub AI</span>
          </Link>
          <h1 className="text-2xl font-bold">Sign in to your Portal</h1>
          <p className="text-sm" style={{ color: "var(--muted)" }}>Choose a role below or enter credentials manually.</p>
        </div>

        {/* Quick role prefill */}
        <div className="card p-4 rounded-2xl space-y-3">
          <p className="text-[10px] font-bold uppercase tracking-wider" style={{ color: "var(--muted)" }}>Quick demo login:</p>
          <div className="grid grid-cols-2 gap-2">
            {QUICK.map(q => (
              <button
                key={q.label}
                type="button"
                onClick={() => prefill(q.email, q.pass)}
                className="text-left px-3 py-2 rounded-xl text-xs font-semibold border transition-all hover:scale-[1.02] active:scale-100"
                style={{
                  borderColor: q.color + "44",
                  color: q.color,
                  background: q.color + "11",
                }}
              >
                {q.label}
              </button>
            ))}
          </div>
          <p className="text-[10px]" style={{ color: "var(--muted)" }}>
            Clicking a role prefills credentials. Then hit <strong>Login</strong>.
          </p>
        </div>

        {/* Main form */}
        <div className="card p-8 rounded-3xl shadow-xl space-y-5">
          {error && (
            <div className="flex items-start gap-2.5 p-3.5 rounded-xl text-xs text-red-600 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800">
              <AlertCircle size={14} className="shrink-0 mt-0.5" /> {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            {/* Email */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold" style={{ color: "var(--muted)" }}>Email</label>
              <div className="relative">
                <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "var(--muted)" }} />
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="you@hostelhub.com"
                  required
                  style={{ paddingLeft: 36 }}
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <div className="flex justify-between">
                <label className="text-xs font-semibold" style={{ color: "var(--muted)" }}>Password</label>
                <button type="button" className="text-[10px] text-blue-600 hover:underline" onClick={() => setError("Reset link sent to your email! (demo)")}>
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "var(--muted)" }} />
                <input
                  type={showPw ? "text" : "password"}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  style={{ paddingLeft: 36, paddingRight: 36 }}
                />
                <button type="button" onClick={() => setShowPw(p => !p)} className="absolute right-3 top-1/2 -translate-y-1/2" style={{ color: "var(--muted)" }}>
                  {showPw ? <EyeOff size={15}/> : <Eye size={15}/>}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-12 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-all hover:scale-[1.01] active:scale-100 shadow shadow-blue-500/20"
            >
              {loading ? (
                <><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"/> Authenticating…</>
              ) : (
                <> Login to Portal <ArrowRight size={15}/></>
              )}
            </button>
          </form>
        </div>

        <p className="text-center text-xs" style={{ color: "var(--muted)" }}>
          Don&apos;t have an account? <Link href="#" className="text-blue-600 hover:underline">Contact your admin</Link>
        </p>
      </div>
    </div>
  );
}
