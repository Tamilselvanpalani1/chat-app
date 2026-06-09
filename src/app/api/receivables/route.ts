import { NextResponse } from 'next/server';
import { getReceivables } from '@/lib/db';

export async function GET(request: Request) {
  const url = new URL(request.url);
  const params = url.searchParams;
  const today = params.get('today') === 'true';
  const promisedToday = params.get('promisedToday') === 'true';

  const results = getReceivables({ today, promisedToday });
  return NextResponse.json({ ok: true, results });
}
