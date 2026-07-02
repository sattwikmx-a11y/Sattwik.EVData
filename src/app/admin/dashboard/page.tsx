"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { api, getCurrentUser, removeToken } from "../../../lib/api";
import { 
  User, 
  LogOut, 
  Settings, 
  Activity, 
  CreditCard, 
  Users, 
  HelpCircle,
  TrendingUp,
  Flame,
  FileText,
  Shield,
  Download,
  AlertTriangle,
  Send,
  Plus
} from "lucide-react";

export default function AdminDashboard() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);

  // Statistics
  const [vacancy, setVacancy] = useState<any>({
    totalRooms: 5,
    totalCapacity: 11,
    totalOccupied: 4,
    availableBeds: 7,
    maintenanceRooms: 1,
    blockStats: {
      "Block-A": { capacity: 6, occupied: 4 },
      "Block-B": { capacity: 5, occupied: 0 }
    }
  });

  // Logs and Data lists
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [complaints, setComplaints] = useState<any[]>([]);
  const [bills, setBills] = useState<any[]>([]);
  const [rooms, setRooms] = useState<any[]>([]);

  // Form: record utility billing
  const [studentIdForBill, setStudentIdForBill] = useState("SP1");
  const [roomNumberForBill, setRoomNumberForBill] = useState("204");
  const [unitsConsumed, setUnitsConsumed] = useState("145");
  const [billingMonth, setBillingMonth] = useState("June 2026");
  const [billingSuccess, setBillingSuccess] = useState(false);

  // Form: onboard student
  const [onboardEmail, setOnboardEmail] = useState("");
  const [onboardName, setOnboardName] = useState("");
  const [onboardRoll, setOnboardRoll] = useState("");
  const [onboardRoom, setOnboardRoom] = useState("");
  const [onboardSuccess, setOnboardSuccess] = useState(false);

  // Alerts
  const [crowdRooms, setCrowdRooms] = useState<any[]>([]);

  useEffect(() => {
    const currUser = getCurrentUser();
    if (!currUser || currUser.role !== "ADMIN") {
      router.push("/login");
      return;
    }
    setUser(currUser);
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const vacRes = await api.getVacancyStats();
      setVacancy(vacRes);

      const logsRes = await api.getAuditLogs();
      setAuditLogs(logsRes.logs || []);

      const compRes = await api.getComplaints();
      setComplaints(compRes.complaints || []);

      const feeRes = await api.getFees();
      setBills(feeRes.bills || []);

      const roomsRes = await api.getRooms();
      setRooms(roomsRes.rooms || []);

      const crowdRes = await api.getCrowdAlerts();
      setCrowdRooms(crowdRes.commonRooms || []);
    } catch (err) {
      console.error("Error loading admin data", err);
    }
  };

  const handleLogout = () => {
    removeToken();
    router.push("/login");
  };

  // Submit electricity bill
  const handleElectricityBill = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.recordElectricity({
        studentId: studentIdForBill,
        roomNumber: roomNumberForBill,
        unitsConsumed: parseFloat(unitsConsumed),
        billingMonth
      });
      setBillingSuccess(true);
      loadDashboardData();
      setTimeout(() => setBillingSuccess(false), 3000);
    } catch (err) {
      alert("Error pushing electricity bill");
    }
  };

  // Onboard student profile
  const handleOnboardStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.register({
        email: onboardEmail,
        password: "student123", // default
        name: onboardName,
        role: "STUDENT",
        rollNumber: onboardRoll,
        roomNumber: onboardRoom,
        block: "Block-A",
        branch: "Computer Science"
      });
      setOnboardSuccess(true);
      setOnboardEmail("");
      setOnboardName("");
      setOnboardRoll("");
      setOnboardRoom("");
      loadDashboardData();
      setTimeout(() => setOnboardSuccess(false), 3000);
    } catch (err) {
      alert("Error onboarding student user");
    }
  };

  const handleBroadcastReminders = async () => {
    try {
      const res = await api.sendReminders();
      alert(res.message);
    } catch (err) {
      alert("Error pushing reminders");
    }
  };

  // CSV Export utility
  const handleExportCSV = (dataType: string) => {
    let csvContent = "data:text/csv;charset=utf-8,";
    
    if (dataType === "complaints") {
      csvContent += "ID,Title,Category,Priority,Status,Created At\n";
      complaints.forEach(c => {
        csvContent += `"${c.id}","${c.title}","${c.category}","${c.priority}","${c.status}","${c.createdAt}"\n`;
      });
    } else if (dataType === "audit") {
      csvContent += "ID,Action,Details,Time\n";
      auditLogs.forEach(log => {
        csvContent += `"${log.id}","${log.action}","${log.details.replace(/"/g, '""')}","${log.timestamp}"\n`;
      });
    } else {
      csvContent += "Room Number,Block,Floor,Capacity,Occupied,Status\n";
      rooms.forEach(r => {
        csvContent += `"${r.roomNumber}","${r.block}",${r.floor},${r.capacity},${r.occupied},"${r.status}"\n`;
      });
    }

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `hostelhub_${dataType}_export.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (!user) return <div className="p-8 text-center">Loading Admin Workspace...</div>;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col">
      {/* Header */}
      <header className="glassmorphism border-b border-slate-200 dark:border-slate-800 px-6 py-4 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center font-bold text-white">H</div>
            <span className="font-bold text-lg text-slate-800 dark:text-white">Hostelhub Admin Control Center</span>
          </div>

          <div className="flex items-center space-x-6">
            <span className="text-xs font-semibold px-2.5 py-1 bg-purple-100 dark:bg-purple-900/40 text-purple-600 dark:text-purple-400 rounded-md">
              ⚙️ Super Administrator
            </span>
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

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-3 gap-8 flex-1 w-full">
        
        {/* Left Column: AI Crowd alerts, Heatmaps, settings */}
        <div className="space-y-8 lg:col-span-1">
          {/* Hostel Occupancy Heatmap Widget */}
          <div className="glassmorphism p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <h3 className="font-bold text-lg flex items-center"><TrendingUp size={18} className="mr-2 text-blue-600" /> Occupancy Heatmap</h3>
            
            <div className="space-y-4">
              <div className="flex justify-between items-center text-xs">
                <span>Block-A (Computer Science Block)</span>
                <span className="font-bold text-blue-600 dark:text-blue-400">4 / 6 Beds Filled</span>
              </div>
              <div className="grid grid-cols-6 gap-2">
                <div className="h-8 rounded bg-blue-600" title="101 Bed 1: FULL"></div>
                <div className="h-8 rounded bg-blue-600" title="101 Bed 2: FULL"></div>
                <div className="h-8 rounded bg-blue-600" title="102 Bed 1: FULL"></div>
                <div className="h-8 rounded bg-slate-200 dark:bg-slate-800" title="102 Bed 2: EMPTY"></div>
                <div className="h-8 rounded bg-blue-600" title="204 Bed 1: FULL"></div>
                <div className="h-8 rounded bg-slate-200 dark:bg-slate-800" title="204 Bed 2: EMPTY"></div>
              </div>

              <div className="flex justify-between items-center text-xs pt-2">
                <span>Block-B (Mechanical Block)</span>
                <span className="font-bold text-blue-600 dark:text-blue-400">0 / 5 Beds Filled</span>
              </div>
              <div className="grid grid-cols-5 gap-2">
                <div className="h-8 rounded bg-slate-200 dark:bg-slate-800" title="305 Bed 1: EMPTY"></div>
                <div className="h-8 rounded bg-slate-200 dark:bg-slate-800" title="305 Bed 2: EMPTY"></div>
                <div className="h-8 rounded bg-slate-200 dark:bg-slate-800" title="305 Bed 3: EMPTY"></div>
                <div className="h-8 rounded bg-yellow-500/30 border border-yellow-500/30" title="401 Bed 1: MAINT"></div>
                <div className="h-8 rounded bg-yellow-500/30 border border-yellow-500/30" title="401 Bed 2: MAINT"></div>
              </div>
            </div>
          </div>

          {/* AI Crowd Warnings */}
          <div className="glassmorphism p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <h3 className="font-bold text-base flex items-center text-red-500"><AlertTriangle size={16} className="mr-2" /> AI Smart Crowd Alerts</h3>
            <div className="space-y-3">
              {crowdRooms.map((cr, idx) => (
                <div key={idx} className="p-3 bg-white dark:bg-slate-900/60 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1.5">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold">{cr.room}</span>
                    <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                      cr.risk === "HIGH" ? "bg-red-100 text-red-600" :
                      cr.risk === "MEDIUM" ? "bg-yellow-100 text-yellow-600" : "bg-green-100 text-green-600"
                    }`}>{cr.risk} RISK</span>
                  </div>
                  <div className="flex justify-between text-[10px] text-slate-400">
                    <span>Count: {cr.currentCount}/{cr.maxCapacity}</span>
                  </div>
                  {cr.alert && (
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 italic">💡 {cr.alert}</p>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Actions: Broadcast utility reminders */}
          <div className="glassmorphism p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <h3 className="font-bold text-base flex items-center"><CreditCard size={16} className="mr-2 text-blue-600" /> Quick Billing Actions</h3>
            <button 
              onClick={handleBroadcastReminders}
              className="w-full h-10 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold border border-slate-700 transition"
            >
              Push Unpaid Fee Reminders (SMS/Email)
            </button>
          </div>
        </div>

        {/* Center/Right: Occupancy SVG chart, Utility Generator, User onboarding */}
        <div className="space-y-8 lg:col-span-2">
          
          {/* Custom SVG Analytics Chart */}
          <div className="glassmorphism p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-lg">AI Smart Analytics Dashboard</h3>
              <span className="text-xs text-slate-400">Monthly Billing Collections</span>
            </div>
            
            {/* Custom SVG Bar Chart */}
            <div className="w-full h-44 bg-slate-50 dark:bg-slate-900/40 rounded-xl border border-slate-200 dark:border-slate-800 flex items-end justify-between p-4 pt-8 relative">
              {/* Grid guide lines */}
              <div className="absolute inset-x-4 top-1/4 border-b border-slate-200 dark:border-slate-800"></div>
              <div className="absolute inset-x-4 top-2/4 border-b border-slate-200 dark:border-slate-800"></div>
              <div className="absolute inset-x-4 top-3/4 border-b border-slate-200 dark:border-slate-800"></div>

              {/* Bar 1 */}
              <div className="flex flex-col items-center space-y-2 z-10">
                <div className="w-10 bg-blue-600 rounded-t h-28 hover:bg-blue-700 transition" title="Hostel Fees: ₹45,000"></div>
                <span className="text-[10px] text-slate-500">Hostel Fee</span>
              </div>

              {/* Bar 2 */}
              <div className="flex flex-col items-center space-y-2 z-10">
                <div className="w-10 bg-indigo-600 rounded-t h-20 hover:bg-indigo-700 transition" title="Mess Bill: ₹12,500"></div>
                <span className="text-[10px] text-slate-500">Mess Fee</span>
              </div>

              {/* Bar 3 */}
              <div className="flex flex-col items-center space-y-2 z-10">
                <div className="w-10 bg-yellow-500 rounded-t h-10 hover:bg-yellow-600 transition" title="Electricity Usage: ₹1,450"></div>
                <span className="text-[10px] text-slate-500">Electricity</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Utility Billing generator */}
            <div className="glassmorphism p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <h3 className="font-bold text-base flex items-center"><Flame size={16} className="mr-2 text-yellow-500" /> Utility Bill Generator</h3>
              
              {billingSuccess && (
                <div className="bg-green-500/10 border border-green-500/20 text-green-600 p-2.5 rounded-lg text-xs font-semibold">
                  Electricity bill generated and student notified!
                </div>
              )}

              <form onSubmit={handleElectricityBill} className="space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Room Number</label>
                    <input 
                      type="text"
                      value={roomNumberForBill}
                      onChange={(e) => setRoomNumberForBill(e.target.value)}
                      required
                      className="w-full h-9 px-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs focus:ring-1 focus:ring-blue-600 focus:outline-none" 
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Billing Month</label>
                    <input 
                      type="text"
                      value={billingMonth}
                      onChange={(e) => setBillingMonth(e.target.value)}
                      required
                      className="w-full h-9 px-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs focus:ring-1 focus:ring-blue-600 focus:outline-none" 
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase">Units Consumed (kWh)</label>
                  <input 
                    type="number"
                    value={unitsConsumed}
                    onChange={(e) => setUnitsConsumed(e.target.value)}
                    required
                    className="w-full h-9 px-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs focus:ring-1 focus:ring-blue-600 focus:outline-none" 
                  />
                </div>

                <button 
                  type="submit"
                  className="w-full h-9 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold transition cursor-pointer"
                >
                  Generate Bill & Send Notify
                </button>
              </form>
            </div>

            {/* Student onboarding */}
            <div className="glassmorphism p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <h3 className="font-bold text-base flex items-center"><Users size={16} className="mr-2 text-indigo-600" /> Student Verification & Onboard</h3>
              
              {onboardSuccess && (
                <div className="bg-green-500/10 border border-green-500/20 text-green-600 p-2.5 rounded-lg text-xs font-semibold">
                  Student registered and added to database!
                </div>
              )}

              <form onSubmit={handleOnboardStudent} className="space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Full Name</label>
                    <input 
                      type="text"
                      value={onboardName}
                      onChange={(e) => setOnboardName(e.target.value)}
                      placeholder="Jane Doe"
                      required
                      className="w-full h-9 px-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs focus:ring-1 focus:ring-blue-600 focus:outline-none" 
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Roll Number</label>
                    <input 
                      type="text"
                      value={onboardRoll}
                      onChange={(e) => setOnboardRoll(e.target.value)}
                      placeholder="CS2026002"
                      required
                      className="w-full h-9 px-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs focus:ring-1 focus:ring-blue-600 focus:outline-none" 
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Room Assign</label>
                    <input 
                      type="text"
                      value={onboardRoom}
                      onChange={(e) => setOnboardRoom(e.target.value)}
                      placeholder="102"
                      required
                      className="w-full h-9 px-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs focus:ring-1 focus:ring-blue-600 focus:outline-none" 
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Login Email</label>
                    <input 
                      type="email"
                      value={onboardEmail}
                      onChange={(e) => setOnboardEmail(e.target.value)}
                      placeholder="jane@hostelhub.com"
                      required
                      className="w-full h-9 px-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-xs focus:ring-1 focus:ring-blue-600 focus:outline-none" 
                    />
                  </div>
                </div>

                <button 
                  type="submit"
                  className="w-full h-9 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold transition cursor-pointer"
                >
                  Onboard Student Profile
                </button>
              </form>
            </div>
          </div>

          {/* Export and Audit Logs Panel */}
          <div className="glassmorphism p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex justify-between items-center border-b border-slate-200 dark:border-slate-800 pb-3">
              <h3 className="font-bold text-lg flex items-center"><Shield size={18} className="mr-2 text-blue-600" /> Audit Logs & Report Exports</h3>
              <div className="flex gap-2">
                <button 
                  onClick={() => handleExportCSV("rooms")}
                  className="px-3 py-1 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-[10px] font-semibold rounded-lg border border-slate-200 dark:border-slate-700 flex items-center transition"
                >
                  <Download size={10} className="mr-1.5" /> Rooms CSV
                </button>
                <button 
                  onClick={() => handleExportCSV("complaints")}
                  className="px-3 py-1 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-[10px] font-semibold rounded-lg border border-slate-200 dark:border-slate-700 flex items-center transition"
                >
                  <Download size={10} className="mr-1.5" /> Complaints CSV
                </button>
              </div>
            </div>

            <div className="space-y-3.5 max-h-56 overflow-y-auto pr-1">
              {auditLogs.map((log) => (
                <div key={log.id} className="p-3 bg-white dark:bg-slate-900/60 rounded-2xl border border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-350 space-y-1">
                  <div className="flex justify-between font-semibold text-slate-800 dark:text-white">
                    <span>Action: {log.action}</span>
                    <span className="text-[10px] text-slate-400">{(new Date(log.timestamp)).toLocaleString()}</span>
                  </div>
                  <p className="text-[11px] text-slate-500 leading-normal">{log.details}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
