"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { api, getCurrentUser, removeToken } from "../../../lib/api";
import { 
  User, 
  LogOut, 
  Activity, 
  Calendar, 
  ShieldAlert, 
  CreditCard, 
  Clock, 
  QrCode, 
  Bell,
  CheckCircle,
  FileText
} from "lucide-react";

export default function ParentDashboard() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [notifications, setNotifications] = useState<any[]>([]);

  // Student details mock
  const [studentProfile, setStudentProfile] = useState<any>({
    name: "Rohan Das",
    rollNumber: "CS2026001",
    roomNumber: "204",
    block: "Block-A",
    status: "IN-HOSTEL", // or "OUT-ON-LEAVE"
    avatar: "https://api.dicebear.com/7.x/adventurer/svg?seed=Rohan"
  });

  // Visitor Forms
  const [visitorName, setVisitorName] = useState("");
  const [relation, setRelation] = useState("Father");
  const [phone, setPhone] = useState("");
  const [visitDate, setVisitDate] = useState("");
  const [purpose, setPurpose] = useState("");
  const [visitorsList, setVisitorsList] = useState<any[]>([]);

  // Bills
  const [bills, setBills] = useState<any[]>([]);
  const [leavesList, setLeavesList] = useState<any[]>([]);

  useEffect(() => {
    const currUser = getCurrentUser();
    if (!currUser || currUser.role !== "PARENT") {
      router.push("/login");
      return;
    }
    setUser(currUser);
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const leavesRes = await api.getLeaves();
      setLeavesList(leavesRes.leaves || []);

      const feeRes = await api.getFees();
      setBills(feeRes.bills || []);

      const visRes = await api.getVisitors();
      setVisitorsList(visRes.visitors || []);

      const notifRes = await api.getNotifications();
      setNotifications(notifRes.notifications || []);
    } catch (err) {
      console.error("Error loading parent data", err);
    }
  };

  const handleLogout = () => {
    removeToken();
    router.push("/login");
  };

  const handleApplyVisitor = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.requestVisitor({
        name: visitorName,
        relation,
        phone,
        visitDate,
        purpose
      });
      setVisitorName("");
      setPhone("");
      setVisitDate("");
      setPurpose("");
      loadDashboardData();
    } catch (err) {
      alert("Error requesting visitor pass");
    }
  };

  const handlePayBill = async (billId: string) => {
    try {
      await api.payFee(billId);
      loadDashboardData();
    } catch (err) {
      alert("Payment failed");
    }
  };

  if (!user) return <div className="p-8 text-center">Loading Parent dashboard...</div>;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col">
      {/* Header */}
      <header className="glassmorphism border-b border-slate-200 dark:border-slate-800 px-6 py-4 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center font-bold text-white">H</div>
            <span className="font-bold text-lg text-slate-800 dark:text-white">Hostelhub Parent Workspace</span>
          </div>

          <div className="flex items-center space-x-6">
            <div className="flex items-center space-x-2">
              <img src={user.avatar} className="w-8 h-8 rounded-full border border-slate-200 dark:border-slate-700 bg-slate-200" alt="avatar" />
              <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">{user.name}</span>
            </div>
            <button onClick={handleLogout} className="p-2 text-slate-500 hover:text-red-500 transition cursor-pointer" title="Logout">
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </header>

      {/* Main Grid */}
      <main className="max-w-7xl mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-3 gap-8 flex-1 w-full">
        {/* Left Column: Student status widget */}
        <div className="space-y-8 lg:col-span-1">
          <div className="glassmorphism p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
            <span className="text-xs font-bold text-slate-400 uppercase block tracking-wider">Monitored Student</span>
            
            <div className="flex items-center space-x-4">
              <img src={studentProfile.avatar} className="w-14 h-14 rounded-full border border-slate-200 bg-slate-100" alt="Student avatar" />
              <div>
                <h4 className="font-bold text-slate-800 dark:text-white">{studentProfile.name}</h4>
                <span className="text-xs text-slate-500 dark:text-slate-400 block">Roll: {studentProfile.rollNumber}</span>
                <span className="text-[10px] text-slate-400 block">{studentProfile.block} • Room {studentProfile.roomNumber}</span>
              </div>
            </div>

            <div className="border-t border-slate-200 dark:border-slate-800 pt-4 space-y-3.5">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-500">Live Campus Status:</span>
                <span className="px-2.5 py-0.5 rounded-full font-bold bg-green-100 dark:bg-green-900/40 text-green-600">IN-HOSTEL</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-500">Active Approved Leaves:</span>
                <span className="font-bold">{leavesList.filter(l => l.status === "APPROVED").length} Approved</span>
              </div>
            </div>
          </div>

          {/* Visitor Pass Application */}
          <div className="glassmorphism p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <h3 className="font-bold text-lg flex items-center"><QrCode size={18} className="mr-2 text-blue-600" /> Guest Visitor Registration</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Register yourself or a guest before arriving on campus to generate a fast visitor QR pass.
            </p>

            <form onSubmit={handleApplyVisitor} className="space-y-3">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Visitor Full Name</label>
                <input 
                  type="text"
                  value={visitorName}
                  onChange={(e) => setVisitorName(e.target.value)}
                  placeholder="E.g. Sanjay Das"
                  required
                  className="w-full h-9 px-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs" 
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Relation</label>
                  <select 
                    value={relation}
                    onChange={(e) => setRelation(e.target.value)}
                    className="w-full h-9 px-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs"
                  >
                    <option value="Father">Father</option>
                    <option value="Mother">Mother</option>
                    <option value="Sibling">Sibling</option>
                    <option value="Relative">Relative</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Contact Phone</label>
                  <input 
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765..."
                    required
                    className="w-full h-9 px-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs" 
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Visit Date</label>
                <input 
                  type="date"
                  value={visitDate}
                  onChange={(e) => setVisitDate(e.target.value)}
                  required
                  className="w-full h-9 px-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs" 
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase">Purpose of Visit</label>
                <input 
                  type="text"
                  value={purpose}
                  onChange={(e) => setPurpose(e.target.value)}
                  placeholder="E.g. Delivering textbooks"
                  required
                  className="w-full h-9 px-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs" 
                />
              </div>

              <button 
                type="submit"
                className="w-full h-9 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold transition"
              >
                Request Visitor Pass
              </button>
            </form>
          </div>
        </div>

        {/* Center/Right: Actions and Visitor Pass list, leave logs, and fees */}
        <div className="space-y-8 lg:col-span-2">
          {/* Active Visitor passes QR list */}
          <div className="glassmorphism p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <h3 className="font-bold text-lg flex items-center"><QrCode size={18} className="mr-2 text-blue-600" /> Active Visitor Passes</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {visitorsList.map((v) => (
                <div key={v.id} className="p-4 bg-white dark:bg-slate-900/60 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center space-x-4">
                  <div className="bg-slate-100 dark:bg-slate-800 p-2 rounded-xl">
                    <QrCode size={48} className="text-slate-800 dark:text-slate-200" />
                  </div>
                  <div className="space-y-1">
                    <h5 className="font-bold text-xs">{v.name} ({v.relation})</h5>
                    <span className="text-[10px] text-slate-400 block">Date: {v.visitDate.split("T")[0]}</span>
                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full inline-block ${
                      v.status === "APPROVED" ? "bg-green-500/10 text-green-500" :
                      v.status === "COMPLETED" ? "bg-slate-500/10 text-slate-500" : "bg-yellow-500/10 text-yellow-500"
                    }`}>{v.status}</span>
                  </div>
                </div>
              ))}
              {visitorsList.length === 0 && (
                <p className="text-xs text-slate-400 italic">No guest passes registered yet.</p>
              )}
            </div>
          </div>

          {/* Student Leaves tracking */}
          <div className="glassmorphism p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <h3 className="font-bold text-lg flex items-center"><Calendar size={18} className="mr-2 text-indigo-600" /> Leave Application Approvals</h3>
            
            <div className="space-y-3">
              {leavesList.map((l) => (
                <div key={l.id} className="p-3 bg-white dark:bg-slate-900/60 rounded-xl border border-slate-200 dark:border-slate-800 flex justify-between items-center text-xs">
                  <div>
                    <span className="font-bold block text-slate-700 dark:text-slate-300">Reason: {l.reason}</span>
                    <span className="text-[10px] text-slate-400">Dates: {l.startDate.split("T")[0]} to {l.endDate.split("T")[0]}</span>
                  </div>

                  <span className={`px-2.5 py-0.5 rounded-full font-bold ${
                    l.status === "APPROVED" ? "bg-green-100 dark:bg-green-900/40 text-green-600" :
                    l.status === "REJECTED" ? "bg-red-100 dark:bg-red-900/40 text-red-600" : "bg-yellow-100 dark:bg-yellow-900/40 text-yellow-600"
                  }`}>{l.status}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Fee checkouts */}
          <div className="glassmorphism p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <h3 className="font-bold text-lg flex items-center"><CreditCard size={18} className="mr-2 text-blue-600" /> Student Fee Billings</h3>
            
            <div className="space-y-3">
              {bills.map((b) => (
                <div key={b.id} className="p-4 bg-white dark:bg-slate-900/60 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase block">{b.type} Bill</span>
                    <span className="font-bold text-sm text-slate-800 dark:text-white">₹{b.amount} — {b.billingMonth}</span>
                    <span className="text-[10px] text-slate-400 block">Due Date: {b.dueDate.split("T")[0]}</span>
                  </div>

                  <div className="flex items-center space-x-2">
                    {b.status === "PAID" ? (
                      <span className="text-[10px] font-bold text-green-500 bg-green-500/10 px-2.5 py-1 rounded-full">PAID</span>
                    ) : (
                      <>
                        <span className="text-[10px] font-bold text-red-500 bg-red-500/10 px-2 py-1 rounded-full mr-2">UNPAID</span>
                        <button 
                          onClick={() => handlePayBill(b.id)}
                          className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg transition cursor-pointer"
                        >
                          Checkout Bill
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
