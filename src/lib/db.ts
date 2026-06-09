import { createClient } from '@supabase/supabase-js';
import { getSubscriptions as getSubscriptionsMemory, getTasks as getTasksMemory, getReceivables as getReceivablesMemory } from './data';

const SUPABASE_URL = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_KEY;

let supabase: ReturnType<typeof createClient> | null = null;
if (SUPABASE_URL && SUPABASE_KEY) {
  supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
    auth: { persistSession: false },
  });
}

function toISO(date: Date) {
  return date.toISOString().slice(0, 10);
}

export async function getSubscriptions(options?: { company?: string; withinDays?: number; today?: boolean; month?: boolean; status?: string; endBefore?: string; endOn?: string; endAfter?: string }) {
  if (!supabase) return getSubscriptionsMemory(options);

  const now = new Date();
  let query = supabase.from('subscriptions').select('*');
  if (options?.company) query = query.eq('company', options.company);
  if (options?.today) {
    const todayStr = toISO(now);
    query = query.eq('end_date', todayStr);
  }
  if (options?.withinDays !== undefined) {
    const upper = new Date(now.getTime() + (options.withinDays * 24 * 60 * 60 * 1000));
    query = query.gte('end_date', toISO(now)).lte('end_date', toISO(upper));
  }
  if (options?.month) {
    const start = new Date(now.getFullYear(), now.getMonth(), 1);
    const end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    query = query.gte('end_date', toISO(start)).lte('end_date', toISO(end));
  }
  if (options?.endBefore) {
    query = query.lt('end_date', options.endBefore);
  }
  if (options?.endOn) {
    query = query.eq('end_date', options.endOn);
  }
  if (options?.endAfter) {
    query = query.gt('end_date', options.endAfter);
  }
  if (options?.status) {
    const st = options.status.toLowerCase();
    if (st === 'expired') {
      // include rows explicitly marked Expired OR with end_date before today
      const todayStr = toISO(now);
      query = query.or(`status.eq.Expired,end_date.lt.${todayStr}`);
    } else {
      query = query.eq('status', options.status);
    }
  }

  const { data, error } = await query;
  if (error) throw error;
  return data ?? [];
}

export async function getTasks(options?: { today?: boolean; highPriority?: boolean; overdue?: boolean; status?: string }) {
  if (!supabase) return getTasksMemory(options);

  const now = new Date();
  let query = supabase.from('tasks').select('*');
  if (options?.today) {
    query = query.eq('due_date', toISO(now));
  }
  if (options?.highPriority) query = query.eq('priority', 'High');
  if (options?.overdue) query = query.lt('due_date', toISO(now));
  if (options?.status) query = query.eq('status', options.status);

  const { data, error } = await query;
  if (error) throw error;
  return data ?? [];
}

export async function getReceivables(options?: { today?: boolean; promisedToday?: boolean; status?: string }) {
  if (!supabase) return getReceivablesMemory(options);

  const now = new Date();
  let query = supabase.from('receivables').select('*');
  if (options?.today) query = query.eq('promised_payment_date', toISO(now));
  if (options?.promisedToday) query = query.eq('promised_payment_date', toISO(now));
  if (options?.status) query = query.eq('status', options.status);

  const { data, error } = await query;
  if (error) throw error;
  return data ?? [];
}

export type { Subscription, Task, Receivable } from './data';
