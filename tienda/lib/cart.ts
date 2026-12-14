'use client';

import { useSyncExternalStore } from 'react';
import type { Size } from './catalog';

// El carrito vive en el navegador (localStorage), así funciona sin cuenta.
// Guarda una copia de nombre, precio y foto solo para mostrarlo: al pagar,
// el servidor vuelve a calcular precios y stock desde la base de datos.

export type CartItem = {
  id: string;
  productSlug: string;
  name: string;
  colorSlug: string;
  colorName: string;
  size: Size;
  price: number;
  image: string;
  /** Stock disponible cuando se agregó; tope de cantidad en el carrito. */
  maxQty: number;
  qty: number;
};

type CartState = { items: CartItem[]; open: boolean };

const STORAGE_KEY = 'bb-cart-v1';
const EMPTY: CartState = { items: [], open: false };

let state: CartState = EMPTY;
let loaded = false;
const listeners = new Set<() => void>();

function readStorage() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const items = raw ? (JSON.parse(raw) as CartItem[]) : [];
    if (Array.isArray(items)) state = { ...state, items };
  } catch {
    // Storage bloqueado o datos corruptos: arrancamos con el carrito vacío.
  }
}

function load() {
  if (loaded || typeof window === 'undefined') return;
  loaded = true;
  readStorage();
  // Sincroniza con otras pestañas. Se registra una sola vez: antes cada
  // cambio en otra pestaña duplicaba los listeners.
  window.addEventListener('storage', (e) => {
    if (e.key !== STORAGE_KEY) return;
    readStorage();
    emit();
  });
}

function emit() {
  listeners.forEach((l) => l());
}

function setItems(items: CartItem[], open = state.open) {
  state = { items, open };
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Sin storage el carrito dura mientras la pestaña esté abierta.
  }
  emit();
}

function subscribe(listener: () => void) {
  load();
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot() {
  load();
  return state;
}

function getServerSnapshot() {
  return EMPTY;
}

export function useCart() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export const cart = {
  add(item: Omit<CartItem, 'qty'>, qty = 1) {
    const existing = state.items.find((i) => i.id === item.id);
    const items = existing
      ? state.items.map((i) =>
          i.id === item.id ? { ...i, maxQty: item.maxQty, qty: Math.min(i.qty + qty, item.maxQty) } : i,
        )
      : [...state.items, { ...item, qty: Math.min(qty, item.maxQty) }];
    setItems(items, true);
  },
  setQty(id: string, qty: number) {
    if (qty <= 0) return cart.remove(id);
    setItems(state.items.map((i) => (i.id === id ? { ...i, qty: Math.min(qty, i.maxQty) } : i)));
  },
  remove(id: string) {
    setItems(state.items.filter((i) => i.id !== id));
  },
  clear() {
    setItems([]);
  },
  open() {
    state = { ...state, open: true };
    emit();
  },
  close() {
    state = { ...state, open: false };
    emit();
  },
};

export function cartCount(items: CartItem[]): number {
  return items.reduce((n, i) => n + i.qty, 0);
}

export function cartSubtotal(items: CartItem[]): number {
  return items.reduce((sum, i) => sum + i.price * i.qty, 0);
}
