<script setup>
defineProps({
  agents: { type: Array, default: () => [] },
});

const statusColor = {
  stored: 'bg-green-100 text-green-700',
  pending: 'bg-yellow-100 text-yellow-700',
  no_locker_available: 'bg-red-100 text-red-700',
};

const statusLabel = {
  stored: 'Stored',
  pending: 'Pending',
  no_locker_available: 'No Locker',
};
</script>

<template>
  <aside class="w-56 shrink-0 bg-gray-50 border-r border-gray-200 flex flex-col h-full">
    <div class="px-3 py-3 border-b border-gray-200">
      <h2 class="text-xs font-bold uppercase tracking-widest text-gray-500">Agents</h2>
      <p class="text-xs text-gray-400 mt-0.5">{{ agents.length }} spawned</p>
    </div>

    <div class="flex-1 overflow-y-auto px-2 py-2 space-y-2">
      <div v-if="agents.length === 0" class="text-xs text-gray-400 italic px-1 pt-2">
        No agents yet — spawn some above.
      </div>

      <div
        v-for="agent in [...agents].reverse()"
        :key="agent.id"
        class="bg-white rounded-md border border-gray-200 p-2 text-xs shadow-sm"
      >
        <div class="font-semibold text-gray-700 truncate">{{ agent.name }}</div>
        <div class="text-gray-400 mt-0.5">{{ agent.id }}</div>

        <div class="flex items-center gap-1 mt-1">
          <span :class="['px-1.5 py-0.5 rounded-full text-xs font-medium', statusColor[agent.status]]">
            {{ statusLabel[agent.status] }}
          </span>
          <span class="text-gray-400 capitalize">{{ agent.packageSize }}</span>
        </div>

        <div v-if="agent.lockerId" class="mt-1 text-gray-500">
          📦 {{ agent.lockerId }}
        </div>
        <div v-else-if="agent.status === 'pending'" class="mt-1 text-yellow-600">
          ⏳ In queue
        </div>
        <div v-else-if="agent.status === 'no_locker_available'" class="mt-1 text-red-500">
          ✗ No locker found
        </div>
      </div>
    </div>
  </aside>
</template>
