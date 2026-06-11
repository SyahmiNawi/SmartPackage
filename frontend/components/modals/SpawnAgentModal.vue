<script setup>
const emit = defineEmits(['close', 'submit']);

const packageSize = ref('small');
const count = ref(1);
const loading = ref(false);

async function handleSubmit() {
  if (count.value < 1) return;
  loading.value = true;
  try {
    await emit('submit', { packageSize: packageSize.value, count: count.value });
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <div class="fixed inset-0 bg-black/40 flex items-center justify-center z-50" @click.self="emit('close')">
    <div class="bg-white rounded-xl shadow-xl w-80 p-6">
      <h2 class="text-base font-bold text-gray-800 mb-1">Spawn Delivery Agents</h2>
      <p class="text-xs text-gray-500 mb-4">
        Each agent brings one package and one unique customer. All agents are dispatched simultaneously.
      </p>

      <div class="space-y-4">
        <!-- Package size -->
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Package Size</label>
          <div class="flex gap-2">
            <button
              v-for="size in ['small', 'medium', 'large']"
              :key="size"
              :class="[
                'flex-1 py-1.5 text-sm rounded-lg border capitalize font-medium transition-colors',
                packageSize === size
                  ? 'bg-blue-500 text-white border-blue-500'
                  : 'border-gray-300 text-gray-600 hover:bg-gray-50',
              ]"
              @click="packageSize = size"
            >
              {{ size }}
            </button>
          </div>
        </div>

        <!-- Number of agents -->
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">
            Number of Agents
            <span class="text-gray-400 font-normal">(max 50)</span>
          </label>
          <input
            v-model.number="count"
            type="number"
            min="1"
            max="50"
            class="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
          />
        </div>
      </div>

      <div class="flex gap-2 mt-5">
        <button
          class="flex-1 text-sm border border-gray-300 rounded-lg py-2 hover:bg-gray-50 transition-colors"
          @click="emit('close')"
        >
          Cancel
        </button>
        <button
          class="flex-1 text-sm bg-blue-500 hover:bg-blue-600 text-white rounded-lg py-2 font-medium transition-colors disabled:opacity-50"
          :disabled="loading || count < 1"
          @click="handleSubmit"
        >
          Spawn {{ count }} Agent{{ count !== 1 ? 's' : '' }}
        </button>
      </div>
    </div>
  </div>
</template>
