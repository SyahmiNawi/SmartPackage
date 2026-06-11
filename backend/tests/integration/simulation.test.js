const request = require('supertest');
const app = require('../../src/app');
const store = require('../../src/store');

beforeEach(() => store.reset());

describe('Simulation API', () => {
  // ── GET /api/simulation/state ───────────────────────────────────────────────
  describe('GET /api/simulation/state', () => {
    it('returns currentDay = 0 on fresh store', async () => {
      const res = await request(app).get('/api/simulation/state');
      expect(res.status).toBe(200);
      expect(res.body.currentDay).toBe(0);
    });
  });

  // ── POST /api/simulation/next-day ───────────────────────────────────────────
  describe('POST /api/simulation/next-day', () => {
    it('increments currentDay by 1 each call', async () => {
      await request(app).post('/api/simulation/next-day');
      const res = await request(app).post('/api/simulation/next-day');
      expect(res.body.currentDay).toBe(2);
    });
  });

  // ── POST /api/simulation/reset ──────────────────────────────────────────────
  describe('POST /api/simulation/reset', () => {
    it('resets currentDay to 0 and clears all entities', async () => {
      await request(app).post('/api/lockers').send({ small: 2 });
      await request(app).post('/api/agents/spawn').send({ count: 1, packageSize: 'small' });
      await request(app).post('/api/simulation/next-day');

      const res = await request(app).post('/api/simulation/reset');
      expect(res.status).toBe(200);
      expect(res.body.currentDay).toBe(0);

      const lockers = await request(app).get('/api/lockers');
      expect(lockers.body).toHaveLength(0);

      const agents = await request(app).get('/api/agents');
      expect(agents.body).toHaveLength(0);
    });
  });

  // ── Storage charge end-to-end ───────────────────────────────────────────────
  describe('Storage charge calculation via next-day', () => {
    it('charges $3 for a small package stored 3 days', async () => {
      await request(app).post('/api/lockers').send({ small: 1 });
      await request(app).post('/api/agents/spawn').send({ count: 1, packageSize: 'small' });

      // Advance 3 days
      await request(app).post('/api/simulation/next-day');
      await request(app).post('/api/simulation/next-day');
      await request(app).post('/api/simulation/next-day');

      const locker = store.lockers.get('S-001');
      const pkg = store.packages.get(locker.packageId);

      const res = await request(app)
        .post('/api/lockers/S-001/retrieve')
        .send({ pickupCode: pkg.pickupCode });

      expect(res.status).toBe(200);
      expect(res.body.charge).toBe(3);
    });

    it('charges $7 for a small package stored 6 days (tier 2 kicks in)', async () => {
      await request(app).post('/api/lockers').send({ small: 1 });
      await request(app).post('/api/agents/spawn').send({ count: 1, packageSize: 'small' });

      for (let i = 0; i < 6; i++) {
        await request(app).post('/api/simulation/next-day');
      }

      const locker = store.lockers.get('S-001');
      const pkg = store.packages.get(locker.packageId);

      const res = await request(app)
        .post('/api/lockers/S-001/retrieve')
        .send({ pickupCode: pkg.pickupCode });

      expect(res.body.charge).toBe(7); // 5×$1 + 1×$2
    });
  });
});
