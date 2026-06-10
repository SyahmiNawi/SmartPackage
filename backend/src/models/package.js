/**
 * Creates a new package entity.
 */
function createPackage(size, customerId, store) {
  store.entityCounters.packages += 1;
  const id = `PKG-${String(store.entityCounters.packages).padStart(3, '0')}`;

  return {
    id,
    size,
    customerId,
    lockerId: null,
    pickupCode: null,       // assigned when stored in a locker
    status: 'pending',      // 'pending' | 'stored' | 'retrieved'
    storedDay: null,        // currentDay when stored
    retrievedDay: null,
    totalCharge: null,      // calculated at retrieval
    createdAt: new Date().toISOString(),
  };
}

module.exports = { createPackage };
