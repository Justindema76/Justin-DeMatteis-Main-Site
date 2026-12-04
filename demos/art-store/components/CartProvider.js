'use client';

import Link from 'next/link';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

// The cart lives in this browser (localStorage). Demo store: nothing is charged.
const STORAGE_KEY = 'studio-art-cart';
const CartContext = createContext(null);

function readSaved() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(saved) ? saved.filter(l => l?.slug) : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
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
      const same = current.find(l => l.slug === line.slug && l.size === line.size && l.material === line.material && (l.shape || '') === (line.shape || ''));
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
    clear: () => setLines([]),
    toast: showToast,
  }), [lines, ready, add, showToast]);

  return (
    <CartContext.Provider value={value}>
      {children}
      <div className={`toast ${toast ? 'show' : ''}`} role="status" aria-live="polite">
        {toast ? <>{toast.message}{toast.link ? <Link href={toast.link.href}>{toast.link.label}</Link> : null}</> : null}
      </div>
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);

export function CartCount() {
  const cart = useCart();
  return <span className="count">{cart?.ready ? cart.count : 0}</span>;
}
