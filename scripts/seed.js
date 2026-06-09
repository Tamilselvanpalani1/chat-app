/*
  Run with: SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... node scripts/seed.js
  This script creates tables if they do not exist and inserts sample rows.
*/
const { createClient } = require('@supabase/supabase-js');

const SUPABASE_URL = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

if (!SUPABASE_URL || !SUPABASE_KEY) {
  console.error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in env.');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

async function run() {
  try {
    // Create tables
    await supabase.rpc('sql', { sql: `
      create table if not exists subscriptions (
        id bigint generated always as identity primary key,
        customer_name text,
        product_name text,
        company text,
        end_date date,
        status text
      );

      create table if not exists tasks (
        id bigint generated always as identity primary key,
        task_name text,
        priority text,
        due_date date,
        assigned_to text,
        status text
      );

      create table if not exists receivables (
        id bigint generated always as identity primary key,
        customer_name text,
        invoice_number text,
        amount numeric,
        promised_payment_date date,
        status text
      );
    `});
  } catch (e) {
    // Some Supabase projects don't allow rpc('sql') usage; fall back to inserts only.
  }

  // Insert sample rows using REST/insert
  const subs = [
    { customer_name: 'ABC LLC', product_name: 'Microsoft 365', company: 'LLC', end_date: '2026-06-15', status: 'Active' },
    { customer_name: 'XYZ LLC', product_name: 'Google Workspace', company: 'LLC', end_date: '2026-06-12', status: 'Active' },
    { customer_name: 'Delta Technologies', product_name: 'AWS Hosting', company: 'FZC', end_date: '2026-06-20', status: 'Active' },
    { customer_name: 'Oman Logistics', product_name: 'Cloudflare', company: 'LLC', end_date: '2026-06-08', status: 'Expired' },
    { customer_name: 'Future Solutions', product_name: 'Zoom Business', company: 'LLC', end_date: '2026-06-09', status: 'Active' },
  ];

  const tasks = [
    { task_name: 'Follow up ABC LLC renewal', priority: 'High', due_date: '2026-06-08', assigned_to: 'Dev', status: 'Pending' },
    { task_name: 'Prepare quotation for XYZ', priority: 'Medium', due_date: '2026-06-09', assigned_to: 'Dev', status: 'Pending' },
    { task_name: 'Review AWS billing', priority: 'High', due_date: '2026-06-10', assigned_to: 'Dev', status: 'Pending' },
    { task_name: 'Send invoice reminder', priority: 'Low', due_date: '2026-06-11', assigned_to: 'Dev', status: 'Pending' },
    { task_name: 'Customer onboarding', priority: 'High', due_date: '2026-06-12', assigned_to: 'Dev', status: 'Pending' },
  ];

  const receivables = [
    { customer_name: 'ABC LLC', invoice_number: 'INV-1001', amount: 1500, promised_payment_date: '2026-06-09', status: 'Pending' },
    { customer_name: 'XYZ LLC', invoice_number: 'INV-1002', amount: 2200, promised_payment_date: '2026-06-10', status: 'Pending' },
    { customer_name: 'Delta Technologies', invoice_number: 'INV-1003', amount: 800, promised_payment_date: '2026-06-11', status: 'Pending' },
    { customer_name: 'Oman Logistics', invoice_number: 'INV-1004', amount: 4500, promised_payment_date: '2026-06-10', status: 'Pending' },
    { customer_name: 'Future Solutions', invoice_number: 'INV-1005', amount: 1800, promised_payment_date: '2026-06-12', status: 'Pending' },
  ];

  // Insert rows (replace existing duplicates by upsert behavior if needed)
  await Promise.all([
    supabase.from('subscriptions').insert(subs).select(),
    supabase.from('tasks').insert(tasks).select(),
    supabase.from('receivables').insert(receivables).select(),
  ]).then((res) => {
    console.log('Seed completed', res.map(r => (r.error ? r.error : 'ok')));
  }).catch((err) => {
    console.error('Seed error', err);
  });

}

run().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1); });
