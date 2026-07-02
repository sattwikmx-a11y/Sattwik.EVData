"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Shield, Users, Brain, Activity, CheckCircle, ChevronDown, QrCode, Sun, Moon, Sparkles, ArrowRight, TrendingUp, Cpu, Mail, Phone, MapPin, Star } from "lucide-react";

/* ────────────────────────────────── helpers ── */
function classifyDemo(text: string) {
  const t = text.toLowerCase();
  if (t.length < 5) return null;
  if (t.includes("water") || t.includes("leak") || t.includes("pipe") || t.includes("plumb") || t.includes("tap"))
    return { category: "Plumbing", priority: t.includes("flood") || t.includes("burst") ? "HIGH" : "MEDIUM", staff: "Plumber Satish" };
  if (t.includes("light") || t.includes("bulb") || t.includes("fan") || t.includes("power") || t.includes("spark") || t.includes("electr"))
    return { category: "Electrical", priority: t.includes("spark") || t.includes("shock") ? "HIGH" : "MEDIUM", staff: "Electrician Ramesh" };
  if (t.includes("clean") || t.includes("sweep") || t.includes("dirty") || t.includes("garbage"))
    return { category: "Cleanliness", priority: "LOW", staff: "Janitor Suresh" };
  if (t.includes("food") || t.includes("mess") || t.includes("dinner") || t.includes("taste"))
    return { category: "Food / Mess", priority: t.includes("insect") || t.includes("sick") ? "HIGH" : "MEDIUM", staff: "Mess Manager Verma" };
  return { category: "General", priority: "LOW", staff: "General Technician" };
}

const PRIORITY_COLOR: Record<string, string> = {
  HIGH: "bg-red-100 text-red-600 dark:bg-red-900/40 dark:text-red-400",
  MEDIUM: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-400",
  LOW: "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400",
};

/* ────────────────────────────────── component ── */
export default function LandingPage() {
  const [dark, setDark] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [demoText, setDemoText] = useState("");
  const [scanState, setScanState] = useState<"idle" | "scanning" | "success" | "mismatch">("idle");
  const [scanPct, setScanPct] = useState(0);
  const [contactMsg, setContactMsg] = useState("");
  const [contactSent, setContactSent] = useState(false);

  // Persist dark mode
  useEffect(() => {
    const saved = localStorage.getItem("hh_theme") === "dark";
    setDark(saved);
    document.documentElement.classList.toggle("dark", saved);
  }, []);

  const toggleDark = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("hh_theme", next ? "dark" : "light");
  };

  // Face scanner sim
  const runScan = (match: boolean) => {
    setScanState("scanning");
    setScanPct(0);
    let p = 0;
    const iv = setInterval(() => {
      p += 8;
      setScanPct(Math.min(p, 100));
      if (p >= 100) {
        clearInterval(iv);
        setScanState(match ? "success" : "mismatch");
        setScanPct(match ? 97 : 34);
      }
    }, 80);
  };

  const analysis = classifyDemo(demoText);

  const faqs = [
    { q: "What makes Hostelhub AI different?", a: "Unlike static management software, Hostelhub AI integrates live face-verification gate logs, AI-powered complaint routing, and real-time crowd density warnings — all in one dashboard." },
    { q: "Can it scale to thousands of students?", a: "Yes. The architecture uses PostgreSQL with indexed relations. It is deployable to AWS / Azure to support multi-tenancy and thousands of simultaneous users." },
    { q: "How does the QR Gate Pass prevent unauthorized exits?", a: "Gate passes are linked to warden-approved leave dates. Security scans the QR; if no matching active leave is found the gate stays locked and wardens are alerted." },
    { q: "Is face-recognition data kept private?", a: "Absolutely. Only geometric feature encodings are stored — never raw images or video. All data handling is fully privacy-compliant." },
  ];

  return (
    <div className={`flex flex-col min-h-screen ${dark ? "dark" : ""}`} style={{ background: "var(--background)", color: "var(--foreground)" }}>

      {/* ── Navbar ── */}
      <header className="sticky top-0 z-50 glassmorphism" style={{ borderBottom: "1px solid var(--card-border)" }}>
        <div className="max-w-7xl mx-auto px-6 h-[72px] flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center text-white font-bold text-lg shadow shadow-blue-500/30">H</div>
            <span className="font-bold text-lg" style={{ color: "var(--foreground)" }}>
              <span className="text-blue-600 dark:text-blue-400">Hostelhub</span> AI
            </span>
          </div>

          {/* Nav links */}
          <nav className="hidden md:flex gap-7 text-sm font-medium" style={{ color: "var(--muted)" }}>
            {["features", "ai-capabilities", "testimonials", "faqs", "contact"].map(id => (
              <a key={id} href={`#${id}`} className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors capitalize">{id.replace("-", " ")}</a>
            ))}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-3">
            <button
              onClick={toggleDark}
              className="p-2 rounded-lg border transition-colors hover:bg-slate-100 dark:hover:bg-slate-800"
              style={{ borderColor: "var(--card-border)", color: "var(--muted)" }}
              title="Toggle dark mode"
            >
              {dark ? <Sun size={17} /> : <Moon size={17} />}
            </button>
            <Link
              href="/login"
              className="flex items-center gap-1.5 px-5 h-10 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-semibold shadow shadow-blue-500/20 transition-all hover:scale-[1.02]"
            >
              Login <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </header>

      {/* ── Hero ── */}
      <section className="relative overflow-hidden pt-24 pb-32">
        {/* Glow blobs */}
        <div className="pointer-events-none absolute -top-32 -left-32 w-[500px] h-[500px] rounded-full bg-blue-500/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-16 -right-16 w-[400px] h-[400px] rounded-full bg-indigo-500/10 blur-3xl" />

        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          {/* Left */}
          <div className="space-y-8 max-w-[560px]">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-800 text-blue-600 dark:text-blue-400 text-xs font-semibold">
              <Sparkles size={11} className="animate-pulse" /> Next-Gen SaaS · Campus Edition
            </div>

            <h1 className="text-5xl md:text-[3.5rem] font-extrabold tracking-tight leading-[1.08]">
              The Smarter Way to Run{" "}
              <span className="text-blue-600 dark:text-blue-400">Hostels & Portals</span>
            </h1>

            <p className="text-lg leading-relaxed" style={{ color: "var(--muted)" }}>
              Hostelhub AI brings AI face-verification gate logs, auto-categorised NLP maintenance queues, visitor passes and occupancy analytics under one beautiful workspace for Students, Parents, Wardens & Admins.
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
              <Link href="/login" className="flex items-center justify-center gap-2 px-8 h-14 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold text-base shadow-lg shadow-blue-500/20 transition-all hover:scale-[1.02]">
                Access Portal <ArrowRight size={16} />
              </Link>
              <a href="#ai-capabilities" className="flex items-center justify-center gap-2 px-8 h-14 rounded-xl font-semibold text-base border transition-all hover:bg-slate-50 dark:hover:bg-slate-800" style={{ borderColor: "var(--card-border)", color: "var(--foreground)" }}>
                See AI Demo ↓
              </a>
            </div>
          </div>

          {/* Right – Live Widget */}
          <div className="relative">
            <div className="pointer-events-none absolute inset-0 bg-blue-500/10 blur-3xl rounded-full scale-110" />
            <div className="relative rounded-3xl p-7 shadow-2xl space-y-5 card">
              {/* Window dots */}
              <div className="flex items-center gap-2 pb-3" style={{ borderBottom: "1px solid var(--card-border)" }}>
                <span className="w-3 h-3 rounded-full bg-red-500" />
                <span className="w-3 h-3 rounded-full bg-yellow-400" />
                <span className="w-3 h-3 rounded-full bg-green-500" />
                <span className="ml-auto text-xs font-semibold text-blue-500 bg-blue-50 dark:bg-blue-900/30 px-2 py-0.5 rounded">LIVE STATUS</span>
              </div>

              {/* Stats row */}
              <div className="grid grid-cols-2 gap-4">
                {[
                  { label: "Mess occupancy", value: "142/150", sub: "94%", barW: "94%", barColor: "#ef4444" },
                  { label: "Room bookings", value: "82%", sub: "+4.2%", barW: "82%", barColor: "#22c55e" },
                ].map(s => (
                  <div key={s.label} className="p-4 rounded-2xl" style={{ background: "var(--background)", border: "1px solid var(--card-border)" }}>
                    <span className="text-xs" style={{ color: "var(--muted)" }}>{s.label}</span>
                    <div className="flex items-baseline gap-2 mt-1">
                      <span className="text-xl font-bold">{s.value}</span>
                      <span className="text-xs font-semibold" style={{ color: s.barColor }}>{s.sub}</span>
                    </div>
                    <div className="w-full h-1.5 rounded-full mt-2 overflow-hidden" style={{ background: "var(--card-border)" }}>
                      <div className="h-full rounded-full" style={{ width: s.barW, background: s.barColor }} />
                    </div>
                  </div>
                ))}
              </div>

              {/* Face scanner widget */}
              <div className="rounded-2xl overflow-hidden bg-slate-900 p-5 space-y-4">
                <div className="flex justify-between text-xs text-slate-400">
                  <span className="flex items-center gap-1.5"><Shield size={12} className="text-blue-400" /> Gate-A · AI Camera Feed</span>
                  <span>192.168.1.104</span>
                </div>

                {/* Camera viewport */}
                <div className="relative h-40 rounded-xl bg-slate-950 flex items-center justify-center overflow-hidden">
                  <div className="absolute inset-0 opacity-20" style={{ backgroundImage: "linear-gradient(to right,#1e293b 1px,transparent 1px),linear-gradient(to bottom,#1e293b 1px,transparent 1px)", backgroundSize: "1.5rem 1.5rem" }} />

                  {scanState === "idle" && (
                    <div className="text-center z-10">
                      <Cpu size={30} className="mx-auto text-slate-600 mb-2" />
                      <p className="text-xs text-slate-500 font-mono">System Ready</p>
                    </div>
                  )}
                  {scanState === "scanning" && (
                    <div className="absolute inset-x-8 top-1/2 -translate-y-1/2 h-14 border-2 border-blue-500 rounded-lg bg-blue-500/10 flex items-center justify-center animate-pulse z-10">
                      <span className="text-xs font-mono font-bold text-blue-400 tracking-wider">SCANNING… {scanPct}%</span>
                    </div>
                  )}
                  {scanState === "success" && (
                    <div className="absolute inset-x-6 top-1/2 -translate-y-1/2 p-3 border-2 border-green-500 rounded-xl bg-green-950/40 z-10 text-center space-y-0.5">
                      <p className="text-[10px] font-bold text-green-400 tracking-widest">VERIFIED · {scanPct}% Match</p>
                      <p className="text-sm font-semibold text-white">Rohan Das — CS2026001</p>
                      <p className="text-[9px] text-slate-400">Gate opened ✔</p>
                    </div>
                  )}
                  {scanState === "mismatch" && (
                    <div className="absolute inset-x-6 top-1/2 -translate-y-1/2 p-3 border-2 border-red-500 rounded-xl bg-red-950/40 z-10 text-center space-y-0.5">
                      <p className="text-[10px] font-bold text-red-400 tracking-widest">MISMATCH · {scanPct}% Match</p>
                      <p className="text-sm font-semibold text-white">Unregistered Profile</p>
                      <p className="text-[9px] text-red-400">Gate locked · Warden alerted 🚨</p>
                    </div>
                  )}
                </div>

                {/* Buttons */}
                <div className="grid grid-cols-2 gap-2">
                  <button onClick={() => runScan(true)} className="py-2.5 rounded-lg text-xs font-semibold transition-colors bg-green-600/20 hover:bg-green-600/35 text-green-400 border border-green-600/30">
                    ✔ Simulate Student
                  </button>
                  <button onClick={() => runScan(false)} className="py-2.5 rounded-lg text-xs font-semibold transition-colors bg-red-600/20 hover:bg-red-600/35 text-red-400 border border-red-600/30">
                    ✘ Simulate Intruder
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Stats bar ── */}
      <section className="py-14" style={{ background: "var(--card)", borderTop: "1px solid var(--card-border)", borderBottom: "1px solid var(--card-border)" }}>
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {[["5,000+","Students Managed"],["24/7","AI Gate Security"],["99.8%","Face Match Rate"],["80%","Faster Resolution"]].map(([v,l]) => (
            <div key={l}>
              <div className="text-4xl font-extrabold text-blue-600 dark:text-blue-400">{v}</div>
              <div className="text-sm mt-1" style={{ color: "var(--muted)" }}>{l}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Features ── */}
      <section id="features" className="py-24 max-w-7xl mx-auto px-6 space-y-16">
        <div className="text-center max-w-xl mx-auto space-y-4">
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight">Portals Tailored for Everyone</h2>
          <p style={{ color: "var(--muted)" }}>One platform, four role-based workspaces — zero paper trails.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { icon: <Users size={22} />, title: "Student Portal", color: "blue", desc: "Digital ID card, QR gate passes, leave requests, utility bills, and AI maintenance tickets." },
            { icon: <Shield size={22} />, title: "Parent Portal", color: "indigo", desc: "Track student gate logs, submit visitor passes, monitor leave approvals, pay fees online." },
            { icon: <CheckCircle size={22} />, title: "Warden Portal", color: "green", desc: "Approve leaves & guests, AI face scanner console, smart complaint routing, broadcast alerts." },
            { icon: <Activity size={22} />, title: "Admin Control", color: "purple", desc: "Full analytics, room heatmaps, billing engine, audit logs, CSV/PDF exports." },
          ].map(({ icon, title, color, desc }) => (
            <div key={title} className="card p-6 rounded-2xl space-y-4 hover:shadow-md transition-shadow">
              <div className={`w-11 h-11 rounded-xl flex items-center justify-center bg-${color}-100 dark:bg-${color}-900/30 text-${color}-600 dark:text-${color}-400`}>{icon}</div>
              <h3 className="font-bold text-base">{title}</h3>
              <p className="text-xs leading-relaxed" style={{ color: "var(--muted)" }}>{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── AI Demo ── */}
      <section id="ai-capabilities" className="py-20" style={{ background: "var(--card)", borderTop: "1px solid var(--card-border)", borderBottom: "1px solid var(--card-border)" }}>
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          {/* Left – complaint sandbox */}
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-800 text-blue-600 dark:text-blue-400 text-xs font-semibold">
              <Brain size={12} /> AI Complaint Routing — Live Sandbox
            </div>
            <h2 className="text-3xl font-bold">Complaint Intelligence</h2>
            <p style={{ color: "var(--muted)" }}>Type any maintenance complaint below and watch the AI classify the category, set priority, and suggest the right staff — instantly.</p>

            <div className="card p-6 rounded-2xl space-y-4">
              <label className="text-[10px] font-bold uppercase tracking-wider" style={{ color: "var(--muted)" }}>Write a complaint:</label>
              <textarea
                rows={3}
                value={demoText}
                onChange={e => setDemoText(e.target.value)}
                placeholder='E.g. "The bathroom pipe is leaking heavily under the sink in room 204."'
                className="w-full resize-none"
                style={{ background: "var(--background)", borderRadius: 10, padding: "10px 12px", fontSize: 13 }}
              />

              {analysis ? (
                <div className="animate-fadeIn rounded-xl p-4 space-y-2.5 bg-blue-50/60 dark:bg-blue-900/20 border border-blue-200/50 dark:border-blue-800/40">
                  <div className="flex justify-between items-center text-xs">
                    <span style={{ color: "var(--muted)" }}>Category: <strong className="text-blue-600 dark:text-blue-400">{analysis.category}</strong></span>
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${PRIORITY_COLOR[analysis.priority]}`}>{analysis.priority} Priority</span>
                  </div>
                  <p className="text-xs" style={{ color: "var(--muted)" }}>
                    <span className="font-semibold">Recommended action:</span> Dispatch <strong>{analysis.staff}</strong>
                  </p>
                </div>
              ) : (
                <p className="text-xs italic" style={{ color: "var(--muted)" }}>Start typing to trigger real-time NLP analysis…</p>
              )}
            </div>
          </div>

          {/* Right – feature bullets */}
          <div className="space-y-8">
            {[
              { icon: <Cpu size={22} />, title: "Smart Crowd Alerts", desc: "Monitors mess halls, gyms & reading rooms. Fires alerts when capacity thresholds are crossed." },
              { icon: <QrCode size={22} />, title: "QR Gate Validation", desc: "Cross-checks active student leave dates against QR scans — gate locks on any mismatch." },
              { icon: <TrendingUp size={22} />, title: "Predictive Analytics", desc: "Monthly occupancy trends, bill-collection breakdowns, utility spikes and visitor-traffic reports." },
            ].map(({ icon, title, desc }) => (
              <div key={title} className="flex gap-4">
                <div className="w-11 h-11 rounded-xl flex items-center justify-center bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 shrink-0">{icon}</div>
                <div>
                  <h4 className="font-bold text-base mb-1">{title}</h4>
                  <p className="text-sm" style={{ color: "var(--muted)" }}>{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Testimonials ── */}
      <section id="testimonials" className="py-24 max-w-7xl mx-auto px-6 space-y-16">
        <div className="text-center space-y-3">
          <h2 className="text-3xl font-bold">Trusted by Campus Admins</h2>
          <p style={{ color: "var(--muted)" }}>How Hostelhub AI saves hours for staff across campuses.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { name: "Rajesh Mishra", role: "Campus Director, KIT", initials: "RM", color: "blue", quote: "Room allocation that used to take our staff 3 days is now done automatically in seconds. A true game changer." },
            { name: "Sunita Kulkarni", role: "Warden, Girls Block-C", initials: "SK", color: "indigo", quote: "Face mismatch alarms & QR gate passes solved every security gap. Parents feel reassured seeing real-time movement data." },
            { name: "Rohan Das", role: "CS Student, Floor 2", initials: "RD", color: "green", quote: "Filed a plumbing ticket at 10 AM. AI tagged it HIGH priority. Plumber arrived and fixed everything by noon!" },
          ].map(({ name, role, initials, color, quote }) => (
            <div key={name} className="card p-7 rounded-2xl space-y-4 relative">
              <div className="flex gap-0.5 text-yellow-400 text-sm">{"★★★★★"}</div>
              <p className="text-sm leading-relaxed italic" style={{ color: "var(--muted)" }}>&quot;{quote}&quot;</p>
              <div className="flex items-center gap-3 pt-2" style={{ borderTop: "1px solid var(--card-border)" }}>
                <div className={`w-9 h-9 rounded-full bg-${color}-100 dark:bg-${color}-900/40 flex items-center justify-center text-xs font-bold text-${color}-600 dark:text-${color}-400`}>{initials}</div>
                <div>
                  <p className="font-semibold text-sm">{name}</p>
                  <p className="text-[11px]" style={{ color: "var(--muted)" }}>{role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── FAQs ── */}
      <section id="faqs" className="py-20" style={{ background: "var(--card)", borderTop: "1px solid var(--card-border)", borderBottom: "1px solid var(--card-border)" }}>
        <div className="max-w-3xl mx-auto px-6 space-y-10">
          <div className="text-center space-y-3">
            <h2 className="text-3xl font-bold">Frequently Asked Questions</h2>
          </div>
          <div className="space-y-3">
            {faqs.map((faq, i) => (
              <div key={i} className="rounded-xl overflow-hidden border" style={{ borderColor: "var(--card-border)" }}>
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full flex items-center justify-between p-5 text-left font-semibold text-sm hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                >
                  <span>{faq.q}</span>
                  <ChevronDown size={16} className={`shrink-0 ml-4 transition-transform duration-200 ${openFaq === i ? "rotate-180" : ""}`} />
                </button>
                {openFaq === i && (
                  <div className="px-5 pb-5 text-sm leading-relaxed animate-fadeIn" style={{ color: "var(--muted)", borderTop: "1px solid var(--card-border)" }}>
                    <div className="pt-4">{faq.a}</div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Contact ── */}
      <section id="contact" className="py-24 max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">
        <div className="space-y-6">
          <h2 className="text-3xl font-bold">Get in Touch</h2>
          <p style={{ color: "var(--muted)" }}>Interested in deploying Hostelhub AI at your institution? Fill in your details and we'll schedule a full demo within 24 hours.</p>
          <div className="space-y-4 text-sm" style={{ color: "var(--muted)" }}>
            <div className="flex items-center gap-3"><Mail size={16} className="text-blue-600" /><span>sales@hostelhub-ai.com</span></div>
            <div className="flex items-center gap-3"><Phone size={16} className="text-blue-600" /><span>+91 98765 43210</span></div>
            <div className="flex items-center gap-3"><MapPin size={16} className="text-blue-600" /><span>Sattwik Tech HQ, Bhubaneswar, Odisha, India</span></div>
          </div>
        </div>

        <div className="card p-8 rounded-3xl shadow-lg space-y-5">
          {contactSent ? (
            <div className="py-10 text-center space-y-3">
              <div className="text-4xl">✅</div>
              <p className="font-semibold">Message sent! We'll reach out within 24 hours.</p>
              <button onClick={() => setContactSent(false)} className="text-blue-600 text-sm hover:underline">Send another</button>
            </div>
          ) : (
            <form
              onSubmit={e => { e.preventDefault(); if (contactMsg.trim()) setContactSent(true); }}
              className="space-y-4"
            >
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold" style={{ color: "var(--muted)" }}>Your Name</label>
                  <input type="text" placeholder="John Doe" required />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold" style={{ color: "var(--muted)" }}>Institution</label>
                  <input type="text" placeholder="KIT University" required />
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold" style={{ color: "var(--muted)" }}>Email</label>
                <input type="email" placeholder="john@university.edu" required />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold" style={{ color: "var(--muted)" }}>Message</label>
                <textarea
                  rows={4}
                  placeholder="Describe your requirements…"
                  required
                  value={contactMsg}
                  onChange={e => setContactMsg(e.target.value)}
                  style={{ resize: "vertical" }}
                />
              </div>
              <button type="submit" className="w-full h-12 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold text-sm transition-colors">
                Send Request →
              </button>
            </form>
          )}
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="bg-slate-900 text-slate-400 py-14" style={{ borderTop: "1px solid #1e293b" }}>
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-white">
              <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center font-bold">H</div>
              <span className="font-bold">Hostelhub AI</span>
            </div>
            <p className="text-xs leading-relaxed text-slate-500">SaaS-ready hostel management by Sattwik. Built for modern campuses.</p>
          </div>
          {[
            { heading: "Product", links: [["Features", "#features"], ["AI Engine", "#ai-capabilities"], ["Login", "/login"]] },
            { heading: "Security", links: [["Privacy Policy", "#"], ["Data Compliance", "#"]] },
            { heading: "Legal", links: [["Terms of Use", "#"], ["Cookie Policy", "#"]] },
          ].map(({ heading, links }) => (
            <div key={heading}>
              <h5 className="text-sm font-semibold text-white mb-4">{heading}</h5>
              <ul className="space-y-2 text-xs">
                {links.map(([label, href]) => (
                  <li key={label}><a href={href} className="hover:text-white transition-colors">{label}</a></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="max-w-7xl mx-auto px-6 mt-10 pt-6 text-center text-xs text-slate-600" style={{ borderTop: "1px solid #1e293b" }}>
          © {new Date().getFullYear()} Hostelhub AI by Sattwik. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
