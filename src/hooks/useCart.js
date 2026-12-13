import { useSyncExternalStore } from 'react';

const changed = 'quicksell-cart-change';
const sessionCarts = new Map();

function subscribe(listener) {
  window.addEventListener('storage', listener);
  window.addEventListener(changed, listener);
  return () => {
    window.removeEventListener('storage', listener);
    window.removeEventListener(changed, listener);
  };
}

export function useCart(userId) {
  const key = `quicksell-cart:${userId}`;
  function snapshot() {
    if (sessionCarts.has(key)) return sessionCarts.get(key);
    try {
      return localStorage.getItem(key) ?? '[]';
    } catch {
      return '[]';
    }
  }

  function read(value) {
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed.filter((item) => Number.isSafeInteger(item?.id) && typeof item.title === 'string') : [];
    } catch {
      return [];
    }
  }

  const stored = useSyncExternalStore(subscribe, snapshot);

  function write(items) {
    const value = JSON.stringify(items);
    try {
      localStorage.setItem(key, value);
      sessionCarts.delete(key);
    } catch {
      sessionCarts.set(key, value);
    }
    window.dispatchEvent(new Event(changed));
  }

  function add(ad) {
    const items = read(snapshot());
    if (!items.some(({ id }) => id === ad.id)) write([...items, { id: ad.id, title: ad.title }]);
  }

  function remove(adId) {
    write(read(snapshot()).filter(({ id }) => id !== adId));
  }

  return { items: read(stored), add, remove };
}
