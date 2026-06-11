const AGENT_NAMES = [
  'Agent Atlas', 'Agent Bolt', 'Agent Cipher', 'Agent Dash', 'Agent Echo',
  'Agent Falcon', 'Agent Ghost', 'Agent Hawk', 'Agent Iron', 'Agent Jet',
  'Agent Knox', 'Agent Lance', 'Agent Maverick', 'Agent Nova', 'Agent Omega',
  'Agent Pulse', 'Agent Quill', 'Agent Raven', 'Agent Storm', 'Agent Titan',
  'Agent Ultra', 'Agent Viper', 'Agent Wolf', 'Agent Xray', 'Agent Yankee',
  'Agent Zulu',
];

function randomAgentName() {
  return AGENT_NAMES[Math.floor(Math.random() * AGENT_NAMES.length)];
}

/**
 * Creates a new delivery agent entity.
 */
function createAgent(packageSize, customerId, packageId, store) {
  store.entityCounters.agents += 1;
  const id = `AGT-${String(store.entityCounters.agents).padStart(3, '0')}`;

  return {
    id,
    name: randomAgentName(),
    packageSize,
    customerId,
    packageId,
    lockerId: null,         // assigned when package is stored
    status: 'pending',      // 'pending' | 'stored' | 'no_locker_available'
    createdAt: new Date().toISOString(),
  };
}

module.exports = { createAgent };
