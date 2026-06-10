const SIZE_PREFIX = { small: 'S', medium: 'M', large: 'L' };

/**
 * Creates a new locker entity.
 * ID format: S-001, M-002, L-003 — prefix by size, padded counter.
 */
function createLocker(size, store) {
  store.lockerCounters[size] += 1;
  const id = `${SIZE_PREFIX[size]}-${String(store.lockerCounters[size]).padStart(3, '0')}`;

  return {
    id,
    size,
    status: 'available', // 'available' | 'occupied'
    packageId: null,
    createdAt: new Date().toISOString(),
  };
}

module.exports = { createLocker };
