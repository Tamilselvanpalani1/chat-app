import { NextResponse } from 'next/server';
import { parseMessage } from '@/lib/parser';
import { getSubscriptions, getTasks, getReceivables } from '@/lib/db';

export async function POST(request: Request) {
  try {
    const { message } = await request.json();
    if (!message) return NextResponse.json({ ok: false, error: 'No message' }, { status: 400 });
    const plan = parseMessage(message);

    if (plan.summary) {
      const subscriptionsToday = await getSubscriptions({ today: true });
      const subsExpiringWeek = await getSubscriptions({ withinDays: 7 });
      const tasksHigh = await getTasks({ highPriority: true });
      const tasksOverdue = await getTasks({ overdue: true });
      const tasksToday = await getTasks({ today: true });
      const receivablesPromisedToday = await getReceivables({ promisedToday: true });

      return NextResponse.json({
        ok: true,
        plan,
        results: {
          subscriptions: { today: subscriptionsToday, withinWeek: subsExpiringWeek },
          tasks: { highPriority: tasksHigh, overdue: tasksOverdue, today: tasksToday },
          receivables: { promisedToday: receivablesPromisedToday },
        },
      });
    }

    const subscriptions = plan.subscriptions ? await getSubscriptions(plan.subscriptions) : [];
    const tasks = plan.tasks ? await getTasks(plan.tasks) : [];
    const receivables = plan.receivables ? await getReceivables(plan.receivables) : [];

    return NextResponse.json({ ok: true, plan, results: { subscriptions, tasks, receivables } });
  } catch (err: any) {
    return NextResponse.json({ ok: false, error: String(err) }, { status: 500 });
  }
}
