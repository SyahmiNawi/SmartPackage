const { Router } = require('express');
const store = require('../store');

const router = Router();

/** GET /api/simulation/state — returns current simulation state */
router.get('/state', (req, res) => {
  res.json({ currentDay: store.currentDay });
});

/** POST /api/simulation/next-day — advance the simulation by one day */
router.post('/next-day', (req, res) => {
  store.currentDay += 1;
  res.json({ currentDay: store.currentDay });
});

/** POST /api/simulation/reset — wipe all state */
router.post('/reset', (req, res) => {
  store.reset();
  res.json({ message: 'State reset successfully', currentDay: store.currentDay });
});

module.exports = router;
