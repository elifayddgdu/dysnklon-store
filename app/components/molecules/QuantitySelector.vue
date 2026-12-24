<script setup lang="ts">
import { computed } from 'vue'

const model = defineModel<number>({ required: true })
const props = withDefaults(defineProps<{ min?: number; max?: number; productName?: string }>(), {
  min: 1,
  max: 10,
  productName: 'ürün',
})
const emit = defineEmits<{ remove: [] }>()

const atMin = computed(() => model.value <= props.min)
const atMax = computed(() => model.value >= props.max)

function decrease(): void {
  if (atMin.value) {
    emit('remove')
    return
  }
  model.value -= 1
}

function increase(): void {
  if (!atMax.value) model.value += 1
}
</script>

<template>
  <div class="qty" role="group" :aria-label="`${productName} miktarı`">
    <button
      type="button"
      class="qty__btn"
      :aria-label="atMin ? `${productName} sepetten kaldır` : 'Azalt'"
      @click="decrease"
    >
      <BaseIcon :name="atMin ? 'trash' : 'minus'" :size="20" />
    </button>
    <output class="qty__value" aria-live="polite">{{ model }}</output>
    <button type="button" class="qty__btn" aria-label="Artır" :disabled="atMax" @click="increase">
      <BaseIcon name="plus" :size="20" />
    </button>
  </div>
</template>

<style scoped>
.qty {
  display: inline-flex;
  align-items: center;
  height: 40px;
  border: 1px solid var(--c-border-strong);
  border-radius: var(--radius-pill);
}
.qty__btn {
  display: grid;
  place-items: center;
  width: 42px;
  height: 100%;
  padding: 0;
  border: 0;
  border-radius: var(--radius-pill);
  background: none;
}
.qty__btn:disabled { color: var(--c-border-strong); cursor: not-allowed; }
.qty__value { min-width: 24px; text-align: center; font-size: var(--fs-body); }
</style>
