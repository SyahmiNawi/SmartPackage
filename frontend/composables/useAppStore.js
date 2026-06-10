/**
 * Central composable — owns all API calls and polling.
 * Components call this instead of hitting the API directly.
 */
export function useAppStore() {
  const config = useRuntimeConfig();
  const BASE = config.public.apiBase;

  const lockers = ref([]);
  const agents = ref([]);
  const customers = ref([]);
  const packages = ref([]);
  const currentDay = ref(0);
  const loading = ref(false);
  const error = ref(null);

  // ── Fetch helpers ──────────────────────────────────────────────────────────

  async function apiFetch(path, options = {}) {
    const res = await fetch(`${BASE}${path}`, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Request failed');
    return data;
  }

  async function refreshAll() {
    const [l, a, c, p, s] = await Promise.all([
      apiFetch('/lockers'),
      apiFetch('/agents'),
      apiFetch('/customers'),
      apiFetch('/packages'),
      apiFetch('/simulation/state'),
    ]);
    lockers.value = l;
    agents.value = a;
    customers.value = c;
    packages.value = p;
    currentDay.value = s.currentDay;
  }

  // ── Locker actions ─────────────────────────────────────────────────────────

  async function addLockers(counts) {
    await apiFetch('/lockers', {
      method: 'POST',
      body: JSON.stringify(counts),
    });
    await refreshAll();
  }

  async function deleteLocker(id) {
    await apiFetch(`/lockers/${id}`, { method: 'DELETE' });
    await refreshAll();
  }

  async function retrievePackage(lockerId, pickupCode) {
    const result = await apiFetch(`/lockers/${lockerId}/retrieve`, {
      method: 'POST',
      body: JSON.stringify({ pickupCode }),
    });
    await refreshAll();
    return result;
  }

  // ── Agent actions ──────────────────────────────────────────────────────────

  async function spawnAgents(count, packageSize) {
    await apiFetch('/agents/spawn', {
      method: 'POST',
      body: JSON.stringify({ count, packageSize }),
    });
    await refreshAll();
  }

  // ── Simulation actions ─────────────────────────────────────────────────────

  async function nextDay() {
    await apiFetch('/simulation/next-day', { method: 'POST' });
    await refreshAll();
  }

  async function resetSimulation() {
    await apiFetch('/simulation/reset', { method: 'POST' });
    await refreshAll();
  }

  // ── Polling ────────────────────────────────────────────────────────────────

  let pollInterval = null;

  onMounted(async () => {
    await refreshAll();
    pollInterval = setInterval(refreshAll, 3000);
  });

  onUnmounted(() => {
    if (pollInterval) clearInterval(pollInterval);
  });

  // ── Computed helpers ───────────────────────────────────────────────────────

  const lockersBySize = computed(() => ({
    small: lockers.value.filter((l) => l.size === 'small'),
    medium: lockers.value.filter((l) => l.size === 'medium'),
    large: lockers.value.filter((l) => l.size === 'large'),
  }));

  return {
    lockers,
    agents,
    customers,
    packages,
    currentDay,
    loading,
    error,
    lockersBySize,
    addLockers,
    deleteLocker,
    retrievePackage,
    spawnAgents,
    nextDay,
    resetSimulation,
    refreshAll,
  };
}
