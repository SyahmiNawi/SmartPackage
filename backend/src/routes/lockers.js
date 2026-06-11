const { Router } = require('express');
const store = require('../store');
const { LockerService } = require('../services/LockerService');
const { AppError } = require('../errors');

const router = Router();
const lockerService = new LockerService(store);

/** GET /api/lockers — list all lockers */
router.get('/', (req, res) => {
  res.json(lockerService.getAllLockers());
});

/** POST /api/lockers — add lockers by size */
router.post('/', (req, res, next) => {
  try {
    const { small = 0, medium = 0, large = 0 } = req.body;

    const total = Number(small) + Number(medium) + Number(large);
    if (total === 0) {
      throw new AppError('Provide at least one locker to add');
    }

    const added = lockerService.addLockers({ small, medium, large });

    // Newly added lockers may satisfy agents waiting in the pending queue.
    const { AgentService } = require('../services/AgentService');
    new AgentService(store, lockerService).assignPendingAgents();

    res.status(201).json(added);
  } catch (err) {
    next(err);
  }
});

/** DELETE /api/lockers/:id — permanently remove a locker */
router.delete('/:id', (req, res, next) => {
  try {
    lockerService.deleteLocker(req.params.id);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

/** POST /api/lockers/:id/retrieve — customer retrieves package */
router.post('/:id/retrieve', (req, res, next) => {
  try {
    const { pickupCode } = req.body;
    if (!pickupCode) throw new AppError('pickupCode is required');

    // AgentService handles retrieval; import lazily to avoid circular dep
    const { AgentService } = require('../services/AgentService');
    const { LockerService: LS } = require('../services/LockerService');
    const agentService = new AgentService(store, new LS(store));

    const result = agentService.retrievePackage(req.params.id, pickupCode);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
