const request = require('supertest');
const app = require('../../src/app');
const store = require('../../src/store');

beforeEach(() => store.reset());

describe('Agents API', () => {
  // ── GET /api/agents ─────────────────────────────────────────────────────────
  describe('GET /api/agents', () => {
    it('returns empty array initially', async () => {
      const res = await request(app).get('/api/agents');
      expect(res.status).toBe(200);
      expect(res.body).toEqual([]);
    });
  });

  // ── POST /api/agents/spawn ──────────────────────────────────────────────────
  describe('POST /api/agents/spawn', () => {
    it('returns 400 when packageSize is missing', async () => {
      const res = await request(app).post('/api/agents/spawn').send({ count: 1 });
      expect(res.status).toBe(400);
    });

    it('returns 400 for an invalid packageSize', async () => {
      const res = await request(app)
        .post('/api/agents/spawn')
        .send({ count: 1, packageSize: 'xl' });
      expect(res.status).toBe(400);
    });

    it('returns 400 when count is not a positive integer', async () => {
      const res = await request(app)
        .post('/api/agents/spawn')
        .send({ count: 0, packageSize: 'small' });
      expect(res.status).toBe(400);
    });

    it('returns 400 when count exceeds 50', async () => {
      const res = await request(app)
        .post('/api/agents/spawn')
        .send({ count: 51, packageSize: 'small' });
      expect(res.status).toBe(400);
    });

    it('spawns agents and returns 201', async () => {
      await request(app).post('/api/lockers').send({ small: 2 });
      const res = await request(app)
        .post('/api/agents/spawn')
        .send({ count: 2, packageSize: 'small' });
      expect(res.status).toBe(201);
      expect(res.body).toHaveLength(2);
    });

    it('spawned agents with locker available have status stored', async () => {
      await request(app).post('/api/lockers').send({ small: 1 });
      const res = await request(app)
        .post('/api/agents/spawn')
        .send({ count: 1, packageSize: 'small' });
      expect(res.body[0].status).toBe('stored');
      expect(res.body[0].lockerId).not.toBeNull();
    });

    it('spawned agents without available locker have status pending', async () => {
      const res = await request(app)
        .post('/api/agents/spawn')
        .send({ count: 1, packageSize: 'small' });
      expect(res.body[0].status).toBe('pending');
    });

    it('handles concurrent-style requests correctly (FIFO queue)', async () => {
      await request(app).post('/api/lockers').send({ small: 2 });
      const res = await request(app)
        .post('/api/agents/spawn')
        .send({ count: 4, packageSize: 'small' });

      const stored = res.body.filter((a) => a.status === 'stored');
      const pending = res.body.filter((a) => a.status === 'pending');
      expect(stored).toHaveLength(2);
      expect(pending).toHaveLength(2);
    });

    it('assigns small package to medium locker when no small available', async () => {
      await request(app).post('/api/lockers').send({ medium: 1 });
      const res = await request(app)
        .post('/api/agents/spawn')
        .send({ count: 1, packageSize: 'small' });
      expect(res.body[0].status).toBe('stored');
      const lockerSize = store.lockers.get(res.body[0].lockerId).size;
      expect(lockerSize).toBe('medium');
    });
  });

  // ── GET /api/customers ──────────────────────────────────────────────────────
  describe('GET /api/customers', () => {
    it('returns customers created by agent spawns', async () => {
      await request(app).post('/api/lockers').send({ small: 1 });
      await request(app).post('/api/agents/spawn').send({ count: 1, packageSize: 'small' });
      const res = await request(app).get('/api/customers');
      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(1);
      expect(res.body[0].status).toBe('in_storage');
    });
  });
});
