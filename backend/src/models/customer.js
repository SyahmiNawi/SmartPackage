const FIRST_NAMES = [
  'Alice', 'Bob', 'Charlie', 'Diana', 'Eve', 'Frank', 'Grace', 'Henry',
  'Iris', 'Jack', 'Karen', 'Leo', 'Mia', 'Noah', 'Olivia', 'Paul',
  'Quinn', 'Rachel', 'Sam', 'Tina', 'Uma', 'Victor', 'Wendy', 'Xena',
  'Yusuf', 'Zoe',
];

const LAST_NAMES = [
  'Smith', 'Jones', 'Williams', 'Brown', 'Davis', 'Miller', 'Wilson',
  'Moore', 'Taylor', 'Anderson', 'Thomas', 'Jackson', 'White', 'Harris',
  'Martin', 'Garcia', 'Martinez', 'Robinson', 'Clark', 'Lewis',
];

function randomName() {
  const first = FIRST_NAMES[Math.floor(Math.random() * FIRST_NAMES.length)];
  const last = LAST_NAMES[Math.floor(Math.random() * LAST_NAMES.length)];
  return `${first} ${last}`;
}

/**
 * Creates a new customer entity.
 */
function createCustomer(packageId, store) {
  store.entityCounters.customers += 1;
  const id = `CUST-${String(store.entityCounters.customers).padStart(3, '0')}`;

  return {
    id,
    name: randomName(),
    packageId,
    pickupCode: null,       // assigned when package is stored
    status: 'pending',      // 'pending' | 'in_storage' | 'picked_up'
    totalCharge: null,
    createdAt: new Date().toISOString(),
  };
}

module.exports = { createCustomer };
