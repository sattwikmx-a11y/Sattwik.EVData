"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { getCurrentUser, removeToken } from "../../../lib/api";
import { api as apiClient } from "../../../lib/api";
import {
  LogOut, Calendar, UserCheck, AlertTriangle, Camera,
  MessageSquare, Cpu, Sun, Moon, CheckCircle, X
} from "lucide-react";

export default function WardenDashboard() {
  const router = useRouter();
  const [user, setUser]   = useState<any>(null);
  const [dark, setDark]   = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const [leaves,     setLeaves]     = useState<any[]>([]);
  const [visitors,   setVisitors]   = useState<any[]>([]);
  const [complaints, setComplaints] = useState<any[]>([]);
  const [faceLogs,   setFaceLogs]   = useState<any[]>([]);
  const [alarms,     setAlarms]     = useState<string[]>([]);

  const [scanState, setScanState]   = useState<"idle"|"scanning"|"success"|"mismatch">("idle");
  const [scanPct,   setScanPct]     = useState(0);
  const [scanName,  setScanName]    = useState("");

  const [announcement, setAnnouncement] = useState("");

  // Complaint assignment modal
  const [assigningId, setAssigningId] = useState<string|null>(null);
  const [staffName,   setStaffName]   = useState("Electrician Ramesh");

  const showToast = (m: string) => { setToast(m); setTimeout(() => setToast(null), 3500); };

  const load = useCallback(async () => {
    try {
      const [lv, vis, cp, fl] = await Promise.all([
        apiClient.getLeaves(), apiClient.getVisitors(),
        apiClient.getComplaints(), apiClient.getFaceLogs(),
      ]);
      setLeaves(lv.leaves ?? []);
      setVisitors(vis.visitors ?? []);
      setComplaints(cp.complaints ?? []);
      setFaceLogs(fl.logs ?? []);
    } catch { /* ignore */ }
  }, []);

  useEffect(() => {
    const d = localStorage.getItem("hh_theme") === "dark";
    setDark(d);
    document.documentElement.classList.toggle("dark", d);
    const u = getCurrentUser();
    if (!u || u.role !== "WARDEN") { router.push("/login"); return; }
    setUser(u);
    load();
  }, [load, router]);

  const toggleDark = () => {
    const n = !dark; setDark(n);
    document.documentElement.classList.toggle("dark", n);
    localStorage.setItem("hh_theme", n ? "dark" : "light");
  };

  const reviewLeave = async (id: string, status: "APPROVED"|"REJECTED") => {
    setLoading(true);
    try { await apiClient.reviewLeave(id, status); showToast(`✅ Leave ${status.toLowerCase()}.`); load(); }
    catch (e: any) { showToast("❌ " + e.message); }
    finally { setLoading(false); }
  };

  const reviewVisitor = async (id: string, status: "APPROVED"|"COMPLETED") => {
    setLoading(true);
    try { await apiClient.approveVisitor(id, status); showToast(`✅ Visitor ${status.toLowerCase()}.`); load(); }
    catch (e: any) { showToast("❌ " + e.message); }
    finally { setLoading(false); }
  };

  const assignStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assigningId) return;
    setLoading(true);
    try { await apiClient.assignComplaint(assigningId, staffName); showToast("✅ Staff assigned."); setAssigningId(null); load(); }
    catch (e: any) { showToast("❌ " + e.message); }
    finally { setLoading(false); }
  };

  const resolveComplaint = async (id: string) => {
    setLoading(true);
    try { await apiClient.resolveComplaint(id, "Fixed by assigned staff."); showToast("✅ Complaint resolved."); load(); }
    catch (e: any) { showToast("❌ " + e.message); }
    finally { setLoading(false); }
  };

  const runScan = async (match: boolean) => {
    setScanState("scanning"); setScanPct(0); setScanName("");
    let p = 0;
    const iv = setInterval(() => {
      p += 9; setScanPct(Math.min(p, 100));
      if (p >= 100) { clearInterval(iv); finalize(match); }
    }, 80);
  };

  const finalize = async (match: boolean) => {
    try { await apiClient.verifyFace("mock_frame", "SP1"); } catch { /* fallback ok */ }
    if (match) {
      setScanState("success"); setScanPct(97); setScanName("Rohan Das");
    } else {
      setScanState("mismatch"); setScanPct(33); setScanName("Unknown Intruder");
      setAlarms(a => [`🚨 Mismatch at Gate-A · ${new Date().toLocaleTimeString()}`, ...a.slice(0,4)]);
    }
    load();
  };

  const broadcast = (e: React.FormEvent) => {
    e.preventDefault();
    if (!announcement.trim()) return;
    const store = localStorage.getItem("hostelhub_mock_store");
    if (store) {
      const d = JSON.parse(store);
      d.notifications.unshift({ id: "ANN_" + Date.now(), targetRole: "ALL", message: "📢 WARDEN: " + announcement, createdAt: new Date().toISOString() });
      localStorage.setItem("hostelhub_mock_store", JSON.stringify(d));
    }
    showToast("✅ Broadcast sent to all users.");
    setAnnouncement("");
  };

  if (!user) return <div className="flex items-center justify-center min-h-screen text-sm" style={{ color: "var(--muted)" }}>Loading…</div>;

  return (
    <div style={{ minHeight: "100vh", background: "var(--background)", color: "var(--foreground)" }}>

      {toast && (
        <div className="fixed top-5 right-5 z-50 animate-fadeIn px-5 py-3 rounded-xl shadow-xl text-sm font-semibold text-white"
          style={{ background: toast.startsWith("✅") ? "#16a34a" : "#dc2626" }}>
          {toast}
        </div>
      )}

      {/* Assignment modal */}
      {assigningId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="card p-6 rounded-2xl w-full max-w-xs space-y-4 shadow-2xl">
            <h4 className="font-bold">Assign Staff Member</h4>
            <form onSubmit={assignStaff} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold" style={{ color: "var(--muted)" }}>Select Staff</label>
                <select value={staffName} onChange={e => setStaffName(e.target.value)}>
                  <option>Electrician Ramesh</option>
                  <option>Plumber Satish</option>
                  <option>Janitor Suresh</option>
                  <option>Mess Manager Verma</option>
                  <option>Carpenter Joseph</option>
                </select>
              </div>
              <div className="flex gap-2">
                <button type="submit" disabled={loading} className="flex-1 h-10 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold transition-colors">
                  Confirm
                </button>
                <button type="button" onClick={() => setAssigningId(null)} className="flex-1 h-10 border rounded-xl text-sm font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors" style={{ borderColor: "var(--card-border)" }}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Header */}
      <header className="sticky top-0 z-40 glassmorphism" style={{ borderBottom: "1px solid var(--card-border)" }}>
        <div className="max-w-6xl mx-auto px-5 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-green-600 flex items-center justify-center text-white font-bold">H</div>
            <span className="font-bold">Warden Control Panel</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="hidden sm:block text-xs font-semibold px-2.5 py-1 bg-green-50 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded-lg">🏢 Warden</span>
            <img src={user.avatar} className="w-8 h-8 rounded-full border" style={{ borderColor: "var(--card-border)" }} alt="" />
            <button onClick={toggleDark} className="p-2 rounded-lg border" style={{ borderColor: "var(--card-border)", color: "var(--muted)" }}>
              {dark ? <Sun size={15}/> : <Moon size={15}/>}
            </button>
            <button onClick={() => { removeToken(); router.push("/login"); }} className="p-2 rounded-lg border hover:border-red-400 hover:text-red-500 transition-colors" style={{ borderColor: "var(--card-border)", color: "var(--muted)" }}>
              <LogOut size={15}/>
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-5 py-6 grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* LEFT: AI Gate Scanner */}
        <div className="space-y-6">

          {/* AI Face Scanner */}
          <div className="card p-5 rounded-2xl space-y-4">
            <h3 className="font-bold flex items-center gap-2"><Camera size={17} className="text-blue-600"/> AI Gate Identity Check</h3>

            <div className="relative h-44 rounded-xl bg-slate-900 flex items-center justify-center overflow-hidden">
              <div className="absolute inset-0 opacity-10" style={{ backgroundImage: "linear-gradient(to right,#3b82f6 1px,transparent 1px),linear-gradient(to bottom,#3b82f6 1px,transparent 1px)", backgroundSize: "1.5rem 1.5rem" }} />
              {scanState === "idle" && (
                <div className="text-center z-10"><Cpu size={28} className="mx-auto text-slate-600 mb-1"/><p className="text-xs text-slate-500 font-mono">Camera Offline · Click Below</p></div>
              )}
              {scanState === "scanning" && (
                <div className="absolute inset-x-8 top-1/2 -translate-y-1/2 h-12 border border-blue-500 rounded-lg bg-blue-500/10 flex items-center justify-center animate-pulse z-10">
                  <span className="text-xs font-mono font-bold text-blue-400">SCANNING… {scanPct}%</span>
                </div>
              )}
              {scanState === "success" && (
                <div className="absolute inset-x-5 top-1/2 -translate-y-1/2 p-3 border-2 border-green-500 rounded-xl bg-green-950/40 z-10 text-center">
                  <p className="text-[10px] font-bold text-green-400 tracking-widest">VERIFIED · {scanPct}%</p>
                  <p className="text-sm font-semibold text-white">{scanName}</p>
                  <p className="text-[9px] text-slate-400">Gate opened ✔</p>
                </div>
              )}
              {scanState === "mismatch" && (
                <div className="absolute inset-x-5 top-1/2 -translate-y-1/2 p-3 border-2 border-red-500 rounded-xl bg-red-950/40 z-10 text-center">
                  <p className="text-[10px] font-bold text-red-400 tracking-widest animate-pulse">⚠ MISMATCH · {scanPct}%</p>
                  <p className="text-sm font-semibold text-white">{scanName}</p>
                  <p className="text-[9px] text-red-400">Gate locked · Alarm raised</p>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button onClick={() => runScan(true)} className="py-2.5 text-xs font-bold rounded-xl transition-colors bg-green-600/15 hover:bg-green-600/30 text-green-600 dark:text-green-400 border border-green-600/30">
                ✔ Rohan Das scan
              </button>
              <button onClick={() => runScan(false)} className="py-2.5 text-xs font-bold rounded-xl transition-colors bg-red-600/15 hover:bg-red-600/30 text-red-500 border border-red-600/30">
                ✘ Intruder scan
              </button>
            </div>
          </div>

          {/* Alarms */}
          {alarms.length > 0 && (
            <div className="p-4 rounded-xl border border-red-500/30 bg-red-500/10 space-y-2">
              <p className="text-xs font-bold text-red-500 uppercase tracking-wider">🚨 Security Alarms</p>
              {alarms.map((a,i) => <p key={i} className="text-[10px] font-mono text-red-400">{a}</p>)}
              <button onClick={() => setAlarms([])} className="text-[10px] text-slate-400 hover:text-slate-600">Clear</button>
            </div>
          )}

          {/* Gate entry log */}
          <div className="card p-5 rounded-2xl space-y-3">
            <h3 className="font-bold text-sm flex items-center gap-2"><UserCheck size={15} className="text-blue-600"/> Recent Scans</h3>
            <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
              {faceLogs.map(l => (
                <div key={l.id} className="flex justify-between items-center p-2.5 rounded-lg text-xs" style={{ background: "var(--background)", border: "1px solid var(--card-border)" }}>
                  <div>
                    <p className="font-semibold">{l.studentName}</p>
                    <p style={{ color: "var(--muted)" }}>{l.studentRoll} · {new Date(l.timestamp).toLocaleTimeString()}</p>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full font-bold text-[9px] ${l.status === "SUCCESS" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-600"}`}>
                    {l.status} ({(l.confidence*100).toFixed(0)}%)
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* CENTER + RIGHT: Action queues */}
        <div className="lg:col-span-2 space-y-6">

          {/* Leaves queue */}
          <div className="card p-5 rounded-2xl space-y-4">
            <h3 className="font-bold flex items-center gap-2"><Calendar size={17} className="text-indigo-600"/> Leave Approval Queue</h3>
            {leaves.filter(l => l.status === "PENDING").length === 0 && <p className="text-xs italic" style={{ color: "var(--muted)" }}>No pending leave requests.</p>}
            {leaves.filter(l => l.status === "PENDING").map(l => (
              <div key={l.id} className="p-4 rounded-xl space-y-2" style={{ background: "var(--background)", border: "1px solid var(--card-border)" }}>
                <div className="flex justify-between items-start gap-3 flex-wrap">
                  <div>
                    <p className="font-semibold text-sm">{l.student?.user?.name ?? "Rohan Das"} <span className="font-normal text-xs" style={{ color: "var(--muted)" }}>({l.student?.rollNumber ?? "CS2026001"})</span></p>
                    <p className="text-xs mt-0.5" style={{ color: "var(--muted)" }}>{l.startDate?.split("T")[0]} → {l.endDate?.split("T")[0]}</p>
                    <p className="text-xs italic mt-1">&quot;{l.reason}&quot;</p>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => reviewLeave(l.id, "APPROVED")} disabled={loading} className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-xs font-bold rounded-lg transition-colors flex items-center gap-1">
                      <CheckCircle size={12}/> Approve
                    </button>
                    <button onClick={() => reviewLeave(l.id, "REJECTED")} disabled={loading} className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white text-xs font-bold rounded-lg transition-colors flex items-center gap-1">
                      <X size={12}/> Reject
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Visitor queue */}
          <div className="card p-5 rounded-2xl space-y-4">
            <h3 className="font-bold flex items-center gap-2"><UserCheck size={17} className="text-blue-600"/> Visitor Check-In Approvals</h3>
            {visitors.filter(v => v.status === "PENDING").length === 0 && <p className="text-xs italic" style={{ color: "var(--muted)" }}>No pending visitor requests.</p>}
            {visitors.filter(v => v.status === "PENDING").map(v => (
              <div key={v.id} className="p-4 rounded-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3" style={{ background: "var(--background)", border: "1px solid var(--card-border)" }}>
                <div>
                  <p className="font-semibold text-sm">{v.name} <span className="font-normal" style={{ color: "var(--muted)" }}>({v.relation})</span></p>
                  <p className="text-xs mt-0.5" style={{ color: "var(--muted)" }}>Date: {v.visitDate?.split("T")[0]} · {v.phone}</p>
                  <p className="text-xs italic">&quot;{v.purpose}&quot;</p>
                </div>
                <button onClick={() => reviewVisitor(v.id, "APPROVED")} disabled={loading} className="shrink-0 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-lg transition-colors">
                  Approve Visit
                </button>
              </div>
            ))}
          </div>

          {/* Complaints */}
          <div className="card p-5 rounded-2xl space-y-4">
            <h3 className="font-bold flex items-center gap-2"><AlertTriangle size={17} className="text-red-500"/> AI Complaint Routing</h3>
            {complaints.map(c => (
              <div key={c.id} className="p-4 rounded-xl space-y-3" style={{ background: "var(--background)", border: "1px solid var(--card-border)" }}>
                <div className="flex justify-between items-start gap-3 flex-wrap">
                  <div>
                    <p className="font-semibold text-sm">{c.title}</p>
                    <p className="text-xs mt-0.5" style={{ color: "var(--muted)" }}>Category: {c.category} · Assigned: {c.assignedTo ?? "None"}</p>
                  </div>
                  <div className="flex gap-2">
                    <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${c.priority === "HIGH" ? "bg-red-100 text-red-600" : c.priority === "MEDIUM" ? "bg-yellow-100 text-yellow-700" : "bg-green-100 text-green-700"}`}>{c.priority}</span>
                    <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${c.status === "RESOLVED" ? "bg-green-100 text-green-700" : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400"}`}>{c.status}</span>
                  </div>
                </div>
                <p className="text-xs" style={{ color: "var(--muted)" }}>{c.description}</p>
                {c.comments && <p className="text-xs text-blue-500 italic">💡 {c.comments}</p>}
                {c.status !== "RESOLVED" && (
                  <div className="flex gap-2 flex-wrap">
                    <button onClick={() => setAssigningId(c.id)} className="px-3 py-1.5 text-xs font-semibold rounded-lg border hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors" style={{ borderColor: "var(--card-border)" }}>
                      Assign Staff
                    </button>
                    <button onClick={() => resolveComplaint(c.id)} disabled={loading} className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-green-600 hover:bg-green-700 text-white transition-colors">
                      Mark Fixed ✓
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Broadcast */}
          <div className="card p-5 rounded-2xl space-y-4">
            <h3 className="font-bold flex items-center gap-2"><MessageSquare size={17} className="text-blue-600"/> Broadcast Announcement</h3>
            <form onSubmit={broadcast} className="space-y-3">
              <textarea rows={3} value={announcement} onChange={e => setAnnouncement(e.target.value)} placeholder="Type emergency notice, mess schedule changes, power outage alerts…" required />
              <button type="submit" className="w-full h-11 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold transition-colors">
                Broadcast to All Students & Parents →
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
