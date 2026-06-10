<script setup>
const props = defineProps({
  locker: { type: Object, required: true },
  customers: { type: Array, default: () => [] },
  packages: { type: Array, default: () => [] },
});

const emit = defineEmits(['delete', 'retrieve']);

// Find the customer and package for this locker
const occupant = computed(() => {
  if (props.locker.status !== 'occupied' || !props.locker.packageId) return null;
  const pkg = props.packages.find((p) => p.id === props.locker.packageId);
  if (!pkg) return null;
  const customer = props.customers.find((c) => c.id === pkg.customerId);
  return { pkg, customer };
});

const isOccupied = computed(() => props.locker.status === 'occupied');

// Locker card height by locker size
const lockerHeight = { small: 'h-28', medium: 'h-36', large: 'h-48' };

// Inner package rectangle size by package size
const packageRect = {
  small: 'w-8 h-8',
  medium: 'w-14 h-14',
  large: 'w-20 h-20',
};
</script>

<template>
  <div
    :class="[
      'relative flex flex-col justify-between rounded-lg border-2 p-2 w-28 transition-colors duration-300 select-none',
      isOccupied
        ? 'bg-red-100 border-red-300 cursor-pointer hover:bg-red-200'
        : 'bg-green-100 border-green-300',
      lockerHeight[locker.size],
    ]"
    @click="isOccupied && emit('retrieve', locker)"
  >
    <!-- Locker ID -->
    <div class="text-xs font-bold text-gray-600">{{ locker.id }}</div>

    <!-- Occupied: package rect + customer info -->
    <template v-if="isOccupied && occupant">
      <!-- Nested rectangle representing the package size -->
      <div class="flex items-center justify-center flex-1">
        <div
          :class="[
            'rounded border-2 border-blue-400 bg-blue-200 flex items-center justify-center',
            packageRect[occupant.pkg.size],
          ]"
          :title="`${occupant.pkg.size} package`"
        />
      </div>

      <!-- Customer name + cost -->
      <div class="text-center">
        <p class="text-xs font-semibold text-gray-700 truncate leading-tight">
          {{ occupant.customer?.name ?? '—' }}
        </p>
        <p class="text-xs text-gray-500">${{ occupant.pkg.currentCharge ?? 0 }}</p>
      </div>
    </template>

    <!-- Available state -->
    <template v-else-if="!isOccupied">
      <div class="flex-1 flex items-center justify-center">
        <span class="text-xs text-green-600 font-medium">Free</span>
      </div>
    </template>

    <!-- Delete button -->
    <button
      class="absolute top-1 right-1 text-gray-400 hover:text-red-500 transition-colors"
      :title="isOccupied ? 'Cannot delete — locker is occupied' : 'Delete locker'"
      @click.stop="emit('delete', locker)"
    >
      <svg xmlns="http://www.w3.org/2000/svg" class="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor">
        <path fill-rule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clip-rule="evenodd" />
      </svg>
    </button>
  </div>
</template>
