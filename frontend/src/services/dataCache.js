import { useEffect, useState } from 'react';
import API from './api';

/**
 * Tiny data layer for the public site.
 *
 *  - ONE request (/bootstrap) fills every public endpoint instead of 9 separate calls.
 *  - Responses are cached in memory + localStorage, so pages render instantly on navigation
 *    and on repeat visits, then refresh quietly in the background (stale-while-revalidate).
 *  - Concurrent requests for the same data are de-duplicated.
 *  - 502/503/504 and network errors are retried, which covers a sleeping free-tier backend.
 */

const STORAGE_PREFIX = 'portfolio-cache:v1:';
const INVALIDATED_KEY = 'portfolio-cache:invalidated-at'; // written by api.js after every admin write
const FRESH_MS = 60 * 1000; // data younger than this is not re-requested
const FOCUS_REFRESH_MS = 10 * 1000; // coming back to the tab refreshes data older than this

const memory = new Map(); // key -> { data, ts }
const listeners = new Map(); // key -> Set<(entry) => void>
const inflight = new Map(); // id -> Promise
let generation = 0; // bumped on every invalidation so responses that were already in flight are discarded

// Field names in the /bootstrap response -> the endpoint each one replaces
const BOOTSTRAP_FIELDS = {
  settings: '/settings',
  projects: '/projects',
  skills: '/skills',
  experience: '/experience',
  education: '/education',
  certifications: '/certifications',
  achievements: '/achievements',
  github: '/github',
  leetcode: '/leetcode',
};
const BOOTSTRAP_KEYS = new Set(Object.values(BOOTSTRAP_FIELDS));

const readStored = (key) => {
  try {
    const raw = localStorage.getItem(STORAGE_PREFIX + key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const writeStored = (key, entry) => {
  try {
    localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(entry));
  } catch {
    // storage full or unavailable (private mode): the in-memory cache still works
  }
};

// When the admin panel last changed something. Cached data older than this is treated as missing.
const invalidatedAt = () => {
  try {
    return Number(localStorage.getItem(INVALIDATED_KEY)) || 0;
  } catch {
    return 0;
  }
};

export const getCached = (key) => {
  const entry = memory.get(key) || readStored(key);
  if (!entry || typeof entry.ts !== 'number') return null;
  if (entry.ts <= invalidatedAt()) {
    memory.delete(key);
    return null;
  }
  memory.set(key, entry);
  return entry;
};

// Drop everything and quietly re-fetch whatever is currently on screen.
const invalidateAll = () => {
  generation += 1;
  inflight.clear();
  memory.clear();
  try {
    Object.keys(localStorage)
      .filter((k) => k.startsWith(STORAGE_PREFIX))
      .forEach((k) => localStorage.removeItem(k));
  } catch {
    // ignore
  }
  listeners.forEach((set, key) => {
    if (set.size) refresh(key).catch(() => {});
  });
};

// Another tab (e.g. the admin panel) changed something -> refresh this tab's data right away
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key === INVALIDATED_KEY) invalidateAll();
  });
}

const setCached = (key, data) => {
  const previous = memory.get(key) || readStored(key);
  const entry = { data, ts: Date.now() };
  memory.set(key, entry);
  writeStored(key, entry);

  // Skip re-rendering subscribers when a background refresh brought identical data
  const changed = !previous || JSON.stringify(previous.data) !== JSON.stringify(data);
  if (changed) listeners.get(key)?.forEach((notify) => notify(entry));
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const withRetry = async (request, attempts = 3) => {
  let lastError;
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    try {
      return await request();
    } catch (err) {
      lastError = err;
      const status = err.response?.status;
      const retryable = !err.response || status >= 502;
      if (!retryable || attempt === attempts - 1) break;
      await sleep(1500 * (attempt + 1));
    }
  }
  throw lastError;
};

const dedupe = (id, factory) => {
  if (inflight.has(id)) return inflight.get(id);
  const promise = factory().finally(() => inflight.delete(id));
  inflight.set(id, promise);
  return promise;
};

const fetchOne = (key) =>
  dedupe(key, async () => {
    const startedIn = generation;
    const res = await withRetry(() => API.get(key));
    if (!res.data?.success) throw new Error(res.data?.message || `Failed to load ${key}`);
    if (startedIn !== generation) return; // admin changed data meanwhile; a newer request is already running
    setCached(key, res.data.data);
  });

export const prefetchBootstrap = () =>
  dedupe('__bootstrap__', async () => {
    const startedIn = generation;
    const res = await withRetry(() => API.get('/bootstrap'));
    if (!res.data?.success) throw new Error(res.data?.message || 'Failed to load site data');
    if (startedIn !== generation) return; // stale response, newer request is already running
    Object.entries(BOOTSTRAP_FIELDS).forEach(([field, key]) => {
      if (field in res.data.data) setCached(key, res.data.data[field]);
    });
  });

const refresh = (key) => {
  if (BOOTSTRAP_KEYS.has(key)) {
    // One shared request refreshes everything; fall back to the single endpoint if it fails
    return prefetchBootstrap().catch(() => fetchOne(key));
  }
  return fetchOne(key);
};

/**
 * useApi('/projects') -> { data, loading, error, refresh }
 * `loading` is true only while there is nothing (not even stale data) to show.
 */
export const useApi = (key, fallback = null) => {
  const [entry, setEntry] = useState(() => getCached(key));
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    const cached = getCached(key);
    setEntry(cached);
    setError(null);

    if (!listeners.has(key)) listeners.set(key, new Set());
    const onUpdate = (next) => {
      if (active) setEntry(next);
    };
    listeners.get(key).add(onUpdate);

    if (!cached || Date.now() - cached.ts > FRESH_MS) {
      refresh(key).catch((err) => {
        if (active) setError(err);
      });
    }

    // Coming back to this tab / window: pick up changes made elsewhere (e.g. admin on another device)
    const revalidate = () => {
      if (document.visibilityState === 'hidden') return;
      const current = getCached(key);
      if (!current || Date.now() - current.ts > FOCUS_REFRESH_MS) refresh(key).catch(() => {});
    };
    window.addEventListener('focus', revalidate);
    document.addEventListener('visibilitychange', revalidate);

    return () => {
      active = false;
      listeners.get(key)?.delete(onUpdate);
      window.removeEventListener('focus', revalidate);
      document.removeEventListener('visibilitychange', revalidate);
    };
  }, [key]);

  return {
    data: entry ? entry.data : fallback,
    loading: !entry && !error,
    error,
    refresh: () => refresh(key),
  };
};
