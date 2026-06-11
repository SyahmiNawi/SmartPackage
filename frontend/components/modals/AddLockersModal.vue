<script setup>
const emit = defineEmits(['close', 'submit']);

const counts = reactive({ small: 0, medium: 0, large: 0 });
const loading = ref(false);

async function handleSubmit() {
  const total = counts.small + counts.medium + counts.large;
  if (total === 0) return;
  loading.value = true;
  try {
    await emit('submit', { ...counts });
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <div class="fixed inset-0 bg-black/40 flex items-center justify-center z-50" @click.self="emit('close')">
    <div class="bg-white rounded-xl shadow-xl w-80 p-6">
      <h2 class="text-base font-bold text-gray-800 mb-4">Add Lockers</h2>

      <div class="space-y-3">
        <div v-for="size in ['small', 'medium', 'large']" :key="size" class="flex items-center justify-between">
          <label class="text-sm font-medium text-gray-700 capitalize">{{ size }}</label>
          <input
            v-model.number="counts[size]"
            type="number"
            min="0"
            max="20"
            class="w-20 border border-gray-300 rounded-md px-2 py-1 text-sm text-center focus:outline-none focus:ring-2 focus:ring-blue-400"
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
          :disabled="loading || counts.small + counts.medium + counts.large === 0"
          @click="handleSubmit"
        >
          Add
        </button>
      </div>
    </div>
  </div>
</template>
