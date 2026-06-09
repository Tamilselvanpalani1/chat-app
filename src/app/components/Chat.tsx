"use client";

import React, { useState, useEffect } from 'react';

type Msg = { id: number; from: 'user' | 'bot'; text: string; payload?: any };

export default function Chat() {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isDark, setIsDark] = useState<boolean>(true);

  function pushMessage(msg: Msg) {
    setMessages((m) => [...m, msg]);
  }

  async function handleSend() {
    if (!input.trim()) return;
    setError(null);
    const userMsg: Msg = { id: Date.now(), from: 'user', text: input.trim() };
    pushMessage(userMsg);
    setInput('');
    setLoading(true);
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMsg.text }),
      });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || 'API error');
      const botMsg: Msg = { id: Date.now() + 1, from: 'bot', text: 'Here are the results:', payload: data.results };
      pushMessage(botMsg);
    } catch (err: any) {
      setError(String(err));
    } finally {
      setLoading(false);
    }
  }

  function handleClear() {
    setMessages([]);
    setError(null);
  }

  useEffect(() => {
    try {
      const saved = localStorage.getItem('bc_theme');
      if (saved === 'dark') setIsDark(true);
      else if (saved === 'light') setIsDark(false);
      else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) setIsDark(true);
      else setIsDark(false);
    } catch (e) {
      // ignore
    }
  }, []);

  useEffect(() => {
    const el = document.querySelector('.chat-container');
    if (!el) return;
    el.classList.toggle('dark-mode', isDark);
    el.classList.toggle('light-mode', !isDark);
    try { localStorage.setItem('bc_theme', isDark ? 'dark' : 'light'); } catch (e) {}
  }, [isDark]);

  return (
    <div className="chat-container h-full w-full p-6">
      <div className="chat-card">
        <div className="chat-header" style={{justifyContent: 'space-between', width: '100%'}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 12}}>
            <div className="avatar avatar-bot">BD</div>
            <div>
              <div className="chat-title">Business Chat Dashboard</div>
              <div className="chat-subtitle">Ask queries about subscriptions, tasks and receivables</div>
            </div>
          </div>
          <div>
            <button
              onClick={() => setIsDark((v) => !v)}
              className="btn btn-muted"
              aria-label="Toggle theme"
            >
              {isDark ? 'Switch to Light' : 'Switch to Dark'}
            </button>
          </div>
        </div>
        <div className="chat-scroll mb-3">
          {messages.length === 0 && <div className="text-sm section-empty">No messages yet — ask something like "Show subscriptions ending within a week in LLC"</div>}
          <div className="flex flex-col gap-3 message-row">
            {messages.map((m) => {
              return (
                <div key={m.id} className={m.from === 'user' ? 'self-end text-right' : 'self-start'}>
                  <div style={{display:'flex',alignItems:'flex-start',gap:8}}>
                    {m.from === 'bot' && <div className="avatar avatar-bot">AI</div>}
                    <div>
                      <div className={m.from === 'user' ? 'bubble bubble-user' : 'bubble bubble-bot'}>
                        {m.text}
                      </div>
                      <div style={{fontSize:12,color:'#6b7280',marginTop:6}}>{new Date(m.id).toLocaleString()}</div>
                    </div>
                  </div>
                  {m.payload && (
                    <div className="mt-2 payload-card">
                      <div className="payload-grid">
                        {/* Subscriptions */}
                        {m.payload.subscriptions && (
                          <div>
                            <div className="section-header">Subscriptions</div>
                            {Array.isArray(m.payload.subscriptions) ? (
                              m.payload.subscriptions.length > 0 ? (
                                <table className="table">
                                  <thead>
                                    <tr>
                                      <th>Customer</th>
                                      <th>Product</th>
                                      <th>Company</th>
                                      <th>End Date</th>
                                      <th>Status</th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {m.payload.subscriptions.map((s: any) => (
                                      <tr key={s.id} className="table-row">
                                        <td data-label="Customer">{s.customer_name}</td>
                                        <td data-label="Product">{s.product_name}</td>
                                        <td data-label="Company">{s.company}</td>
                                        <td data-label="End Date">{s.end_date}</td>
                                        <td data-label="Status"><span className={(s.status === 'Pending' ? 'badge badge-pending' : 'badge badge-complete')}>{s.status}</span></td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              ) : (
                                <div className="section-empty">No subscriptions found</div>
                              )
                            ) : (
                              <div className="space-y-3 mt-2">
                                {Object.entries(m.payload.subscriptions).map(([key, list]: any) => (
                                  <div key={key}>
                                    <div className="font-medium text-sm section-header">{key.replace(/([A-Z])/g, ' $1')}</div>
                                    {Array.isArray(list) && list.length > 0 ? (
                                      <table className="table">
                                        <thead>
                                          <tr>
                                            <th>Customer</th>
                                            <th>Product</th>
                                            <th>Company</th>
                                            <th>End Date</th>
                                            <th>Status</th>
                                          </tr>
                                        </thead>
                                        <tbody>
                                          {list.map((s: any) => (
                                            <tr key={s.id} className="table-row">
                                              <td data-label="Customer">{s.customer_name}</td>
                                              <td data-label="Product">{s.product_name}</td>
                                              <td data-label="Company">{s.company}</td>
                                              <td data-label="End Date">{s.end_date}</td>
                                              <td data-label="Status"><span className={(s.status === 'Pending' ? 'badge badge-pending' : 'badge badge-complete')}>{s.status}</span></td>
                                            </tr>
                                          ))}
                                        </tbody>
                                      </table>
                                    ) : (
                                      <div className="section-empty">No items</div>
                                    )}
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        )}

                        {/* Tasks */}
                        {m.payload.tasks && (
                          <div>
                            <div className="section-header">Tasks</div>
                            {Array.isArray(m.payload.tasks) ? (
                              m.payload.tasks.length > 0 ? (
                                <ul className="text-sm mt-1 space-y-1">
                                    {m.payload.tasks.map((t: any) => (
                                    <li key={t.id} className="py-1 border-b">{t.task_name} — {t.priority} — due {t.due_date}</li>
                                  ))}
                                </ul>
                              ) : (
                                <div className="section-empty">No tasks found</div>
                              )
                            ) : (
                              <div className="space-y-3 mt-2">
                                {Object.entries(m.payload.tasks).map(([key, list]: any) => (
                                  <div key={key}>
                                    <div className="font-medium text-sm section-header">{key.replace(/([A-Z])/g, ' $1')}</div>
                                    {Array.isArray(list) && list.length > 0 ? (
                                      <ul className="text-sm mt-1 space-y-1">
                                          {list.map((t: any) => (
                                          <li key={t.id} className="py-1 border-b">{t.task_name} — {t.priority} — due {t.due_date}</li>
                                        ))}
                                      </ul>
                                    ) : (
                                      <div className="section-empty">No items</div>
                                    )}
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        )}

                        {/* Receivables */}
                        {m.payload.receivables && (
                          <div>
                            <div className="section-header">Receivables</div>
                            {Array.isArray(m.payload.receivables) ? (
                              m.payload.receivables.length > 0 ? (
                                <table className="table">
                                  <thead>
                                    <tr>
                                      <th>Customer</th>
                                      <th>Invoice</th>
                                      <th>Amount</th>
                                      <th>Promised Date</th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {m.payload.receivables.map((r: any) => (
                                      <tr key={r.id} className="table-row">
                                        <td data-label="Customer">{r.customer_name}</td>
                                        <td data-label="Invoice">{r.invoice_number}</td>
                                        <td data-label="Amount">{r.amount}</td>
                                        <td data-label="Promised Date">{r.promised_payment_date}</td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              ) : (
                                <div className="section-empty">No receivables found</div>
                              )
                            ) : (
                              <div className="space-y-3 mt-2">
                                {Object.entries(m.payload.receivables).map(([key, list]: any) => (
                                  <div key={key}>
                                    <div className="font-medium text-sm section-header">{key.replace(/([A-Z])/g, ' $1')}</div>
                                    {Array.isArray(list) && list.length > 0 ? (
                                      <table className="table">
                                        <thead>
                                          <tr>
                                            <th>Customer</th>
                                            <th>Invoice</th>
                                            <th>Amount</th>
                                            <th>Promised Date</th>
                                          </tr>
                                        </thead>
                                        <tbody>
                                          {list.map((r: any) => (
                                            <tr key={r.id} className="table-row">
                                              <td data-label="Customer">{r.customer_name}</td>
                                              <td data-label="Invoice">{r.invoice_number}</td>
                                              <td data-label="Amount">{r.amount}</td>
                                              <td data-label="Promised Date">{r.promised_payment_date}</td>
                                            </tr>
                                          ))}
                                        </tbody>
                                      </table>
                                    ) : (
                                      <div className="section-empty">No items</div>
                                    )}
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {error && <div className="text-red-600 mb-2">{error}</div>}

        <div className="chat-controls">
          <input
            className="chat-input w-full"
            placeholder="Ask your dashboard (e.g. 'Show subscriptions ending within a week in LLC')"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') handleSend(); }}
          />
          <button onClick={handleSend} disabled={loading} className="btn btn-primary">
            {loading ? 'Loading...' : 'Send'}
          </button>
        </div>
      </div>
    </div>
  );
}
