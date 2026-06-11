const store = require('../../src/store');
const { LockerService } = require('../../src/services/LockerService');

// Helper: add a locker directly to the store
function addLocker(id, size, status = 'available') {
  store.lockers.set(id, { id, size, status, packageId: null });
}

describe('LockerService', () => {
  let service;

  beforeEach(() => {
    store.reset();
    service = new LockerService(store);
  });

  // ── findBestLocker ──────────────────────────────────────────────────────────
  describe('findBestLocker', () => {
    it('returns null when no lockers exist', () => {
      expect(service.findBestLocker('small')).toBeNull();
    });

    it('returns null when all compatible lockers are occupied', () => {
      addLocker('S-001', 'small', 'occupied');
      expect(service.findBestLocker('small')).toBeNull();
    });

    it('finds an exact-size available locker', () => {
      addLocker('S-001', 'small');
      expect(service.findBestLocker('small').id).toBe('S-001');
    });

    it('prefers the smallest locker that fits (small before medium)', () => {
      addLocker('M-001', 'medium');
      addLocker('S-001', 'small');
      expect(service.findBestLocker('small').id).toBe('S-001');
    });

    it('falls back to medium when no small locker is available', () => {
      addLocker('M-001', 'medium');
      expect(service.findBestLocker('small').id).toBe('M-001');
    });

    it('falls back to large when small and medium are unavailable', () => {
      addLocker('S-001', 'small', 'occupied');
      addLocker('M-001', 'medium', 'occupied');
      addLocker('L-001', 'large');
      expect(service.findBestLocker('small').id).toBe('L-001');
    });

    it('returns null when package is large but only small lockers exist', () => {
      addLocker('S-001', 'small');
      expect(service.findBestLocker('large')).toBeNull();
    });

    it('throws for an invalid package size', () => {
      expect(() => service.findBestLocker('xl')).toThrow();
    });
  });

  // ── occupyLocker / freeLocker ───────────────────────────────────────────────
  describe('occupyLocker', () => {
    it('marks a locker as occupied with the given packageId', () => {
      addLocker('S-001', 'small');
      service.occupyLocker('S-001', 'PKG-001');
      expect(store.lockers.get('S-001').status).toBe('occupied');
      expect(store.lockers.get('S-001').packageId).toBe('PKG-001');
    });

    it('throws when trying to occupy an already occupied locker', () => {
      addLocker('S-001', 'small', 'occupied');
      expect(() => service.occupyLocker('S-001', 'PKG-002')).toThrow();
    });

    it('throws when locker does not exist', () => {
      expect(() => service.occupyLocker('X-999', 'PKG-001')).toThrow();
    });
  });

  describe('freeLocker', () => {
    it('marks a locker as available and clears packageId', () => {
      addLocker('S-001', 'small', 'occupied');
      store.lockers.get('S-001').packageId = 'PKG-001';
      service.freeLocker('S-001');
      const locker = store.lockers.get('S-001');
      expect(locker.status).toBe('available');
      expect(locker.packageId).toBeNull();
    });
  });

  // ── addLockers ──────────────────────────────────────────────────────────────
  describe('addLockers', () => {
    it('adds the correct number of lockers per size', () => {
      service.addLockers({ small: 2, medium: 1, large: 0 });
      const lockers = service.getAllLockers();
      expect(lockers.filter((l) => l.size === 'small').length).toBe(2);
      expect(lockers.filter((l) => l.size === 'medium').length).toBe(1);
      expect(lockers.filter((l) => l.size === 'large').length).toBe(0);
    });

    it('generates sequential IDs per size (S-001, S-002)', () => {
      service.addLockers({ small: 2 });
      const ids = service.getAllLockers().map((l) => l.id);
      expect(ids).toContain('S-001');
      expect(ids).toContain('S-002');
    });

    it('returns the newly created lockers', () => {
      const added = service.addLockers({ medium: 1 });
      expect(added).toHaveLength(1);
      expect(added[0].size).toBe('medium');
    });
  });

  // ── deleteLocker ────────────────────────────────────────────────────────────
  describe('deleteLocker', () => {
    it('removes an available locker from the store', () => {
      addLocker('S-001', 'small');
      service.deleteLocker('S-001');
      expect(store.lockers.has('S-001')).toBe(false);
    });

    it('throws when trying to delete an occupied locker', () => {
      addLocker('S-001', 'small', 'occupied');
      expect(() => service.deleteLocker('S-001')).toThrow('Cannot delete an occupied locker');
    });

    it('throws when the locker does not exist', () => {
      expect(() => service.deleteLocker('X-999')).toThrow();
    });
  });
});
