<script setup lang="ts">
useSeoMeta({ title: 'Garanti koşulları', description: 'DYSNKLON makineleri için 2 yıl garanti koşulları.' })
const topics = [
  { id: 'kapsam', q: 'Garanti kapsamı nedir?', a: 'Garanti süresi içinde malzeme veya işçilik hatasından kaynaklanan arızalarda makineniz ücretsiz onarılır veya değiştirilir.' },
  { id: 'disinda', q: 'Hangi durumlar kapsam dışıdır?', a: 'Normal aşınma (filtre, fırça, batarya kapasitesi), kaza sonucu oluşan hasarlar, uygun olmayan voltaj kullanımı ve yetkisiz onarımlar kapsam dışıdır.' },
  { id: 'baslangic', q: 'Garanti ne zaman başlar?', a: 'Garanti, satın alma tarihinde veya daha geçse teslimat tarihinde başlar.' },
  { id: 'devir', q: 'Garanti devredilebilir mi?', a: 'Evet, makine ile birlikte fatura veya teslimat belgesi sunularak yeni sahibine devredilebilir.' },
]
</script>

<template>
  <StaticPage title="Garanti koşulları" lead="Tüm makineler 2 yıl garanti kapsamındadır." :crumbs="[{ label: 'Destek', to: '/support' }, { label: 'Garanti koşulları' }]">
    <ul class="war__toc">
      <li v-for="t in topics" :key="t.id"><a :href="`#${t.id}`">{{ t.q }}</a></li>
    </ul>
    <template v-for="t in topics" :key="t.id">
      <h2 :id="t.id">{{ t.q }}</h2>
      <p>{{ t.a }}</p>
      <p><a href="#maincontent">› Yukarıya dön</a></p>
    </template>
  </StaticPage>
</template>

<style scoped>
.war__toc { padding: 20px 20px 20px 40px; border-top: 1px solid var(--c-border); border-bottom: 1px solid var(--c-border); }
</style>
