type Subscription = {
  id: number;
  customer_name: string;
  product_name: string;
  company: string;
  end_date: string; // ISO date
  status: string;
};

type Task = {
  id: number;
  task_name: string;
  priority: string;
  due_date: string;
  assigned_to: string;
  status: string;
};

type Receivable = {
  id: number;
  customer_name: string;
  invoice_number: string;
  amount: number;
  promised_payment_date: string;
  status: string;
};

const subscriptions: Subscription[] = [
  { id: 1, customer_name: 'ABC LLC', product_name: 'Microsoft 365', company: 'LLC', end_date: '2026-06-15', status: 'Active' },
  { id: 2, customer_name: 'XYZ LLC', product_name: 'Google Workspace', company: 'LLC', end_date: '2026-06-12', status: 'Active' },
  { id: 3, customer_name: 'Delta Technologies', product_name: 'AWS Hosting', company: 'FZC', end_date: '2026-06-20', status: 'Active' },
  { id: 4, customer_name: 'Oman Logistics', product_name: 'Cloudflare', company: 'LLC', end_date: '2026-06-08', status: 'Expired' },
  { id: 5, customer_name: 'Future Solutions', product_name: 'Zoom Business', company: 'LLC', end_date: '2026-06-09', status: 'Active' },
];

const tasks: Task[] = [
  { id: 1, task_name: 'Follow up ABC LLC renewal', priority: 'High', due_date: '2026-06-08', assigned_to: 'Dev', status: 'Pending' },
  { id: 2, task_name: 'Prepare quotation for XYZ', priority: 'Medium', due_date: '2026-06-09', assigned_to: 'Dev', status: 'Pending' },
  { id: 3, task_name: 'Review AWS billing', priority: 'High', due_date: '2026-06-10', assigned_to: 'Dev', status: 'Pending' },
  { id: 4, task_name: 'Send invoice reminder', priority: 'Low', due_date: '2026-06-11', assigned_to: 'Dev', status: 'Pending' },
  { id: 5, task_name: 'Customer onboarding', priority: 'High', due_date: '2026-06-12', assigned_to: 'Dev', status: 'Pending' },
];

const receivables: Receivable[] = [
  { id: 1, customer_name: 'ABC LLC', invoice_number: 'INV-1001', amount: 1500, promised_payment_date: '2026-06-09', status: 'Pending' },
  { id: 2, customer_name: 'XYZ LLC', invoice_number: 'INV-1002', amount: 2200, promised_payment_date: '2026-06-10', status: 'Pending' },
  { id: 3, customer_name: 'Delta Technologies', invoice_number: 'INV-1003', amount: 800, promised_payment_date: '2026-06-11', status: 'Pending' },
  { id: 4, customer_name: 'Oman Logistics', invoice_number: 'INV-1004', amount: 4500, promised_payment_date: '2026-06-10', status: 'Pending' },
  { id: 5, customer_name: 'Future Solutions', invoice_number: 'INV-1005', amount: 1800, promised_payment_date: '2026-06-12', status: 'Pending' },
];

function parseISO(dateStr: string): Date {
  return new Date(dateStr + 'T00:00:00');
}

function isSameDay(d1: Date, d2: Date) {
  return d1.getFullYear() === d2.getFullYear() && d1.getMonth() === d2.getMonth() && d1.getDate() === d2.getDate();
}

export function getSubscriptions(options?: { company?: string; withinDays?: number; today?: boolean; month?: boolean; status?: string; endBefore?: string; endOn?: string; endAfter?: string }) {
  const now = new Date();
  const todayStart = new Date(now);
  todayStart.setHours(0, 0, 0, 0);
  return subscriptions.filter((s) => {
    if (options?.company && s.company.toLowerCase() !== options.company.toLowerCase()) return false;
    const end = parseISO(s.end_date);

    // status filter: support explicit status or 'expired' semantic (end_date < today)
    if (options?.status) {
      const st = options.status.toLowerCase();
      if (st === 'expired') {
        // include items explicitly marked Expired OR whose end date is before today
        if (s.status.toLowerCase() === 'expired') return true;
        return end.getTime() < todayStart.getTime();
      }
      if (s.status.toLowerCase() !== st) return false;
    }

    if (options?.endBefore) {
      const beforeDate = parseISO(options.endBefore);
      if (!(end.getTime() < beforeDate.getTime())) return false;
    }
    if (options?.endOn) {
      const onDate = parseISO(options.endOn);
      if (!isSameDay(end, onDate)) return false;
    }
    if (options?.endAfter) {
      const afterDate = parseISO(options.endAfter);
      if (!(end.getTime() > afterDate.getTime())) return false;
    }

    if (options?.today) {
      return isSameDay(end, now);
    }
    if (options?.withinDays !== undefined) {
      const diff = (end.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
      return diff >= 0 && diff <= options.withinDays;
    }
    if (options?.month) {
      return end.getFullYear() === now.getFullYear() && end.getMonth() === now.getMonth();
    }
    return true;
  });
}

export function getTasks(options?: { today?: boolean; highPriority?: boolean; overdue?: boolean; status?: string }) {
  const now = new Date();
  return tasks.filter((t) => {
    const due = parseISO(t.due_date);
    if (options?.today && !isSameDay(due, now)) return false;
    if (options?.highPriority && t.priority.toLowerCase() !== 'high') return false;
    if (options?.overdue && !(due.getTime() < now.getTime())) return false;
    if (options?.status && t.status.toLowerCase() !== options.status.toLowerCase()) return false;
    return true;
  });
}

export function getReceivables(options?: { today?: boolean; promisedToday?: boolean; status?: string }) {
  const now = new Date();
  return receivables.filter((r) => {
    const promised = parseISO(r.promised_payment_date);
    if (options?.today && !isSameDay(promised, now)) return false;
    if (options?.promisedToday && !isSameDay(promised, now)) return false;
    if (options?.status && r.status.toLowerCase() !== options.status.toLowerCase()) return false;
    return true;
  });
}

export type { Subscription, Task, Receivable };
