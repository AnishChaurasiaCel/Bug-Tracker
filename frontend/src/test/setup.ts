import { afterEach, beforeEach } from 'vitest';
import { cleanup } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { installMatchMedia, resetMatchMedia } from './matchMedia';

// Without `test.globals = true`, Testing Library's automatic afterEach cleanup
// doesn't register itself, so unmount explicitly to avoid DOM leaking across tests.
afterEach(() => {
  cleanup();
});

beforeEach(() => {
  installMatchMedia();
});

// Theme state lives on <html> and in localStorage, so reset both between tests.
afterEach(() => {
  resetMatchMedia();
  localStorage.clear();
  document.documentElement.classList.remove('dark');
  document.documentElement.style.colorScheme = '';
});

// jsdom has no ResizeObserver; Recharts' ResponsiveContainer needs one to exist.
class ResizeObserverMock {
  observe() {}
  unobserve() {}
  disconnect() {}
}

globalThis.ResizeObserver = ResizeObserverMock as unknown as typeof ResizeObserver;

// Node's own built-in `localStorage` global (added in recent Node versions) shadows
// jsdom's working implementation unless `--localstorage-file` is passed, leaving
// `globalThis.localStorage` present but non-functional in the test environment.
// Replace it with a simple in-memory implementation so app code under test behaves
// the same as it does in a real browser.
class MemoryStorage implements Storage {
  private store = new Map<string, string>();

  get length() {
    return this.store.size;
  }

  clear() {
    this.store.clear();
  }

  getItem(key: string) {
    return this.store.has(key) ? this.store.get(key)! : null;
  }

  key(index: number) {
    return Array.from(this.store.keys())[index] ?? null;
  }

  removeItem(key: string) {
    this.store.delete(key);
  }

  setItem(key: string, value: string) {
    this.store.set(key, String(value));
  }
}

Object.defineProperty(globalThis, 'localStorage', {
  value: new MemoryStorage(),
  writable: true,
  configurable: true,
});
