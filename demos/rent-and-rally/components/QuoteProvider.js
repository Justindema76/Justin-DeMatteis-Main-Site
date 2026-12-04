'use client';

import Link from 'next/link';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

// The quote cart lives in this browser (localStorage) until it's sent.
const STORAGE_KEY = 'rr-quote';
const QuoteContext = createContext(null);

function readSaved() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    // The first version of the site stored `id`; the slug is the same value.
    return Array.isArray(saved) ? saved.map(l => ({ ...l, slug: l.slug || l.id })).filter(l => l.slug) : [];
  } catch {
    return [];
  }
}

export function QuoteProvider({ children }) {
  const [lines, setLines] = useState([]);
  const [ready, setReady] = useState(false);
  const [toast, setToast] = useState(null);
  const timer = useRef(null);

  useEffect(() => { setLines(readSaved()); setReady(true); }, []);
  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(lines)); } catch {}
  }, [lines, ready]);

  const showToast = useCallback((message, link) => {
    setToast({ message, link, key: Date.now() });
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(null), 2600);
  }, []);

  const add = useCallback(line => {
    setLines(current => {
      const same = current.find(l => l.kind === line.kind && l.slug === line.slug && JSON.stringify(l.opts) === JSON.stringify(line.opts) && l.period === line.period && l.start === line.start && !!l.buy === !!line.buy);
      if (same) return current.map(l => (l === same ? { ...l, qty: l.qty + line.qty } : l));
      return [...current, line];
    });
  }, []);

  const value = useMemo(() => ({
    lines,
    ready,
    count: lines.reduce((s, l) => s + (Number(l.qty) || 0), 0),
    add,
    update: (index, patch) => setLines(current => current.map((l, i) => (i === index ? { ...l, ...patch } : l))),
    remove: index => setLines(current => current.filter((_, i) => i !== index)),
    replace: next => setLines(next),
    clear: () => setLines([]),
    toast: showToast,
  }), [lines, ready, add, showToast]);

  return (
    <QuoteContext.Provider value={value}>
      {children}
      <div className={`toast ${toast ? 'show' : ''}`} role="status" aria-live="polite">
        {toast ? <>{toast.message}{toast.link ? <Link href={toast.link.href}>{toast.link.label}</Link> : null}</> : null}
      </div>
    </QuoteContext.Provider>
  );
}

export const useQuote = () => useContext(QuoteContext);

export function QuoteCount() {
  const quote = useQuote();
  return <span className="count">{quote?.ready ? quote.count : 0}</span>;
}
