export type ChatPlan = {
  subscriptions?: { company?: string; withinDays?: number; today?: boolean; month?: boolean; status?: string; endBefore?: string; endOn?: string; endAfter?: string } | null;
  tasks?: { today?: boolean; highPriority?: boolean; overdue?: boolean; status?: string } | null;
  receivables?: { today?: boolean; promisedToday?: boolean; status?: string } | null;
  summary?: boolean;
};

export function parseMessage(message: string): ChatPlan {
  const text = message.toLowerCase();
  const plan: ChatPlan = {};

  // Subscriptions
  if (text.includes('subscription') || text.includes('subscriptions') || text.includes('subscription') ) {
    plan.subscriptions = {};
    if (text.includes('week') || text.includes('7 days') || text.includes('within a week')) {
      plan.subscriptions.withinDays = 7;
    }
    // numeric within X days: "within 3 days"
    const withinMatch = text.match(/within\s+(\d+)\s+day/);
    if (withinMatch) plan.subscriptions.withinDays = Number(withinMatch[1]);
    if (text.includes('today') || text.includes("today's")) {
      plan.subscriptions.today = true;
    }
    if (text.includes('month') || text.includes('this month')) {
      plan.subscriptions.month = true;
    }
    if (text.includes('llc')) {
      plan.subscriptions.company = 'LLC';
    }
    if (text.includes('expired')) plan.subscriptions.status = 'Expired';
    if (text.includes('active')) plan.subscriptions.status = 'Active';

    // explicit date queries: "before 2026-06-12" or "ending on 2026-06-12"
    const beforeMatch = text.match(/before\s+(\d{4}-\d{2}-\d{2})/);
    if (beforeMatch) plan.subscriptions.endBefore = beforeMatch[1];
    const onMatch = text.match(/(?:on|ending on|end on|ends on)\s+(\d{4}-\d{2}-\d{2})/);
    if (onMatch) plan.subscriptions.endOn = onMatch[1];
    const afterMatch = text.match(/(?:after|ending after|end after|ends after)\s+(\d{4}-\d{2}-\d{2})/);
    if (afterMatch) plan.subscriptions.endAfter = afterMatch[1];
  }

  // Tasks
  if (text.includes('task') || text.includes('tasks') || text.includes('todo') || text.includes('tasklist')) {
    plan.tasks = {};
    if (text.includes('priority')) {
      // detect high/low
      if (text.includes('high')) plan.tasks.highPriority = true;
      else if (text.includes('low')) plan.tasks.highPriority = false;
      else plan.tasks.highPriority = true;
    }
    if (text.includes('today') || text.includes('due today') || text.includes("today's")) {
      plan.tasks.today = true;
    }
    if (text.includes('overdue') || text.includes('past due')) {
      plan.tasks.overdue = true;
    }
    if (text.includes('pending')) plan.tasks.status = 'Pending';
    if (text.includes('completed') || text.includes('done')) plan.tasks.status = 'Completed';
  }

  // Receivables / payments
  if (text.includes('receivable') || text.includes('receivables') || text.includes('payment') || text.includes('payments') || text.includes('invoice')) {
    plan.receivables = {};
    if (text.includes('today') || text.includes('due today')) {
      plan.receivables.today = true;
      plan.receivables.promisedToday = true;
    }
    if (text.includes('promised') || text.includes('promise')) plan.receivables.promisedToday = true;
    if (text.includes('pending')) plan.receivables.status = 'Pending';
  }

  // Heuristics for short queries: infer entity if only a status/keyword provided
  if (!plan.tasks && !plan.receivables && !plan.subscriptions) {
    if (text.includes('pending')) {
      plan.tasks = { status: 'Pending' };
      plan.receivables = { status: 'Pending' };
    }
    if (text.includes('priority')) {
      plan.tasks = { highPriority: true };
    }
    if (text.includes('week') || text.includes('within a week')) {
      plan.subscriptions = { withinDays: 7 };
    }
  }

  if (text.includes('priority items') || text.includes('priority tasks') || (text.includes('what are my priority') && text.includes('today'))) {
    plan.summary = true;
    // set defaults for summary
    plan.tasks = { today: true, highPriority: true, overdue: true };
    plan.subscriptions = { today: true, withinDays: 0 };
    plan.receivables = { promisedToday: true };
  }

  return plan;
}
