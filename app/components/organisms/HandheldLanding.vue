<script setup lang="ts">
import { useCart } from '~/composables/useCart'
import { computed, onBeforeUnmount, ref } from 'vue'
import type { Product } from '~/types'

const props = defineProps<{ product: Product }>()
const { addToCart } = useCart()
const href = computed(() => `/product/${props.product.id}`)

// "Oynat": ürünün çizimlerini sırayla gösterir (projede video dosyası yoktur).
const frame = ref(0)
const playing = ref(false)
let timer: ReturnType<typeof setInterval> | undefined
function stop(): void {
  clearInterval(timer)
  playing.value = false
}
function togglePlay(): void {
  if (playing.value) return stop()
  playing.value = true
  timer = setInterval(() => (frame.value = (frame.value + 1) % props.product.images.length), 900)
}
onBeforeUnmount(stop)

const open = ref(false)
</script>

<template>
  <div class="hh">
    <header class="container hh__intro">
      <p class="hh__logo" aria-hidden="true"><span>oto</span><b>+</b><em>tekne</em></p>
      <h1 class="hh__title">{{ product.name }}</h1>
      <p class="hh__desc">
        Kablosuz ve güçlü el süpürgesi: araba koltukları, tekne kabini ve ulaşması zor köşeler için.
        Hafif, kompakt ve tek şarjla 50 dakikaya kadar çalışır.
      </p>
      <BaseButton href="#model-sec" class="hh__buy">Satın al</BaseButton>
    </header>

    <section id="model-sec" class="hh__models" aria-labelledby="hh-models-t">
      <div class="container">
        <h2 id="hh-models-t" class="hh__subtitle">Model Seçin</h2>
        <article class="hh__card">
          <div class="hh__media">
            <img :src="product.images[frame]?.src" :alt="product.images[frame]?.alt">
            <button type="button" class="hh__play" :aria-pressed="playing" @click="togglePlay">
              <span aria-hidden="true">{{ playing ? '❚❚' : '▷' }}</span>{{ playing ? 'DURDUR' : 'OYNAT' }}
            </button>
          </div>
          <div class="hh__head">
            <h3 class="hh__name">{{ product.name }}</h3>
            <BaseRating v-if="product.reviewCount" :value="product.rating" :count="product.reviewCount" :size="18" @count-click="navigateTo(`${href}#yorumlar`)" />
          </div>
          <ul class="hh__points">
            <li v-for="h in product.highlights" :key="h">{{ h }}</li>
          </ul>
          <div class="hh__acc">
            <span>{{ product.contentsNote }}</span>
            <button type="button" :aria-expanded="open" aria-controls="hh-box" @click="open = !open">Keşfet {{ open ? '▴' : '▾' }}</button>
          </div>
          <ul v-show="open" id="hh-box" class="hh__box">
            <li v-for="item in product.boxContents" :key="item">{{ item }}</li>
          </ul>
          <div class="hh__price"><BasePrice :amount="product.price" /></div>
          <BaseButton block :disabled="product.stock <= 0" @click="addToCart(product)">{{ product.stock <= 0 ? 'Stokta yok' : 'Sepete Ekle' }}</BaseButton>
          <NuxtLink :to="href" class="hh__more">Ürünü İncele</NuxtLink>
        </article>
      </div>
    </section>
  </div>
</template>

<style scoped>
.hh__intro { padding-block: 28px 32px; }
.hh__logo { font-size: 1.75rem; font-weight: var(--fw-semibold); line-height: 1; letter-spacing: -0.02em; }
.hh__logo span { color: #c4222b; }
.hh__logo b { color: #9a9a9a; }
.hh__logo em { font-style: normal; color: #0a6fb8; }
.hh__title { margin-top: 6px; font-size: var(--fs-h2); font-weight: var(--fw-light); }
.hh__desc { max-width: 700px; margin: 10px 0 20px; color: var(--c-text-muted); line-height: 1.5; }
.hh__models { padding-block: 40px; border-block: 1px solid var(--c-border); }
.hh__subtitle { margin-bottom: 24px; font-size: 1.375rem; font-weight: var(--fw-light); }
.hh__card { max-width: 320px; border: 1px solid var(--c-border-strong); background: var(--c-bg-soft); }
.hh__media { position: relative; background: var(--c-bg-page); }
.hh__media img { display: block; width: 100%; height: 170px; object-fit: contain; padding: 6px; }
.hh__play { position: absolute; top: 50%; left: 50%; display: grid; place-content: center; width: 68px; height: 68px; border: 0; border-radius: 50%; background: rgb(0 0 0 / 55%); color: var(--c-white); font-size: 0.75rem; transform: translate(-50%, -50%); cursor: pointer; }
.hh__play span { font-size: 1.25rem; }
.hh__head { display: grid; gap: 8px; padding: 10px; border-bottom: 1px solid var(--c-border-strong); }
.hh__name { font-size: 1.0625rem; font-weight: var(--fw-light); line-height: 1.35; }
.hh__points { display: grid; gap: 6px; padding: 10px; border-bottom: 1px solid var(--c-border-strong); list-style: none; color: var(--c-text-muted); font-size: var(--fs-small); line-height: 1.45; }
.hh__acc { display: flex; justify-content: space-between; padding: 8px 14px; border-bottom: 1px solid var(--c-border-strong); font-size: var(--fs-small); }
.hh__acc button { border: 0; background: none; font: inherit; text-decoration: underline; cursor: pointer; }
.hh__box { padding: 10px 14px 10px 30px; border-bottom: 1px solid var(--c-border-strong); font-size: var(--fs-small); }
.hh__price { padding: 36px 10px 12px; }
.hh__more { display: block; padding: 12px; text-align: center; font-size: var(--fs-small); }
</style>
