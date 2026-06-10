<script setup>
const props = defineProps({
  lockerId: { type: String, default: '' },
});

const emit = defineEmits(['close', 'submit']);

const pickupCode = ref('');
const showCode = ref(false);
const loading = ref(false);
const errorMsg = ref('');

async function handleSubmit() {
  if (!pickupCode.value.trim()) {
    errorMsg.value = 'Please enter the pickup code.';
    return;
  }
  loading.value = true;
  errorMsg.value = '';
  try {
    await emit('submit', { lockerId: props.lockerId, pickupCode: pickupCode.value.trim().toUpperCase() });
  } catch (err) {
    errorMsg.value = err.message || 'Failed to retrieve package.';
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <div class="fixed inset-0 bg-black/40 flex items-center justify-center z-50" @click.self="emit('close')">
    <div class="bg-white rounded-xl shadow-xl w-80 p-6">
      <h2 class="text-base font-bold text-gray-800 mb-1">Retrieve Package</h2>
      <p class="text-xs text-gray-500 mb-4">Enter the pickup code to unlock the locker.</p>

      <div class="space-y-3">
        <!-- Locker ID (read-only) -->
        <div>
          <label class="block text-xs font-medium text-gray-500 mb-1">Locker ID</label>
          <input
            :value="lockerId"
            type="text"
            readonly
            class="w-full border border-gray-200 bg-gray-50 rounded-md px-3 py-2 text-sm text-gray-600 cursor-not-allowed"
          />
        </div>

        <!-- Pickup code input -->
        <div>
          <label class="block text-xs font-medium text-gray-500 mb-1">Pickup Code</label>
          <div class="relative">
            <input
              v-model="pickupCode"
              :type="showCode ? 'text' : 'password'"
              placeholder="Enter 6-character code"
              maxlength="6"
              class="w-full border border-gray-300 rounded-md px-3 py-2 pr-9 text-sm font-mono tracking-widest uppercase focus:outline-none focus:ring-2 focus:ring-blue-400"
              @keyup.enter="handleSubmit"
            />
            <button
              class="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              type="button"
              @click="showCode = !showCode"
            >
              <svg v-if="!showCode" xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" viewBox="0 0 20 20" fill="currentColor">
                <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                <path fill-rule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clip-rule="evenodd" />
              </svg>
              <svg v-else xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" viewBox="0 0 20 20" fill="currentColor">
                <path fill-rule="evenodd" d="M3.707 2.293a1 1 0 00-1.414 1.414l14 14a1 1 0 001.414-1.414l-1.473-1.473A10.014 10.014 0 0019.542 10C18.268 5.943 14.478 3 10 3a9.958 9.958 0 00-4.512 1.074l-1.78-1.781zm4.261 4.26l1.514 1.515a2.003 2.003 0 012.45 2.45l1.514 1.514a4 4 0 00-5.478-5.478z" clip-rule="evenodd" />
                <path d="M12.454 16.697L9.75 13.992a4 4 0 01-3.742-3.741L2.335 6.578A9.98 9.98 0 00.458 10c1.274 4.057 5.064 7 9.542 7 .847 0 1.669-.105 2.454-.303z" />
              </svg>
            </button>
          </div>
        </div>

        <!-- Error -->
        <p v-if="errorMsg" class="text-xs text-red-500">{{ errorMsg }}</p>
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
          :disabled="loading"
          @click="handleSubmit"
        >
          Retrieve
        </button>
      </div>
    </div>
  </div>
</template>
