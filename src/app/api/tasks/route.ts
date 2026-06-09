import { NextResponse } from 'next/server';
import { getTasks } from '@/lib/db';

export async function GET(request: Request) {
  const url = new URL(request.url);
  const params = url.searchParams;
  const today = params.get('today') === 'true';
  const highPriority = params.get('highPriority') === 'true';
  const overdue = params.get('overdue') === 'true';

  const results = getTasks({ today, highPriority, overdue });
  return NextResponse.json({ ok: true, results });
}
