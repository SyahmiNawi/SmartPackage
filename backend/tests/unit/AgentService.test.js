const store = require('../../src/store');
const { LockerService } = require('../../src/services/LockerService');
const { AgentService } = require('../../src/services/AgentService');

describe('AgentService', () => {
  let lockerService;
  let agentService;

  beforeEach(() => {
    store.reset();
    lockerService = new LockerService(store);
    agentService = new AgentService(store, lockerService);
  });

  // ── spawnAgents ─────────────────────────────────────────────────────────────
  describe('spawnAgents', () => {
    it('throws for an invalid package size', () => {
      expect(() => agentService.spawnAgents(1, 'xl')).toThrow();
    });

    it('creates agent, customer, and package entities', () => {
      lockerService.addLockers({ small: 1 });
      agentService.spawnAgents(1, 'small');
      expect(store.agents.size).toBe(1);
      expect(store.customers.size).toBe(1);
      expect(store.packages.size).toBe(1);
    });

    it('assigns a locker and sets status to stored when one is available', () => {
      lockerService.addLockers({ small: 1 });
      const [agent] = agentService.spawnAgents(1, 'small');
      expect(agent.status).toBe('stored');
      expect(agent.lockerId).not.toBeNull();
    });

    it('assigns the smallest fitting locker', () => {
      lockerService.addLockers({ medium: 1, large: 1 });
      const [agent] = agentService.spawnAgents(1, 'small');
      const locker = store.lockers.get(agent.lockerId);
      expect(locker.size).toBe('medium');
    });

    it('sets status to pending and queues agent when no locker is available', () => {
      const [agent] = agentService.spawnAgents(1, 'small');
      expect(agent.status).toBe('pending');
      expect(store.pendingQueue).toContain(agent.id);
    });

    it('generates a pickup code when locker is assigned', () => {
      lockerService.addLockers({ small: 1 });
      const [agent] = agentService.spawnAgents(1, 'small');
      const pkg = store.packages.get(agent.packageId);
      expect(pkg.pickupCode).toMatch(/^[A-Z0-9]{6}$/);
    });

    it('sets customer status to in_storage when stored', () => {
      lockerService.addLockers({ small: 1 });
      const [agent] = agentService.spawnAgents(1, 'small');
      const customer = store.customers.get(agent.customerId);
      expect(customer.status).toBe('in_storage');
      expect(customer.pickupCode).not.toBeNull();
    });

    it('handles multiple simultaneous spawns — fills available lockers in order', () => {
      lockerService.addLockers({ small: 2 });
      const agents = agentService.spawnAgents(3, 'small');
      const stored = agents.filter((a) => a.status === 'stored');
      const pending = agents.filter((a) => a.status === 'pending');
      expect(stored).toHaveLength(2);
      expect(pending).toHaveLength(1);
    });
  });

  // ── retrievePackage ─────────────────────────────────────────────────────────
  describe('retrievePackage', () => {
    it('throws 404 when locker does not exist', () => {
      expect(() => agentService.retrievePackage('X-999', 'ABC123')).toThrow();
    });

    it('throws 400 when locker is empty', () => {
      lockerService.addLockers({ small: 1 });
      const locker = lockerService.findBestLocker('small');
      expect(() => agentService.retrievePackage(locker.id, 'ABC123')).toThrow('Locker is empty');
    });

    it('throws 400 for an invalid pickup code', () => {
      lockerService.addLockers({ small: 1 });
      agentService.spawnAgents(1, 'small');
      const locker = [...store.lockers.values()].find((l) => l.status === 'occupied');
      expect(() => agentService.retrievePackage(locker.id, 'WRONG1')).toThrow('Invalid pickup code');
    });

    it('retrieves package, frees locker, updates customer status', () => {
      lockerService.addLockers({ small: 1 });
      const [agent] = agentService.spawnAgents(1, 'small');
      const pkg = store.packages.get(agent.packageId);

      const result = agentService.retrievePackage(agent.lockerId, pkg.pickupCode);

      expect(result.charge).toBe(0); // same day
      const locker = store.lockers.get(agent.lockerId);
      expect(locker.status).toBe('available');
      const customer = store.customers.get(agent.customerId);
      expect(customer.status).toBe('picked_up');
    });

    it('calculates storage charge based on currentDay', () => {
      lockerService.addLockers({ small: 1 });
      const [agent] = agentService.spawnAgents(1, 'small');
      const pkg = store.packages.get(agent.packageId);

      store.currentDay = 3; // simulate 3 days later

      const result = agentService.retrievePackage(agent.lockerId, pkg.pickupCode);
      expect(result.charge).toBe(3); // 3 days × $1
    });

    it('auto-assigns freed locker to next pending agent (FIFO queue)', () => {
      lockerService.addLockers({ small: 1 });
      const [first, second] = agentService.spawnAgents(2, 'small');

      expect(first.status).toBe('stored');
      expect(second.status).toBe('pending');

      const pkg = store.packages.get(first.packageId);
      agentService.retrievePackage(first.lockerId, pkg.pickupCode);

      // Reload second agent from store
      const secondUpdated = store.agents.get(second.id);
      expect(secondUpdated.status).toBe('stored');
      expect(store.pendingQueue).toHaveLength(0);
    });

    it('skips queue entries whose package does not fit freed locker', () => {
      lockerService.addLockers({ small: 1, large: 1 });

      // Store a large package first, leaving small locker and large locker available
      const [largeAgent] = agentService.spawnAgents(1, 'large');
      // Now only small locker remains; spawn a large-package agent → goes to queue
      const [pendingLarge] = agentService.spawnAgents(1, 'large');
      expect(pendingLarge.status).toBe('pending');

      // Retrieve the first large package → frees the large locker
      const pkg = store.packages.get(largeAgent.packageId);
      agentService.retrievePackage(largeAgent.lockerId, pkg.pickupCode);

      // Pending large-package agent should now be stored
      expect(store.agents.get(pendingLarge.id).status).toBe('stored');
    });
  });

  // ── assignPendingAgents ─────────────────────────────────────────────────────
  describe('assignPendingAgents', () => {
    it('deposits a queued agent once a fitting locker is added', () => {
      // No lockers yet → agent goes pending
      const [agent] = agentService.spawnAgents(1, 'small');
      expect(agent.status).toBe('pending');

      lockerService.addLockers({ small: 1 });
      const assigned = agentService.assignPendingAgents();

      expect(assigned).toHaveLength(1);
      const updated = store.agents.get(agent.id);
      expect(updated.status).toBe('stored');
      expect(updated.lockerId).not.toBeNull();
      expect(store.pendingQueue).toHaveLength(0);
    });

    it('keeps an agent pending when the added locker is too small', () => {
      const [agent] = agentService.spawnAgents(1, 'large');
      lockerService.addLockers({ small: 1 });

      const assigned = agentService.assignPendingAgents();

      expect(assigned).toHaveLength(0);
      expect(store.agents.get(agent.id).status).toBe('pending');
      expect(store.pendingQueue).toContain(agent.id);
    });

    it('drains the queue in FIFO order and leaves unfittable agents queued', () => {
      const [first] = agentService.spawnAgents(1, 'small');
      const [second] = agentService.spawnAgents(1, 'large');
      const [third] = agentService.spawnAgents(1, 'small');

      // Only one small locker becomes available — the earliest small agent wins it
      lockerService.addLockers({ small: 1 });
      agentService.assignPendingAgents();

      expect(store.agents.get(first.id).status).toBe('stored');
      expect(store.agents.get(second.id).status).toBe('pending'); // large, no fit
      expect(store.agents.get(third.id).status).toBe('pending');  // small locker taken
      expect(store.pendingQueue).toEqual([second.id, third.id]);
    });

    it('assigns a queued small package to a newly added larger locker', () => {
      const [agent] = agentService.spawnAgents(1, 'small');
      lockerService.addLockers({ large: 1 });

      agentService.assignPendingAgents();

      const updated = store.agents.get(agent.id);
      expect(updated.status).toBe('stored');
      expect(store.lockers.get(updated.lockerId).size).toBe('large');
    });
  });
});
