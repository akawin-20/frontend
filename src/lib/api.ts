import type {
  AnalyticsResponse,
  ClientSummary,
  DashboardResponse,
  PlannerTask,
  SummaryMessage,
  SummaryStatus,
  TaskPriority,
  TaskStatus,
  Transaction,
  UploadedFileRecord,
} from './types';

export const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK !== 'false';
export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';

const STORAGE_KEY = 'autowork_mock_db_v2';
const TOKEN_KEY = 'autowork_access_token';

export class ApiError extends Error {
  status: number;
  code?: string;
  constructor(status: number, message: string, code?: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

interface MockDB {
  summaries: ClientSummary[];
  tasks: PlannerTask[];
  transactions: Transaction[];
  uploaded_files: UploadedFileRecord[];
}

const DEFAULT_DB: MockDB = {
  summaries: [
    {
      id: '12',
      title: 'ออกแบบเมนูร้านกาแฟ',
      client_name: 'ร้านกาแฟ A (คุณมิ้นท์)',
      share_token: 'x9k2m7p',
      scope: '• ออกแบบหน้าปกและเมนู 8 หน้า (ไฟล์ A3)\n• ส่งมอบไฟล์ PDF พร้อมพิมพ์ + ไฟล์ต้นฉบับ\n• แก้ไขฟรีได้ไม่เกิน 2 รอบ',
      total_amount: 8500,
      due_date: '2027-01-10',
      terms: 'มัดจำ 50% เมื่อกดยืนยันอนุมัติงาน และชำระส่วนที่เหลือวันส่งมอบ',
      status: 'sent',
      expires_at: '2027-01-15T23:59:59+07:00',
      messages: [
        {
          id: 'm1',
          summary_id: '12',
          sender: 'client',
          message: 'ขอปรับขนาดไฟล์เป็น A3 นะคะ จะได้นำไปพิมพ์ติดผนังร้านด้วย',
          created_at: '10:15',
        },
        {
          id: 'm2',
          summary_id: '12',
          sender: 'owner',
          message: 'ได้เลยครับ ผมเพิ่มขนาด A3 เข้าไปในขอบเขตงานเรียบร้อยแล้วครับ',
          created_at: '10:20',
        },
      ],
    },
    {
      id: '15',
      title: 'ตัดต่อคลิปแคมเปญ',
      client_name: 'แบรนด์ B',
      share_token: 'b4t8q1z',
      scope: '• ตัดต่อคลิปสั้น 9:16 จำนวน 3 คลิป\n• ใส่ซับไตเติลภาษาไทยและเพลงลิขสิทธิ์\n• แก้ไขได้ 2 รอบ',
      total_amount: 12000,
      due_date: '2027-01-12',
      terms: 'ชำระ 50% ก่อนเริ่มงาน และ 50% เมื่อส่งมอบไฟล์ Final',
      status: 'revision',
      expires_at: '2027-01-15T23:59:59+07:00',
      messages: [
        {
          id: 'm3',
          summary_id: '15',
          sender: 'client',
          message: 'รบกวนปรับโทนสีคลิปที่ 2 ให้สว่างขึ้นอีกนิดครับ',
          created_at: '09:40',
        },
      ],
    },
    {
      id: '18',
      title: 'เว็บไซต์ Landing Page',
      client_name: 'บริษัท D',
      share_token: 'w2c9v5n',
      scope: '• ออกแบบและพัฒนาหน้า Landing Page รองรับมือถือ\n• ฟอร์มรับ Leads และเชื่อม Google Analytics\n• ดูแลหลังเปิดใช้งาน 14 วัน',
      total_amount: 25000,
      due_date: '2027-01-20',
      terms: 'มัดจำ 50% เมื่ออนุมัติ และ 50% เมื่อขึ้นระบบจริง',
      status: 'approved',
      expires_at: '2027-02-01T23:59:59+07:00',
      messages: [
        {
          id: 'm4',
          summary_id: '18',
          sender: 'client',
          message: 'ยืนยันอนุมัติงานแล้วครับ เริ่มได้เลย',
          created_at: 'เมื่อวาน',
        },
      ],
    },
    {
      id: '20',
      title: 'ออกแบบโลโก้ & CI',
      client_name: 'คาเฟ่ E',
      share_token: 'k8r4n2d',
      scope: '• ออกแบบโลโก้หลัก 3 แนวทาง\n• ชุดสีและฟอนต์ประจำแบรนด์\n• ไฟล์ AI, PNG, PDF',
      total_amount: 10000,
      due_date: '2027-01-28',
      terms: 'มัดจำ 50% เมื่อยืนยันงาน',
      status: 'draft',
      expires_at: null,
      messages: [],
    },
  ],
  tasks: [
    { id: 't1', summary_id: '12', title: 'ออกแบบปกเมนูร้าน A', day_slot: '2027-01-04', priority: 'high', status: 'todo' },
    { id: 't2', summary_id: null, title: 'สรุปบรีฟลูกค้าใหม่', day_slot: '2027-01-04', priority: 'normal', status: 'todo' },
    { id: 't3', summary_id: '15', title: 'ตัดต่อคลิปแคมเปญ B', day_slot: '2027-01-05', priority: 'medium', status: 'doing' },
    { id: 't4', summary_id: '12', title: 'ส่งดราฟต์สุดท้าย เมนู A', day_slot: '2027-01-07', priority: 'urgent', status: 'todo' },
    { id: 't5', summary_id: '18', title: 'ออกแบบหน้าแรก เว็บ D', day_slot: '2027-01-07', priority: 'medium', status: 'doing' },
  ],
  transactions: [
    { id: 'tx1', summary_id: '18', date: '2027-01-01', type: 'income', amount: 25000, description: 'เว็บไซต์ Landing Page • บริษัท D' },
    { id: 'tx2', summary_id: null, file_id: 'f1', date: '2027-01-01', type: 'income', amount: 17000, description: 'งานถ่ายภาพสินค้า • ร้าน C' },
    { id: 'tx3', summary_id: null, file_id: 'f1', date: '2027-01-01', type: 'expense', amount: 6400, description: 'ค่าโฆษณา Facebook Ads' },
    { id: 'tx4', summary_id: null, file_id: 'f1', date: '2027-01-01', type: 'expense', amount: 4800, description: 'ค่าซอฟต์แวร์ & Hosting' },
  ],
  uploaded_files: [
    { id: 'f1', filename: 'sales-jan.csv', created_at: '2027-01-01 09:00' },
  ],
};

function readDB(): MockDB {
  if (typeof window === 'undefined') return structuredClone(DEFAULT_DB);
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_DB));
      return structuredClone(DEFAULT_DB);
    }
    return JSON.parse(raw) as MockDB;
  } catch {
    return structuredClone(DEFAULT_DB);
  }
}

function writeDB(db: MockDB) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
}

function nowTime() {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export function getAccessToken(): string | null {
  if (typeof window === 'undefined') return null;
  return window.localStorage.getItem(TOKEN_KEY);
}

async function http<T>(path: string, init?: RequestInit, extraHeaders?: Record<string, string>): Promise<T> {
  const headers: Record<string, string> = { ...(extraHeaders || {}) };
  const isFormData = init?.body instanceof FormData;
  if (!isFormData) headers['Content-Type'] = 'application/json';
  const token = getAccessToken();
  if (token && !path.startsWith('/public/')) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: { ...headers, ...(init?.headers as Record<string, string> | undefined) },
  });
  if (!res.ok) {
    let code: string | undefined;
    let detail = `API error ${res.status}`;
    try {
      const body = await res.json();
      code = body?.code;
      detail = body?.detail || body?.code || detail;
    } catch {
      // ignore non-json error body
    }
    // ถ้า Backend ตอบ 401 บนหน้าเจ้าของงาน (ไม่ใช่ /public/) ให้พาไปหน้า /login อัตโนมัติ
    if (res.status === 401 && !path.startsWith('/public/') && typeof window !== 'undefined') {
      window.localStorage.removeItem(TOKEN_KEY);
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    throw new ApiError(res.status, detail, code);
  }
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

function publicHeaders(password?: string): Record<string, string> {
  return password ? { 'X-Summary-Password': password } : {};
}

export const api = {
  async getDashboard(): Promise<DashboardResponse> {
    if (!USE_MOCK) return http<DashboardResponse>('/dashboard');
    const db = readDB();
    const pending = db.summaries.filter((s) => s.status === 'sent' || s.status === 'revision');
    const monthlyIncome = db.transactions.filter((t) => t.type === 'income').reduce((a, b) => a + b.amount, 0);
    return {
      urgent_tasks_count: db.tasks.filter((t) => t.priority === 'urgent').length,
      pending_deals_count: pending.length,
      pending_deals_amount: pending.reduce((a, b) => a + b.total_amount, 0),
      monthly_income: monthlyIncome,
      income_change_pct: 18,
      recent_summaries: db.summaries,
      upcoming_tasks: db.tasks.slice(0, 4),
    };
  },

  async listSummaries(): Promise<ClientSummary[]> {
    if (!USE_MOCK) return http<ClientSummary[]>('/summaries');
    return readDB().summaries;
  },

  async getSummary(id: string): Promise<ClientSummary | null> {
    if (!USE_MOCK) return http<ClientSummary>(`/summaries/${id}`);
    return readDB().summaries.find((s) => s.id === id) || null;
  },

  async createSummary(): Promise<ClientSummary> {
    if (!USE_MOCK) {
      return http<ClientSummary>('/summaries', {
        method: 'POST',
        body: JSON.stringify({ title: 'ใบสรุปงานใหม่', client_name: '', scope: '', total_amount: 0, terms: '' }),
      });
    }
    const db = readDB();
    const nextId = String(Math.max(20, ...db.summaries.map((s) => Number(s.id) || 0)) + 1);
    const created: ClientSummary = {
      id: nextId,
      title: `ใบสรุปงานใหม่ #${nextId}`,
      client_name: 'ลูกค้าใหม่',
      share_token: `t${Math.random().toString(36).slice(2, 8)}`,
      scope: '• รายละเอียดชิ้นงานที่ 1\n• จำนวนรอบแก้ไขฟรี 2 รอบ',
      total_amount: 5000,
      due_date: '2027-01-25',
      terms: 'มัดจำ 50% เมื่ออนุมัติงาน',
      status: 'draft',
      expires_at: null,
      messages: [],
    };
    db.summaries.unshift(created);
    writeDB(db);
    return created;
  },

  async updateSummary(
    id: string,
    patch: Partial<Pick<ClientSummary, 'title' | 'client_name' | 'scope' | 'total_amount' | 'due_date' | 'terms' | 'expires_at'>> & {
      status?: Exclude<SummaryStatus, 'approved'>;
    }
  ): Promise<ClientSummary> {
    if (!USE_MOCK) return http<ClientSummary>(`/summaries/${id}`, { method: 'PATCH', body: JSON.stringify(patch) });
    const db = readDB();
    const idx = db.summaries.findIndex((s) => s.id === id);
    if (idx === -1) throw new ApiError(404, 'Summary not found');
    db.summaries[idx] = { ...db.summaries[idx], ...patch };
    writeDB(db);
    return db.summaries[idx];
  },

  async sendOwnerMessage(id: string, message: string): Promise<SummaryMessage> {
    if (!USE_MOCK) {
      return http<SummaryMessage>(`/summaries/${id}/messages`, {
        method: 'POST',
        body: JSON.stringify({ message }),
      });
    }
    const db = readDB();
    const s = db.summaries.find((x) => x.id === id);
    if (!s) throw new ApiError(404, 'Summary not found');
    const msg: SummaryMessage = {
      id: `m${Date.now()}`,
      summary_id: id,
      sender: 'owner',
      message,
      created_at: nowTime(),
    };
    s.messages = [...(s.messages || []), msg];
    writeDB(db);
    return msg;
  },

  async getPublicSummary(token: string, password?: string): Promise<ClientSummary | null> {
    if (!USE_MOCK) {
      return http<ClientSummary>(`/public/summaries/${token}`, undefined, publicHeaders(password));
    }
    const s = readDB().summaries.find((x) => x.share_token === token);
    if (!s) return null;
    if (s.status === 'draft') return null; // ตรงกับ backend ที่บล็อก draft
    return s;
  },

  async sendClientMessage(token: string, message: string, password?: string): Promise<SummaryMessage> {
    if (!USE_MOCK) {
      return http<SummaryMessage>(
        `/public/summaries/${token}/messages`,
        { method: 'POST', body: JSON.stringify({ message }) },
        publicHeaders(password)
      );
    }
    const db = readDB();
    const s = db.summaries.find((x) => x.share_token === token);
    if (!s) throw new ApiError(404, 'Link not found');
    const msg: SummaryMessage = {
      id: `m${Date.now()}`,
      summary_id: s.id,
      sender: 'client',
      message,
      created_at: nowTime(),
    };
    s.messages = [...(s.messages || []), msg];
    writeDB(db);
    return msg;
  },

  async approvePublicSummary(token: string, password?: string): Promise<{ status: 'approved' }> {
    if (!USE_MOCK) {
      return http<{ status: 'approved' }>(
        `/public/summaries/${token}/approve`,
        { method: 'POST' },
        publicHeaders(password)
      );
    }
    const db = readDB();
    const s = db.summaries.find((x) => x.share_token === token);
    if (!s) throw new ApiError(404, 'Link not found');
    s.status = 'approved';
    s.messages = [
      ...(s.messages || []),
      { id: `m${Date.now()}`, summary_id: s.id, sender: 'client', message: '✓ ยืนยันอนุมัติใบสรุปงานเรียบร้อยแล้ว', created_at: nowTime() },
    ];
    if (!db.tasks.some((t) => t.summary_id === s.id && t.title.startsWith('ส่งงาน:'))) {
      db.tasks.unshift({
        id: `t${Date.now()}`,
        summary_id: s.id,
        title: `ส่งงาน: ${s.title}`,
        day_slot: '2027-01-07',
        priority: 'high',
        status: 'todo',
      });
    }
    if (!db.transactions.some((tx) => tx.summary_id === s.id && tx.type === 'pending')) {
      db.transactions.unshift({
        id: `tx${Date.now()}`,
        summary_id: s.id,
        date: '2027-01-01',
        type: 'pending',
        amount: s.total_amount,
        description: `${s.title} • ${s.client_name}`,
      });
    }
    writeDB(db);
    return { status: 'approved' };
  },

  async requestRevision(token: string, note: string, password?: string): Promise<{ status: 'revision' }> {
    if (!USE_MOCK) {
      return http<{ status: 'revision' }>(
        `/public/summaries/${token}/revision`,
        { method: 'POST', body: JSON.stringify({ note }) },
        publicHeaders(password)
      );
    }
    const db = readDB();
    const s = db.summaries.find((x) => x.share_token === token);
    if (!s) throw new ApiError(404, 'Link not found');
    s.status = 'revision';
    s.messages = [
      ...(s.messages || []),
      { id: `m${Date.now()}`, summary_id: s.id, sender: 'client', message: `ขอปรับแก้: ${note || 'กรุณาติดต่อกลับเพื่อปรับรายละเอียด'}`, created_at: nowTime() },
    ];
    writeDB(db);
    return { status: 'revision' };
  },

  async listTasks(): Promise<PlannerTask[]> {
    if (!USE_MOCK) return http<PlannerTask[]>('/tasks');
    return readDB().tasks;
  },

  async createTask(title: string, day_slot = '2027-01-06', priority: TaskPriority = 'urgent'): Promise<PlannerTask[]> {
    if (!USE_MOCK) {
      await http<PlannerTask>('/tasks', { method: 'POST', body: JSON.stringify({ title, day_slot, priority, status: 'todo' }) });
      return http<PlannerTask[]>('/tasks');
    }
    const db = readDB();
    db.tasks.push({ id: `t${Date.now()}`, summary_id: null, title, day_slot, priority, status: 'todo' });
    writeDB(db);
    return db.tasks;
  },

  async updateTask(id: string, patch: Partial<Pick<PlannerTask, 'day_slot' | 'status' | 'priority'>>): Promise<PlannerTask[]> {
    if (!USE_MOCK) {
      await http<PlannerTask>(`/tasks/${id}`, { method: 'PATCH', body: JSON.stringify(patch) });
      return http<PlannerTask[]>('/tasks');
    }
    const db = readDB();
    const idx = db.tasks.findIndex((t) => t.id === id);
    if (idx !== -1) db.tasks[idx] = { ...db.tasks[idx], ...patch };
    writeDB(db);
    return db.tasks;
  },

  async autoReschedule(): Promise<PlannerTask[]> {
    if (!USE_MOCK) return http<PlannerTask[]>('/tasks/auto-reschedule', { method: 'POST' });
    const rank: Record<TaskPriority, number> = { urgent: 0, high: 1, medium: 2, normal: 3 };
    const days = ['2027-01-04', '2027-01-05', '2027-01-06', '2027-01-07'];
    const db = readDB();
    db.tasks.sort((a, b) => rank[a.priority] - rank[b.priority]);
    db.tasks = db.tasks.map((t, i) => ({ ...t, day_slot: days[i % days.length] }));
    writeDB(db);
    return db.tasks;
  },

  async getAnalytics(range: 'month' | 'year' = 'month'): Promise<AnalyticsResponse> {
    if (!USE_MOCK) return http<AnalyticsResponse>(`/analytics?range=${range}`);
    const db = readDB();
    const income = db.transactions.filter((t) => t.type === 'income').reduce((a, b) => a + b.amount, 0);
    const pending = db.transactions.filter((t) => t.type === 'pending').reduce((a, b) => a + b.amount, 0);
    const expense = db.transactions.filter((t) => t.type === 'expense').reduce((a, b) => a + b.amount, 0);
    const profit = income - expense;
    return {
      income,
      pending,
      expense,
      profit,
      monthly: [
        { month: '2026-10', income: 28000, expense: 12000 },
        { month: '2026-11', income: 34000, expense: 14500 },
        { month: '2026-12', income: 35600, expense: 16200 },
        { month: '2027-01', income, expense },
      ],
      ai_summary: `รายรับ ${income.toLocaleString('th-TH')} รายจ่าย ${expense.toLocaleString('th-TH')} กำไร ${profit.toLocaleString('th-TH')} ค้างรับ ${pending.toLocaleString('th-TH')} บาท`,
      transactions: db.transactions,
      uploaded_files: db.uploaded_files,
    };
  },

  async uploadCsvFile(file: File): Promise<void> {
    if (!USE_MOCK) {
      const form = new FormData();
      form.append('file', file);
      await http('/analytics/upload', { method: 'POST', body: form });
      return;
    }
    const text = await file.text();
    const lines = text.split(/\r?\n/).filter(Boolean);
    const rows: { description: string; type: 'income' | 'expense' | 'pending'; amount: number; date: string }[] = [];
    for (const line of lines.slice(1)) {
      const cols = line.split(',').map((s) => (s || '').trim());
      if (cols.length >= 4) {
        const [date, type, amt, description] = cols;
        const num = Number(amt);
        if (description && !Number.isNaN(num) && num >= 0) {
          rows.push({ date, type: type === 'expense' ? 'expense' : type === 'pending' ? 'pending' : 'income', amount: num, description });
        }
      }
    }
    const db = readDB();
    const fileId = `f${Date.now()}`;
    db.uploaded_files.push({ id: fileId, filename: file.name, created_at: nowTime() });
    rows.forEach((r, idx) => {
      db.transactions.unshift({ id: `tx${Date.now()}_${idx}`, file_id: fileId, summary_id: null, ...r });
    });
    writeDB(db);
  },

  async uploadCsvSample(): Promise<void> {
    const db = readDB();
    const fileId = `f${Date.now()}`;
    db.uploaded_files.push({ id: fileId, filename: 'orders-feb.csv', created_at: nowTime() });
    db.transactions.unshift(
      { id: `tx${Date.now()}_1`, file_id: fileId, summary_id: null, date: '2027-01-01', type: 'income', amount: 9500, description: 'แพ็กเกจดูแลเพจ • ร้าน F' },
      { id: `tx${Date.now()}_2`, file_id: fileId, summary_id: null, date: '2027-01-01', type: 'expense', amount: 1200, description: 'ค่าส่งและบรรจุภัณฑ์' }
    );
    writeDB(db);
  },

  async deleteUploadedFile(fileId: string): Promise<void> {
    if (!USE_MOCK) {
      await http(`/analytics/files/${fileId}`, { method: 'DELETE' });
      return;
    }
    const db = readDB();
    db.uploaded_files = db.uploaded_files.filter((f) => f.id !== fileId);
    db.transactions = db.transactions.filter((t) => t.file_id !== fileId);
    writeDB(db);
  },
};

export function formatBaht(value: number) {
  return `฿${Number(value || 0).toLocaleString('th-TH')}`;
}

export function formatDateThai(isoDate: string | null | undefined) {
  if (!isoDate) return 'ไม่ระบุ';
  const d = new Date(`${isoDate.slice(0, 10)}T00:00:00`);
  if (Number.isNaN(d.getTime())) return isoDate;
  return d.toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function nextTaskStatus(status: TaskStatus): TaskStatus {
  if (status === 'todo') return 'doing';
  if (status === 'doing') return 'done';
  return 'todo';
}
