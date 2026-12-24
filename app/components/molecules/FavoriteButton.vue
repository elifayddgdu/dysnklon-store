<script setup lang="ts">
import { useToast } from '~/composables/useToast'
import { useFavoritesStore } from '~/stores/favorites'
import { useAuth } from '~/composables/useAuth'
import { computed, ref } from 'vue'

const props = withDefaults(defineProps<{ productId: string; productName: string; variant?: 'icon' | 'text' }>(), { variant: 'icon' })
const favorites = useFavoritesStore()
const { requireLogin } = useAuth()
const toast = useToast()
const busy = ref(false)
const active = computed(() => favorites.has(props.productId))

async function toggle(): Promise<void> {
  await requireLogin('Ürünleri favorilerinize eklemek için giriş yapın.', async () => {
    busy.value = true
    try {
      const added = await favorites.toggle(props.productId)
      toast.success(added ? 'Ürün favorilerinize eklendi.' : 'Ürün favorilerinizden çıkarıldı.', added ? { action: { label: 'Favorilerim', to: '/account/favorites' } } : undefined)
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Favoriler güncellenemedi.')
    } finally {
      busy.value = false
    }
  })
}
</script>

<template>
  <button
    type="button"
    class="fav"
    :class="[`fav--${variant}`, { 'is-active': active }]"
    :aria-pressed="active"
    :disabled="busy"
    :aria-label="active ? `${productName} favorilerden çıkar` : `${productName} favorilere ekle`"
    @click.stop.prevent="toggle"
  >
    <BaseIcon :name="active ? 'heart-filled' : 'heart'" :size="variant === 'icon' ? 22 : 20" />
    <span v-if="variant === 'text'">{{ active ? 'Favorilerde' : 'Favorilere ekle' }}</span>
  </button>
</template>

<style scoped>
.fav { display: inline-flex; align-items: center; gap: 8px; padding: 0; border: 0; background: none; color: var(--c-text-strong); }
.fav--icon { display: grid; place-items: center; width: 40px; height: 40px; border-radius: 50%; background: rgb(255 255 255 / 0.9); }
.fav--icon:hover { background: var(--c-white); box-shadow: 0 1px 6px rgb(0 0 0 / 0.15); }
.fav.is-active { color: #d0312d; }
.fav--text { font-size: var(--fs-small); text-decoration: underline; text-underline-offset: 3px; }
</style>
