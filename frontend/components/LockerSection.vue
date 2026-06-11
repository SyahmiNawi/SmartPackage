<script setup>
defineProps({
  size: { type: String, required: true },
  lockers: { type: Array, default: () => [] },
  customers: { type: Array, default: () => [] },
  packages: { type: Array, default: () => [] },
});

const emit = defineEmits(['delete', 'retrieve']);

const sizeLabel = { small: 'Small', medium: 'Medium', large: 'Large' };
</script>

<template>
  <div class="mb-6">
    <div class="flex items-center gap-2 mb-3">
      <h2 class="text-sm font-bold uppercase tracking-widest text-gray-500">
        {{ sizeLabel[size] }} Lockers
      </h2>
      <span class="text-xs bg-gray-200 text-gray-600 rounded-full px-2 py-0.5">
        {{ lockers.length }}
      </span>
      <span class="text-xs text-green-600">
        {{ lockers.filter((l) => l.status === 'available').length }} free
      </span>
    </div>

    <div v-if="lockers.length === 0" class="text-xs text-gray-400 italic">
      No {{ size }} lockers — add some using the button above.
    </div>

    <div class="flex flex-wrap gap-3">
      <LockerCard
        v-for="locker in lockers"
        :key="locker.id"
        :locker="locker"
        :customers="customers"
        :packages="packages"
        @delete="emit('delete', $event)"
        @retrieve="emit('retrieve', $event)"
      />
    </div>
  </div>
</template>
