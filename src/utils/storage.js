import { getMaxStorageBytes, sanitizePersistedState } from './validation';

const STORAGE_KEY = 'afyasure-assist';

function hasUnsafeKeys(value) {
  if (!value || typeof value !== 'object') return false;
  return Object.prototype.hasOwnProperty.call(value, '__proto__')
    || Object.prototype.hasOwnProperty.call(value, 'constructor')
    || Object.prototype.hasOwnProperty.call(value, 'prototype');
}

export function loadPersistedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;

    if (raw.length > getMaxStorageBytes()) {
      localStorage.removeItem(STORAGE_KEY);
      return null;
    }

    const data = JSON.parse(raw);
    if (hasUnsafeKeys(data)) {
      localStorage.removeItem(STORAGE_KEY);
      return null;
    }

    return sanitizePersistedState(data);
  } catch {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore cleanup errors
    }
    return null;
  }
}

export function savePersistedState(state) {
  try {
    const serialized = JSON.stringify(state);
    if (serialized.length > getMaxStorageBytes()) {
      return false;
    }
    localStorage.setItem(STORAGE_KEY, serialized);
    return true;
  } catch {
    return false;
  }
}

export function clearPersistedState() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore quota / privacy errors
  }
}
