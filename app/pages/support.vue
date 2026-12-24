<script setup lang="ts">
useSeoMeta({ title: 'Destek', description: 'DYSNKLON destek merkezi: sipariş takibi, iade, garanti ve sıkça sorulan sorular.' })
const cards = [
  { to: '/order-tracking', icon: 'truck', title: 'Siparişinizi takip edin', text: 'Sipariş numaranızla siparişinizin durumunu görün.' },
  { to: '/returns', icon: 'return', title: 'Teslimat ve iade', text: '14 gün içinde ücretsiz iade koşulları.' },
  { to: '/warranty', icon: 'shield', title: 'Garanti koşulları', text: '2 yıl garanti kapsamı ve süreçleri.' },
  { to: '/faq', icon: 'info', title: 'Sıkça sorulan sorular', text: 'Ürün bakımı, siparişler ve servis.' },
  { to: '/contact', icon: 'chat', title: 'Bizimle iletişime geçin', text: 'Destek ekibimize mesaj gönderin.' },
  { to: '/category/aksesuar', icon: 'card', title: 'Yedek parça ve aksesuar', text: 'Filtreler, bataryalar ve başlıklar.' },
] as const
</script>

<template>
  <StaticPage title="Makineniz için destek" lead="Size nasıl yardımcı olabiliriz?" :crumbs="[{ label: 'Ana Sayfa', to: '/' }, { label: 'Destek' }]">
    <template #wide>
      <ul class="sup container">
        <li v-for="c in cards" :key="c.to">
          <NuxtLink :to="c.to" class="sup__card">
            <BaseIcon :name="c.icon" :size="40" :stroke-width="1.1" />
            <h2>{{ c.title }}</h2>
            <p>{{ c.text }}</p>
          </NuxtLink>
        </li>
      </ul>
    </template>
  </StaticPage>
</template>

<style scoped>
.sup { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 24px; padding-block: 48px 0; list-style: none; }
.sup__card { display: grid; gap: 12px; height: 100%; padding: 28px; border: 1px solid var(--c-border); color: var(--c-text-strong); text-decoration: none; }
.sup__card:hover { border-color: var(--c-text-strong); }
.sup__card h2 { font-size: 1.25rem !important; margin: 0 !important; }
.sup__card p { color: var(--c-text-muted); margin: 0 !important; }
@media (max-width: 1023px) {
  .sup { grid-template-columns: 1fr 1fr; }
}
@media (max-width: 599px) {
  .sup { grid-template-columns: 1fr; }
}
</style>
