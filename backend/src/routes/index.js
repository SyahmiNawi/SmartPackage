const { Router } = require('express');

const lockers = require('./lockers');
const agents = require('./agents');
const customers = require('./customers');
const packages = require('./packages');
const simulation = require('./simulation');

const router = Router();

router.use('/lockers', lockers);
router.use('/agents', agents);
router.use('/customers', customers);
router.use('/packages', packages);
router.use('/simulation', simulation);

module.exports = router;
