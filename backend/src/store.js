/**
 * In-memory store — single source of truth for the entire application.
 * Calling reset() wipes all state, simulating a server restart scenario.
 */

function createStore() {
  return {
    lockers: new Map(),
    packages: new Map(),
    customers: new Map(),
    agents: new Map(),
    /** FIFO queue of agent IDs waiting for an available locker */
    pendingQueue: [],
    /** Simulated day counter, incremented by the Next Day action */
    currentDay: 0,
    /** Per-size counters for human-readable locker IDs (S-001, M-002, …) */
    lockerCounters: { small: 0, medium: 0, large: 0 },
    /** Global counters for other entity IDs */
    entityCounters: { packages: 0, customers: 0, agents: 0 },

    reset() {
      this.lockers = new Map();
      this.packages = new Map();
      this.customers = new Map();
      this.agents = new Map();
      this.pendingQueue = [];
      this.currentDay = 0;
      this.lockerCounters = { small: 0, medium: 0, large: 0 };
      this.entityCounters = { packages: 0, customers: 0, agents: 0 };
    },
  };
}

module.exports = createStore();
