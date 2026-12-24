<script setup lang="ts">
useSeoMeta({ title: 'Hakkımızda', description: 'DYSNKLON hakkında: mühendislik odaklı ev teknolojileri.' })
</script>

<template>
  <StaticPage title="DYSNKLON hakkında" lead="Gündelik sorunlara mühendislikle çözüm üreten, ev teknolojileri markası." :image="{ src: '/images/banners/hero-yil-sonu.svg', alt: 'Makine detaylarının yakın planı' }" :crumbs="[{ label: 'Ana Sayfa', to: '/' }, { label: 'Hakkımızda' }]">
    <h2>Bu proje hakkında</h2>
    <p>DYSNKLON; süpürge, saç bakımı, hava temizleme ve aydınlatma alanlarında evde her gün kullanılan makineler tasarlar.</p>
    <p>Amacımız, gündelik işleri daha kolay ve daha konforlu hâle getiren, uzun ömürlü ürünler sunmak.</p>
    <h2>Ürün serilerimiz</h2>
    <ul>
      <li><NuxtLink to="/brand/cyclon">Cyclon</NuxtLink> — kablosuz, kablolu ve el süpürgeleri</li>
      <li><NuxtLink to="/brand/orbit">Orbit</NuxtLink> — robot süpürgeler</li>
      <li><NuxtLink to="/brand/aquaflow">Aquaflow</NuxtLink> — ıslak zemin temizleyiciler</li>
      <li><NuxtLink to="/brand/aeris">Aeris</NuxtLink> ve <NuxtLink to="/brand/sleek">Sleek</NuxtLink> — saç bakımı</li>
      <li><NuxtLink to="/brand/purea">Purea</NuxtLink> — hava temizleyiciler ve fanlar</li>
      <li><NuxtLink to="/brand/lumen">Lumen</NuxtLink> — aydınlatma</li>
      <li><NuxtLink to="/brand/dentra">Dentra</NuxtLink> — ağız bakımı</li>
    </ul>
    <h2>Kullanılan teknolojiler</h2>
    <p>Nuxt 3, Vue 3 (Composition API), TypeScript, Pinia, Express.js, Firebase Authentication ve Cloud Firestore. Sayfalar içerik türüne göre sunucuda (SSR), derleme sırasında (SSG) veya tarayıcıda (CSR) oluşturulur.</p>
  </StaticPage>
</template>
