import { NextResponse } from 'next/server';
import { getSubscriptions } from '@/lib/db';

export async function GET(request: Request) {
  const url = new URL(request.url);
  const params = url.searchParams;
  const company = params.get('company') ?? undefined;
  const withinDays = params.get('withinDays') ? Number(params.get('withinDays')) : undefined;
  const today = params.get('today') === 'true';
  const month = params.get('month') === 'true';

  const results = getSubscriptions({ company, withinDays, today, month });
  return NextResponse.json({ ok: true, results });
}
