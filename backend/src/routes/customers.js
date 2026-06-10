const { Router } = require('express');
const store = require('../store');

const router = Router();

/** GET /api/customers — list all customers */
router.get('/', (req, res) => {
  res.json([...store.customers.values()]);
});

module.exports = router;
