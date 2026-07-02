// API Client for Hostelhub AI

const API_BASE_URL = "http://localhost:5000/api";

// Helper for JWT Token
export function getToken(): string | null {
  if (typeof window !== "undefined") {
    return localStorage.getItem("hostelhub_token");
  }
  return null;
}

export function saveToken(token: string) {
  if (typeof window !== "undefined") {
    localStorage.setItem("hostelhub_token", token);
  }
}

export function removeToken() {
  if (typeof window !== "undefined") {
    localStorage.removeItem("hostelhub_token");
    localStorage.removeItem("hostelhub_user");
  }
}

export function getCurrentUser(): any | null {
  if (typeof window !== "undefined") {
    const userStr = localStorage.getItem("hostelhub_user");
    return userStr ? JSON.parse(userStr) : null;
  }
  return null;
}

export function saveCurrentUser(user: any) {
  if (typeof window !== "undefined") {
    localStorage.setItem("hostelhub_user", JSON.stringify(user));
  }
}

// Fallback Mock Data Store (persists in localStorage)
const mockStoreKey = "hostelhub_mock_store";

interface MockStore {
  leaves: any[];
  complaints: any[];
  gatepasses: any[];
  visitors: any[];
  fees: any[];
  notifications: any[];
  facelogs: any[];
}

function getMockStore(): MockStore {
  if (typeof window === "undefined") {
    return { leaves: [], complaints: [], gatepasses: [], visitors: [], fees: [], notifications: [], facelogs: [] };
  }
  const data = localStorage.getItem(mockStoreKey);
  if (data) return JSON.parse(data);

  // Initialize with seed data
  const initialStore: MockStore = {
    leaves: [
      { id: "L1", studentId: "S1", startDate: "2026-06-20", endDate: "2026-06-25", reason: "Sister's wedding.", status: "PENDING", createdAt: new Date().toISOString() },
      { id: "L2", studentId: "S1", startDate: "2026-05-01", endDate: "2026-05-03", reason: "Medical checkup.", status: "APPROVED", approvedBy: "Dr. Rajesh Kumar", createdAt: new Date().toISOString() }
    ],
    complaints: [
      { id: "C1", studentId: "S1", title: "Water leak in bathroom", description: "Constant water leakage in the corner pipe of bathroom 204. It's causing wet floors.", category: "Plumbing", priority: "HIGH", status: "PENDING", comments: "AI Suggestion: Assign to Plumber Satish", createdAt: new Date().toISOString() },
      { id: "C2", studentId: "S1", title: "Tube light flickering", description: "The main tube light in room 204 has been flickering and is now dead.", category: "Electrical", priority: "MEDIUM", status: "RESOLVED", assignedTo: "Electrician Ramesh", comments: "Flickering choke replaced.", createdAt: new Date().toISOString() }
    ],
    gatepasses: [
      { id: "GP1", studentId: "S1", type: "OUTING", exitDateTime: "2026-06-13T16:00", expectedReturnDateTime: "2026-06-13T20:00", status: "APPROVED", qrCode: "GP-OUTING-20260613-001", createdAt: new Date().toISOString() }
    ],
    visitors: [
      { id: "V1", studentId: "S1", name: "Sanjay Das", relation: "Father", phone: "+91 9876543213", visitDate: "2026-06-15T10:00", purpose: "Bringing winter clothes and textbooks.", status: "PENDING", qrCode: "VIS-PASS-20260615-SANJAY", createdAt: new Date().toISOString() }
    ],
    fees: [
      { id: "F1", studentId: "S1", amount: 45000, type: "HOSTEL", billingMonth: "Spring Semester 2026", dueDate: "2026-01-31", status: "PAID", receiptUrl: "#", createdAt: new Date().toISOString() },
      { id: "F2", studentId: "S1", amount: 12500, type: "MESS", billingMonth: "June 2026", dueDate: "2026-06-25", status: "UNPAID", createdAt: new Date().toISOString() },
      { id: "F3", studentId: "S1", amount: 1450, type: "ELECTRICITY", billingMonth: "May 2026", dueDate: "2026-06-15", status: "UNPAID", createdAt: new Date().toISOString() }
    ],
    notifications: [
      { id: "N1", targetRole: "ALL", message: "The mess will remain closed for dinner on 15th June due to sanitization. Meal boxes will be distributed.", createdAt: new Date().toISOString() },
      { id: "N2", targetRole: "STUDENT", message: "Your leave request for June 20th - June 25th is currently PENDING review by Warden Rajesh Kumar.", createdAt: new Date().toISOString() }
    ],
    facelogs: [
      { id: "FL1", studentRoll: "CS2026001", studentName: "Rohan Das", status: "SUCCESS", timestamp: new Date(Date.now() - 10 * 60 * 1000).toISOString(), confidence: 0.98 },
      { id: "FL2", studentRoll: "CS2026001", studentName: "Suspicious Face", status: "MISMATCH", timestamp: new Date(Date.now() - 15 * 60 * 1000).toISOString(), confidence: 0.42 }
    ]
  };

  localStorage.setItem(mockStoreKey, JSON.stringify(initialStore));
  return initialStore;
}

function updateMockStore(store: MockStore) {
  if (typeof window !== "undefined") {
    localStorage.setItem(mockStoreKey, JSON.stringify(store));
  }
}

// Request Helper
async function request(path: string, options: RequestInit = {}): Promise<any> {
  const token = getToken();
  
  const headers = new Headers(options.headers || {});
  headers.set("Content-Type", "application/json");
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
  }

  return response.json();
}

// Core API Functions with Mock Fallbacks
export const api = {
  // Auth
  async login(credentials: any): Promise<any> {
    try {
      const res = await request("/auth/login", { method: "POST", body: JSON.stringify(credentials) });
      saveToken(res.token);
      saveCurrentUser(res.user);
      return res;
    } catch (err: any) {
      console.warn("Backend login failed, attempting local mock authentication:", err.message);
      
      const { email, password } = credentials;
      let mockUser: any = null;

      if (email === "admin@hostelhub.com" && password === "admin123") {
        mockUser = { id: "A1", email, role: "ADMIN", name: "Sattwik Mohanty (Mock)", avatar: "https://api.dicebear.com/7.x/adventurer/svg?seed=Sattwik" };
      } else if (email === "warden@hostelhub.com" && password === "warden123") {
        mockUser = { id: "W1", email, role: "WARDEN", name: "Dr. Rajesh Kumar (Mock)", avatar: "https://api.dicebear.com/7.x/adventurer/svg?seed=Rajesh" };
      } else if (email === "student@hostelhub.com" && password === "student123") {
        mockUser = {
          id: "S1", email, role: "STUDENT", name: "Rohan Das (Mock)", avatar: "https://api.dicebear.com/7.x/adventurer/svg?seed=Rohan",
          studentProfile: { id: "SP1", userId: "S1", rollNumber: "CS2026001", roomNumber: "204", block: "Block-A", branch: "Computer Science", parentName: "Sanjay Das", parentPhone: "+91 9876543213", parentEmail: "parent@hostelhub.com", qrCode: "HOSTELHUB-CS2026001-STU", faceEncodingUrl: "/samples/face_rohan.jpg" }
        };
      } else if (email === "parent@hostelhub.com" && password === "parent123") {
        mockUser = {
          id: "P1", email, role: "PARENT", name: "Sanjay Das (Mock)", avatar: "https://api.dicebear.com/7.x/adventurer/svg?seed=Sanjay",
          parentProfile: { id: "PP1", userId: "P1", studentId: "SP1" }
        };
      }

      if (mockUser) {
        saveToken("mock_jwt_token_key_abcdef");
        saveCurrentUser(mockUser);
        return { message: "Mock Login successful", token: "mock_jwt_token_key_abcdef", user: mockUser };
      }
      throw new Error("Invalid mock credentials. Try: student@hostelhub.com / student123");
    }
  },

  async register(data: any): Promise<any> {
    try {
      return await request("/auth/register", { method: "POST", body: JSON.stringify(data) });
    } catch (err: any) {
      console.warn("Backend registration failed, running mock register:", err.message);
      return { message: "Mock user registered successfully (Client-side only)" };
    }
  },

  async forgotPassword(email: string): Promise<any> {
    try {
      return await request("/auth/forgot-password", { method: "POST", body: JSON.stringify({ email }) });
    } catch (err) {
      return { message: "Mock reset code sent to: " + email, otp: "998877" };
    }
  },

  async getProfile(): Promise<any> {
    try {
      return await request("/auth/profile");
    } catch (err) {
      return { user: getCurrentUser() };
    }
  },

  // Rooms
  async getRooms(params: { block?: string; status?: string } = {}): Promise<any> {
    try {
      const query = new URLSearchParams(params as any).toString();
      return await request(`/rooms?${query}`);
    } catch (err) {
      const defaultRooms = [
        { id: "r1", roomNumber: "101", block: "Block-A", floor: 1, capacity: 2, occupied: 2, status: "FULL" },
        { id: "r2", roomNumber: "102", block: "Block-A", floor: 1, capacity: 2, occupied: 1, status: "AVAILABLE" },
        { id: "r3", roomNumber: "204", block: "Block-A", floor: 2, capacity: 2, occupied: 1, status: "AVAILABLE" },
        { id: "r4", roomNumber: "305", block: "Block-B", floor: 3, capacity: 3, occupied: 0, status: "AVAILABLE" },
        { id: "r5", roomNumber: "401", block: "Block-B", floor: 4, capacity: 2, occupied: 0, status: "MAINTENANCE" }
      ];
      return { rooms: defaultRooms };
    }
  },

  async getVacancyStats(): Promise<any> {
    try {
      return await request("/rooms/vacancy");
    } catch (err) {
      return {
        totalRooms: 5,
        totalCapacity: 11,
        totalOccupied: 4,
        availableBeds: 7,
        maintenanceRooms: 1,
        blockStats: {
          "Block-A": { capacity: 6, occupied: 4 },
          "Block-B": { capacity: 5, occupied: 0 }
        }
      };
    }
  },

  async suggestAllocation(studentId: string): Promise<any> {
    try {
      return await request("/rooms/suggest", { method: "POST", body: JSON.stringify({ studentId }) });
    } catch (err) {
      return {
        student: { id: "SP1", name: "Rohan Das", branch: "Computer Science" },
        preferredBlock: "Block-A",
        suggestions: [
          { id: "r2", roomNumber: "102", block: "Block-A", floor: 1, capacity: 2, occupied: 1, status: "AVAILABLE" },
          { id: "r3", roomNumber: "204", block: "Block-A", floor: 2, capacity: 2, occupied: 1, status: "AVAILABLE" }
        ]
      };
    }
  },

  async allocateRoom(studentId: string, roomId: string): Promise<any> {
    try {
      return await request("/rooms/allocate", { method: "POST", body: JSON.stringify({ studentId, roomId }) });
    } catch (err) {
      return { message: "Mock Room allocation saved successfully." };
    }
  },

  // Leaves
  async getLeaves(): Promise<any> {
    try {
      return await request("/leaves");
    } catch (err) {
      const store = getMockStore();
      return { leaves: store.leaves };
    }
  },

  async applyLeave(leaveData: { startDate: string; endDate: string; reason: string }): Promise<any> {
    try {
      return await request("/leaves/apply", { method: "POST", body: JSON.stringify(leaveData) });
    } catch (err) {
      const store = getMockStore();
      const newLeave = {
        id: "L_" + Math.random().toString(36).substr(2, 9),
        studentId: "SP1",
        ...leaveData,
        status: "PENDING",
        createdAt: new Date().toISOString()
      };
      store.leaves.unshift(newLeave);
      
      const newNotification = {
        id: "N_" + Math.random().toString(36).substr(2, 9),
        targetRole: "STUDENT",
        message: `Your leave request starting ${leaveData.startDate} was submitted and is PENDING warden review.`,
        createdAt: new Date().toISOString()
      };
      store.notifications.unshift(newNotification);

      updateMockStore(store);
      return { message: "Mock leave request applied successfully", leave: newLeave };
    }
  },

  async reviewLeave(leaveId: string, status: "APPROVED" | "REJECTED", comments?: string): Promise<any> {
    try {
      return await request("/leaves/review", { method: "POST", body: JSON.stringify({ leaveId, status, comments }) });
    } catch (err) {
      const store = getMockStore();
      store.leaves = store.leaves.map(l => l.id === leaveId ? { ...l, status, approvedBy: "Warden (Mocked)" } : l);
      
      const targetLeave = store.leaves.find(l => l.id === leaveId);
      if (targetLeave) {
        store.notifications.unshift({
          id: "N_" + Math.random().toString(36).substr(2, 9),
          targetRole: "STUDENT",
          message: `Your leave request starting ${targetLeave.startDate} has been ${status} by Warden. ${comments ? `Reason: "${comments}"` : ""}`,
          createdAt: new Date().toISOString()
        });
      }

      updateMockStore(store);
      return { message: `Leave ${status} successfully` };
    }
  },

  // Complaints
  async getComplaints(): Promise<any> {
    try {
      return await request("/complaints");
    } catch (err) {
      const store = getMockStore();
      return { complaints: store.complaints };
    }
  },

  async submitComplaint(complaintData: { title: string; description: string }): Promise<any> {
    try {
      return await request("/complaints/submit", { method: "POST", body: JSON.stringify(complaintData) });
    } catch (err) {
      const store = getMockStore();
      const analysis = this.mockAnalyze(complaintData.title, complaintData.description);
      const newComplaint = {
        id: "C_" + Math.random().toString(36).substr(2, 9),
        studentId: "SP1",
        ...complaintData,
        category: analysis.category,
        priority: analysis.priority,
        status: "PENDING",
        comments: `AI Suggestion: Assign to ${analysis.suggestedStaff}`,
        createdAt: new Date().toISOString()
      };
      store.complaints.unshift(newComplaint);
      
      if (analysis.priority === "HIGH") {
        store.notifications.unshift({
          id: "N_" + Math.random().toString(36).substr(2, 9),
          targetRole: "WARDEN",
          message: `HIGH PRIORITY complaint submitted: "${complaintData.title}". Category: ${analysis.category}.`,
          createdAt: new Date().toISOString()
        });
      }

      updateMockStore(store);
      return { message: "Mock complaint submitted", complaint: newComplaint, aiAnalysis: analysis };
    }
  },

  mockAnalyze(title: string, description: string) {
    const text = `${title} ${description}`.toLowerCase();
    let category = "Other";
    let priority = "LOW";
    let suggestedStaff = "General Technician";

    if (text.includes("water") || text.includes("leak") || text.includes("pipe") || text.includes("tap") || text.includes("plumb")) {
      category = "Plumbing";
      priority = text.includes("flood") || text.includes("burst") ? "HIGH" : "MEDIUM";
      suggestedStaff = "Plumber Satish";
    } else if (text.includes("light") || text.includes("bulb") || text.includes("fan") || text.includes("switch") || text.includes("power") || text.includes("spark")) {
      category = "Electrical";
      priority = text.includes("spark") || text.includes("shock") ? "HIGH" : "MEDIUM";
      suggestedStaff = "Electrician Ramesh";
    } else if (text.includes("clean") || text.includes("sweep") || text.includes("dust") || text.includes("garbage")) {
      category = "Cleanliness";
      priority = "LOW";
      suggestedStaff = "Janitor Suresh";
    } else if (text.includes("food") || text.includes("mess") || text.includes("taste") || text.includes("dinner")) {
      category = "Food";
      priority = text.includes("insect") || text.includes("sick") ? "HIGH" : "MEDIUM";
      suggestedStaff = "Mess Manager Verma";
    }

    return { category, priority, suggestedStaff };
  },

  async analyzeComplaint(title: string, description: string): Promise<any> {
    try {
      return await request("/complaints/analyze", { method: "POST", body: JSON.stringify({ title, description }) });
    } catch (err) {
      return { analysis: this.mockAnalyze(title, description) };
    }
  },

  async assignComplaint(complaintId: string, assignedTo: string): Promise<any> {
    try {
      return await request("/complaints/assign", { method: "POST", body: JSON.stringify({ complaintId, assignedTo }) });
    } catch (err) {
      const store = getMockStore();
      store.complaints = store.complaints.map(c => c.id === complaintId ? { ...c, assignedTo, status: "IN_PROGRESS" } : c);
      updateMockStore(store);
      return { message: "Mock assigned staff successfully" };
    }
  },

  async resolveComplaint(complaintId: string, comments?: string): Promise<any> {
    try {
      return await request("/complaints/resolve", { method: "POST", body: JSON.stringify({ complaintId, comments }) });
    } catch (err) {
      const store = getMockStore();
      const comp = store.complaints.find(c => c.id === complaintId);
      
      store.complaints = store.complaints.map(c => c.id === complaintId ? { ...c, status: "RESOLVED", comments: comments || "Resolved" } : c);
      
      if (comp) {
        store.notifications.unshift({
          id: "N_" + Math.random().toString(36).substr(2, 9),
          targetRole: "STUDENT",
          message: `Your complaint "${comp.title}" has been RESOLVED. Comments: "${comments || "No comments"}"`,
          createdAt: new Date().toISOString()
        });
      }

      updateMockStore(store);
      return { message: "Mock resolved complaint successfully" };
    }
  },

  // Gate Passes
  async getGatePasses(): Promise<any> {
    try {
      return await request("/gatepasses");
    } catch (err) {
      const store = getMockStore();
      return { passes: store.gatepasses };
    }
  },

  async applyGatePass(data: any): Promise<any> {
    try {
      return await request("/gatepasses/apply", { method: "POST", body: JSON.stringify(data) });
    } catch (err) {
      const store = getMockStore();
      const newPass = {
        id: "GP_" + Math.random().toString(36).substr(2, 9),
        studentId: "SP1",
        type: data.type,
        exitDateTime: data.exitDateTime,
        expectedReturnDateTime: data.expectedReturnDateTime,
        status: "APPROVED",
        qrCode: `GP-${data.type}-${Date.now().toString().substring(8)}`,
        createdAt: new Date().toISOString()
      };
      store.gatepasses.unshift(newPass);
      updateMockStore(store);
      return { message: "Mock gate pass generated", pass: newPass };
    }
  },

  async verifyGatePass(qrCode: string): Promise<any> {
    try {
      return await request("/gatepasses/verify", { method: "POST", body: JSON.stringify({ qrCode }) });
    } catch (err) {
      const store = getMockStore();
      const passIdx = store.gatepasses.findIndex(p => p.qrCode === qrCode);

      if (passIdx === -1) {
        throw new Error("Invalid QR Code: Gate pass not found in Mock store");
      }

      const pass = store.gatepasses[passIdx];
      let msg = "";
      if (pass.status === "APPROVED") {
        store.gatepasses[passIdx].status = "RETURNED";
        store.gatepasses[passIdx].actualReturnDateTime = new Date().toISOString();
        msg = `Exit validated successfully (Mock). Gate status updated.`;
      } else {
        msg = `Pass already used. Current status: ${pass.status}`;
      }

      updateMockStore(store);
      return { message: msg, pass: store.gatepasses[passIdx] };
    }
  },

  // Visitors
  async getVisitors(): Promise<any> {
    try {
      return await request("/visitors");
    } catch (err) {
      const store = getMockStore();
      return { visitors: store.visitors };
    }
  },

  async requestVisitor(data: any): Promise<any> {
    try {
      return await request("/visitors/request", { method: "POST", body: JSON.stringify(data) });
    } catch (err) {
      const store = getMockStore();
      const newVis = {
        id: "V_" + Math.random().toString(36).substr(2, 9),
        studentId: "SP1",
        name: data.name,
        relation: data.relation,
        phone: data.phone,
        visitDate: data.visitDate,
        purpose: data.purpose,
        status: "PENDING",
        qrCode: `VIS-PASS-${Date.now()}-${data.name.replace(/\s+/g, "").toUpperCase()}`,
        createdAt: new Date().toISOString()
      };
      store.visitors.unshift(newVis);
      updateMockStore(store);
      return { message: "Mock visitor pass requested", visitor: newVis };
    }
  },

  async approveVisitor(visitorId: string, status: "APPROVED" | "COMPLETED"): Promise<any> {
    try {
      return await request("/visitors/approve", { method: "POST", body: JSON.stringify({ visitorId, status }) });
    } catch (err) {
      const store = getMockStore();
      store.visitors = store.visitors.map(v => v.id === visitorId ? { ...v, status } : v);
      
      const vis = store.visitors.find(v => v.id === visitorId);
      if (vis) {
        store.notifications.unshift({
          id: "N_" + Math.random().toString(36).substr(2, 9),
          targetRole: "STUDENT",
          message: `The visitor pass for "${vis.name}" has been ${status}.`,
          createdAt: new Date().toISOString()
        });
      }

      updateMockStore(store);
      return { message: `Mock visitor pass updated to ${status}` };
    }
  },

  // Fees
  async getFees(): Promise<any> {
    try {
      return await request("/fees");
    } catch (err) {
      const store = getMockStore();
      return { bills: store.fees };
    }
  },

  async payFee(billId: string): Promise<any> {
    try {
      return await request("/fees/pay", { method: "POST", body: JSON.stringify({ billId }) });
    } catch (err) {
      const store = getMockStore();
      const bill = store.fees.find(f => f.id === billId);
      
      store.fees = store.fees.map(f => f.id === billId ? { ...f, status: "PAID", receiptUrl: "#receipt_downloaded" } : f);
      
      if (bill) {
        store.notifications.unshift({
          id: "N_" + Math.random().toString(36).substr(2, 9),
          targetRole: "STUDENT",
          message: `Payment of ₹${bill.amount} for "${bill.type} - ${bill.billingMonth}" processed successfully (Mock).`,
          createdAt: new Date().toISOString()
        });
      }

      updateMockStore(store);
      return { message: "Mock payment processed successfully" };
    }
  },

  async recordElectricity(data: any): Promise<any> {
    try {
      return await request("/fees/electricity", { method: "POST", body: JSON.stringify(data) });
    } catch (err) {
      const store = getMockStore();
      const amount = data.unitsConsumed * 10;
      const newBill = {
        id: "F_" + Math.random().toString(36).substr(2, 9),
        studentId: "SP1",
        amount,
        type: "ELECTRICITY",
        billingMonth: data.billingMonth,
        dueDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
        status: "UNPAID",
        createdAt: new Date().toISOString()
      };
      store.fees.unshift(newBill);
      
      store.notifications.unshift({
        id: "N_" + Math.random().toString(36).substr(2, 9),
        targetRole: "STUDENT",
        message: `New Electricity bill generated: ₹${amount} for ${data.unitsConsumed} units.`,
        createdAt: new Date().toISOString()
      });

      updateMockStore(store);
      return { message: "Mock bill generated successfully" };
    }
  },

  async sendReminders(): Promise<any> {
    try {
      return await request("/fees/reminders", { method: "POST" });
    } catch (err) {
      return { message: "Mock payment notifications broadcasted to parents & students." };
    }
  },

  // AI Verification
  async verifyFace(imageFrame: string, studentId: string): Promise<any> {
    try {
      return await request("/ai/face-verify", { method: "POST", body: JSON.stringify({ imageFrame, studentId }) });
    } catch (err) {
      // Simulate success 85% of time, confidence 0.95
      const isSuccess = Math.random() > 0.15;
      const confidence = isSuccess ? parseFloat((0.85 + Math.random() * 0.14).toFixed(2)) : parseFloat((0.2 + Math.random() * 0.3).toFixed(2));
      const status = isSuccess ? "SUCCESS" : "MISMATCH";
      const name = isSuccess ? "Rohan Das" : "Unknown intruder";
      
      const store = getMockStore();
      const newLog = {
        id: "FL_" + Math.random().toString(36).substr(2, 9),
        studentRoll: "CS2026001",
        studentName: name,
        status,
        timestamp: new Date().toISOString(),
        confidence
      };
      store.facelogs.unshift(newLog);

      if (!isSuccess) {
        store.notifications.unshift({
          id: "N_" + Math.random().toString(36).substr(2, 9),
          targetRole: "WARDEN",
          message: `SECURITY ALERT (Mock): Mismatch at Gate-A. Face tried to authenticate as student (Confidence: ${(confidence*100).toFixed(0)}%).`,
          createdAt: new Date().toISOString()
        });
      }

      updateMockStore(store);
      return { message: isSuccess ? "Identity verified. Gate opened." : "Security alert! Mismatch.", status, confidence, studentName: name };
    }
  },

  async getFaceLogs(): Promise<any> {
    try {
      return await request("/ai/face-logs");
    } catch (err) {
      const store = getMockStore();
      return { logs: store.facelogs };
    }
  },

  async getCrowdAlerts(): Promise<any> {
    try {
      return await request("/ai/crowd-alerts");
    } catch (err) {
      return {
        commonRooms: [
          { room: "Mess Dining Hall", currentCount: 142, maxCapacity: 150, risk: "HIGH", alert: "Crowd density threshold exceeded (94%). Schedule meal batches." },
          { room: "Reading Room Block-A", currentCount: 22, maxCapacity: 40, risk: "LOW", alert: null },
          { room: "Gym Block-B", currentCount: 18, maxCapacity: 20, risk: "MEDIUM", alert: "Gym is nearing full capacity. Advise off-peak visits." }
        ]
      };
    }
  },

  // Notifications
  async getNotifications(): Promise<any> {
    try {
      return await request("/notifications");
    } catch (err) {
      const store = getMockStore();
      const user = getCurrentUser();
      if (!user) return { notifications: store.notifications.filter(n => n.targetRole === "ALL") };
      
      return {
        notifications: store.notifications.filter(n => {
          if (n.targetRole === "ALL") return true;
          return n.targetRole === user.role;
        })
      };
    }
  },

  async markNotificationsRead(): Promise<any> {
    try {
      return await request("/notifications/read", { method: "PUT" });
    } catch (err) {
      return { message: "Mock notifications marked read." };
    }
  },

  // Audit Logs
  async getAuditLogs(): Promise<any> {
    try {
      return await request("/audit-logs");
    } catch (err) {
      return {
        logs: [
          { id: "A1", user: { name: "Sattwik Mohanty", role: "ADMIN", email: "admin@hostelhub.com" }, action: "ROOM_ALLOCATION", details: "Allocated Room 204 Block-A to student CS2026001 (Rohan Das)", timestamp: new Date(Date.now() - 600000).toISOString() },
          { id: "A2", user: { name: "Sattwik Mohanty", role: "ADMIN", email: "admin@hostelhub.com" }, action: "USER_REGISTER", details: "Registered student Rohan Das", timestamp: new Date(Date.now() - 1200000).toISOString() }
        ]
      };
    }
  }
};
