"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { api, getCurrentUser, removeToken } from "../../../lib/api";
import {
  LogOut, QrCode, Bell, CreditCard, Calendar, AlertTriangle,
  Flame, RotateCw, CheckCircle, Clock, ChevronRight, Sun, Moon,
  Home, User, MessageSquare, Shield
} from "lucide-react";

type Tab = "home" | "leaves" | "complaints" | "billing" | "gatepass";

export default function StudentDashboard() {
  const router = useRouter();
  const [user, setUser]           = useState<any>(null);
  const [tab, setTab]             = useState<Tab>("home");
  const [dark, setDark]           = useState(false);
  const [flipped, setFlipped]     = useState(false);
  const [loading, setLoading]     = useState(false);
  const [toast, setToast]         = useState<string | null>(null);

  /* ── data ── */
  const [notifications, setNotifications] = useState<any[]>([]);
  const [leaves, setLeaves]               = useState<any[]>([]);
  const [complaints, setComplaints]       = useState<any[]>([]);
  const [bills, setBills]                 = useState<any[]>([]);
  const [passes, setPasses]               = useState<any[]>([]);
  const [activePass, setActivePass]       = useState<any>(null);
  const [aiTag, setAiTag]                 = useState<any>(null);

  /* ── leave form ── */
  const [leaveStart,  setLeaveStart]  = useState("");
  const [leaveEnd,    setLeaveEnd]    = useState("");
  const [leaveReason, setLeaveReason] = useState("");

  /* ── complaint form ── */
  const [cTitle, setCTitle] = useState("");
  const [cDesc,  setCDesc]  = useState("");

  /* ── gate pass form ── */
  const [gpType, setGpType] = useState("OUTING");

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(null), 3500); };

  const load = useCallback(async () => {
    try {
      const [lv, cp, gp, fee, notif] = await Promise.all([
        api.getLeaves(), api.getComplaints(), api.getGatePasses(),
        api.getFees(),   api.getNotifications(),
      ]);
      setLeaves(lv.leaves ?? []);
      setComplaints(cp.complaints ?? []);
      setPasses(gp.passes ?? []);
      setBills(fee.bills ?? []);
      setNotifications(notif.notifications ?? []);
    } catch { /* ignore */ }
  }, []);

  useEffect(() => {
    const d = localStorage.getItem("hh_theme") === "dark";
    setDark(d);
    document.documentElement.classList.toggle("dark", d);
    const u = getCurrentUser();
    if (!u || u.role !== "STUDENT") { router.push("/login"); return; }
    setUser(u);
    load();
  }, [load, router]);

  const toggleDark = () => {
    const n = !dark; setDark(n);
    document.documentElement.classList.toggle("dark", n);
    localStorage.setItem("hh_theme", n ? "dark" : "light");
  };

  /* ── handlers ── */
  const handleLeave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!leaveStart || !leaveEnd || !leaveReason.trim()) return;
    setLoading(true);
    try {
      await api.applyLeave({ startDate: leaveStart, endDate: leaveEnd, reason: leaveReason });
      showToast("✅ Leave request submitted — pending warden review.");
      setLeaveStart(""); setLeaveEnd(""); setLeaveReason("");
      load();
    } catch (err: any) { showToast("❌ " + err.message); }
    finally { setLoading(false); }
  };

  const handleComplaintDesc = async (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const v = e.target.value; setCDesc(v);
    if (v.trim().length > 5) {
      const r = await api.analyzeComplaint(cTitle, v);
      setAiTag(r.analysis);
    } else { setAiTag(null); }
  };

  const handleComplaint = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cTitle.trim() || !cDesc.trim()) return;
    setLoading(true);
    try {
      await api.submitComplaint({ title: cTitle, description: cDesc });
      showToast("✅ Complaint submitted with AI classification.");
      setCTitle(""); setCDesc(""); setAiTag(null);
      load();
    } catch (err: any) { showToast("❌ " + err.message); }
    finally { setLoading(false); }
  };

  const handleGatePass = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const exit   = new Date();
      const ret    = new Date(exit.getTime() + 4 * 3600 * 1000);
      const r      = await api.applyGatePass({ type: gpType, exitDateTime: exit.toISOString(), expectedReturnDateTime: ret.toISOString() });
      setActivePass(r.pass);
      showToast("✅ Gate pass generated — valid for 4 hours.");
      load();
    } catch (err: any) { showToast("❌ " + err.message); }
    finally { setLoading(false); }
  };

  const handlePay = async (billId: string) => {
    setLoading(true);
    try { await api.payFee(billId); showToast("✅ Payment successful!"); load(); }
    catch (err: any) { showToast("❌ " + err.message); }
    finally { setLoading(false); }
  };

  if (!user) return <div className="flex items-center justify-center min-h-screen text-sm" style={{ color: "var(--muted)" }}>Loading…</div>;
  const p = user.studentProfile ?? {};

  const NAV: { id: Tab; icon: React.ReactNode; label: string }[] = [
    { id: "home",       icon: <Home size={16}/>,           label: "Home" },
    { id: "leaves",     icon: <Calendar size={16}/>,       label: "Leaves" },
    { id: "complaints", icon: <MessageSquare size={16}/>,  label: "Complaints" },
    { id: "billing",    icon: <CreditCard size={16}/>,     label: "Billing" },
    { id: "gatepass",   icon: <QrCode size={16}/>,         label: "Gate Pass" },
  ];

  return (
    <div style={{ minHeight: "100vh", background: "var(--background)", color: "var(--foreground)" }}>

      {/* ── Toast ── */}
      {toast && (
        <div className="fixed top-5 right-5 z-50 animate-fadeIn px-5 py-3 rounded-xl shadow-xl text-sm font-semibold text-white"
          style={{ background: toast.startsWith("✅") ? "#16a34a" : "#dc2626" }}>
          {toast}
        </div>
      )}

      {/* ── Header ── */}
      <header className="sticky top-0 z-40 glassmorphism" style={{ borderBottom: "1px solid var(--card-border)" }}>
        <div className="max-w-6xl mx-auto px-5 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold">H</div>
            <span className="font-bold">Student Portal</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="hidden sm:block text-xs font-semibold px-2.5 py-1 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-lg">
              {p.block ?? "Block-A"} · Room {p.roomNumber ?? "204"}
            </span>
            <img src={user.avatar} className="w-8 h-8 rounded-full border" style={{ borderColor: "var(--card-border)" }} alt="" />
            <span className="hidden sm:block text-sm font-medium">{user.name}</span>
            <button onClick={toggleDark} className="p-2 rounded-lg border" style={{ borderColor: "var(--card-border)", color: "var(--muted)" }}>
              {dark ? <Sun size={15}/> : <Moon size={15}/>}
            </button>
            <button onClick={() => { removeToken(); router.push("/login"); }} title="Logout" className="p-2 rounded-lg border hover:border-red-400 hover:text-red-500 transition-colors" style={{ borderColor: "var(--card-border)", color: "var(--muted)" }}>
              <LogOut size={15}/>
            </button>
          </div>
        </div>
      </header>

      {/* ── Side/Bottom Nav ── */}
      <div className="max-w-6xl mx-auto px-5 py-6 flex flex-col md:flex-row gap-6">
        {/* Sidebar */}
        <aside className="md:w-52 shrink-0">
          <nav className="card rounded-2xl p-2 space-y-1">
            {NAV.map(n => (
              <button
                key={n.id}
                onClick={() => setTab(n.id)}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all"
                style={{
                  background: tab === n.id ? "var(--primary)" : "transparent",
                  color:      tab === n.id ? "#fff" : "var(--muted)",
                }}
              >
                {n.icon} {n.label}
              </button>
            ))}
          </nav>
        </aside>

        {/* Main content */}
        <main className="flex-1 space-y-6">

          {/* HOME TAB */}
          {tab === "home" && (
            <div className="space-y-6">
              {/* Flip ID Card */}
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: "var(--muted)" }}>Digital Student ID — click to flip</p>
                <div onClick={() => setFlipped(f => !f)} className="w-full max-w-sm h-56 perspective-1000 cursor-pointer select-none">
                  <div className={`w-full h-full transform-style-3d transition-transform duration-500 relative ${flipped ? "rotate-y-180" : ""}`}>
                    {/* Front */}
                    <div className="absolute inset-0 backface-hidden rounded-3xl bg-gradient-to-br from-blue-600 to-blue-800 text-white p-6 flex flex-col justify-between shadow-2xl">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-bold text-lg leading-none">Hostelhub AI</p>
                          <p className="text-[10px] opacity-70 mt-1 uppercase tracking-wider">Digital Identity</p>
                        </div>
                        <span className="text-[10px] font-bold bg-white/20 px-2 py-0.5 rounded">STUDENT</span>
                      </div>
                      <div className="flex items-center gap-4">
                        <img src={user.avatar} className="w-14 h-14 rounded-full border-2 border-white/40 bg-white/10" alt="" />
                        <div>
                          <p className="font-bold">{user.name}</p>
                          <p className="text-xs opacity-75">{p.rollNumber ?? "CS2026001"}</p>
                          <p className="text-[10px] opacity-60">{p.branch ?? "Computer Science"}</p>
                        </div>
                      </div>
                      <div className="flex justify-between text-xs border-t border-white/20 pt-3">
                        <div><p className="opacity-50 text-[9px] uppercase">Block</p><p className="font-bold">{p.block ?? "A"}</p></div>
                        <div><p className="opacity-50 text-[9px] uppercase">Room</p><p className="font-bold">{p.roomNumber ?? "204"}</p></div>
                        <div><p className="opacity-50 text-[9px] uppercase">Valid</p><p className="font-bold">May 2027</p></div>
                      </div>
                    </div>
                    {/* Back */}
                    <div className="absolute inset-0 backface-hidden rotate-y-180 rounded-3xl bg-slate-900 text-white p-6 flex flex-col items-center justify-center gap-4 shadow-2xl">
                      <p className="text-[10px] font-mono tracking-widest text-blue-400 font-bold">SCAN QR TO VERIFY</p>
                      <div className="bg-white p-3 rounded-xl">
                        <QrCode size={90} className="text-slate-900" />
                      </div>
                      <p className="text-xs font-mono text-slate-400">{p.qrCode ?? "HOSTELHUB-CS2026001-STU"}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Electricity meter */}
              <div className="card p-5 rounded-2xl space-y-3">
                <h3 className="font-bold flex items-center gap-2"><Flame size={17} className="text-yellow-500"/> Electricity Usage — May 2026</h3>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-bold">145 units</span>
                  <span className="text-sm" style={{ color: "var(--muted)" }}>· ₹10/unit · Total ₹1,450</span>
                </div>
                <div className="w-full h-2 rounded-full overflow-hidden" style={{ background: "var(--card-border)" }}>
                  <div className="h-full rounded-full bg-yellow-500 transition-all" style={{ width: "65%" }} />
                </div>
                <p className="text-xs" style={{ color: "var(--muted)" }}>Safe limit: 200 units/month</p>
              </div>

              {/* Notifications */}
              <div className="card p-5 rounded-2xl space-y-3">
                <div className="flex justify-between items-center">
                  <h3 className="font-bold flex items-center gap-2"><Bell size={17} className="text-blue-600"/> Notifications</h3>
                  <button onClick={load} className="text-xs flex items-center gap-1 hover:text-blue-600 transition-colors" style={{ color: "var(--muted)" }}>
                    <RotateCw size={12}/> Refresh
                  </button>
                </div>
                <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
                  {notifications.length === 0 && <p className="text-xs italic" style={{ color: "var(--muted)" }}>No notifications.</p>}
                  {notifications.map((n, i) => (
                    <div key={i} className="p-3 rounded-xl text-xs" style={{ background: "var(--background)", border: "1px solid var(--card-border)" }}>
                      {n.message}
                      <span className="block text-[9px] mt-1" style={{ color: "var(--muted)" }}>{new Date(n.createdAt).toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* LEAVES TAB */}
          {tab === "leaves" && (
            <div className="space-y-6">
              <div className="card p-6 rounded-2xl space-y-5">
                <h3 className="font-bold text-lg">Apply for Leave</h3>
                <form onSubmit={handleLeave} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold" style={{ color: "var(--muted)" }}>Start Date</label>
                      <input type="date" value={leaveStart} onChange={e => setLeaveStart(e.target.value)} required />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold" style={{ color: "var(--muted)" }}>End Date</label>
                      <input type="date" value={leaveEnd} onChange={e => setLeaveEnd(e.target.value)} required />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold" style={{ color: "var(--muted)" }}>Reason</label>
                    <textarea rows={3} value={leaveReason} onChange={e => setLeaveReason(e.target.value)} placeholder="E.g. Going home for a family function" required />
                  </div>
                  <button type="submit" disabled={loading} className="w-full h-11 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white rounded-xl font-semibold text-sm transition-colors">
                    {loading ? "Submitting…" : "Submit Leave Request"}
                  </button>
                </form>
              </div>

              <div className="card p-6 rounded-2xl space-y-4">
                <h3 className="font-bold">Past Leave Requests</h3>
                {leaves.length === 0 && <p className="text-xs italic" style={{ color: "var(--muted)" }}>No leave requests yet.</p>}
                {leaves.map(l => (
                  <div key={l.id} className="p-4 rounded-xl flex justify-between items-start gap-4" style={{ background: "var(--background)", border: "1px solid var(--card-border)" }}>
                    <div className="space-y-1 text-sm">
                      <p className="font-semibold">{l.reason}</p>
                      <p className="text-xs" style={{ color: "var(--muted)" }}>{l.startDate?.split("T")[0]} → {l.endDate?.split("T")[0]}</p>
                      {l.approvedBy && <p className="text-xs" style={{ color: "var(--muted)" }}>By: {l.approvedBy}</p>}
                    </div>
                    <span className={`shrink-0 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${l.status === "APPROVED" ? "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400" : l.status === "REJECTED" ? "bg-red-100 text-red-600" : "bg-yellow-100 text-yellow-700"}`}>
                      {l.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* COMPLAINTS TAB */}
          {tab === "complaints" && (
            <div className="space-y-6">
              <div className="card p-6 rounded-2xl space-y-5">
                <h3 className="font-bold text-lg">Raise a Maintenance Ticket <span className="text-xs font-normal ml-2 text-blue-500">AI auto-tags on typing</span></h3>
                <form onSubmit={handleComplaint} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold" style={{ color: "var(--muted)" }}>Issue Title</label>
                    <input type="text" value={cTitle} onChange={e => setCTitle(e.target.value)} placeholder="E.g. Water leak in bathroom 204" required />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold" style={{ color: "var(--muted)" }}>Describe the problem</label>
                    <textarea rows={4} value={cDesc} onChange={handleComplaintDesc} placeholder="Describe in detail… AI will auto-classify as you type." required />
                  </div>
                  {aiTag && (
                    <div className="animate-fadeIn flex items-center justify-between px-4 py-2.5 rounded-xl text-xs font-semibold border border-blue-300 dark:border-blue-700 bg-blue-50 dark:bg-blue-900/20">
                      <span className="text-blue-600 dark:text-blue-400">🤖 AI Tag: <strong>{aiTag.category}</strong></span>
                      <span className={`px-2 py-0.5 rounded-full ${aiTag.priority === "HIGH" ? "bg-red-100 text-red-600" : aiTag.priority === "MEDIUM" ? "bg-yellow-100 text-yellow-700" : "bg-green-100 text-green-700"}`}>
                        {aiTag.priority} Priority
                      </span>
                    </div>
                  )}
                  <button type="submit" disabled={loading} className="w-full h-11 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white rounded-xl font-semibold text-sm transition-colors">
                    {loading ? "Submitting…" : "Submit Complaint Ticket"}
                  </button>
                </form>
              </div>

              <div className="card p-6 rounded-2xl space-y-4">
                <h3 className="font-bold">My Complaints</h3>
                {complaints.length === 0 && <p className="text-xs italic" style={{ color: "var(--muted)" }}>No complaints raised.</p>}
                {complaints.map(c => (
                  <div key={c.id} className="p-4 rounded-xl space-y-2" style={{ background: "var(--background)", border: "1px solid var(--card-border)" }}>
                    <div className="flex justify-between items-start gap-3">
                      <p className="font-semibold text-sm">{c.title}</p>
                      <div className="flex gap-2 shrink-0">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${c.priority === "HIGH" ? "bg-red-100 text-red-600" : c.priority === "MEDIUM" ? "bg-yellow-100 text-yellow-700" : "bg-green-100 text-green-700"}`}>{c.priority}</span>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${c.status === "RESOLVED" ? "bg-green-100 text-green-700" : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400"}`}>{c.status}</span>
                      </div>
                    </div>
                    <p className="text-xs" style={{ color: "var(--muted)" }}>{c.description}</p>
                    {c.comments && <p className="text-xs text-blue-600 dark:text-blue-400 italic">💡 {c.comments}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* BILLING TAB */}
          {tab === "billing" && (
            <div className="card p-6 rounded-2xl space-y-4">
              <h3 className="font-bold text-lg">Fee Bills & Payments</h3>
              {bills.length === 0 && <p className="text-xs italic" style={{ color: "var(--muted)" }}>No bills yet.</p>}
              {bills.map(b => (
                <div key={b.id} className="p-4 rounded-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4" style={{ background: "var(--background)", border: "1px solid var(--card-border)" }}>
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold uppercase" style={{ color: "var(--muted)" }}>{b.type}</p>
                    <p className="font-bold">₹{b.amount} <span className="font-normal text-sm" style={{ color: "var(--muted)" }}>— {b.billingMonth}</span></p>
                    <p className="text-xs" style={{ color: "var(--muted)" }}>Due: {b.dueDate?.split("T")[0]}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {b.status === "PAID" ? (
                      <span className="flex items-center gap-1 text-green-600 font-bold text-xs bg-green-100 dark:bg-green-900/30 px-3 py-1 rounded-full"><CheckCircle size={11}/> PAID</span>
                    ) : (
                      <button onClick={() => handlePay(b.id)} disabled={loading} className="px-5 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-xs font-bold rounded-xl transition-colors">
                        {loading ? "…" : "Pay Now"}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* GATE PASS TAB */}
          {tab === "gatepass" && (
            <div className="space-y-6">
              {!activePass ? (
                <div className="card p-6 rounded-2xl space-y-5">
                  <h3 className="font-bold text-lg">Generate Gate Pass</h3>
                  <p className="text-sm" style={{ color: "var(--muted)" }}>Select your outing type and submit — a QR-coded pass will be generated immediately.</p>
                  <form onSubmit={handleGatePass} className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold" style={{ color: "var(--muted)" }}>Outing Type</label>
                      <select value={gpType} onChange={e => setGpType(e.target.value)}>
                        <option value="OUTING">Standard Outing (4 hours)</option>
                        <option value="HOME">Going Home (Leave)</option>
                      </select>
                    </div>
                    <button type="submit" disabled={loading} className="w-full h-11 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white rounded-xl font-semibold text-sm transition-colors">
                      {loading ? "Generating…" : "Generate QR Pass"}
                    </button>
                  </form>
                </div>
              ) : (
                <div className="card p-6 rounded-2xl space-y-5 text-center">
                  <span className="inline-block text-[10px] font-bold text-green-600 bg-green-100 dark:bg-green-900/30 px-3 py-1 rounded-full">ACTIVE PASS</span>
                  <h3 className="font-bold text-lg">Your Gate Pass is Ready</h3>
                  <div className="mx-auto w-36 h-36 bg-white dark:bg-slate-800 rounded-2xl border flex items-center justify-center" style={{ borderColor: "var(--card-border)" }}>
                    <QrCode size={110} className="text-slate-900 dark:text-white" />
                  </div>
                  <p className="font-mono text-xs text-blue-600 dark:text-blue-400">{activePass.qrCode}</p>
                  <p className="text-xs" style={{ color: "var(--muted)" }}>Show this QR at the security gate. Valid until 4 hours from generation.</p>
                  <button onClick={() => { setActivePass(null); }} className="w-full h-10 rounded-xl text-sm font-medium border hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors" style={{ borderColor: "var(--card-border)" }}>
                    Clear Pass
                  </button>
                </div>
              )}

              {/* Past passes */}
              <div className="card p-6 rounded-2xl space-y-4">
                <h3 className="font-bold">Pass History</h3>
                {passes.length === 0 && <p className="text-xs italic" style={{ color: "var(--muted)" }}>No gate passes yet.</p>}
                {passes.map(gp => (
                  <div key={gp.id} className="p-3 rounded-xl flex justify-between items-center text-xs" style={{ background: "var(--background)", border: "1px solid var(--card-border)" }}>
                    <div>
                      <p className="font-semibold">{gp.type} pass</p>
                      <p style={{ color: "var(--muted)" }}>Code: {gp.qrCode}</p>
                    </div>
                    <span className={`px-2.5 py-0.5 rounded-full font-bold text-[9px] ${gp.status === "APPROVED" ? "bg-green-100 text-green-600" : gp.status === "RETURNED" ? "bg-slate-100 text-slate-600" : "bg-yellow-100 text-yellow-700"}`}>{gp.status}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
