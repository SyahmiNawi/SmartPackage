<script setup>
import { useAppStore } from '~/composables/useAppStore';

const {
  lockers,
  agents,
  customers,
  packages,
  currentDay,
  lockersBySize,
  addLockers,
  deleteLocker,
  retrievePackage,
  spawnAgents,
  nextDay,
  resetSimulation,
} = useAppStore();

// ── Modal state ──────────────────────────────────────────────────────────────
const showAddLockers = ref(false);
const showSpawnAgent = ref(false);
const retrieveTarget = ref(null); // { lockerId }

// ── Toast ────────────────────────────────────────────────────────────────────
const toast = ref(null);
function showToast(msg, type = 'info') {
  toast.value = { msg, type };
  setTimeout(() => (toast.value = null), 3000);
}

// ── Actions ──────────────────────────────────────────────────────────────────
async function handleAddLockers(counts) {
  try {
    await addLockers(counts);
    showAddLockers.value = false;
    showToast(`Lockers added successfully.`);
  } catch (err) {
    showToast(err.message, 'error');
  }
}

async function handleDeleteLocker(locker) {
  if (locker.status === 'occupied') {
    showToast('Cannot delete — locker has a package inside.', 'error');
    return;
  }
  try {
    await deleteLocker(locker.id);
    showToast(`Locker ${locker.id} removed.`);
  } catch (err) {
    showToast(err.message, 'error');
  }
}

async function handleSpawnAgents({ count, packageSize }) {
  try {
    await spawnAgents(count, packageSize);
    showSpawnAgent.value = false;
    showToast(`${count} agent(s) dispatched.`);
  } catch (err) {
    showToast(err.message, 'error');
  }
}

function openRetrieveModal(source) {
  // source is either a locker (from LockerCard) or a customer (from CustomerSidebar).
  // A customer has no lockerId of its own — it references a package that holds it.
  const lockerId =
    source.packageId !== undefined
      ? packages.value.find((p) => p.id === source.packageId)?.lockerId
      : source.id;

  if (!lockerId) {
    showToast('No package is currently stored for this customer.', 'error');
    return;
  }
  retrieveTarget.value = { lockerId };
}

async function handleRetrieve({ lockerId, pickupCode }) {
  try {
    const result = await retrievePackage(lockerId, pickupCode);
    retrieveTarget.value = null;
    showToast(`Package retrieved! Charge: $${result.charge}`);
  } catch (err) {
    showToast(err.message, 'error');
  }
}

async function handleNextDay() {
  await nextDay();
  showToast(`Day ${currentDay.value} — charges updated.`);
}

async function handleReset() {
  if (!confirm('Reset all simulation data? This cannot be undone.')) return;
  await resetSimulation();
  showToast('Simulation reset.');
}
</script>

<template>
  <div class="flex flex-col h-screen bg-gray-100 overflow-hidden">
    <!-- Top bar -->
    <header class="bg-white border-b border-gray-200 px-4 py-2.5 flex items-center gap-3 shrink-0">
      <div class="flex items-center gap-2 mr-auto">
        <span class="text-lg">📦</span>
        <h1 class="text-sm font-bold text-gray-800">Package Locker System</h1>
        <span class="text-xs bg-gray-100 text-gray-500 rounded-full px-2 py-0.5 font-medium">
          Day {{ currentDay }}
        </span>
      </div>

      <button
        class="text-xs px-3 py-1.5 rounded-lg border border-gray-300 hover:bg-gray-50 font-medium transition-colors"
        @click="showAddLockers = true"
      >
        + Add Lockers
      </button>

      <button
        class="text-xs px-3 py-1.5 rounded-lg bg-blue-500 hover:bg-blue-600 text-white font-medium transition-colors"
        @click="showSpawnAgent = true"
      >
        ↯ Spawn Agent
      </button>

      <button
        class="text-xs px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-white font-medium transition-colors"
        @click="handleNextDay"
      >
        ⏭ Next Day
      </button>

      <button
        class="text-xs px-3 py-1.5 rounded-lg border border-red-300 text-red-600 hover:bg-red-50 font-medium transition-colors"
        @click="handleReset"
      >
        ↺ Reset
      </button>
    </header>

    <!-- Main layout: agent sidebar | locker grid | customer sidebar -->
    <div class="flex flex-1 overflow-hidden">
      <!-- Left: Agent sidebar -->
      <AgentSidebar :agents="agents" />

      <!-- Center: Locker grid -->
      <main class="flex-1 overflow-y-auto p-4">
        <LockerSection
          v-for="size in ['small', 'medium', 'large']"
          :key="size"
          :size="size"
          :lockers="lockersBySize[size]"
          :customers="customers"
          :packages="packages"
          @delete="handleDeleteLocker"
          @retrieve="openRetrieveModal"
        />

        <div v-if="lockers.length === 0" class="flex flex-col items-center justify-center h-64 text-center">
          <div class="text-4xl mb-3">🗃️</div>
          <p class="text-sm text-gray-500">No lockers yet.</p>
          <p class="text-xs text-gray-400 mt-1">Click <strong>+ Add Lockers</strong> to get started.</p>
        </div>
      </main>

      <!-- Right: Customer sidebar -->
      <CustomerSidebar
        :customers="customers"
        :packages="packages"
        @retrieve="openRetrieveModal"
      />
    </div>

    <!-- Modals -->
    <AddLockersModal
      v-if="showAddLockers"
      @close="showAddLockers = false"
      @submit="handleAddLockers"
    />

    <SpawnAgentModal
      v-if="showSpawnAgent"
      @close="showSpawnAgent = false"
      @submit="handleSpawnAgents"
    />

    <RetrievePackageModal
      v-if="retrieveTarget"
      :locker-id="retrieveTarget.lockerId"
      @close="retrieveTarget = null"
      @submit="handleRetrieve"
    />

    <!-- Toast notification -->
    <Transition name="toast">
      <div
        v-if="toast"
        :class="[
          'fixed bottom-5 left-1/2 -translate-x-1/2 px-4 py-2 rounded-lg shadow-lg text-sm font-medium z-50',
          toast.type === 'error' ? 'bg-red-500 text-white' : 'bg-gray-800 text-white',
        ]"
      >
        {{ toast.msg }}
      </div>
    </Transition>
  </div>
</template>

<style>
.toast-enter-active, .toast-leave-active { transition: all 0.2s ease; }
.toast-enter-from, .toast-leave-to { opacity: 0; transform: translate(-50%, 1rem); }
</style>
