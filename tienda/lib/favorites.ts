'use client';

import { useSyncExternalStore } from 'react';

// Favoritos: se guardan en el navegador, sin cuenta. Cada uno es un
// producto en un color ("hoodie-canguro:negro").

const KEY = 'bb-favs-v1';
const EMPTY: string[] = [];
let favs: string[] = EMPTY;
let loaded = false;
const listeners = new Set<() => void>();

function read() {
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(KEY) ?? '[]');
    favs = Array.isArray(parsed) ? parsed.filter((f): f is string => typeof f === 'string') : [];
  } catch {
    favs = [];
  }
}

function load() {
  if (loaded || typeof window === 'undefined') return;
  loaded = true;
  read();
  window.addEventListener('storage', (e) => {
    if (e.key !== KEY) return;
    read();
    listeners.forEach((l) => l());
  });
}

function save(next: string[]) {
  favs = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Sin storage duran mientras la pestaña esté abierta.
  }
  listeners.forEach((l) => l());
}

export function favoriteKey(productSlug: string, colorSlug: string): string {
  return `${productSlug}:${colorSlug}`;
}

export function useFavorites(): string[] {
  return useSyncExternalStore(
    (l) => {
      load();
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => {
      load();
      return favs;
    },
    () => EMPTY,
  );
}

export function toggleFavorite(key: string) {
  load();
  save(favs.includes(key) ? favs.filter((f) => f !== key) : [key, ...favs].slice(0, 100));
}
