/**
 * Shared localStorage persistence helpers for mock service mode.
 */
export function readMockCollection(key, fallbackData) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) {
      window.localStorage.setItem(key, JSON.stringify(fallbackData));
      return fallbackData;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallbackData;
  } catch {
    return fallbackData;
  }
}

export function writeMockCollection(key, items) {
  try {
    window.localStorage.setItem(key, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors
  }
}

export function createMockItem(key, fallbackData, item) {
  const current = readMockCollection(key, fallbackData);
  const normalize = (value) => String(value || '').trim().toLowerCase();
  const existingIndex = current.findIndex((product) =>
    normalize(product.name) === normalize(item.name)
    && normalize(product.category) === normalize(item.category)
    && (product.saleType === 'weight' ? 'weight' : 'piece') ===
      (item.saleType === 'weight' ? 'weight' : 'piece')
  );

  if (existingIndex >= 0) {
    const existing = current[existingIndex];
    const merged = {
      ...existing,
      ...item,
      id: existing.id,
      quantity: Number(existing.quantity || 0) + Number(item.quantity || 0),
      weightUnit: item.saleType === 'weight' ? (item.weightUnit || 'kg') : '',
    };
    const next = current.map((product, index) => (index === existingIndex ? merged : product));
    writeMockCollection(key, next);
    return merged;
  }

  const next = [item, ...current];
  writeMockCollection(key, next);
  return item;
}

export function updateMockItem(key, fallbackData, id, updates) {
  const current = readMockCollection(key, fallbackData);
  let updatedItem = { id, ...updates };
  const next = current.map((item) => {
    if (item.id !== id) return item;
    updatedItem = { ...item, ...updates };
    return updatedItem;
  });
  writeMockCollection(key, next);
  return updatedItem;
}

export function removeMockItem(key, fallbackData, id) {
  const current = readMockCollection(key, fallbackData);
  const next = current.filter((item) => item.id !== id);
  writeMockCollection(key, next);
  return { id };
}
