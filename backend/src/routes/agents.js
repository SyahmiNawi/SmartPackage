const { Router } = require('express');
const store = require('../store');
const { LockerService } = require('../services/LockerService');
const { AgentService } = require('../services/AgentService');
const { AppError } = require('../errors');

const router = Router();

function getAgentService() {
  return new AgentService(store, new LockerService(store));
}

/** GET /api/agents — list all agents */
router.get('/', (req, res) => {
  res.json(getAgentService().getAllAgents());
});

/** POST /api/agents/spawn — spawn N agents */
router.post('/spawn', (req, res, next) => {
  try {
    const { count, packageSize } = req.body;

    if (!packageSize) throw new AppError('packageSize is required');

    const parsedCount = parseInt(count, 10);
    if (!parsedCount || parsedCount < 1) throw new AppError('count must be a positive integer');
    if (parsedCount > 50) throw new AppError('Cannot spawn more than 50 agents at once');

    const agents = getAgentService().spawnAgents(parsedCount, packageSize);
    res.status(201).json(agents);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
