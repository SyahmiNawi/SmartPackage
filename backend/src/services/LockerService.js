const { createLocker } = require('../models/locker');
const { AppError } = require('../errors');

/** Ordered from smallest to largest — used for size-compatibility checks */
const SIZE_ORDER = ['small', 'medium', 'large'];

/**
 * LockerService — manages locker lifecycle.
 * Single Responsibility: everything locker-related lives here.
 */
class LockerService {
  constructor(store) {
    this.store = store;
  }

  /**
   * Finds the smallest available locker that can hold the given package size.
   * A smaller package fits in a larger locker (e.g. small fits in medium or large).
   *
   * @param {string} packageSize
   * @returns {object|null} locker entity, or null if none available
   */
  findBestLocker(packageSize) {
    const packageSizeIndex = SIZE_ORDER.indexOf(packageSize);
    if (packageSizeIndex === -1) throw new AppError(`Invalid package size: "${packageSize}"`);

    // Try each compatible size from smallest to largest
    const compatibleSizes = SIZE_ORDER.slice(packageSizeIndex);

    for (const size of compatibleSizes) {
      const locker = [...this.store.lockers.values()].find(
        (l) => l.size === size && l.status === 'available',
      );
      if (locker) return locker;
    }

    return null;
  }

  /**
   * Marks a locker as occupied by a package.
   */
  occupyLocker(lockerId, packageId) {
    const locker = this._getLocker(lockerId);
    if (locker.status === 'occupied') {
      throw new AppError('Locker is already occupied', 409);
    }
    locker.status = 'occupied';
    locker.packageId = packageId;
  }

  /**
   * Marks a locker as available (package removed).
   */
  freeLocker(lockerId) {
    const locker = this._getLocker(lockerId);
    locker.status = 'available';
    locker.packageId = null;
  }

  /**
   * Adds new lockers. Accepts a counts object: { small, medium, large }.
   * @returns {object[]} newly created locker entities
   */
  addLockers(counts) {
    const added = [];
    for (const size of SIZE_ORDER) {
      const count = parseInt(counts[size] || 0, 10);
      for (let i = 0; i < count; i++) {
        const locker = createLocker(size, this.store);
        this.store.lockers.set(locker.id, locker);
        added.push(locker);
      }
    }
    return added;
  }

  /**
   * Permanently deletes a locker.
   * Throws if the locker is occupied.
   */
  deleteLocker(lockerId) {
    const locker = this._getLocker(lockerId);
    if (locker.status === 'occupied') {
      throw new AppError('Cannot delete an occupied locker — remove the package first', 409);
    }
    this.store.lockers.delete(lockerId);
  }

  getAllLockers() {
    return [...this.store.lockers.values()];
  }

  // ─── Private ────────────────────────────────────────────────────────────────

  _getLocker(lockerId) {
    const locker = this.store.lockers.get(lockerId);
    if (!locker) throw new AppError(`Locker "${lockerId}" not found`, 404);
    return locker;
  }
}

module.exports = { LockerService, SIZE_ORDER };
