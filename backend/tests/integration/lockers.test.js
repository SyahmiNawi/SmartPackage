const request = require('supertest');
const app = require('../../src/app');
const store = require('../../src/store');

beforeEach(() => store.reset());

describe('Lockers API', () => {
  // ── GET /api/lockers ────────────────────────────────────────────────────────
  describe('GET /api/lockers', () => {
    it('returns an empty array when no lockers exist', async () => {
      const res = await request(app).get('/api/lockers');
      expect(res.status).toBe(200);
      expect(res.body).toEqual([]);
    });

    it('returns all lockers', async () => {
      await request(app).post('/api/lockers').send({ small: 2 });
      const res = await request(app).get('/api/lockers');
      expect(res.body).toHaveLength(2);
    });
  });

  // ── POST /api/lockers ───────────────────────────────────────────────────────
  describe('POST /api/lockers', () => {
    it('adds the correct number of lockers per size', async () => {
      const res = await request(app)
        .post('/api/lockers')
        .send({ small: 1, medium: 2, large: 1 });
      expect(res.status).toBe(201);
      expect(res.body).toHaveLength(4);
    });

    it('returns 400 when all counts are 0', async () => {
      const res = await request(app).post('/api/lockers').send({ small: 0 });
      expect(res.status).toBe(400);
    });

    it('assigns sequential IDs per size', async () => {
      const res = await request(app).post('/api/lockers').send({ small: 2 });
      const ids = res.body.map((l) => l.id);
      expect(ids).toContain('S-001');
      expect(ids).toContain('S-002');
    });

    it('auto-deposits a pending agent when a fitting locker is added later', async () => {
      // Spawn with no lockers → agent is pending
      await request(app).post('/api/agents/spawn').send({ count: 1, packageSize: 'small' });
      let agents = (await request(app).get('/api/agents')).body;
      expect(agents[0].status).toBe('pending');

      // Add a suitable locker
      await request(app).post('/api/lockers').send({ small: 1 });

      agents = (await request(app).get('/api/agents')).body;
      expect(agents[0].status).toBe('stored');
      expect(agents[0].lockerId).toBe('S-001');
    });
  });

  // ── DELETE /api/lockers/:id ─────────────────────────────────────────────────
  describe('DELETE /api/lockers/:id', () => {
    it('deletes an available locker and returns 204', async () => {
      await request(app).post('/api/lockers').send({ small: 1 });
      const res = await request(app).delete('/api/lockers/S-001');
      expect(res.status).toBe(204);
      const list = await request(app).get('/api/lockers');
      expect(list.body).toHaveLength(0);
    });

    it('returns 409 when trying to delete an occupied locker', async () => {
      await request(app).post('/api/lockers').send({ small: 1 });
      await request(app).post('/api/agents/spawn').send({ count: 1, packageSize: 'small' });
      const res = await request(app).delete('/api/lockers/S-001');
      expect(res.status).toBe(409);
    });

    it('returns 404 for a non-existent locker', async () => {
      const res = await request(app).delete('/api/lockers/X-999');
      expect(res.status).toBe(404);
    });
  });

  // ── POST /api/lockers/:id/retrieve ──────────────────────────────────────────
  describe('POST /api/lockers/:id/retrieve', () => {
    it('retrieves a package with a valid pickup code', async () => {
      await request(app).post('/api/lockers').send({ small: 1 });
      await request(app).post('/api/agents/spawn').send({ count: 1, packageSize: 'small' });

      const locker = store.lockers.get('S-001');
      const pkg = store.packages.get(locker.packageId);

      const res = await request(app)
        .post('/api/lockers/S-001/retrieve')
        .send({ pickupCode: pkg.pickupCode });

      expect(res.status).toBe(200);
      expect(res.body.charge).toBeDefined();
    });

    it('returns 400 for an invalid pickup code', async () => {
      await request(app).post('/api/lockers').send({ small: 1 });
      await request(app).post('/api/agents/spawn').send({ count: 1, packageSize: 'small' });

      const res = await request(app)
        .post('/api/lockers/S-001/retrieve')
        .send({ pickupCode: 'WRONG1' });

      expect(res.status).toBe(400);
    });

    it('returns 400 when pickupCode is missing', async () => {
      await request(app).post('/api/lockers').send({ small: 1 });
      const res = await request(app).post('/api/lockers/S-001/retrieve').send({});
      expect(res.status).toBe(400);
    });

    it('returns 404 for a non-existent locker', async () => {
      const res = await request(app)
        .post('/api/lockers/X-999/retrieve')
        .send({ pickupCode: 'ABC123' });
      expect(res.status).toBe(404);
    });
  });
});
