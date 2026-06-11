const { Router } = require('express');
const store = require('../store');
const { calculateCharge } = require('../services/StorageChargeService');

const router = Router();

/** GET /api/packages — list all packages with current accrued charge */
router.get('/', (req, res) => {
  const packages = [...store.packages.values()].map((pkg) => {
    const currentCharge =
      pkg.status === 'stored'
        ? calculateCharge(pkg.size, store.currentDay - pkg.storedDay)
        : pkg.totalCharge ?? 0;

    return { ...pkg, currentCharge };
  });
  res.json(packages);
});

module.exports = router;
