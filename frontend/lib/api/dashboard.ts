const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.detail || "Request failed");
  }

  return response.json() as Promise<T>;
}

export type StudentDashboardResponse = {
  header: { title: string; subtitle: string };
  stats: Array<{
    id: string;
    label: string;
    value: string;
    trend?: { label: string; tone: "positive" | "neutral" };
    icon: "papers" | "quizzes" | "score";
  }>;
  days: string[];
  charts: Array<{
    id: string;
    title: string;
    subtitle: string;
    trendLabel: string;
    linePath: string;
    areaPath: string;
    gradientId: string;
    tone: "chart-1" | "chart-2";
  }>;
};

export type StudentHistoryResponse = {
  header: { title: string; searchPlaceholder: string };
  table: {
    columns: string[];
    showingLabel: string;
    previousLabel: string;
    nextLabel: string;
  };
  items: Array<{
    id: string;
    type: "paper" | "quiz";
    grade: string;
    subject: string;
    questions: number;
  }>;
};

export type StudentWalletResponse = {
  header: { title: string };
  balance: { label: string; value: string; ctaLabel: string; bannerImageUrl: string };
  stats: Array<{ id: string; label: string; value: string }>;
  purchases: Array<{
    id: string;
    packageName: string;
    amountPkr: string;
    creditsAdded: string;
    date: string;
  }>;
};

export type StudentBuyCreditsResponse = {
  header: { title: string };
  info: { title: string; description: string };
  table: { columns: string[]; actionLabel: string };
  packages: Array<{
    id: string;
    name: string;
    pricePkr: string;
    credits: string;
    expires: string;
  }>;
};

export type StudentNotification = {
  id: string;
  type: "announcement" | "deadline" | "grade" | "message" | "system";
  title: string;
  message: string;
  fullContent?: string;
  timestamp: string;
  isRead: boolean;
  from?: string;
};

export type StudentQuizResponse = Record<string, unknown>;
export type StudentRankPapersResponse = Record<string, unknown>;

export type AdminDashboardResponse = {
  header: { title: string; subtitle: string };
  kpiCards: Array<{ id: string; title: string; value: string; trend: string; icon: string; tone: string; bg: string }>;
  growth: { summary: string; days: string[] };
  activityItems: Array<{ id: string; title: string; description: string; time: string; icon: string; tone: string }>;
  quickActions: Array<{ id: string; label: string; icon: string }>;
};

export type AdminUsersResponse = {
  users: Array<{
    id: number;
    displayId: string;
    name: string;
    email: string;
    role: string;
    status: string;
    blocked: boolean;
    joinDate: string;
    initials: string;
  }>;
};

export type AdminReportsResponse = {
  reports: Array<{
    id: string;
    name: string;
    subject: string;
    snippet: string;
    time: string;
    unread: boolean;
  }>;
};

export type AdminPapersResponse = {
  histogram: Array<{ year: number; count: number }>;
  recentPapers: Array<{ id: string; name: string; year: string; subject: string; grade: string }>;
  total: number;
};

export type AdminUploadDataResponse = {
  recentUploads: Array<{ id: string; name: string; time: string; board: string; status: string }>;
  stats: { totalMonthlyUploads: number; delta: string };
  metadata: {
    grades: string[];
    subjects: string[];
    boards: string[];
    paperTypes: string[];
  };
};

export const dashboardApi = {
  getStudentDashboard: () => request<StudentDashboardResponse>("/student/dashboard"),
  getStudentHistory: () => request<StudentHistoryResponse>("/student/history"),
  getStudentWallet: () => request<StudentWalletResponse>("/student/wallet"),
  getStudentBuyCredits: () => request<StudentBuyCreditsResponse>("/student/buy-credits"),
  getStudentNotifications: () => request<{ notifications: StudentNotification[] }>("/student/notifications"),
  markNotificationRead: (id: string) => request<{ message: string }>(`/student/notifications/${id}/read`, { method: "POST" }),
  getStudentQuiz: () => request<StudentQuizResponse>("/student/quiz"),
  getStudentRankPapers: () => request<StudentRankPapersResponse>("/student/rank-papers"),

  getAdminDashboard: () => request<AdminDashboardResponse>("/admin/dashboard"),
  getAdminUsers: (search?: string) =>
    request<AdminUsersResponse>(`/admin/users${search ? `?search=${encodeURIComponent(search)}` : ""}`),
  setAdminUserStatus: (id: number, disabled: boolean) =>
    request<{ message: string }>(`/admin/users/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ disabled }),
    }),
  deleteAdminUser: (id: number) => request<{ message: string }>(`/admin/users/${id}`, { method: "DELETE" }),
  getAdminReports: () => request<AdminReportsResponse>("/admin/reports"),
  getAdminPapers: () => request<AdminPapersResponse>("/admin/papers"),
  getAdminUploadData: () => request<AdminUploadDataResponse>("/admin/upload-papers"),
  uploadPaper: (payload: {
    grade: string;
    subject: string;
    board: string;
    paper_type: string;
    title: string;
    year: number;
  }) =>
    request<{ message: string }>("/admin/upload-papers", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
};
