const { createPackage } = require('../models/package');
const { createCustomer } = require('../models/customer');
const { createAgent } = require('../models/agent');
const { calculateCharge } = require('./StorageChargeService');
const { AppError } = require('../errors');
const { SIZE_ORDER } = require('./LockerService');

/** Generates a 6-character alphanumeric pickup code */
function generatePickupCode() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  return Array.from(
    { length: 6 },
    () => chars[Math.floor(Math.random() * chars.length)],
  ).join('');
}

/**
 * AgentService — orchestrates the full delivery and retrieval lifecycle.
 *
 * Depends on LockerService (injected) so it can be tested in isolation.
 */
class AgentService {
  constructor(store, lockerService) {
    this.store = store;
    this.lockerService = lockerService;
  }

  /**
   * Spawns `count` delivery agents, each with their own customer and package.
   * Agents are processed in order (FIFO). If no locker is available the agent
   * enters the pending queue and will be served when a locker is freed.
   *
   * @param {number} count
   * @param {string} packageSize - 'small' | 'medium' | 'large'
   * @returns {object[]} created agent entities
   */
  spawnAgents(count, packageSize) {
    if (!SIZE_ORDER.includes(packageSize)) {
      throw new AppError(`Invalid package size: "${packageSize}"`);
    }

    const results = [];

    for (let i = 0; i < count; i++) {
      const pkg = createPackage(packageSize, null, this.store);
      const customer = createCustomer(pkg.id, this.store);
      const agent = createAgent(packageSize, customer.id, pkg.id, this.store);

      // Link customer → package
      pkg.customerId = customer.id;

      this.store.packages.set(pkg.id, pkg);
      this.store.customers.set(customer.id, customer);
      this.store.agents.set(agent.id, agent);

      const locker = this.lockerService.findBestLocker(packageSize);

      if (locker) {
        this._assignLocker(agent, pkg, customer, locker);
      } else {
        agent.status = 'pending';
        this.store.pendingQueue.push(agent.id);
      }

      results.push(agent);
    }

    return results;
  }

  /**
   * Retrieves a package using the locker ID and pickup code.
   * Calculates storage charge and processes the next pending queue entry
   * if the freed locker can accommodate it.
   *
   * @param {string} lockerId
   * @param {string} pickupCode
   * @returns {{ package, customer, charge, lockerId }}
   */
  retrievePackage(lockerId, pickupCode) {
    const locker = this.store.lockers.get(lockerId);
    if (!locker) throw new AppError(`Locker "${lockerId}" not found`, 404);
    if (locker.status === 'available') throw new AppError('Locker is empty', 400);

    const pkg = this.store.packages.get(locker.packageId);
    if (!pkg) throw new AppError('Package not found', 404);

    if (pkg.pickupCode !== pickupCode) {
      throw new AppError('Invalid pickup code', 400);
    }

    const daysStored = this.store.currentDay - pkg.storedDay;
    const charge = calculateCharge(pkg.size, daysStored);

    // Update package
    pkg.status = 'retrieved';
    pkg.retrievedDay = this.store.currentDay;
    pkg.totalCharge = charge;
    pkg.lockerId = null;

    // Update customer
    const customer = this.store.customers.get(pkg.customerId);
    if (customer) {
      customer.status = 'picked_up';
      customer.totalCharge = charge;
    }

    // Free the locker
    this.lockerService.freeLocker(lockerId);

    // Auto-assign next pending agent that fits this locker
    this._processPendingQueue(locker);

    return { package: pkg, customer, charge, lockerId };
  }

  /**
   * Drains the pending queue against whatever lockers are currently available.
   * Called after new lockers are added so that waiting deliveries are deposited
   * automatically. Agents are processed in FIFO order; each is assigned the best
   * available locker that fits, and any that still don't fit stay queued.
   *
   * @returns {object[]} agents that were assigned
   */
  assignPendingAgents() {
    const assigned = [];
    const stillPending = [];

    for (const agentId of this.store.pendingQueue) {
      const agent = this.store.agents.get(agentId);
      if (!agent) continue; // drop stale ids

      const locker = this.lockerService.findBestLocker(agent.packageSize);
      if (!locker) {
        stillPending.push(agentId);
        continue;
      }

      const pkg = this.store.packages.get(agent.packageId);
      const customer = this.store.customers.get(agent.customerId);
      this._assignLocker(agent, pkg, customer, locker);
      assigned.push(agent);
    }

    this.store.pendingQueue = stillPending;
    return assigned;
  }

  getAllAgents() {
    return [...this.store.agents.values()];
  }

  // ─── Private ────────────────────────────────────────────────────────────────

  /**
   * Links an agent, package, customer, and locker together.
   * Generates and stores the pickup code.
   */
  _assignLocker(agent, pkg, customer, locker) {
    const pickupCode = generatePickupCode();

    pkg.status = 'stored';
    pkg.lockerId = locker.id;
    pkg.pickupCode = pickupCode;
    pkg.storedDay = this.store.currentDay;

    customer.status = 'in_storage';
    customer.pickupCode = pickupCode;

    agent.status = 'stored';
    agent.lockerId = locker.id;

    this.lockerService.occupyLocker(locker.id, pkg.id);
  }

  /**
   * Looks for the first pending agent in the FIFO queue whose package
   * fits the freed locker and assigns it.
   */
  _processPendingQueue(freedLocker) {
    const lockerSizeIndex = SIZE_ORDER.indexOf(freedLocker.size);

    const queueIndex = this.store.pendingQueue.findIndex((agentId) => {
      const agent = this.store.agents.get(agentId);
      return agent && SIZE_ORDER.indexOf(agent.packageSize) <= lockerSizeIndex;
    });

    if (queueIndex === -1) return;

    const [agentId] = this.store.pendingQueue.splice(queueIndex, 1);
    const agent = this.store.agents.get(agentId);
    const pkg = this.store.packages.get(agent.packageId);
    const customer = this.store.customers.get(agent.customerId);

    this._assignLocker(agent, pkg, customer, freedLocker);
  }
}

module.exports = { AgentService, generatePickupCode };
