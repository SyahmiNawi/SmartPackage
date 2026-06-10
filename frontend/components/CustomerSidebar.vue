<script setup>
defineProps({
  customers: { type: Array, default: () => [] },
  packages: { type: Array, default: () => [] },
});

const emit = defineEmits(['retrieve']);

const statusColor = {
  in_storage: 'bg-blue-100 text-blue-700',
  pending: 'bg-yellow-100 text-yellow-700',
  picked_up: 'bg-green-100 text-green-700',
};

const statusLabel = {
  in_storage: 'In Storage',
  pending: 'Pending',
  picked_up: 'Picked Up',
};

// Per-customer reveal state
const revealed = ref({});
function toggleReveal(id) {
  revealed.value[id] = !revealed.value[id];
}
</script>

<template>
  <aside class="w-64 shrink-0 bg-gray-50 border-l border-gray-200 flex flex-col h-full">
    <div class="px-3 py-3 border-b border-gray-200">
      <h2 class="text-xs font-bold uppercase tracking-widest text-gray-500">Customers</h2>
      <p class="text-xs text-gray-400 mt-0.5">{{ customers.length }} total</p>
    </div>

    <div class="flex-1 overflow-y-auto px-2 py-2 space-y-2">
      <div v-if="customers.length === 0" class="text-xs text-gray-400 italic px-1 pt-2">
        No customers yet.
      </div>

      <div
        v-for="customer in [...customers].reverse()"
        :key="customer.id"
        class="bg-white rounded-md border border-gray-200 p-2 text-xs shadow-sm"
      >
        <!-- Name + status -->
        <div class="flex items-start justify-between gap-1">
          <div>
            <div class="font-semibold text-gray-700 truncate">{{ customer.name }}</div>
            <div class="text-gray-400 mt-0.5">{{ customer.id }}</div>
          </div>
          <span :class="['px-1.5 py-0.5 rounded-full text-xs font-medium shrink-0', statusColor[customer.status]]">
            {{ statusLabel[customer.status] }}
          </span>
        </div>

        <!-- Package info -->
        <div class="mt-1.5 text-gray-500 space-y-0.5">
          <div v-if="customer.status !== 'pending'">
            <!-- Pickup code (masked unless revealed) -->
            <div class="flex items-center gap-1">
              <span class="text-gray-400">Code:</span>
              <span class="font-mono tracking-wider">
                {{ revealed[customer.id] ? customer.pickupCode : '••••••' }}
              </span>
              <button
                class="text-gray-400 hover:text-gray-600 ml-auto"
                :title="revealed[customer.id] ? 'Hide code' : 'Reveal code'"
                @click="toggleReveal(customer.id)"
              >
                <!-- Eye icon -->
                <svg v-if="!revealed[customer.id]" xmlns="http://www.w3.org/2000/svg" class="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor">
                  <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                  <path fill-rule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clip-rule="evenodd" />
                </svg>
                <!-- Eye-off icon -->
                <svg v-else xmlns="http://www.w3.org/2000/svg" class="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor">
                  <path fill-rule="evenodd" d="M3.707 2.293a1 1 0 00-1.414 1.414l14 14a1 1 0 001.414-1.414l-1.473-1.473A10.014 10.014 0 0019.542 10C18.268 5.943 14.478 3 10 3a9.958 9.958 0 00-4.512 1.074l-1.78-1.781zm4.261 4.26l1.514 1.515a2.003 2.003 0 012.45 2.45l1.514 1.514a4 4 0 00-5.478-5.478z" clip-rule="evenodd" />
                  <path d="M12.454 16.697L9.75 13.992a4 4 0 01-3.742-3.741L2.335 6.578A9.98 9.98 0 00.458 10c1.274 4.057 5.064 7 9.542 7 .847 0 1.669-.105 2.454-.303z" />
                </svg>
              </button>
            </div>
          </div>

          <!-- Cost -->
          <div v-if="customer.totalCharge !== null">
            <span class="text-gray-400">Charge:</span>
            <span class="font-medium text-gray-700 ml-1">${{ customer.totalCharge }}</span>
          </div>
          <div v-else-if="customer.status === 'in_storage'" class="text-gray-400">
            Accruing...
          </div>

          <!-- Retrieve button for in-storage customers -->
          <button
            v-if="customer.status === 'in_storage'"
            class="mt-1.5 w-full text-xs bg-blue-500 hover:bg-blue-600 text-white rounded px-2 py-1 transition-colors"
            @click="emit('retrieve', customer)"
          >
            Retrieve Package
          </button>
        </div>
      </div>
    </div>
  </aside>
</template>
